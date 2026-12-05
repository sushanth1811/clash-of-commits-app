import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { MIGRATIONS } from './migrations.js';

export function initDatabase(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);

  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  // Ensure migration table exists first
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const checkStmt = db.prepare('SELECT version FROM schema_migrations WHERE version = ?');
  const markStmt = db.prepare(
    'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)'
  );

  for (const m of MIGRATIONS) {
    const existing = checkStmt.get(m.version);
    if (!existing) {
      db.exec('BEGIN;');
      try {
        db.exec(m.sql);
        markStmt.run(m.version, m.name, new Date().toISOString());
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }
  }

  seedDefaults(db);
  return db;
}

function seedDefaults(db) {
  const now = new Date().toISOString();

  const fac = db.prepare('SELECT id FROM facilities WHERE id = ?').get('fac-main');
  if (!fac) {
    db.prepare(
      'INSERT INTO facilities (id, name, location, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run('fac-main', 'Pipeline Kingdom Keep', 'Prototype Bench / Main Facility', now, now);
  }

  const dev = db.prepare('SELECT device_id FROM devices WHERE device_id = ?').get('FLOWBALANCE_01');
  if (!dev) {
    db.prepare(
      `INSERT INTO devices (
        id, device_id, facility_id, name, firmware_version, status,
        inlet_cal_factor, outlet_cal_factor, leak_warn_lpm, burst_crit_lpm,
        persistence_sec, has_valve_feedback, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'dev-01',
      'FLOWBALANCE_01',
      'fac-main',
      'Primary ESP32-WROOM Dual-Flow Node',
      'esp32-yf-s201-v1',
      'OFFLINE',
      7.5,
      7.5,
      1.5,
      6.0,
      5,
      0,
      now
    );
  }

  const zoneCount = db.prepare('SELECT COUNT(*) as cnt FROM pipeline_zones').get().cnt;
  if (zoneCount === 0) {
    const insertZone = db.prepare(
      `INSERT INTO pipeline_zones (id, facility_id, code, name, district_title, device_id, is_simulated, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertZone.run(
      'zone-a',
      'fac-main',
      'ZONE A',
      'Kitchen Supply Line',
      'Kitchen Keep',
      'FLOWBALANCE_01',
      0,
      'Primary monitored section — links to physical ESP32-WROOM dual-sensor prototype.'
    );
    insertZone.run(
      'zone-b',
      'fac-main',
      'ZONE B',
      'Bathroom Riser',
      'Bathhouse District',
      null,
      1,
      'Simulated secondary branch for multi-zone layout demonstration.'
    );
    insertZone.run(
      'zone-c',
      'fac-main',
      'ZONE C',
      'Terrace & Overhead Feed',
      'Terrace Aqueduct',
      null,
      1,
      'Simulated overhead distribution line (dedicated ESP32 node required for physical monitoring).'
    );
    insertZone.run(
      'zone-d',
      'fac-main',
      'ZONE D',
      'Utility & Laundry Room',
      'Utility Mill',
      null,
      1,
      'Simulated utility branch (dedicated ESP32 node required for physical monitoring).'
    );
  }

  const contactCount = db.prepare('SELECT COUNT(*) as cnt FROM emergency_contacts').get().cnt;
  if (contactCount === 0) {
    const insertContact = db.prepare(
      `INSERT INTO emergency_contacts (id, facility_id, role, name, phone, email, priority, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    // Never invent contact names or phone numbers — initialize empty admin-configurable slots
    insertContact.run('c-maint', 'fac-main', 'Building Maintenance Contact', '', '', '', 'PRIMARY', now);
    insertContact.run('c-mgr', 'fac-main', 'Building Manager', '', '', '', 'SECONDARY', now);
    insertContact.run('c-plumber', 'fac-main', 'Preferred Plumber', '', '', '', 'PRIMARY', now);
    insertContact.run('c-elec', 'fac-main', 'Emergency Electrician', '', '', '', 'SECONDARY', now);
    insertContact.run('c-backup', 'fac-main', 'Backup Maintenance Contact', '', '', '', 'SECONDARY', now);
  }

  const modeCfg = db.prepare('SELECT value FROM system_config WHERE key = ?').get('operating_mode');
  if (!modeCfg) {
    db.prepare('INSERT INTO system_config (key, value, updated_at) VALUES (?, ?, ?)').run(
      'operating_mode',
      'DEMO',
      now
    );
  }

  const settingsCfg = db.prepare('SELECT value FROM system_config WHERE key = ?').get('ui_settings');
  if (!settingsCfg) {
    db.prepare('INSERT INTO system_config (key, value, updated_at) VALUES (?, ?, ?)').run(
      'ui_settings',
      JSON.stringify({
        soundAlertsEnabled: true,
        desktopNotificationsEnabled: false,
        reducedMotion: false,
      }),
      now
    );
  }
}
