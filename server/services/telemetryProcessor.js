/**
 * Backend Telemetry Processor & Incident Engine.
 * Enforces strict engineering math, duplicate/sequence detection, persistence windows,
 * missing-sensor handling (never treats missing readings as 0), and SQLite persistence.
 */

const VALID_VALVE_COMMANDS = new Set(['OPEN', 'CLOSE_COMMAND_ISSUED', 'CLOSE', 'FAULT']);
const VALID_SENSOR_STATUSES = new Set(['OK', 'FAULT', 'DISCONNECTED', 'INCONSISTENT']);
const VALID_SYSTEM_STATUSES = new Set([
  'NORMAL',
  'POSSIBLE_LEAK',
  'SUSPECTED_BURST',
  'SENSOR_FAULT',
  'COMM_FAILURE',
]);

export function parseAndValidateRawFrame(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Payload is not a JSON object' };
  }

  const deviceId =
    typeof raw.device_id === 'string' && /^[A-Za-z0-9_-]{2,40}$/.test(raw.device_id.trim())
      ? raw.device_id.trim()
      : null;
  if (!deviceId) {
    return { valid: false, error: 'Missing or invalid device_id' };
  }

  if (typeof raw.timestamp !== 'string' || Number.isNaN(Date.parse(raw.timestamp))) {
    return { valid: false, error: 'Missing or invalid ISO-8601 timestamp' };
  }
  const timestampIso = new Date(raw.timestamp).toISOString();

  let seq = null;
  if (raw.seq !== undefined && raw.seq !== null) {
    const parsedSeq = Number(raw.seq);
    if (!Number.isInteger(parsedSeq) || parsedSeq < 0) {
      return { valid: false, error: 'Invalid sequence number (seq must be non-negative integer)' };
    }
    seq = parsedSeq;
  }

  const inletStatus = String(raw.sensor_inlet_status || 'OK').toUpperCase();
  const outletStatus = String(raw.sensor_outlet_status || 'OK').toUpperCase();
  if (!VALID_SENSOR_STATUSES.has(inletStatus) || !VALID_SENSOR_STATUSES.has(outletStatus)) {
    return { valid: false, error: 'Unsupported sensor status flag' };
  }

  // Missing readings may arrive as null/undefined when sensor is disconnected
  const rawInlet = raw.inlet_flow;
  const rawOutlet = raw.outlet_flow;
  const inletFreq = raw.inlet_freq_hz;
  const outletFreq = raw.outlet_freq_hz;

  const hasInlet =
    rawInlet !== null && rawInlet !== undefined && Number.isFinite(Number(rawInlet));
  const hasOutlet =
    rawOutlet !== null && rawOutlet !== undefined && Number.isFinite(Number(rawOutlet));
  const hasInletFreq =
    inletFreq !== null && inletFreq !== undefined && Number.isFinite(Number(inletFreq));
  const hasOutletFreq =
    outletFreq !== null && outletFreq !== undefined && Number.isFinite(Number(outletFreq));

  if (hasInlet && (Number(rawInlet) < 0 || Number(rawInlet) > 500)) {
    return { valid: false, error: 'inlet_flow out of valid range [0, 500]' };
  }
  if (hasOutlet && (Number(rawOutlet) < 0 || Number(rawOutlet) > 500)) {
    return { valid: false, error: 'outlet_flow out of valid range [0, 500]' };
  }
  if (!hasInlet && !hasInletFreq && inletStatus === 'OK') {
    return { valid: false, error: 'Missing inlet reading while sensor_inlet_status is OK' };
  }
  if (!hasOutlet && !hasOutletFreq && outletStatus === 'OK') {
    return { valid: false, error: 'Missing outlet reading while sensor_outlet_status is OK' };
  }

  const rawValve = String(raw.valve_command || 'OPEN').toUpperCase();
  const valveCommand = rawValve === 'CLOSE' ? 'CLOSE_COMMAND_ISSUED' : rawValve;
  if (!VALID_VALVE_COMMANDS.has(valveCommand)) {
    return { valid: false, error: `Unsupported valve_command: ${rawValve}` };
  }

  const reportedStatus = raw.system_status
    ? String(raw.system_status).toUpperCase()
    : null;
  if (reportedStatus && !VALID_SYSTEM_STATUSES.has(reportedStatus)) {
    return { valid: false, error: `Unsupported system_status: ${reportedStatus}` };
  }

  return {
    valid: true,
    frame: {
      device_id: deviceId,
      timestamp: timestampIso,
      seq,
      inlet_flow: hasInlet ? Number(rawInlet) : null,
      outlet_flow: hasOutlet ? Number(rawOutlet) : null,
      inlet_freq_hz: hasInletFreq ? Number(inletFreq) : null,
      outlet_freq_hz: hasOutletFreq ? Number(outletFreq) : null,
      sensor_inlet_status: inletStatus,
      sensor_outlet_status: outletStatus,
      valve_command: valveCommand,
      reported_status: reportedStatus,
      simulated: Boolean(raw.simulated),
    },
  };
}

