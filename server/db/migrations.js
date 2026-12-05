export const MIGRATIONS = [
  {
    version: 1,
    name: 'initial_flowbalance_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('ADMIN', 'OPERATOR')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        last_login_at TEXT
      );

      CREATE TABLE IF NOT EXISTS facilities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL UNIQUE,
        facility_id TEXT NOT NULL,
        name TEXT NOT NULL,
        firmware_version TEXT NOT NULL DEFAULT 'unknown',
        status TEXT NOT NULL DEFAULT 'OFFLINE' CHECK (status IN ('ONLINE', 'OFFLINE', 'STALE')),
        last_seen_at TEXT,
        last_seq INTEGER,
        inlet_cal_factor REAL NOT NULL DEFAULT 7.5 CHECK (inlet_cal_factor > 0),
        outlet_cal_factor REAL NOT NULL DEFAULT 7.5 CHECK (outlet_cal_factor > 0),
        leak_warn_lpm REAL NOT NULL DEFAULT 1.5 CHECK (leak_warn_lpm > 0),
        burst_crit_lpm REAL NOT NULL DEFAULT 6.0 CHECK (burst_crit_lpm > 0),
        persistence_sec INTEGER NOT NULL DEFAULT 5 CHECK (persistence_sec >= 1),
        has_valve_feedback INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS pipeline_zones (
        id TEXT PRIMARY KEY,
        facility_id TEXT NOT NULL,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        district_title TEXT NOT NULL,
        device_id TEXT,
        is_simulated INTEGER NOT NULL DEFAULT 1,
        description TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS sensor_readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT NOT NULL,
        seq INTEGER,
        timestamp TEXT NOT NULL,
        received_at TEXT NOT NULL,
        inlet_flow REAL,
        outlet_flow REAL,
        flow_imbalance REAL,
        pct_imbalance REAL,
        cumulative_inlet_l REAL NOT NULL DEFAULT 0,
        cumulative_outlet_l REAL NOT NULL DEFAULT 0,
        est_unaccounted_l REAL NOT NULL DEFAULT 0,
        est_saved_l REAL NOT NULL DEFAULT 0,
        inlet_status TEXT NOT NULL,
        outlet_status TEXT NOT NULL,
        system_status TEXT NOT NULL,
        valve_command TEXT NOT NULL,
        simulated INTEGER NOT NULL DEFAULT 0,
        raw_valid INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_readings_device_ts
        ON sensor_readings(device_id, timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_readings_sim_ts
        ON sensor_readings(simulated, timestamp DESC);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_readings_dedup
        ON sensor_readings(device_id, seq, timestamp)
        WHERE seq IS NOT NULL;

      CREATE TABLE IF NOT EXISTS incidents (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        zone_id TEXT,
        section TEXT NOT NULL,
        category TEXT NOT NULL,
        severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
        status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED')),
        started_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        resolved_at TEXT,
        duration_sec INTEGER NOT NULL DEFAULT 0,
        inlet_flow REAL,
        outlet_flow REAL,
        flow_imbalance REAL,
        est_unaccounted_l REAL NOT NULL DEFAULT 0,
        est_saved_l REAL,
        recommended_action TEXT NOT NULL,
        simulated INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE,
        FOREIGN KEY (zone_id) REFERENCES pipeline_zones(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_incidents_status_started
        ON incidents(status, started_at DESC);

      CREATE TABLE IF NOT EXISTS incident_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        incident_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        actor TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_incident_events_inc
        ON incident_events(incident_id, created_at ASC);

      CREATE TABLE IF NOT EXISTS valve_commands (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        command_id TEXT NOT NULL UNIQUE,
        device_id TEXT NOT NULL,
        command TEXT NOT NULL CHECK (command IN ('OPEN', 'CLOSE_COMMAND_ISSUED')),
        reason TEXT NOT NULL,
        issued_by TEXT NOT NULL,
        issued_at TEXT NOT NULL,
        delivery_status TEXT NOT NULL CHECK (delivery_status IN ('SENT', 'BLOCKED_DEMO', 'FAILED')),
        ack_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (ack_status IN ('PENDING', 'ACKNOWLEDGED', 'NOT_APPLICABLE', 'TIMEOUT')),
        ack_at TEXT,
        ack_message TEXT,
        physical_state TEXT NOT NULL DEFAULT 'NOT_VERIFIED' CHECK (physical_state IN ('NOT_VERIFIED', 'VERIFIED_OPEN', 'VERIFIED_CLOSED')),
        simulated INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_valve_commands_device_ts
        ON valve_commands(device_id, issued_at DESC);

      CREATE TABLE IF NOT EXISTS device_acknowledgements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        command_id TEXT,
        device_id TEXT NOT NULL,
        ack_status TEXT NOT NULL,
        physical_state TEXT NOT NULL DEFAULT 'NOT_VERIFIED',
        raw_payload TEXT NOT NULL,
        received_at TEXT NOT NULL,
        FOREIGN KEY (command_id) REFERENCES valve_commands(command_id) ON DELETE SET NULL,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS maintenance_records (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        technician TEXT NOT NULL,
        component TEXT NOT NULL,
        action TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),
        created_at TEXT NOT NULL,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS emergency_contacts (
        id TEXT PRIMARY KEY,
        facility_id TEXT NOT NULL,
        role TEXT NOT NULL,
        name TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL CHECK (priority IN ('PRIMARY', 'SECONDARY')),
        updated_at TEXT NOT NULL,
        FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        username TEXT NOT NULL DEFAULT 'system',
        action TEXT NOT NULL,
        resource TEXT NOT NULL,
        details TEXT NOT NULL DEFAULT '',
        ip_address TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_audit_created
        ON audit_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS system_config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
];
