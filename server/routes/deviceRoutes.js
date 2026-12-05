import crypto from 'node:crypto';
import express from 'express';
import { config } from '../config.js';
import { authenticateToken, recordAuditLog, requireRole } from '../security/auth.js';

export function createDeviceRouter(
  db,
  { processor, mqttBridge, getMode, onLiveTelemetry, pendingHttpCommands }
) {
  const router = express.Router();

  router.get('/devices', (_req, res) => {
    const devices = db.prepare('SELECT * FROM devices ORDER BY created_at ASC').all();
    res.json({ devices, mqtt: mqttBridge.getState() });
  });

  router.post(
    '/devices',
    authenticateToken(db),
    requireRole('ADMIN'),
    (req, res) => {
      const {
        device_id,
        name,
        firmware_version = 'esp32-yf-s201-v1',
        inlet_cal_factor = 7.5,
        outlet_cal_factor = 7.5,
        leak_warn_lpm = 1.5,
        burst_crit_lpm = 6.0,
        persistence_sec = 5,
      } = req.body || {};

      if (typeof device_id !== 'string' || !/^[A-Za-z0-9_-]{2,40}$/.test(device_id.trim())) {
        return res.status(400).json({ error: 'Invalid device_id format.', code: 'INVALID_DEVICE_ID' });
      }
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Device name is required.', code: 'INVALID_NAME' });
      }
      const cleanId = device_id.trim();
      const dup = db.prepare('SELECT id FROM devices WHERE device_id = ?').get(cleanId);
      if (dup) {
        return res.status(409).json({ error: 'Device already registered.', code: 'DEVICE_EXISTS' });
      }

      const id = `dev-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO devices (
          id, device_id, facility_id, name, firmware_version, status,
          inlet_cal_factor, outlet_cal_factor, leak_warn_lpm, burst_crit_lpm,
          persistence_sec, has_valve_feedback, created_at
        ) VALUES (?, ?, 'fac-main', ?, ?, 'OFFLINE', ?, ?, ?, ?, ?, 0, ?)`
      ).run(
        id,
        cleanId,
        name.trim(),
        String(firmware_version),
        Number(inlet_cal_factor),
        Number(outlet_cal_factor),
        Number(leak_warn_lpm),
        Number(burst_crit_lpm),
        Number(persistence_sec),
        now
      );

      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'DEVICE_REGISTERED',
        resource: `devices/${cleanId}`,
        ipAddress: req.ip,
      });

      const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(id);
      res.status(201).json({ device });
    }
  );

  router.patch(
    '/devices/:deviceId',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      const existing = db
        .prepare('SELECT * FROM devices WHERE device_id = ?')
        .get(req.params.deviceId);
      if (!existing) {
        return res.status(404).json({ error: 'Device not found.', code: 'NOT_FOUND' });
      }

      const nextInletCal = Number(req.body.inlet_cal_factor ?? existing.inlet_cal_factor);
      const nextOutletCal = Number(req.body.outlet_cal_factor ?? existing.outlet_cal_factor);
      const nextWarn = Number(req.body.leak_warn_lpm ?? existing.leak_warn_lpm);
      const nextBurst = Number(req.body.burst_crit_lpm ?? existing.burst_crit_lpm);
      const nextPersist = Number(req.body.persistence_sec ?? existing.persistence_sec);

      if (nextInletCal <= 0 || nextOutletCal <= 0 || nextWarn <= 0 || nextWarn >= nextBurst || nextPersist < 1) {
        return res.status(400).json({
          error: 'Invalid calibration or threshold values.',
          code: 'INVALID_THRESHOLDS',
        });
      }

      db.prepare(
        `UPDATE devices
         SET name = ?, inlet_cal_factor = ?, outlet_cal_factor = ?,
             leak_warn_lpm = ?, burst_crit_lpm = ?, persistence_sec = ?
         WHERE device_id = ?`
      ).run(
        String(req.body.name || existing.name),
        nextInletCal,
        nextOutletCal,
        nextWarn,
        nextBurst,
        nextPersist,
        req.params.deviceId
      );

      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'DEVICE_CONFIG_UPDATED',
        resource: `devices/${req.params.deviceId}`,
        details: `warn=${nextWarn}, burst=${nextBurst}, persist=${nextPersist}s`,
        ipAddress: req.ip,
      });

      const updated = db.prepare('SELECT * FROM devices WHERE device_id = ?').get(req.params.deviceId);
      res.json({ device: updated });
    }
  );

  router.get('/devices/:deviceId/status', (req, res) => {
    const device = db
      .prepare('SELECT * FROM devices WHERE device_id = ?')
      .get(req.params.deviceId);
    if (!device) {
      return res.status(404).json({ error: 'Device not found.', code: 'NOT_FOUND' });
    }
    const readingCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM sensor_readings WHERE device_id = ? AND simulated = 0')
      .get(req.params.deviceId).cnt;
    res.json({
      device,
      live_readings_count: readingCount,
      operating_mode: getMode(),
      mqtt: mqttBridge.getState(),
    });
  });

  router.get('/zones', (_req, res) => {
    const zones = db.prepare('SELECT * FROM pipeline_zones ORDER BY code ASC').all();
    res.json({ zones });
  });

  router.get('/telemetry/latest', (req, res) => {
    const deviceId = String(req.query.device_id || 'FLOWBALANCE_01');
    const simulated = req.query.simulated !== undefined ? Number(req.query.simulated) : getMode() === 'DEMO' ? 1 : 0;
    const latest = db
      .prepare(
        `SELECT * FROM sensor_readings WHERE device_id = ? AND simulated = ?
         ORDER BY id DESC LIMIT 1`
      )
      .get(deviceId, simulated);

    res.json({
      mode: getMode(),
      simulated: Boolean(simulated),
      reading: latest || null,
    });
  });

  router.get('/telemetry/history', (req, res) => {
    const deviceId = String(req.query.device_id || 'FLOWBALANCE_01');
    const limit = Math.min(2000, Math.max(1, Number(req.query.limit || 200)));
    const simulated =
      req.query.simulated !== undefined ? Number(req.query.simulated) : getMode() === 'DEMO' ? 1 : 0;
    const from = typeof req.query.from === 'string' ? req.query.from : null;
    const to = typeof req.query.to === 'string' ? req.query.to : null;

    let sql = `SELECT * FROM sensor_readings WHERE device_id = ? AND simulated = ?`;
    const params = [deviceId, simulated];

    if (from) {
      sql += ` AND timestamp >= ?`;
      params.push(from);
    }
    if (to) {
      sql += ` AND timestamp <= ?`;
      params.push(to);
    }
    sql += ` ORDER BY id DESC LIMIT ?`;
    params.push(limit);

    const rows = db.prepare(sql).all(...params).reverse();
    res.json({ device_id: deviceId, simulated: Boolean(simulated), count: rows.length, readings: rows });
  });

  // Authenticated HTTP telemetry ingestion endpoint (mirrors MQTT ingestion)
  router.post(
    '/telemetry/ingest',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      const result = processor.processFrame(req.body, { isLiveSource: true });
      if (!result.accepted) {
        return res.status(result.duplicate ? 409 : 400).json({
          error: result.error,
          duplicate: Boolean(result.duplicate),
          code: result.duplicate ? 'DUPLICATE_FRAME' : 'INVALID_TELEMETRY',
        });
      }
      onLiveTelemetry?.(result.telemetry);
      res.status(201).json({ accepted: true, telemetry: result.telemetry });
    }
  );

  // Direct Wi-Fi ESP32 HTTP Sync (no separate Mosquitto broker required)
  router.post('/esp32/sync', (req, res) => {
    const providedKey = String(req.header('x-device-key') || '').trim();
    if (!providedKey || providedKey !== config.deviceApiKey) {
      console.warn('[ESP32 SYNC] Rejected request: invalid or missing x-device-key');
      return res.status(401).json({
        error: 'Invalid or missing x-device-key header.',
        code: 'UNAUTHORIZED_DEVICE',
      });
    }

    const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
    if (!body.timestamp || body.use_server_time === true) {
      body.timestamp = new Date().toISOString();
    }

    const result = processor.processFrame(body, { isLiveSource: true });
    if (!result.accepted) {
      if (!result.duplicate) {
        console.warn('[ESP32 SYNC] Rejected payload:', result.error);
      }
      return res.status(result.duplicate ? 409 : 400).json({
        error: result.error,
        duplicate: Boolean(result.duplicate),
        code: result.duplicate ? 'DUPLICATE_FRAME' : 'INVALID_TELEMETRY',
      });
    }

    onLiveTelemetry?.(result.telemetry);

    const deviceId = result.telemetry.device_id;
    const pending = pendingHttpCommands?.get(deviceId) || null;
    if (pending) {
      pendingHttpCommands.delete(deviceId);
      if (pending.command_id) {
        db.prepare(
          `UPDATE valve_commands
           SET ack_status = 'ACKNOWLEDGED', ack_at = ?, ack_message = ?, physical_state = 'NOT_VERIFIED'
           WHERE command_id = ?`
        ).run(
          new Date().toISOString(),
          'Delivered to ESP32 over direct Wi-Fi HTTP sync',
          pending.command_id
        );
      }
    }

    res.status(201).json({
      accepted: true,
      mode: getMode(),
      telemetry: result.telemetry,
      pending_command: pending,
    });
  });

  return router;
}