export class TelemetryProcessor {
  constructor(db, io) {
    this.db = db;
    this.io = io;
    this.deviceAccumulators = new Map();
    this.persistenceTrackers = new Map();
    this.autoShutOffHandler = null;
  }

  setAutoShutOffHandler(handler) {
    this.autoShutOffHandler = handler;
  }

  getOrCreateAccumulator(deviceId) {
    if (!this.deviceAccumulators.has(deviceId)) {
      const lastRow = this.db
        .prepare(
          `SELECT cumulative_inlet_l, cumulative_outlet_l, est_unaccounted_l, est_saved_l, timestamp
           FROM sensor_readings WHERE device_id = ? ORDER BY id DESC LIMIT 1`
        )
        .get(deviceId);

      this.deviceAccumulators.set(deviceId, {
        cumulativeInletL: lastRow?.cumulative_inlet_l ?? 0,
        cumulativeOutletL: lastRow?.cumulative_outlet_l ?? 0,
        estUnaccountedL: lastRow?.est_unaccounted_l ?? 0,
        estSavedL: lastRow?.est_saved_l ?? 0,
        lastTimestampMs: lastRow ? Date.parse(lastRow.timestamp) : null,
      });
    }
    return this.deviceAccumulators.get(deviceId);
  }

  ensureDeviceExists(deviceId) {
    const existing = this.db.prepare('SELECT * FROM devices WHERE device_id = ?').get(deviceId);
    if (existing) return existing;

    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO devices (id, device_id, facility_id, name, firmware_version, status, created_at)
         VALUES (?, ?, 'fac-main', ?, 'esp32-auto', 'ONLINE', ?)`
      )
      .run(`dev-${deviceId.toLowerCase()}`, deviceId, `ESP32 Node ${deviceId}`, now);
    return this.db.prepare('SELECT * FROM devices WHERE device_id = ?').get(deviceId);
  }

  processFrame(raw, { isLiveSource = false } = {}) {
    const parsed = parseAndValidateRawFrame(raw);
    if (!parsed.valid) {
      return { accepted: false, error: parsed.error };
    }

    const f = parsed.frame;
    const device = this.ensureDeviceExists(f.device_id);
    const nowIso = new Date().toISOString();

    // Duplicate & out-of-order sequence check for live telemetry
    if (isLiveSource && f.seq !== null) {
      const dup = this.db
        .prepare('SELECT id FROM sensor_readings WHERE device_id = ? AND seq = ? AND timestamp = ?')
        .get(f.device_id, f.seq, f.timestamp);
      if (dup || (device.last_seq !== null && f.seq <= device.last_seq)) {
        return {
          accepted: false,
          duplicate: true,
          error: `Duplicate or stale sequence number seq=${f.seq} (last_seq=${device.last_seq})`,
        };
      }
    }

    // Calibrate frequency readings if raw Hz provided, else use calibrated L/min
    const inletFlow =
      f.sensor_inlet_status !== 'OK'
        ? null
        : f.inlet_freq_hz !== null
        ? Number((f.inlet_freq_hz / device.inlet_cal_factor).toFixed(2))
        : f.inlet_flow !== null
        ? Number(f.inlet_flow.toFixed(2))
        : null;

    const outletFlow =
      f.sensor_outlet_status !== 'OK'
        ? null
        : f.outlet_freq_hz !== null
        ? Number((f.outlet_freq_hz / device.outlet_cal_factor).toFixed(2))
        : f.outlet_flow !== null
        ? Number(f.outlet_flow.toFixed(2))
        : null;

    const sensorFault =
      f.sensor_inlet_status !== 'OK' ||
      f.sensor_outlet_status !== 'OK' ||
      inletFlow === null ||
      outletFlow === null;

    const flowImbalance =
      !sensorFault && inletFlow !== null && outletFlow !== null
        ? Number((inletFlow - outletFlow).toFixed(2))
        : null;

    const pctImbalance =
      !sensorFault && flowImbalance !== null && inletFlow > 0.1
        ? Number(((flowImbalance / inletFlow) * 100).toFixed(2))
        : null;

    const lossRate =
      !sensorFault && flowImbalance !== null
        ? Number(Math.max(0, flowImbalance).toFixed(2))
        : 0;

    // Integrate volumes safely over actual elapsed dt
    const acc = this.getOrCreateAccumulator(f.device_id);
    const frameMs = Date.parse(f.timestamp);
    let dtMinutes = 0;
    if (acc.lastTimestampMs !== null && frameMs > acc.lastTimestampMs) {
      // Cap single integration step at 1 minute to prevent giant spikes after outages
      dtMinutes = Math.min(1, (frameMs - acc.lastTimestampMs) / 60000);
    } else if (!isLiveSource) {
      dtMinutes = 1 / 60;
    }
    acc.lastTimestampMs = frameMs;

    if (inletFlow !== null) acc.cumulativeInletL += inletFlow * dtMinutes;
    if (outletFlow !== null) acc.cumulativeOutletL += outletFlow * dtMinutes;
    if (!sensorFault) acc.estUnaccountedL += lossRate * dtMinutes;

    // Persistence-window classification
    const systemStatus = this.classifyStatus({
      device,
      f,
      sensorFault,
      flowImbalance,
      frameMs,
    });

    // Update device health & sequence
    if (isLiveSource) {
      this.db
        .prepare(
          `UPDATE devices SET status = 'ONLINE', last_seen_at = ?, last_seq = COALESCE(?, last_seq)
           WHERE device_id = ?`
        )
        .run(nowIso, f.seq, f.device_id);
    }

    const simulatedFlag = isLiveSource ? 0 : f.simulated ? 1 : 0;

    // Persist reading (never write fake 0 for null/missing sensors)
    try {
      this.db
        .prepare(
          `INSERT INTO sensor_readings (
            device_id, seq, timestamp, received_at, inlet_flow, outlet_flow,
            flow_imbalance, pct_imbalance, cumulative_inlet_l, cumulative_outlet_l,
            est_unaccounted_l, est_saved_l, inlet_status, outlet_status,
            system_status, valve_command, simulated, raw_valid
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
        )
        .run(
          f.device_id,
          f.seq,
          f.timestamp,
          nowIso,
          inletFlow,
          outletFlow,
          flowImbalance,
          pctImbalance,
          Number(acc.cumulativeInletL.toFixed(3)),
          Number(acc.cumulativeOutletL.toFixed(3)),
          Number(acc.estUnaccountedL.toFixed(3)),
          Number(acc.estSavedL.toFixed(3)),
          f.sensor_inlet_status,
          f.sensor_outlet_status,
          systemStatus,
          f.valve_command,
          simulatedFlag
        );
    } catch (err) {
      if (String(err.message).includes('UNIQUE constraint')) {
        return { accepted: false, duplicate: true, error: 'Duplicate reading ignored' };
      }
      throw err;
    }

