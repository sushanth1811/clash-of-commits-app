# FlowBalance — Pipeline Kingdom (Full-Stack IoT Platform)

**Tagline:** *Defend Every Drop.*

FlowBalance is an ESP32-based water leakage detection, autonomous pipeline isolation, and gamified monitoring platform combining a **Pipeline Kingdom** React/Vite frontend with a **Node.js + Express + Socket.IO + MQTT + SQLite** backend.

---

## 1. Backend Architecture

```
+-----------------------+          MQTT (TLS/Auth)          +----------------------------+
|   ESP32-WROOM-32      |  flowbalance/{id}/telemetry  ---> |     server/mqttClient.js   |
|  - Inlet YF-S201      |  flowbalance/{id}/status     ---> |  (5-topic wildcard bridge) |
|  - Outlet YF-S201     |  flowbalance/{id}/alerts     ---> +-------------+--------------+
|  - 12V NC Solenoid    |  flowbalance/{id}/command_ack -->               |
|  - Local Safety Loop  |  <-- flowbalance/{id}/commands                  v
+-----------------------+                                   +----------------------------+
                                                            | TelemetryProcessor         |
+-----------------------+       HTTP REST + Socket.IO       | - Calibrated L/min math    |
| Pipeline Kingdom UI   | <-------------------------------> | - Seq & duplicate filter   |
| (React + Vite + TS)   |   JWT Bearer Auth + Rate Limit    | - Persistence window       |
+-----------------------+                                   | - Stale device watchdog    |
                                                            +-------------+--------------+
                                                                          |
                                                                          v
                                                            +----------------------------+
                                                            | SQLite (node:sqlite WAL)   |
                                                            | 12 relational tables       |
                                                            +----------------------------+
```

## 2. Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion, Lucide React, `socket.io-client`
- **Backend:** Node.js (`v26+` ESM), Express 4, Socket.IO 4, MQTT (`mqtt` 5)
- **Database:** Built-in `node:sqlite` (`DatabaseSync`) with WAL journaling & `PRAGMA foreign_keys = ON`
- **Security:** `node:crypto` (`scryptSync` per-user salted password hashing, `timingSafeEqual`, HMAC-SHA256 JWT tokens), sliding-window rate limiter, role-based access (`ADMIN`, `OPERATOR`), audit logging

## 3. Database Schema (`server/db/migrations.js`)

Persists to `DB_PATH` (default `./data/flowbalance.sqlite`) across restarts:

- `users` (`id`, `username`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `last_login_at`)
- `facilities` (`id`, `name`, `location`, `created_at`, `updated_at`)
- `devices` (`id`, `device_id`, `facility_id`, `name`, `firmware_version`, `status`, `last_seen_at`, `last_seq`, `inlet_cal_factor`, `outlet_cal_factor`, `leak_warn_lpm`, `burst_crit_lpm`, `persistence_sec`, `has_valve_feedback`, `created_at`)
- `pipeline_zones` (`id`, `facility_id`, `code`, `name`, `district_title`, `device_id`, `is_simulated`, `description`)
- `sensor_readings` (`id`, `device_id`, `seq`, `timestamp`, `received_at`, `inlet_flow`, `outlet_flow`, `flow_imbalance`, `pct_imbalance`, `cumulative_inlet_l`, `cumulative_outlet_l`, `est_unaccounted_l`, `est_saved_l`, `inlet_status`, `outlet_status`, `system_status`, `valve_command`, `simulated`, `raw_valid`)
- `incidents` & `incident_events` (persistent raid/incident records + full actor event timeline)
- `valve_commands` & `device_acknowledgements` (`command_id`, `delivery_status`, `ack_status`, `physical_state`)
- `maintenance_records`, `emergency_contacts`, `audit_logs`, `system_config`

## 4. MQTT Topic Architecture & ESP32 Payload

- `flowbalance/{device_id}/telemetry` *(ESP32 → Backend)*
- `flowbalance/{device_id}/status` *(ESP32 → Backend: `ONLINE`/`OFFLINE`)*
- `flowbalance/{device_id}/alerts` *(ESP32 → Backend: local safety triggers)*
- `flowbalance/{device_id}/commands` *(Backend → ESP32: `OPEN` / `CLOSE_COMMAND_ISSUED` with `command_id`)*
- `flowbalance/{device_id}/command_ack` *(ESP32 → Backend: acknowledges `command_id`)*

