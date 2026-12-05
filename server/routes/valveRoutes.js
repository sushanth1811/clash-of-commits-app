import crypto from 'node:crypto';
import express from 'express';
import { authenticateToken, recordAuditLog, requireRole } from '../security/auth.js';

export function createValveRouter(
  db,
  {
    mqttBridge,
    mockEngine,
    io,
    getMode,
    getLatestLiveTelemetry,
    pendingHttpCommands,
    getLastLiveSyncAtMs,
  }
) {
  const router = express.Router();

  router.get('/valve/commands', (req, res) => {
    const deviceId = String(req.query.device_id || 'FLOWBALANCE_01');
    const commands = db
      .prepare(
        `SELECT * FROM valve_commands WHERE device_id = ? ORDER BY id DESC LIMIT 50`
      )
      .all(deviceId);
    res.json({ device_id: deviceId, commands });
  });

  function handleValveCommand(req, res) {
    const {
      command,
      reason = 'Manual operator request',
      confirmedSafetyChecklist = false,
      device_id = 'FLOWBALANCE_01',
    } = req.body || {};

    if (command !== 'OPEN' && command !== 'CLOSE_COMMAND_ISSUED') {
      return res.status(400).json({ error: 'Unsupported valve command', code: 'INVALID_COMMAND' });
    }

    const mode = getMode();
    const currentTelemetry =
      mode === 'DEMO' ? mockEngine.nextFrame().telemetry : getLatestLiveTelemetry();

    // Safety Rule: Manual reopening after a serious event requires explicit confirmation
    if (
      command === 'OPEN' &&
      (currentTelemetry?.system_status === 'SUSPECTED_BURST' ||
        currentTelemetry?.valve_command === 'CLOSE_COMMAND_ISSUED') &&
      !confirmedSafetyChecklist
    ) {
      return res.status(403).json({
        error: 'Explicit safety confirmation checklist required before reopening valve.',
        code: 'SAFETY_CHECKLIST_REQUIRED',
      });
    }

    const commandId = `CMD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const issuedAt = new Date().toISOString();
    const issuedBy = req.user?.username || 'operator';

    if (mode === 'DEMO') {
      mockEngine.issueManualValveCommand(
        command,
        reason || `Simulated operator command: ${command} (Demo mode — no hardware triggered)`
      );
      const frame = mockEngine.nextFrame().telemetry;

      db.prepare(
        `INSERT INTO valve_commands (
          command_id, device_id, command, reason, issued_by, issued_at,
          delivery_status, ack_status, physical_state, simulated
        ) VALUES (?, ?, ?, ?, ?, ?, 'BLOCKED_DEMO', 'NOT_APPLICABLE', 'NOT_VERIFIED', 1)`
      ).run(commandId, device_id, command, String(reason), issuedBy, issuedAt);

      if (req.user) {
        recordAuditLog(db, {
          userId: req.user.id,
          username: req.user.username,
          action: 'VALVE_COMMAND_DEMO',
          resource: `valve/${device_id}`,
          details: `${commandId} (${command})`,
          ipAddress: req.ip,
        });
      }

      io?.emit('telemetry:update', frame);
      return res.json({
        ok: true,
        command_id: commandId,
        simulated: true,
        delivery_status: 'BLOCKED_DEMO',
        ack_status: 'NOT_APPLICABLE',
        hardwareTransmitted: false,
        physicalClosureVerified: false,
        physical_state: 'NOT_VERIFIED',
        message: 'Demo mode active: simulated valve state updated without commanding real hardware.',
        telemetry: frame,
      });
    }

    // LIVE MODE — requires real connected MQTT broker
    const pub = mqttBridge.publishValveCommand({
      commandId,
      deviceId: device_id,
      command,
      reason: String(reason),
      issuedBy,
    });

    if (!pub.sent) {
      const httpOnline =
        pendingHttpCommands && Date.now() - (getLastLiveSyncAtMs?.() || 0) <= 15000;
      if (httpOnline) {
        pendingHttpCommands.set(device_id, {
          command_id: commandId,
          command,
          reason: String(reason),
          issued_at: issuedAt,
        });
        db.prepare(
          `INSERT INTO valve_commands (
            command_id, device_id, command, reason, issued_by, issued_at,
            delivery_status, ack_status, physical_state, simulated
          ) VALUES (?, ?, ?, ?, ?, ?, 'SENT', 'PENDING', 'NOT_VERIFIED', 0)`
        ).run(commandId, device_id, command, String(reason), issuedBy, issuedAt);

        if (req.user) {
          recordAuditLog(db, {
            userId: req.user.id,
            username: req.user.username,
            action: 'VALVE_COMMAND_SENT',
            resource: `valve/${device_id}`,
            details: `${commandId} (${command}) via HTTP sync`,
            ipAddress: req.ip,
          });
        }

        return res.json({
          ok: true,
          command_id: commandId,
          simulated: false,
          delivery_status: 'SENT',
          ack_status: 'PENDING',
          hardwareTransmitted: true,
          physicalClosureVerified: false,
          physical_state: 'NOT_VERIFIED',
          message:
            'Command queued for ESP32 over direct Wi-Fi HTTP sync (delivers on next 1s reading).',
        });
      }

      db.prepare(
        `INSERT INTO valve_commands (
          command_id, device_id, command, reason, issued_by, issued_at,
          delivery_status, ack_status, physical_state, simulated
        ) VALUES (?, ?, ?, ?, ?, ?, 'FAILED', 'NOT_APPLICABLE', 'NOT_VERIFIED', 0)`
      ).run(commandId, device_id, command, String(reason), issuedBy, issuedAt);

      return res.status(503).json({
        error: pub.reason,
        command_id: commandId,
        delivery_status: 'FAILED',
        hardwareTransmitted: false,
        physicalClosureVerified: false,
        physical_state: 'NOT_VERIFIED',
        code: 'MQTT_UNAVAILABLE',
      });
    }

    db.prepare(
      `INSERT INTO valve_commands (
        command_id, device_id, command, reason, issued_by, issued_at,
        delivery_status, ack_status, physical_state, simulated
      ) VALUES (?, ?, ?, ?, ?, ?, 'SENT', 'PENDING', 'NOT_VERIFIED', 0)`
    ).run(commandId, device_id, command, String(reason), issuedBy, issuedAt);

    if (req.user) {
      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'VALVE_COMMAND_SENT',
        resource: `valve/${device_id}`,
        details: `${commandId} (${command})`,
        ipAddress: req.ip,
      });
    }

    res.json({
      ok: true,
      command_id: commandId,
      simulated: false,
      delivery_status: 'SENT',
      ack_status: 'PENDING',
      hardwareTransmitted: true,
      physicalClosureVerified: false,
      physical_state: 'NOT_VERIFIED',
      message:
        'Command sent to ESP32 over MQTT (awaiting command_ack). Physical valve state remains NOT_VERIFIED without feedback hardware.',
    });
  }

  router.post(
    '/valve/command',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    handleValveCommand
  );

  return { router, handleValveCommand };
}
