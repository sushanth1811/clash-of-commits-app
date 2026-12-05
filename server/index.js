import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { config } from './config.js';
import { initDatabase } from './db/database.js';
import {
  authenticateToken,
  createRateLimiter,
  hashPassword,
  recordAuditLog,
  requireRole,
} from './security/auth.js';
import { MqttBridge } from './mqttClient.js';
import { MockTelemetryEngine, DEMO_SCENARIOS } from './mockTelemetry.js';
import { TelemetryProcessor } from './services/telemetryProcessor.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createDeviceRouter } from './routes/deviceRoutes.js';
import { createIncidentAndAnalyticsRouter } from './routes/incidentRoutes.js';
import { createValveRouter } from './routes/valveRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createFlowBalanceServer({
  dbPath = config.dbPath,
  enableBackgroundLoop = true,
  enableMqtt = true,
} = {}) {
  const db = initDatabase(dbPath);

  // Bootstrap initial admin ONLY if explicitly configured in environment variables
  if (
    config.bootstrapAdmin.username &&
    config.bootstrapAdmin.email &&
    config.bootstrapAdmin.password
  ) {
    const existingAdmin = db
      .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
      .get(config.bootstrapAdmin.username);
    if (!existingAdmin) {
      db.prepare(
        `INSERT INTO users (id, username, email, password_hash, role, is_active, created_at)
         VALUES (?, ?, ?, ?, 'ADMIN', 1, ?)`
      ).run(
        `usr-${crypto.randomUUID()}`,
        config.bootstrapAdmin.username,
        config.bootstrapAdmin.email.toLowerCase(),
        hashPassword(config.bootstrapAdmin.password),
        new Date().toISOString()
      );
    }
  }

  const allowedOrigins = [
    config.clientOrigin,
    process.env.RENDER_EXTERNAL_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean);

  const app = express();
  app.set('trust proxy', 1);
  app.use(
    cors({
      origin: allowedOrigins,
    })
  );
  app.use(express.json({ limit: '256kb' }));
  app.use(
    '/api',
    createRateLimiter({
      windowMs: config.rateLimitWindowMs,
      maxRequests: config.rateLimitMaxRequests,
    })
  );

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PATCH', 'PUT'],
    },
  });

  const mockEngine = new MockTelemetryEngine();
  const processor = new TelemetryProcessor(db, io);

  let demoScenario = DEMO_SCENARIOS.NORMAL;
  let latestDemoTelemetry = mockEngine.nextFrame().telemetry;
  let latestLiveTelemetry = null;
  let lastLiveTelemetryAtMs = 0;
  const pendingHttpCommands = new Map();

  const handleIncomingLiveTelemetry = (telemetry) => {
    latestLiveTelemetry = telemetry;
    lastLiveTelemetryAtMs = Date.now();
    if (getMode() === 'LIVE') {
      io.emit('telemetry:update', telemetry);
    } else {
      io.emit('esp32:live_available', {
        device_id: telemetry.device_id,
        inlet_flow: telemetry.inlet_flow,
        outlet_flow: telemetry.outlet_flow,
        timestamp: telemetry.timestamp,
      });
    }
  };

  const getMode = () => {
    const row = db.prepare(`SELECT value FROM system_config WHERE key = 'operating_mode'`).get();
    return row?.value === 'LIVE' ? 'LIVE' : 'DEMO';
  };

  const setModeInDb = (nextMode) => {
    db.prepare(`UPDATE system_config SET value = ?, updated_at = ? WHERE key = 'operating_mode'`).run(
      nextMode,
      new Date().toISOString()
    );
  };

  let mqttStatus = {
    enabled: config.mqtt.enabled,
    connected: false,
    brokerUrl: config.mqtt.enabled ? config.mqtt.brokerUrl : 'mock://local-simulator',
    error: null,
  };

  const mqttBridge = new MqttBridge({
    onTelemetry: (raw) => {
      const result = processor.processFrame(raw, { isLiveSource: true });
      if (!result.accepted) {
        if (!result.duplicate) {
          console.warn('[MQTT] Rejected invalid telemetry:', result.error);
        }
        return;
      }
      handleIncomingLiveTelemetry(result.telemetry);
    },
    onStatus: (statusPayload) => {
      const devId = statusPayload?.device_id || config.mqtt.deviceId;
      const devStatus =
        String(statusPayload?.status || 'ONLINE').toUpperCase() === 'OFFLINE'
          ? 'OFFLINE'
          : 'ONLINE';
      db.prepare('UPDATE devices SET status = ?, last_seen_at = ? WHERE device_id = ?').run(
        devStatus,
        new Date().toISOString(),
        devId
      );
      io.emit('device:status', { device_id: devId, status: devStatus });
    },
    onAlert: (alertPayload) => {
      if (getMode() === 'LIVE' && latestLiveTelemetry) {
        processor.evaluateAndPersistIncident({
          ...latestLiveTelemetry,
          system_status: alertPayload?.category || latestLiveTelemetry.system_status,
        });
      }
    },
    onCommandAck: (ackPayload) => {
      const now = new Date().toISOString();
      const commandId = typeof ackPayload?.command_id === 'string' ? ackPayload.command_id : null;
      const deviceId = String(ackPayload?.device_id || config.mqtt.deviceId);
      const ackStatus = String(ackPayload?.ack_status || 'ACKNOWLEDGED').toUpperCase();

      const device = db.prepare('SELECT has_valve_feedback FROM devices WHERE device_id = ?').get(deviceId);
      // Never claim physical valve closure unless hardware actually reports verified feedback switch
      const physicalState =
        device?.has_valve_feedback &&
        ['VERIFIED_OPEN', 'VERIFIED_CLOSED'].includes(String(ackPayload?.physical_state))
          ? String(ackPayload.physical_state)
          : 'NOT_VERIFIED';

      db.prepare(
        `INSERT INTO device_acknowledgements (command_id, device_id, ack_status, physical_state, raw_payload, received_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(commandId, deviceId, ackStatus, physicalState, JSON.stringify(ackPayload || {}), now);

      if (commandId) {
        db.prepare(
          `UPDATE valve_commands
           SET ack_status = ?, ack_at = ?, ack_message = ?, physical_state = ?
           WHERE command_id = ?`
        ).run(
          ackStatus === 'TIMEOUT' ? 'TIMEOUT' : 'ACKNOWLEDGED',
          now,
          String(ackPayload?.message || 'Device acknowledged command'),
          physicalState,
          commandId
        );
      }
      io.emit('valve:ack', { command_id: commandId, device_id: deviceId, ack_status: ackStatus, physical_state: physicalState, received_at: now });
    },
    onConnectionChange: (status) => {
      mqttStatus = status;
      io.emit('connection:status', status);
    },
  });

  if (enableMqtt) {
    mqttBridge.connect();
  }

  // Expose processor & mqttBridge hooks for tests and routes
  const getDbTelemetryHistory = (limit = 200) => {
    const isDemo = getMode() === 'DEMO' ? 1 : 0;
    return db
      .prepare(
        `SELECT * FROM sensor_readings WHERE simulated = ? ORDER BY id DESC LIMIT ?`
      )
      .all(isDemo, limit)
      .reverse()
      .map((r) => ({
        device_id: r.device_id,
        timestamp: r.timestamp,
        inlet_flow: r.inlet_flow ?? 0,
        outlet_flow: r.outlet_flow ?? 0,
        flow_difference: r.flow_imbalance ?? 0,
        water_loss_rate: r.flow_imbalance !== null ? Math.max(0, r.flow_imbalance) : 0,
        estimated_water_loss: r.est_unaccounted_l,
        total_monitored_volume: r.cumulative_inlet_l,
        estimated_water_saved: r.est_saved_l,
        system_status: r.system_status,
        valve_command: r.valve_command,
        valve_command_timestamp: r.timestamp,
        valve_reason: 'Persisted reading',
        physical_valve_verified: false,
        sensor_inlet_status: r.inlet_status,
        sensor_outlet_status: r.outlet_status,
        simulated: Boolean(r.simulated),
        stale: false,
      }));
  };

  const getPersistedAlerts = () => {
    const isDemo = getMode() === 'DEMO' ? 1 : 0;
    return db
      .prepare('SELECT * FROM incidents WHERE simulated = ? ORDER BY started_at DESC LIMIT 100')
      .all(isDemo)
      .map((row) => ({
        id: row.id,
        category: row.category,
        severity: row.severity,
        timestamp: row.started_at,
        updatedAt: row.updated_at,
        section: row.section,
        inlet_flow: row.inlet_flow ?? 0,
        outlet_flow: row.outlet_flow ?? 0,
        flow_imbalance: row.flow_imbalance ?? 0,
        estimated_water_loss: row.est_unaccounted_l,
        recommended_action: row.recommended_action,
        status: row.status,
        simulated: Boolean(row.simulated),
      }));
  };

  const getCombinedSettings = () => {
    const fac = db.prepare('SELECT name FROM facilities WHERE id = ?').get('fac-main');
    const dev = db.prepare('SELECT * FROM devices WHERE device_id = ?').get('FLOWBALANCE_01');
    const uiRaw = db.prepare(`SELECT value FROM system_config WHERE key = 'ui_settings'`).get();
    const ui = uiRaw ? JSON.parse(uiRaw.value) : {};
    return {
      buildingName: fac?.name || 'Pipeline Kingdom Keep',
      deviceName: dev?.device_id || 'FLOWBALANCE_01',
      inletCalibrationFactor: dev?.inlet_cal_factor ?? 7.5,
      outletCalibrationFactor: dev?.outlet_cal_factor ?? 7.5,
      leakWarningThresholdLpm: dev?.leak_warn_lpm ?? 1.5,
      criticalBurstThresholdLpm: dev?.burst_crit_lpm ?? 6.0,
      persistenceDurationSec: dev?.persistence_sec ?? 5,
      autoShutOffEnabled: ui.autoShutOffEnabled ?? true,
      autoShutOffLeakLitres: Number(ui.autoShutOffLeakLitres ?? 2.0),
      soundAlertsEnabled: ui.soundAlertsEnabled ?? true,
      desktopNotificationsEnabled: ui.desktopNotificationsEnabled ?? false,
      reducedMotion: ui.reducedMotion ?? false,
    };
  };

  let demoLeakExceedTicks = 0;
  const lastLiveAutoShutOffMs = new Map();

  const evaluateAutoShutOff = (telemetry) => {
    const s = getCombinedSettings();
    if (!s.autoShutOffEnabled) {
      demoLeakExceedTicks = 0;
      return null;
    }

    if (
      telemetry.valve_command !== 'OPEN' ||
      telemetry.system_status === 'SENSOR_FAULT' ||
      telemetry.system_status === 'COMM_FAILURE'
    ) {
      if (telemetry.valve_command !== 'OPEN') {
        demoLeakExceedTicks = 0;
      }
      return null;
    }

    const rateExceeded =
      telemetry.system_status === 'POSSIBLE_LEAK' ||
      telemetry.system_status === 'SUSPECTED_BURST' ||
      telemetry.flow_difference >= s.leakWarningThresholdLpm;
    const volumeExceeded = telemetry.estimated_water_loss >= s.autoShutOffLeakLitres;

    if (!rateExceeded && !volumeExceeded) {
      demoLeakExceedTicks = 0;
      lastLiveAutoShutOffMs.delete(telemetry.device_id);
      return null;
    }

    const currentMode = getMode();
    const nowIso = new Date().toISOString();
    const reason = volumeExceeded
      ? `Total water leaked (${telemetry.estimated_water_loss.toFixed(
          2
        )} L) exceeded safety limit (${s.autoShutOffLeakLitres.toFixed(1)} L)`
      : `Leak rate (${telemetry.flow_difference.toFixed(
          1
        )} L/min) exceeded threshold (${s.leakWarningThresholdLpm.toFixed(1)} L/min)`;

    if (currentMode === 'DEMO') {
      demoLeakExceedTicks += 1;
      const requiredTicks = Math.max(1, Math.min(3, Math.round(s.persistenceDurationSec)));
      const immediate = telemetry.system_status === 'SUSPECTED_BURST' || volumeExceeded;
      if (!immediate && demoLeakExceedTicks < requiredTicks) {
        return null;
      }

      demoLeakExceedTicks = 0;
      mockEngine.issueManualValveCommand('CLOSE_COMMAND_ISSUED', `App Auto Shut-Off: ${reason}`);

      const commandId = `AUTO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare(
        `INSERT INTO valve_commands (
          command_id, device_id, command, reason, issued_by, issued_at,
          delivery_status, ack_status, physical_state, simulated
        ) VALUES (?, ?, 'CLOSE_COMMAND_ISSUED', ?, 'app-auto-guard', ?, 'BLOCKED_DEMO', 'NOT_APPLICABLE', 'NOT_VERIFIED', 1)`
      ).run(commandId, telemetry.device_id, reason, nowIso);

      processor.createAutoShutOffAlert(telemetry, {
        reason,
        hardwareTransmitted: false,
        simulated: true,
      });

      return {
        applied: true,
        valve_command: 'CLOSE_COMMAND_ISSUED',
        timestamp: nowIso,
        reason: `App Auto Shut-Off: ${reason}`,
      };
    }

    // LIVE mode auto shut-off
    const nowMs = Date.now();
    const lastMs = lastLiveAutoShutOffMs.get(telemetry.device_id) || 0;
    if (nowMs - lastMs < 20000) {
      return null;
    }
    lastLiveAutoShutOffMs.set(telemetry.device_id, nowMs);

    const commandId = `AUTO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const pub = mqttBridge.publishValveCommand({
      commandId,
      deviceId: telemetry.device_id,
      command: 'CLOSE_COMMAND_ISSUED',
      reason: `App Auto Shut-Off: ${reason}`,
      issuedBy: 'app-auto-guard',
    });

    const httpActive = Date.now() - lastLiveTelemetryAtMs <= config.staleMs * 2;
    const queuedForHttp = !pub.sent && httpActive;
    if (queuedForHttp) {
      pendingHttpCommands.set(telemetry.device_id, {
        command_id: commandId,
        command: 'CLOSE_COMMAND_ISSUED',
        reason: `App Auto Shut-Off: ${reason}`,
        issued_at: nowIso,
      });
    }

    db.prepare(
      `INSERT INTO valve_commands (
        command_id, device_id, command, reason, issued_by, issued_at,
        delivery_status, ack_status, physical_state, simulated
      ) VALUES (?, ?, 'CLOSE_COMMAND_ISSUED', ?, 'app-auto-guard', ?, ?, ?, 'NOT_VERIFIED', 0)`
    ).run(
      commandId,
      telemetry.device_id,
      reason,
      nowIso,
      pub.sent || queuedForHttp ? 'SENT' : 'FAILED',
      pub.sent || queuedForHttp ? 'PENDING' : 'NOT_APPLICABLE'
    );

    processor.createAutoShutOffAlert(telemetry, {
      reason,
      hardwareTransmitted: pub.sent || queuedForHttp,
      simulated: false,
    });

    return {
      applied: true,
      valve_command: 'CLOSE_COMMAND_ISSUED',
      timestamp: nowIso,
      reason: `App Auto Shut-Off: ${reason}`,
    };
  };

  processor.setAutoShutOffHandler((telemetry) => evaluateAutoShutOff(telemetry));

  // Mount Modular API Routers
  app.use('/api', createAuthRouter(db));
  app.use(
    '/api',
    createDeviceRouter(db, {
      processor,
      mqttBridge,
      getMode,
      onLiveTelemetry: handleIncomingLiveTelemetry,
      pendingHttpCommands,
    })
  );
  const { router: incidentRouter, updateIncidentStatusHandler } =
    createIncidentAndAnalyticsRouter(db, { io });
  app.use('/api', incidentRouter);
  const { router: valveRouter } = createValveRouter(db, {
    mqttBridge,
    mockEngine,
    io,
    getMode,
    getLatestLiveTelemetry: () => latestLiveTelemetry,
    pendingHttpCommands,
    getLastLiveSyncAtMs: () => lastLiveTelemetryAtMs,
  });
  app.use('/api', valveRouter);

  // Compatibility alias for existing frontend /api/alerts/:id
  app.patch(
    '/api/alerts/:id',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    updateIncidentStatusHandler
  );

  // System Health & Full Initial State
  app.get('/api/health', (_req, res) => {
    const dbCheck = db.prepare('SELECT 1 AS ok').get();
    res.json({
      ok: Boolean(dbCheck?.ok),
      mode: getMode(),
      database: 'sqlite_wal',
      mqtt: mqttBridge.getState(),
    });
  });

  app.get('/api/state', (_req, res) => {
    const currentMode = getMode();
    const contacts = db
      .prepare('SELECT id, role, name, phone, email, priority FROM emergency_contacts')
      .all();
    res.json({
      mode: currentMode,
      demoScenario,
      telemetry:
        currentMode === 'DEMO'
          ? latestDemoTelemetry
          : latestLiveTelemetry || {
              device_id: 'FLOWBALANCE_01',
              timestamp: new Date().toISOString(),
              inlet_flow: 0,
              outlet_flow: 0,
              flow_difference: 0,
              water_loss_rate: 0,
              estimated_water_loss: 0,
              total_monitored_volume: 0,
              estimated_water_saved: 0,
              system_status: 'COMM_FAILURE',
              valve_command: 'OPEN',
              valve_command_timestamp: new Date().toISOString(),
              valve_reason: 'Waiting for live ESP32 MQTT telemetry',
              physical_valve_verified: false,
              sensor_inlet_status: 'DISCONNECTED',
              sensor_outlet_status: 'DISCONNECTED',
              simulated: false,
              stale: true,
            },
      history: getDbTelemetryHistory(300),
      alerts: getPersistedAlerts(),
      settings: getCombinedSettings(),
      contacts,
      mqttStatus: mqttBridge.getState(),
    });
  });

  // Protected Mode Switcher (DEMO vs LIVE)
  app.post(
    '/api/mode',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      const { mode } = req.body || {};
      if (mode !== 'DEMO' && mode !== 'LIVE') {
        return res.status(400).json({ error: 'Mode must be DEMO or LIVE', code: 'INVALID_MODE' });
      }
      setModeInDb(mode);
      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'OPERATING_MODE_CHANGED',
        resource: 'system_config/operating_mode',
        details: `mode=${mode}`,
        ipAddress: req.ip,
      });
      io.emit('mode:change', { mode });
      res.json({ mode });
    }
  );

  // Demo Simulator Endpoints (strictly isolated from LIVE hardware)
  app.post('/api/demo/scenario', (req, res) => {
    const { scenario, faultTarget } = req.body || {};
    if (getMode() !== 'DEMO') {
      return res.status(400).json({
        error: 'Demo scenarios can only be triggered in DEMO mode',
        code: 'LIVE_MODE_ACTIVE',
      });
    }
    const ok = mockEngine.setScenario(scenario, { faultTarget });
    if (!ok) {
      return res.status(400).json({ error: 'Invalid demo scenario', code: 'INVALID_SCENARIO' });
    }
    demoLeakExceedTicks = 0;
    demoScenario = scenario;
    const frame = mockEngine.nextFrame().telemetry;
    latestDemoTelemetry = frame;
    processor.evaluateAndPersistIncident(frame);
    io.emit('telemetry:update', frame);
    res.json({ scenario, telemetry: frame });
  });

  app.post('/api/demo/reset', (_req, res) => {
    mockEngine.reset();
    demoScenario = DEMO_SCENARIOS.NORMAL;
    demoLeakExceedTicks = 0;
    db.prepare('DELETE FROM incidents WHERE simulated = 1').run();
    db.prepare('DELETE FROM sensor_readings WHERE simulated = 1').run();
    const frame = mockEngine.nextFrame().telemetry;
    latestDemoTelemetry = frame;
    io.emit('demo:reset', { telemetry: frame });
    res.json({ ok: true, telemetry: frame });
  });

  app.post('/api/demo/auto-shutoff', (req, res) => {
    if (getMode() !== 'DEMO') {
      return res.status(400).json({
        error: 'Simulated auto shut-off can only run in DEMO mode',
        code: 'LIVE_MODE_ACTIVE',
      });
    }
    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim()
        : 'App Auto Shut-Off: Leak value exceeded threshold limit';
    if (mockEngine.valveCommand === 'CLOSE_COMMAND_ISSUED') {
      return res.json({
        ok: true,
        alreadyClosed: true,
        simulated: true,
        hardwareTransmitted: false,
        telemetry: latestDemoTelemetry,
      });
    }
    const nowIso = new Date().toISOString();
    mockEngine.issueManualValveCommand('CLOSE_COMMAND_ISSUED', reason);
    const frame = mockEngine.nextFrame().telemetry;
    latestDemoTelemetry = frame;

    const commandId = `AUTO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    db.prepare(
      `INSERT INTO valve_commands (
        command_id, device_id, command, reason, issued_by, issued_at,
        delivery_status, ack_status, physical_state, simulated
      ) VALUES (?, ?, 'CLOSE_COMMAND_ISSUED', ?, 'app-auto-guard', ?, 'BLOCKED_DEMO', 'NOT_APPLICABLE', 'NOT_VERIFIED', 1)`
    ).run(commandId, frame.device_id, reason, nowIso);

    processor.createAutoShutOffAlert(frame, {
      reason,
      hardwareTransmitted: false,
      simulated: true,
    });
    io.emit('telemetry:update', frame);
    res.json({ ok: true, simulated: true, hardwareTransmitted: false, telemetry: frame });
  });

  // Protected Settings & Emergency Contacts Persistence
  app.put(
    '/api/settings',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      const next = req.body || {};
      const now = new Date().toISOString();

      if (typeof next.buildingName === 'string' && next.buildingName.trim()) {
        db.prepare('UPDATE facilities SET name = ?, updated_at = ? WHERE id = ?').run(
          next.buildingName.trim(),
          now,
          'fac-main'
        );
      }

      const dev = db.prepare('SELECT * FROM devices WHERE device_id = ?').get('FLOWBALANCE_01');
      if (dev) {
        const inletCal = Number(next.inletCalibrationFactor ?? dev.inlet_cal_factor);
        const outletCal = Number(next.outletCalibrationFactor ?? dev.outlet_cal_factor);
        const warn = Number(next.leakWarningThresholdLpm ?? dev.leak_warn_lpm);
        const crit = Number(next.criticalBurstThresholdLpm ?? dev.burst_crit_lpm);
        const persist = Number(next.persistenceDurationSec ?? dev.persistence_sec);
        if (inletCal <= 0 || outletCal <= 0 || warn <= 0 || warn >= crit || persist < 1) {
          return res.status(400).json({ error: 'Invalid calibration or threshold values.' });
        }
        db.prepare(
          `UPDATE devices SET inlet_cal_factor = ?, outlet_cal_factor = ?,
           leak_warn_lpm = ?, burst_crit_lpm = ?, persistence_sec = ? WHERE device_id = ?`
        ).run(inletCal, outletCal, warn, crit, persist, 'FLOWBALANCE_01');
      }

      const autoLeakLitres = Number(next.autoShutOffLeakLitres ?? 2.0);
      if (!Number.isFinite(autoLeakLitres) || autoLeakLitres <= 0) {
        return res.status(400).json({ error: 'Auto shut-off leak volume must be greater than 0 L.' });
      }

      const uiState = {
        autoShutOffEnabled: Boolean(next.autoShutOffEnabled ?? true),
        autoShutOffLeakLitres: Number(autoLeakLitres.toFixed(2)),
        soundAlertsEnabled: Boolean(next.soundAlertsEnabled ?? true),
        desktopNotificationsEnabled: Boolean(next.desktopNotificationsEnabled ?? false),
        reducedMotion: Boolean(next.reducedMotion ?? false),
      };
      db.prepare(`UPDATE system_config SET value = ?, updated_at = ? WHERE key = 'ui_settings'`).run(
        JSON.stringify(uiState),
        now
      );

      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'SETTINGS_UPDATED',
        resource: 'settings',
        ipAddress: req.ip,
      });

      const updatedSettings = getCombinedSettings();
      io.emit('settings:updated', updatedSettings);
      res.json(updatedSettings);
    }
  );

  app.put(
    '/api/contacts',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Expected array of contacts', code: 'INVALID_BODY' });
      }
      const now = new Date().toISOString();
      const upsert = db.prepare(
        `INSERT INTO emergency_contacts (id, facility_id, role, name, phone, email, priority, updated_at)
         VALUES (?, 'fac-main', ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           role = excluded.role,
           name = excluded.name,
           phone = excluded.phone,
           email = excluded.email,
           priority = excluded.priority,
           updated_at = excluded.updated_at`
      );
      for (const c of req.body) {
        if (!c || typeof c.id !== 'string' || typeof c.role !== 'string') continue;
        const prio = c.priority === 'PRIMARY' ? 'PRIMARY' : 'SECONDARY';
        upsert.run(
          c.id,
          c.role,
          String(c.name || ''),
          String(c.phone || ''),
          String(c.email || ''),
          prio,
          now
        );
      }

      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'EMERGENCY_CONTACTS_UPDATED',
        resource: 'emergency_contacts',
        ipAddress: req.ip,
      });

      const updated = db
        .prepare('SELECT id, role, name, phone, email, priority FROM emergency_contacts')
        .all();
      res.json(updated);
    }
  );

  // Serve built static assets in production
  const distPath = path.join(__dirname, '..', 'dist');
  const distIndex = path.join(distPath, 'index.html');
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    if (fs.existsSync(distIndex)) {
      return res.sendFile(distIndex);
    }
    return next();
  });

  // Background 1Hz loop (Demo emission + Live stale device watchdog)
  let tickTimer = null;
  if (enableBackgroundLoop) {
    let demoPersistCounter = 0;
    tickTimer = setInterval(() => {
      const currentMode = getMode();
      if (currentMode === 'DEMO') {
        const frame = mockEngine.nextFrame().telemetry;
        const autoResult = evaluateAutoShutOff(frame);
        if (autoResult?.applied) {
          frame.valve_command = autoResult.valve_command;
          frame.valve_command_timestamp = autoResult.timestamp;
          frame.valve_reason = autoResult.reason;
        }
        latestDemoTelemetry = frame;
        demoPersistCounter += 1;
        // Persist demo samples every 5 seconds to keep local DB lean while proving history
        if (demoPersistCounter % 5 === 0) {
          processor.processFrame(
            {
              ...frame,
              seq: demoPersistCounter,
            },
            { isLiveSource: false }
          );
        } else {
          processor.evaluateAndPersistIncident(frame);
        }
        io.emit('telemetry:update', frame);
      } else {
        processor.markStaleDevices(config.staleMs, currentMode);
      }
    }, 1000);
  }

  io.on('connection', (socket) => {
    const currentMode = getMode();
    socket.emit('init', {
      mode: currentMode,
      demoScenario,
      telemetry: currentMode === 'DEMO' ? latestDemoTelemetry : latestLiveTelemetry,
      history: getDbTelemetryHistory(120),
      alerts: getPersistedAlerts(),
      mqttStatus,
    });
  });

  const close = () => {
    if (tickTimer) clearInterval(tickTimer);
    if (mqttBridge.client) mqttBridge.client.end(true);
    io.close();
    server.close();
    db.close();
  };

  return { app, server, io, db, processor, mqttBridge, close };
}

// Run directly when launched as entrypoint
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { server } = createFlowBalanceServer();
  server.listen(config.port, '0.0.0.0', () => {
    console.log(`[FlowBalance API] Listening on http://0.0.0.0:${config.port}`);
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] || []) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(
            `[FlowBalance ESP32] URL for ${name}: http://${net.address}:${config.port}/api/esp32/sync`
          );
        }
      }
    }
  });
}