    const normalized = {
      device_id: f.device_id,
      seq: f.seq,
      timestamp: f.timestamp,
      inlet_flow: inletFlow ?? 0,
      outlet_flow: outletFlow ?? 0,
      raw_inlet_flow: inletFlow,
      raw_outlet_flow: outletFlow,
      flow_difference: flowImbalance ?? 0,
      pct_imbalance: pctImbalance,
      water_loss_rate: lossRate,
      cumulative_inlet_volume: Number(acc.cumulativeInletL.toFixed(2)),
      cumulative_outlet_volume: Number(acc.cumulativeOutletL.toFixed(2)),
      estimated_water_loss: Number(acc.estUnaccountedL.toFixed(3)),
      total_monitored_volume: Number(acc.cumulativeInletL.toFixed(2)),
      estimated_water_saved: Number(acc.estSavedL.toFixed(2)),
      system_status: systemStatus,
      valve_command: f.valve_command,
      valve_command_timestamp: raw.valve_command_timestamp || nowIso,
      valve_reason: raw.valve_reason || 'Live telemetry',
      physical_valve_verified: Boolean(device.has_valve_feedback) && Boolean(raw.physical_valve_verified),
      sensor_inlet_status: f.sensor_inlet_status,
      sensor_outlet_status: f.sensor_outlet_status,
      simulated: Boolean(simulatedFlag),
      stale: false,
    };

