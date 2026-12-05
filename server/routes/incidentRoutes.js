import crypto from 'node:crypto';
import express from 'express';
import { authenticateToken, recordAuditLog, requireRole } from '../security/auth.js';

export function createIncidentAndAnalyticsRouter(db, { io }) {
  const router = express.Router();

  // Persistent Incidents
  router.get('/incidents', (req, res) => {
    const { status, severity, category, simulated, limit = 100 } = req.query;
    let sql = 'SELECT * FROM incidents WHERE 1=1';
    const params = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(String(status).toUpperCase());
    }
    if (severity) {
      sql += ' AND severity = ?';
      params.push(String(severity).toUpperCase());
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(String(category).toUpperCase());
    }
    if (simulated !== undefined) {
      sql += ' AND simulated = ?';
      params.push(Number(simulated));
    }
    sql += ' ORDER BY started_at DESC LIMIT ?';
    params.push(Math.min(500, Math.max(1, Number(limit))));

    const rows = db.prepare(sql).all(...params);
    res.json({ incidents: rows });
  });

  router.get('/incidents/:id/events', (req, res) => {
    const events = db
      .prepare('SELECT * FROM incident_events WHERE incident_id = ? ORDER BY created_at ASC')
      .all(req.params.id);
    res.json({ incident_id: req.params.id, events });
  });

  function updateIncidentStatusHandler(req, res) {
    const { id } = req.params;
    const { status, note = '' } = req.body || {};
    if (!['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid incident status', code: 'INVALID_STATUS' });
    }
    const existing = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Incident not found', code: 'NOT_FOUND' });
    }

    const now = new Date().toISOString();
    const resolvedAt = status === 'RESOLVED' ? now : existing.resolved_at;
    const durationSec = Math.max(
      0,
      Math.round((Date.parse(now) - Date.parse(existing.started_at)) / 1000)
    );

    db.prepare(
      `UPDATE incidents
       SET status = ?, updated_at = ?, resolved_at = ?, duration_sec = ?
       WHERE id = ?`
    ).run(status, now, resolvedAt, durationSec, id);

    const actor = req.user?.username || 'operator';
    db.prepare(
      `INSERT INTO incident_events (incident_id, event_type, actor, note, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(id, `STATUS_${status}`, actor, String(note), now);

    if (req.user) {
      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: `INCIDENT_${status}`,
        resource: `incidents/${id}`,
        details: String(note),
        ipAddress: req.ip,
      });
    }

    const updated = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
    const alertDto = {
      id: updated.id,
      category: updated.category,
      severity: updated.severity,
      timestamp: updated.started_at,
      updatedAt: updated.updated_at,
      section: updated.section,
      inlet_flow: updated.inlet_flow ?? 0,
      outlet_flow: updated.outlet_flow ?? 0,
      flow_imbalance: updated.flow_imbalance ?? 0,
      estimated_water_loss: updated.est_unaccounted_l,
      recommended_action: updated.recommended_action,
      status: updated.status,
      simulated: Boolean(updated.simulated),
    };
    io?.emit('alert:updated', alertDto);
    res.json(alertDto);
  }

  router.patch(
    '/incidents/:id',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    updateIncidentStatusHandler
  );

  // Analytics Endpoints (strictly computed from persisted readings; never fabricates savings)
  router.get('/analytics/summary', (req, res) => {
    const simulated = req.query.simulated !== undefined ? Number(req.query.simulated) : 0;
    const deviceId = String(req.query.device_id || 'FLOWBALANCE_01');

    const latest = db
      .prepare(
        `SELECT cumulative_inlet_l, cumulative_outlet_l, est_unaccounted_l, est_saved_l, timestamp
         FROM sensor_readings WHERE device_id = ? AND simulated = ? ORDER BY id DESC LIMIT 1`
      )
      .get(deviceId, simulated);

    const counts = db
      .prepare(
        `SELECT
           COUNT(*) AS total_readings,
           SUM(CASE WHEN system_status = 'NORMAL' THEN 1 ELSE 0 END) AS normal_readings
         FROM sensor_readings WHERE device_id = ? AND simulated = ?`
      )
      .get(deviceId, simulated);

    const incStats = db
      .prepare(
        `SELECT category, COUNT(*) AS count
         FROM incidents WHERE device_id = ? AND simulated = ?
         GROUP BY category`
      )
      .all(deviceId, simulated);

    const total = counts.total_readings || 0;
    const uptimePct = total > 0 ? Number((((counts.normal_readings || 0) / total) * 100).toFixed(2)) : null;

    res.json({
      device_id: deviceId,
      simulated: Boolean(simulated),
      cumulative_inlet_l: latest?.cumulative_inlet_l ?? 0,
      cumulative_outlet_l: latest?.cumulative_outlet_l ?? 0,
      estimated_unaccounted_l: latest?.est_unaccounted_l ?? 0,
      estimated_saved_l: latest?.est_saved_l ?? null,
      total_readings: total,
      normal_operation_pct: uptimePct,
      incident_frequency: incStats,
      last_reading_at: latest?.timestamp ?? null,
    });
  });

  const bucketAnalytics = (formatStr) => (req, res) => {
    const simulated = req.query.simulated !== undefined ? Number(req.query.simulated) : 0;
    const deviceId = String(req.query.device_id || 'FLOWBALANCE_01');
    const rows = db
      .prepare(
        `SELECT
           strftime(?, timestamp) AS bucket,
           COUNT(*) AS samples,
           ROUND(AVG(inlet_flow), 2) AS avg_inlet_lpm,
           ROUND(AVG(outlet_flow), 2) AS avg_outlet_lpm,
           ROUND(AVG(flow_imbalance), 2) AS avg_imbalance_lpm,
           ROUND(MAX(est_unaccounted_l) - MIN(est_unaccounted_l), 3) AS unaccounted_delta_l
         FROM sensor_readings
         WHERE device_id = ? AND simulated = ? AND raw_valid = 1
         GROUP BY bucket
         ORDER BY bucket DESC
         LIMIT 30`
      )
      .all(formatStr, deviceId, simulated)
      .reverse();

    res.json({ device_id: deviceId, simulated: Boolean(simulated), buckets: rows });
  };

  router.get('/analytics/hourly', bucketAnalytics('%Y-%m-%d %H:00'));
  router.get('/analytics/daily', bucketAnalytics('%Y-%m-%d'));
  router.get('/analytics/weekly', bucketAnalytics('%Y-W%W'));

  // Maintenance Records
  router.get('/maintenance', (req, res) => {
    const deviceId = req.query.device_id ? String(req.query.device_id) : null;
    const rows = deviceId
      ? db
          .prepare('SELECT * FROM maintenance_records WHERE device_id = ? ORDER BY created_at DESC')
          .all(deviceId)
      : db.prepare('SELECT * FROM maintenance_records ORDER BY created_at DESC').all();
    res.json({ records: rows });
  });

  router.post(
    '/maintenance',
    authenticateToken(db),
    requireRole('ADMIN', 'OPERATOR'),
    (req, res) => {
      const {
        device_id = 'FLOWBALANCE_01',
        technician,
        component,
        action,
        notes = '',
        status = 'COMPLETED',
      } = req.body || {};

      if (typeof technician !== 'string' || !technician.trim()) {
        return res.status(400).json({ error: 'Technician name is required.', code: 'INVALID_TECH' });
      }
      if (typeof component !== 'string' || !component.trim() || typeof action !== 'string' || !action.trim()) {
        return res.status(400).json({ error: 'Component and action are required.', code: 'INVALID_INPUT' });
      }
      if (!['PENDING', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
        return res.status(400).json({ error: 'Invalid maintenance status.', code: 'INVALID_STATUS' });
      }

      const id = `MNT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO maintenance_records (id, device_id, technician, component, action, notes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(id, device_id, technician.trim(), component.trim(), action.trim(), String(notes).trim(), status, now);

      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'MAINTENANCE_RECORDED',
        resource: `maintenance/${id}`,
        details: `${component.trim()}: ${action.trim()}`,
        ipAddress: req.ip,
      });

      const created = db.prepare('SELECT * FROM maintenance_records WHERE id = ?').get(id);
      res.status(201).json({ record: created });
    }
  );

  // Admin Audit Logs
  router.get('/audit-logs', authenticateToken(db), requireRole('ADMIN'), (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
    const logs = db
      .prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?')
      .all(limit);
    res.json({ logs });
  });

  return { router, updateIncidentStatusHandler };
}