Example telemetry frame (either calibrated `inlet_flow`/`outlet_flow` in `L/min` or raw `inlet_freq_hz`/`outlet_freq_hz` in `Hz`; use `null` if a sensor is disconnected — never send fake `0`):

```json
{
  "device_id": "FLOWBALANCE_01",
  "seq": 42,
  "timestamp": "2026-12-04T12:00:00.000Z",
  "inlet_flow": 10.0,
  "outlet_flow": 9.8,
  "sensor_inlet_status": "OK",
  "sensor_outlet_status": "OK",
  "valve_command": "OPEN"
}
```

## 5. REST API Reference

- **Auth & Users**
  - `POST /api/auth/register` — `{ username, email, password }` → `201 { token, user }` (first user becomes `ADMIN`; subsequent become `OPERATOR`)
  - `POST /api/auth/login` — `{ identifier, password }` → `200 { token, user }` / `401`
  - `GET /api/auth/me` *(Auth)* — Current user profile
  - `GET /api/users` *(Admin)*, `PATCH /api/users/:id/role` *(Admin)*
- **Devices & Zones**
  - `GET /api/devices`, `GET /api/devices/:deviceId/status`, `GET /api/zones`
  - `POST /api/devices` *(Admin)*, `PATCH /api/devices/:deviceId` *(Auth)*
- **Telemetry**
  - `POST /api/telemetry/ingest` *(Auth)* — Authenticated HTTP fallback ingestion running identical validation & duplicate checks
  - `GET /api/telemetry/latest?device_id=FLOWBALANCE_01&simulated=0`
  - `GET /api/telemetry/history?device_id=FLOWBALANCE_01&from=...&to=...&limit=200`
- **Incidents & Analytics**
  - `GET /api/incidents`, `GET /api/incidents/:id/events`
  - `PATCH /api/incidents/:id` *(Auth)* — `{ status: "ACKNOWLEDGED" | "RESOLVED", note }`
  - `GET /api/analytics/summary`, `/api/analytics/hourly`, `/api/analytics/daily`, `/api/analytics/weekly`
- **Valve Control, Maintenance, Contacts, Settings & Audit**
  - `GET /api/valve/commands`, `POST /api/valve/command` *(Auth)*
  - `GET /api/maintenance`, `POST /api/maintenance` *(Auth)*
  - `PUT /api/contacts` *(Auth)*, `PUT /api/settings` *(Auth)*, `POST /api/mode` *(Auth)*
  - `GET /api/audit-logs` *(Admin)*, `GET /api/health`, `GET /api/state`
- **Demo Simulator (Isolated from LIVE hardware)**
  - `POST /api/demo/scenario`, `POST /api/demo/reset`

## 6. Installation & Local Development

1. Copy `.env.example` to `.env` and set `JWT_SECRET` (required in production) and optional MQTT broker settings.
2. Install dependencies:
   ```cmd
   npm install
   ```
   *(In Windows PowerShell if scripts are restricted, use `npm.cmd` instead of `npm`.)*
3. Run backend API + Vite dev server:
   ```cmd
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API & Socket.IO: `http://localhost:4000`
4. Run automated backend audit tests (15 cases) and production build:
   ```cmd
   npm run test:backend
   npm run build
   ```

## 7. Hardware Dependencies & Current Scope

- **No pressure sensor:** Detection is strictly dual-flow comparison (`inlet - outlet`).
- **No valve position feedback switch:** `physical_state` remains `NOT_VERIFIED` even after `command_ack` until limit-switch hardware is added and `has_valve_feedback = 1` is enabled on the device record.
- **Single sensor pair:** `Zone A` maps to the physical prototype; `Zones B–D` are simulated multi-zone examples.
- **External MQTT broker:** Set `MQTT_ENABLED=true` and configure `MQTT_BROKER_URL`, `MQTT_USERNAME`, and `MQTT_PASSWORD` in `.env` when connecting a live Mosquitto/EMQX/HiveMQ broker.