    this.evaluateAndPersistIncident(normalized);

    if (isLiveSource && typeof this.autoShutOffHandler === 'function') {
      const autoResult = this.autoShutOffHandler(normalized);
      if (autoResult?.applied) {
        normalized.valve_command = autoResult.valve_command;
        normalized.valve_command_timestamp = autoResult.timestamp;
        normalized.valve_reason = autoResult.reason;
      }
    }

    return { accepted: true, telemetry: normalized };
  }

  classifyStatus({ device, f, sensorFault, flowImbalance, frameMs }) {
    if (sensorFault) return 'SENSOR_FAULT';
    if (f.reported_status === 'COMM_FAILURE') return 'COMM_FAILURE';
    if (f.reported_status === 'SUSPECTED_BURST') return 'SUSPECTED_BURST';

    const tracker = this.persistenceTrackers.get(device.device_id) || {
      warnSinceMs: null,
      critSinceMs: null,
    };

    const persistMs = Math.max(1000, Number(device.persistence_sec) * 1000);

    if (flowImbalance !== null && flowImbalance >= device.burst_crit_lpm) {
      tracker.critSinceMs = tracker.critSinceMs ?? frameMs;
      tracker.warnSinceMs = tracker.warnSinceMs ?? frameMs;
      this.persistenceTrackers.set(device.device_id, tracker);
      if (frameMs - tracker.critSinceMs >= persistMs || !f.simulated) {
        // Note: In live ESP32 frames, if persistence window satisfied, escalate to SUSPECTED_BURST
        if (frameMs - tracker.critSinceMs >= persistMs) return 'SUSPECTED_BURST';
      }
      return f.reported_status || 'POSSIBLE_LEAK';
    }

    tracker.critSinceMs = null;

    if (flowImbalance !== null && flowImbalance >= device.leak_warn_lpm) {
      tracker.warnSinceMs = tracker.warnSinceMs ?? frameMs;
      this.persistenceTrackers.set(device.device_id, tracker);
      if (frameMs - tracker.warnSinceMs >= persistMs || f.reported_status === 'POSSIBLE_LEAK') {
        return 'POSSIBLE_LEAK';
      }
      return 'NORMAL';
    }

    tracker.warnSinceMs = null;
    this.persistenceTrackers.set(device.device_id, tracker);
    return f.reported_status || 'NORMAL';
  }

  evaluateAndPersistIncident(telemetry) {
    let category = null;
    let severity = 'WARNING';
    let recommendedAction = '';

    if (telemetry.system_status === 'POSSIBLE_LEAK') {
      category = 'POSSIBLE_LEAK';
      severity = 'WARNING';
      recommendedAction = `Water leak detected: ${telemetry.inlet_flow.toFixed(
        1
      )} L/min entering vs ${telemetry.outlet_flow.toFixed(
        1
      )} L/min leaving (${telemetry.flow_difference.toFixed(
        1
      )} L/min lost). Total water leaked: ${telemetry.estimated_water_loss.toFixed(
        2
      )} L. Please inspect visible pipes, joints, and taps.`;
    } else if (telemetry.system_status === 'SUSPECTED_BURST') {
      category = 'SUSPECTED_BURST';
      severity = 'CRITICAL';
      recommendedAction = `Critical pipe burst suspected (${telemetry.inlet_flow.toFixed(
        1
      )} L/min in vs ${telemetry.outlet_flow.toFixed(
        1
      )} L/min out). Automatic shut-off command issued to the main valve. Stay clear of wet electrical outlets and contact a plumber immediately.`;
    } else if (telemetry.system_status === 'SENSOR_FAULT') {
      category = 'SENSOR_DISCONNECTION';
      severity = 'WARNING';
      recommendedAction =
        'Flow sensor disconnected or reporting unreliable readings. Please check sensor wiring and power on the ESP32 unit.';
    } else if (telemetry.system_status === 'COMM_FAILURE') {
      category = 'COMMUNICATION_LOSS';
      severity = 'WARNING';
      recommendedAction =
        'Device Wi-Fi or MQTT connection lost. Local automatic burst protection remains active on the controller.';
    }

    if (!category) return null;

    const existing = this.db
      .prepare(
        `SELECT id FROM incidents WHERE device_id = ? AND category = ? AND status = 'ACTIVE'`
      )
      .get(telemetry.device_id, category);

    if (existing) {
      // Update duration & estimated unaccounted water on active incident
      this.db
        .prepare(
          `UPDATE incidents
           SET updated_at = ?, est_unaccounted_l = ?,
               duration_sec = CAST((julianday(?) - julianday(started_at)) * 86400 AS INTEGER)
           WHERE id = ?`
        )
        .run(new Date().toISOString(), telemetry.estimated_water_loss, new Date().toISOString(), existing.id);
      return null;
    }

    const now = new Date().toISOString();
    const id = `INC-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`;
    const zone = this.db
      .prepare('SELECT id FROM pipeline_zones WHERE device_id = ? LIMIT 1')
      .get(telemetry.device_id);

    this.db
      .prepare(
        `INSERT INTO incidents (
          id, device_id, zone_id, section, category, severity, status,
          started_at, updated_at, duration_sec, inlet_flow, outlet_flow,
          flow_imbalance, est_unaccounted_l, est_saved_l, recommended_action, simulated
        ) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, 0, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(
        id,
        telemetry.device_id,
        zone?.id || null,
        'Zone A — Kitchen Keep (Prototype Span)',
        category,
        severity,
        now,
        now,
        telemetry.raw_inlet_flow,
        telemetry.raw_outlet_flow,
        telemetry.raw_inlet_flow !== null && telemetry.raw_outlet_flow !== null
          ? telemetry.flow_difference
          : null,
        telemetry.estimated_water_loss,
        recommendedAction,
        telemetry.simulated ? 1 : 0
      );

    this.db
      .prepare(
        `INSERT INTO incident_events (incident_id, event_type, actor, note, created_at)
         VALUES (?, 'CREATED', 'telemetry_processor', ?, ?)`
      )
      .run(id, recommendedAction, now);

    const alertDto = {
      id,
      category,
      severity,
      timestamp: now,
      section: 'Zone A — Kitchen Keep (Prototype Span)',
      inlet_flow: telemetry.inlet_flow,
      outlet_flow: telemetry.outlet_flow,
      flow_imbalance: telemetry.flow_difference,
      estimated_water_loss: telemetry.estimated_water_loss,
      recommended_action: recommendedAction,
      status: 'ACTIVE',
      simulated: telemetry.simulated,
    };

    this.io?.emit('alert:new', alertDto);
    return alertDto;
  }

  createAutoShutOffAlert(telemetry, { reason, hardwareTransmitted = false, simulated = false }) {
    const now = new Date().toISOString();
    const existing = this.db
      .prepare(
        `SELECT id FROM incidents WHERE device_id = ? AND category = 'AUTO_VALVE_SHUTOFF' AND status = 'ACTIVE'`
      )
      .get(telemetry.device_id);

    if (existing) {
      return null;
    }

    const id = `INC-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`;
    const zone = this.db
      .prepare('SELECT id FROM pipeline_zones WHERE device_id = ? LIMIT 1')
      .get(telemetry.device_id);

    const severity = 'CRITICAL';
    const message = simulated
      ? `Automatic Shut-Off Activated (Demo): ${reason} Total water leaked reached ${telemetry.estimated_water_loss.toFixed(
          2
        )} L. Main valve closed in simulation — inspect pipes before reopening.`
      : hardwareTransmitted
      ? `Automatic Shut-Off Activated: ${reason} Total water leaked reached ${telemetry.estimated_water_loss.toFixed(
          2
        )} L. App issued CLOSE command to the main valve (physical closure NOT VERIFIED without feedback sensor).`
      : `Automatic Shut-Off Attempted — Manual Action Needed: ${reason} Total water leaked reached ${telemetry.estimated_water_loss.toFixed(
          2
        )} L, but MQTT hardware delivery failed. Turn off your main water valve manually!`;

    this.db
      .prepare(
        `INSERT INTO incidents (
          id, device_id, zone_id, section, category, severity, status,
          started_at, updated_at, duration_sec, inlet_flow, outlet_flow,
          flow_imbalance, est_unaccounted_l, est_saved_l, recommended_action, simulated
        ) VALUES (?, ?, ?, ?, 'AUTO_VALVE_SHUTOFF', ?, 'ACTIVE', ?, ?, 0, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(
        id,
        telemetry.device_id,
        zone?.id || null,
        'Zone A — Kitchen Keep (Prototype Span)',
        severity,
        now,
        now,
        telemetry.inlet_flow,
        telemetry.outlet_flow,
        telemetry.flow_difference,
        telemetry.estimated_water_loss,
        message,
        simulated ? 1 : 0
      );

    this.db
      .prepare(
        `INSERT INTO incident_events (incident_id, event_type, actor, note, created_at)
         VALUES (?, 'AUTO_SHUTOFF', 'app_auto_guard', ?, ?)`
      )
      .run(id, message, now);

    const alertDto = {
      id,
      category: 'AUTO_VALVE_SHUTOFF',
      severity,
      timestamp: now,
      section: 'Zone A — Kitchen Keep (Prototype Span)',
      inlet_flow: telemetry.inlet_flow,
      outlet_flow: telemetry.outlet_flow,
      flow_imbalance: telemetry.flow_difference,
      estimated_water_loss: telemetry.estimated_water_loss,
      recommended_action: message,
      status: 'ACTIVE',
      simulated: Boolean(simulated),
    };

    this.io?.emit('alert:new', alertDto);
    this.io?.emit('valve:auto_shutoff', {
      device_id: telemetry.device_id,
      reason,
      message,
      hardwareTransmitted,
      simulated: Boolean(simulated),
      timestamp: now,
    });
    return alertDto;
  }

  markStaleDevices(staleMs, currentMode) {
    if (currentMode !== 'LIVE') return;
    const cutoffIso = new Date(Date.now() - staleMs).toISOString();
    const staleDevices = this.db
      .prepare(
        `SELECT device_id, last_seen_at FROM devices
         WHERE status = 'ONLINE' AND last_seen_at IS NOT NULL AND last_seen_at < ?`
      )
      .all(cutoffIso);

    for (const d of staleDevices) {
      this.db
        .prepare(`UPDATE devices SET status = 'OFFLINE' WHERE device_id = ?`)
        .run(d.device_id);

      const offlineFrame = {
        device_id: d.device_id,
        timestamp: d.last_seen_at,
        inlet_flow: 0,
        outlet_flow: 0,
        raw_inlet_flow: null,
        raw_outlet_flow: null,
        flow_difference: 0,
        water_loss_rate: 0,
        estimated_water_loss: this.getOrCreateAccumulator(d.device_id).estUnaccountedL,
        total_monitored_volume: this.getOrCreateAccumulator(d.device_id).cumulativeInletL,
        estimated_water_saved: this.getOrCreateAccumulator(d.device_id).estSavedL,
        system_status: 'COMM_FAILURE',
        valve_command: 'OPEN',
        valve_command_timestamp: d.last_seen_at,
        valve_reason: 'Device heartbeat timed out',
        physical_valve_verified: false,
        sensor_inlet_status: 'OK',
        sensor_outlet_status: 'OK',
        simulated: false,
        stale: true,
      };
      this.evaluateAndPersistIncident(offlineFrame);
      this.io?.emit('telemetry:update', offlineFrame);
      this.io?.emit('device:offline', { device_id: d.device_id, last_seen_at: d.last_seen_at });
    }
  }
}
