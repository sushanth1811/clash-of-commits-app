# FlowBalance — Complete Project Source Code

Total source files included: **59**

## File Index

- `.env.example` (856 bytes)
- `.gitignore` (97 bytes)
- `index.html` (1197 bytes)
- `package.json` (1214 bytes)
- `postcss.config.js` (81 bytes)
- `public/icons/icon.svg` (1058 bytes)
- `public/manifest.webmanifest` (837 bytes)
- `public/sw.js` (2443 bytes)
- `README.md` (7609 bytes)
- `server/config.js` (2020 bytes)
- `server/db/database.js` (5127 bytes)
- `server/db/migrations.js` (8116 bytes)
- `server/index.js` (25886 bytes)
- `server/mockTelemetry.js` (7011 bytes)
- `server/mqttClient.js` (4518 bytes)
- `server/routes/authRoutes.js` (5529 bytes)
- `server/routes/deviceRoutes.js` (7436 bytes)
- `server/routes/incidentRoutes.js` (9063 bytes)
- `server/routes/valveRoutes.js` (5318 bytes)
- `server/security/auth.js` (4415 bytes)
- `server/services/telemetryProcessor.js` (22755 bytes)
- `server/tests/backend.test.mjs` (23398 bytes)
- `src/App.tsx` (3684 bytes)
- `src/components/app/HomeownerApp.tsx` (46636 bytes)
- `src/components/common/AuthModal.tsx` (7789 bytes)
- `src/components/common/DemoControlBar.tsx` (4264 bytes)
- `src/components/common/EmergencyBanner.tsx` (5372 bytes)
- `src/components/common/StatusBadge.tsx` (3229 bytes)
- `src/components/common/ToastContainer.tsx` (2121 bytes)
- `src/components/common/ValveReopenModal.tsx` (6043 bytes)
- `src/components/layout/Sidebar.tsx` (5480 bytes)
- `src/components/layout/TopBar.tsx` (13147 bytes)
- `src/components/village/BuildingInspectorModal.tsx` (19159 bytes)
- `src/components/village/isoMath.ts` (2243 bytes)
- `src/components/village/IsometricVillage.tsx` (33531 bytes)
- `src/components/village/VillageStructures.tsx` (32125 bytes)
- `src/components/village/WallSystem.tsx` (7039 bytes)
- `src/context/FlowBalanceContext.tsx` (49454 bytes)
- `src/data/emergencyGuides.ts` (11809 bytes)
- `src/data/hardwareInventory.ts` (6784 bytes)
- `src/index.css` (2088 bytes)
- `src/main.tsx` (230 bytes)
- `src/pages/AchievementsPage.tsx` (5780 bytes)
- `src/pages/AlertsPage.tsx` (12931 bytes)
- `src/pages/BattleLogPage.tsx` (5987 bytes)
- `src/pages/EmergencyAssistancePage.tsx` (20419 bytes)
- `src/pages/LiveMonitoringPage.tsx` (20471 bytes)
- `src/pages/MaintenancePage.tsx` (15473 bytes)
- `src/pages/OverviewPage.tsx` (6164 bytes)
- `src/pages/PipelineZonesPage.tsx` (10854 bytes)
- `src/pages/SettingsPage.tsx` (12263 bytes)
- `src/pages/ValveControlPage.tsx` (8897 bytes)
- `src/pages/WaterAnalyticsPage.tsx` (13682 bytes)
- `src/services/clientMockEngine.ts` (6582 bytes)
- `src/services/notificationService.ts` (3109 bytes)
- `src/types/flowbalance.ts` (4786 bytes)
- `tailwind.config.js` (1237 bytes)
- `tsconfig.json` (509 bytes)
- `vite.config.ts` (389 bytes)

---

## `.env.example`

```text
# FlowBalance Backend & MQTT Configuration
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development

# SQLite Database Path (persists across restarts)
DB_PATH=./data/flowbalance.sqlite

# Security & Authentication (set a strong 32+ char secret in production)
JWT_SECRET=
JWT_EXPIRES_SEC=43200
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=120
AUTH_RATE_LIMIT_MAX=20

# Optional initial admin bootstrap (leave empty to register first admin via /api/auth/register)
BOOTSTRAP_ADMIN_USER=
BOOTSTRAP_ADMIN_EMAIL=
BOOTSTRAP_ADMIN_PASSWORD=

# MQTT Broker Configuration (kept strictly on backend; never exposed to browser)
MQTT_ENABLED=false
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_USERNAME=
MQTT_PASSWORD=
MQTT_DEVICE_ID=FLOWBALANCE_01
MQTT_TLS_REJECT_UNAUTHORIZED=true

# Telemetry staleness threshold in milliseconds
TELEMETRY_STALE_MS=10000
```

---

## `.gitignore`

```text
node_modules/
dist/
data/
.env
*.sqlite
*.sqlite-shm
*.sqlite-wal
tsconfig.tsbuildinfo
.DS_Store
```

---

## `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#4E331B" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="FlowBalance" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" type="image/svg+xml" href="/icons/icon.svg" />
    <link rel="apple-touch-icon" href="/icons/icon-192.png" />
    <title>FlowBalance — Smart Water Guard App</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## `package.json`

```json
{
  "name": "flowbalance",
  "version": "1.0.0",
  "private": true,
  "description": "FlowBalance - Intelligent Water Leakage Detection & Autonomous Pipeline Protection",
  "type": "module",
  "scripts": {
    "dev": "concurrently -n API,WEB -c cyan,green \"node server/index.js\" \"vite\"",
    "dev:client": "vite",
    "dev:server": "node server/index.js",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "start": "node server/index.js",
    "test:backend": "node server/tests/backend.test.mjs"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "framer-motion": "^11.15.0",
    "lucide-react": "^0.468.0",
    "mqtt": "^5.10.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "recharts": "^2.15.0",
    "socket.io": "^4.8.1",
    "socket.io-client": "^4.8.1"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "concurrently": "^9.1.0",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.7.2",
    "vite": "^6.0.0"
  }
}
```

---

## `postcss.config.js`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

---

## `public/icons/icon.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0F766E" />
      <stop offset="100%" stop-color="#0C4A6E" />
    </linearGradient>
    <linearGradient id="drop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7DD3FC" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)" />
  <path
    d="M256 76 L402 136 V248 C402 340 340 408 256 440 C172 408 110 340 110 248 V136 Z"
    fill="#0F172A"
    fill-opacity="0.35"
    stroke="#F5C542"
    stroke-width="18"
    stroke-linejoin="round"
  />
  <path
    d="M256 142 C256 142 332 232 332 292 C332 335 298 370 256 370 C214 370 180 335 180 292 C180 232 256 142 256 142 Z"
    fill="url(#drop)"
    stroke="#FFFFFF"
    stroke-width="12"
  />
  <path
    d="M224 282 C224 306 238 326 258 332"
    fill="none"
    stroke="#E0F2FE"
    stroke-width="12"
    stroke-linecap="round"
  />
</svg>
```

---

## `public/manifest.webmanifest`

```json
{
  "name": "FlowBalance — Smart Water Guard",
  "short_name": "FlowBalance",
  "description": "Smart home & building water leak detection, live flow monitoring, automatic shut-off valve control, and instant leak alerts.",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#213B18",
  "theme_color": "#4E331B",
  "categories": ["utilities", "lifestyle"],
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
```

---

## `public/sw.js`

```js
const CACHE_NAME = 'flowbalance-pwa-v1';
const APP_SHELL = ['/', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Never cache live API, Socket.IO, or non-GET requests
  if (
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/socket.io/')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/')))
  );
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'FlowBalance Water Alert',
    body: 'Check your pipeline status in the FlowBalance app.',
    tag: 'flowbalance-alert',
  };
  try {
    if (event.data) {
      payload = { ...payload, ...event.data.json() };
    }
  } catch {
    if (event.data) payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.tag,
      vibrate: [250, 100, 250, 100, 250],
      requireInteraction: true,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_ALERTS_TAB' });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/?tab=alerts');
      }
      return undefined;
    })
  );
});
```

---

## `README.md`

````markdown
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
````

---

## `server/config.js`

```js
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let resolvedJwtSecret = process.env.JWT_SECRET?.trim() || '';
if (!resolvedJwtSecret) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
  }
  resolvedJwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[Config] JWT_SECRET not set — using ephemeral development key for this process.');
}

const rawDbPath = process.env.DB_PATH || './data/flowbalance.sqlite';
const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(ROOT_DIR, rawDbPath);

export const config = {
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath,
  jwtSecret: resolvedJwtSecret,
  jwtExpiresSec: Number(process.env.JWT_EXPIRES_SEC || 43200),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 120),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  staleMs: Number(process.env.TELEMETRY_STALE_MS || 10000),
  mqtt: {
    enabled: process.env.MQTT_ENABLED === 'true',
    brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    username: process.env.MQTT_USERNAME || '',
    password: process.env.MQTT_PASSWORD || '',
    deviceId: process.env.MQTT_DEVICE_ID || 'FLOWBALANCE_01',
    rejectUnauthorized: process.env.MQTT_TLS_REJECT_UNAUTHORIZED !== 'false',
  },
  bootstrapAdmin: {
    username: process.env.BOOTSTRAP_ADMIN_USER?.trim() || '',
    email: process.env.BOOTSTRAP_ADMIN_EMAIL?.trim() || '',
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD || '',
  },
};
```

---

## `server/db/database.js`

```js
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
```

---

## `server/db/migrations.js`

```js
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
```

---

## `server/index.js`

```js
import crypto from 'node:crypto';
import http from 'node:http';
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

  const app = express();
  app.use(
    cors({
      origin: [config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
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
      origin: [config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST', 'PATCH', 'PUT'],
    },
  });

  const mockEngine = new MockTelemetryEngine();
  const processor = new TelemetryProcessor(db, io);

  let demoScenario = DEMO_SCENARIOS.NORMAL;
  let latestDemoTelemetry = mockEngine.nextFrame().telemetry;
  let latestLiveTelemetry = null;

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
      latestLiveTelemetry = result.telemetry;
      if (getMode() === 'LIVE') {
        io.emit('telemetry:update', result.telemetry);
      }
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
      pub.sent ? 'SENT' : 'FAILED',
      pub.sent ? 'PENDING' : 'NOT_APPLICABLE'
    );

    processor.createAutoShutOffAlert(telemetry, {
      reason,
      hardwareTransmitted: pub.sent,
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
  app.use(express.static(distPath));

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
  server.listen(config.port, () => {
    console.log(`[FlowBalance API] Listening on http://localhost:${config.port}`);
  });
}
```

---

## `server/mockTelemetry.js`

```js
/**
 * Mock telemetry & scenario engine for FlowBalance.
 * Clearly marks all generated frames as simulated so judges and operators
 * never confuse demo data with physical ESP32 measurements.
 */

export const DEMO_SCENARIOS = {
  NORMAL: 'NORMAL',
  POSSIBLE_LEAK: 'POSSIBLE_LEAK',
  SUSPECTED_BURST: 'SUSPECTED_BURST',
  SENSOR_FAULT: 'SENSOR_FAULT',
  WIFI_DISCONNECTED: 'WIFI_DISCONNECTED',
};

function jitter(base, magnitude = 0.08) {
  const delta = (Math.random() - 0.5) * 2 * magnitude;
  return Math.max(0, Number((base + delta).toFixed(2)));
}

export class MockTelemetryEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.scenario = DEMO_SCENARIOS.NORMAL;
    this.faultTarget = 'outlet'; // 'inlet' | 'outlet' | 'both'
    this.valveCommand = 'OPEN';
    this.valveCommandTimestamp = new Date().toISOString();
    this.valveReason = 'Normal pipeline operation';
    this.cumulativeLossLitres = 0.18;
    this.totalMonitoredLitres = 142.5;
    this.estimatedSavedLitres = 0;
    this.burstIsolatedTicks = 0;
    this.lastTickMs = Date.now();
    this.lastValidTimestamp = new Date().toISOString();
    this.tickCount = 0;
  }

  setScenario(scenario, options = {}) {
    if (!Object.values(DEMO_SCENARIOS).includes(scenario)) {
      return false;
    }
    this.scenario = scenario;
    if (options.faultTarget) {
      this.faultTarget = options.faultTarget;
    }

    const now = new Date().toISOString();
    if (scenario === DEMO_SCENARIOS.SUSPECTED_BURST) {
      this.valveCommand = 'CLOSE_COMMAND_ISSUED';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Local ESP32 autonomous shut-off: large persistent flow imbalance (15.0 vs 2.0 L/min)';
      this.burstIsolatedTicks = 0;
    } else if (scenario === DEMO_SCENARIOS.NORMAL) {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Normal balanced flow resumed';
    } else if (scenario === DEMO_SCENARIOS.POSSIBLE_LEAK) {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Monitoring persistent minor imbalance (possible leak)';
    } else if (scenario === DEMO_SCENARIOS.SENSOR_FAULT) {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Sensor integrity warning — detection confidence reduced';
    }
    return true;
  }

  issueManualValveCommand(command, reason) {
    this.valveCommand = command;
    this.valveCommandTimestamp = new Date().toISOString();
    this.valveReason = reason;
  }

  nextFrame() {
    const nowMs = Date.now();
    const dtMinutes = Math.max(0.01, (nowMs - this.lastTickMs) / 60000);
    this.lastTickMs = nowMs;
    this.tickCount += 1;

    if (this.scenario === DEMO_SCENARIOS.WIFI_DISCONNECTED) {
      return {
        connected: false,
        telemetry: {
          device_id: 'FLOWBALANCE_01',
          timestamp: this.lastValidTimestamp,
          inlet_flow: 10.0,
          outlet_flow: 9.8,
          flow_difference: 0.2,
          water_loss_rate: 0.2,
          estimated_water_loss: Number(this.cumulativeLossLitres.toFixed(3)),
          total_monitored_volume: Number(this.totalMonitoredLitres.toFixed(2)),
          estimated_water_saved: Number(this.estimatedSavedLitres.toFixed(2)),
          system_status: 'COMM_FAILURE',
          valve_command: this.valveCommand,
          valve_command_timestamp: this.valveCommandTimestamp,
          valve_reason: this.valveReason,
          physical_valve_verified: false,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
          simulated: true,
          stale: true,
        },
      };
    }

    let inlet = 10.0;
    let outlet = 9.8;
    let systemStatus = 'NORMAL';
    let inletStatus = 'OK';
    let outletStatus = 'OK';

    if (this.scenario === DEMO_SCENARIOS.NORMAL) {
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED') {
        inlet = 0.0;
        outlet = 0.0;
      } else {
        inlet = jitter(10.0, 0.1);
        outlet = jitter(9.8, 0.1);
      }
      systemStatus = 'NORMAL';
    } else if (this.scenario === DEMO_SCENARIOS.POSSIBLE_LEAK) {
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED') {
        inlet = 0.0;
        outlet = 0.0;
        this.estimatedSavedLitres += 3.0 * dtMinutes;
      } else {
        inlet = jitter(10.0, 0.12);
        outlet = jitter(7.0, 0.15);
      }
      systemStatus = 'POSSIBLE_LEAK';
    } else if (this.scenario === DEMO_SCENARIOS.SUSPECTED_BURST) {
      // Show initial burst readings (15.0 vs 2.0) and reflect simulated isolation saving water once closed
      this.burstIsolatedTicks += 1;
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED' && this.burstIsolatedTicks > 4) {
        // After 4 seconds of demonstrating the 15 vs 2 burst spike, simulate solenoid response reducing flow
        // while keeping alert active until inspected & manually reopened
        inlet = 0.0;
        outlet = 0.0;
        this.estimatedSavedLitres += 13.0 * dtMinutes;
      } else {
        inlet = jitter(15.0, 0.15);
        outlet = jitter(2.0, 0.15);
      }
      systemStatus = 'SUSPECTED_BURST';
    } else if (this.scenario === DEMO_SCENARIOS.SENSOR_FAULT) {
      systemStatus = 'SENSOR_FAULT';
      if (this.faultTarget === 'inlet') {
        inlet = 0.0;
        outlet = jitter(9.6, 0.1);
        inletStatus = 'DISCONNECTED';
      } else if (this.faultTarget === 'both') {
        inlet = jitter(2.1, 1.5);
        outlet = jitter(14.4, 2.0);
        inletStatus = 'INCONSISTENT';
        outletStatus = 'INCONSISTENT';
      } else {
        inlet = jitter(10.0, 0.1);
        outlet = 0.0;
        outletStatus = 'DISCONNECTED';
      }
    }

    const flowDiff = Number((inlet - outlet).toFixed(2));
    // During sensor fault, do not report misleading loss integration as real water loss
    const lossRate =
      systemStatus === 'SENSOR_FAULT' ? 0 : Number(Math.max(0, inlet - outlet).toFixed(2));

    this.cumulativeLossLitres += lossRate * dtMinutes;
    this.totalMonitoredLitres += inlet * dtMinutes;
    this.lastValidTimestamp = new Date().toISOString();

    return {
      connected: true,
      telemetry: {
        device_id: 'FLOWBALANCE_01',
        timestamp: this.lastValidTimestamp,
        inlet_flow: inlet,
        outlet_flow: outlet,
        flow_difference: flowDiff,
        water_loss_rate: lossRate,
        estimated_water_loss: Number(this.cumulativeLossLitres.toFixed(3)),
        total_monitored_volume: Number(this.totalMonitoredLitres.toFixed(2)),
        estimated_water_saved: Number(this.estimatedSavedLitres.toFixed(2)),
        system_status: systemStatus,
        valve_command: this.valveCommand,
        valve_command_timestamp: this.valveCommandTimestamp,
        valve_reason: this.valveReason,
        physical_valve_verified: false,
        sensor_inlet_status: inletStatus,
        sensor_outlet_status: outletStatus,
        simulated: true,
        stale: false,
      },
    };
  }
}
```

---

## `server/mqttClient.js`

```js
import mqtt from 'mqtt';
import { config } from './config.js';

/**
 * Structured 5-topic MQTT Bridge for FlowBalance ESP32 nodes:
 *  - flowbalance/{device_id}/telemetry
 *  - flowbalance/{device_id}/status
 *  - flowbalance/{device_id}/alerts
 *  - flowbalance/{device_id}/commands
 *  - flowbalance/{device_id}/command_ack
 */
export class MqttBridge {
  constructor({ onTelemetry, onStatus, onAlert, onCommandAck, onConnectionChange }) {
    this.client = null;
    this.enabled = config.mqtt.enabled;
    this.brokerUrl = config.mqtt.brokerUrl;
    this.deviceId = config.mqtt.deviceId;
    this.connected = false;
    this.lastError = null;
    this.onTelemetry = onTelemetry;
    this.onStatus = onStatus;
    this.onAlert = onAlert;
    this.onCommandAck = onCommandAck;
    this.onConnectionChange = onConnectionChange;
  }

  getTopics(deviceId = this.deviceId) {
    return {
      telemetry: `flowbalance/${deviceId}/telemetry`,
      status: `flowbalance/${deviceId}/status`,
      alerts: `flowbalance/${deviceId}/alerts`,
      commands: `flowbalance/${deviceId}/commands`,
      commandAck: `flowbalance/${deviceId}/command_ack`,
    };
  }

  connect() {
    if (!this.enabled) {
      this.connected = false;
      this.onConnectionChange?.({
        enabled: false,
        connected: false,
        brokerUrl: 'mock://local-simulator',
        error: null,
      });
      return;
    }

    const options = {
      reconnectPeriod: 5000,
      connectTimeout: 8000,
      rejectUnauthorized: config.mqtt.rejectUnauthorized,
    };
    if (config.mqtt.username) {
      options.username = config.mqtt.username;
    }
    if (config.mqtt.password) {
      options.password = config.mqtt.password;
    }

    this.client = mqtt.connect(this.brokerUrl, options);

    this.client.on('connect', () => {
      this.connected = true;
      this.lastError = null;
      this.client.subscribe([
        'flowbalance/+/telemetry',
        'flowbalance/+/status',
        'flowbalance/+/alerts',
        'flowbalance/+/command_ack',
      ]);
      this.onConnectionChange?.({
        enabled: true,
        connected: true,
        brokerUrl: this.brokerUrl,
        error: null,
      });
    });

    this.client.on('message', (topic, message) => {
      const parts = topic.split('/');
      if (parts.length !== 3 || parts[0] !== 'flowbalance') return;
      const [, topicDeviceId, channel] = parts;

      try {
        const parsed = JSON.parse(message.toString());
        if (!parsed.device_id) {
          parsed.device_id = topicDeviceId;
        }
        if (channel === 'telemetry') {
          this.onTelemetry?.(parsed);
        } else if (channel === 'status') {
          this.onStatus?.(parsed);
        } else if (channel === 'alerts') {
          this.onAlert?.(parsed);
        } else if (channel === 'command_ack') {
          this.onCommandAck?.(parsed);
        }
      } catch (err) {
        console.warn('[MQTT] Malformed JSON message on', topic, err.message);
      }
    });

    this.client.on('error', (err) => {
      this.lastError = err.message;
      this.connected = false;
      this.onConnectionChange?.({
        enabled: true,
        connected: false,
        brokerUrl: this.brokerUrl,
        error: err.message,
      });
    });

    this.client.on('close', () => {
      this.connected = false;
      this.onConnectionChange?.({
        enabled: true,
        connected: false,
        brokerUrl: this.brokerUrl,
        error: this.lastError,
      });
    });
  }

  publishValveCommand({ commandId, deviceId, command, reason, issuedBy }) {
    if (!this.enabled || !this.connected || !this.client) {
      return {
        sent: false,
        reason: 'MQTT broker not connected (command not transmitted to hardware)',
      };
    }
    const topics = this.getTopics(deviceId || this.deviceId);
    const payload = JSON.stringify({
      command_id: commandId,
      device_id: deviceId || this.deviceId,
      command,
      reason,
      issued_by: issuedBy || 'web_dashboard',
      timestamp: new Date().toISOString(),
    });
    this.client.publish(topics.commands, payload, { qos: 1 });
    return { sent: true, topic: topics.commands };
  }

  getState() {
    // Never expose broker usernames or passwords in API responses
    return {
      enabled: this.enabled,
      connected: this.connected,
      brokerUrl: this.enabled ? this.brokerUrl : 'mock://local-simulator',
      topics: this.getTopics(),
      error: this.lastError,
    };
  }
}
```

---

## `server/routes/authRoutes.js`

```js
import crypto from 'node:crypto';
import express from 'express';
import {
  authenticateToken,
  createRateLimiter,
  hashPassword,
  recordAuditLog,
  requireRole,
  signToken,
  verifyPassword,
} from '../security/auth.js';
import { config } from '../config.js';

export function createAuthRouter(db) {
  const router = express.Router();
  const authLimiter = createRateLimiter({
    windowMs: config.rateLimitWindowMs,
    maxRequests: config.authRateLimitMax,
  });

  router.post('/auth/register', authLimiter, (req, res) => {
    const { username, email, password } = req.body || {};
    if (
      typeof username !== 'string' ||
      !/^[A-Za-z0-9_.-]{3,32}$/.test(username.trim())
    ) {
      return res.status(400).json({
        error: 'Username must be 3-32 characters (letters, numbers, _, ., -).',
        code: 'INVALID_USERNAME',
      });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Valid email address is required.', code: 'INVALID_EMAIL' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters.',
        code: 'WEAK_PASSWORD',
      });
    }

    const cleanUser = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    const dup = db
      .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)')
      .get(cleanUser, cleanEmail);
    if (dup) {
      return res.status(409).json({
        error: 'Username or email already registered.',
        code: 'USER_EXISTS',
      });
    }

    // First registered account becomes ADMIN; subsequent self-registrations default to OPERATOR
    const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
    const role = userCount === 0 ? 'ADMIN' : 'OPERATOR';
    const id = `usr-${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, username, email, password_hash, role, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    ).run(id, cleanUser, cleanEmail, hashPassword(password), role, now);

    recordAuditLog(db, {
      userId: id,
      username: cleanUser,
      action: 'USER_REGISTERED',
      resource: 'users',
      details: `role=${role}`,
      ipAddress: req.ip,
    });

    const token = signToken({ sub: id, username: cleanUser, role });
    res.status(201).json({
      token,
      user: { id, username: cleanUser, email: cleanEmail, role, created_at: now },
    });
  });

  router.post('/auth/login', authLimiter, (req, res) => {
    const { identifier, username, email, password } = req.body || {};
    const loginId = String(identifier || username || email || '').trim();
    if (!loginId || typeof password !== 'string' || !password) {
      return res.status(400).json({
        error: 'Username/email and password are required.',
        code: 'MISSING_CREDENTIALS',
      });
    }

    const user = db
      .prepare(
        'SELECT * FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
      )
      .get(loginId, loginId);

    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      recordAuditLog(db, {
        username: loginId,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: 'Invalid credentials',
        ipAddress: req.ip,
      });
      return res.status(401).json({
        error: 'Invalid credentials.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, user.id);

    recordAuditLog(db, {
      userId: user.id,
      username: user.username,
      action: 'LOGIN_SUCCESS',
      resource: 'auth',
      ipAddress: req.ip,
    });

    const token = signToken({ sub: user.id, username: user.username, role: user.role });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        last_login_at: now,
      },
    });
  });

  router.get('/auth/me', authenticateToken(db), (req, res) => {
    res.json({ user: req.user });
  });

  router.get('/users', authenticateToken(db), requireRole('ADMIN'), (_req, res) => {
    const users = db
      .prepare(
        'SELECT id, username, email, role, is_active, created_at, last_login_at FROM users ORDER BY created_at ASC'
      )
      .all();
    res.json({ users });
  });

  router.patch(
    '/users/:id/role',
    authenticateToken(db),
    requireRole('ADMIN'),
    (req, res) => {
      const { role } = req.body || {};
      if (role !== 'ADMIN' && role !== 'OPERATOR') {
        return res.status(400).json({ error: 'Role must be ADMIN or OPERATOR.', code: 'INVALID_ROLE' });
      }
      const existing = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'User not found.', code: 'NOT_FOUND' });
      }
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'USER_ROLE_UPDATED',
        resource: `users/${req.params.id}`,
        details: `new_role=${role}`,
        ipAddress: req.ip,
      });
      res.json({ ok: true, id: req.params.id, role });
    }
  );

  return router;
}
```

---

## `server/routes/deviceRoutes.js`

```js
import crypto from 'node:crypto';
import express from 'express';
import { authenticateToken, recordAuditLog, requireRole } from '../security/auth.js';

export function createDeviceRouter(db, { processor, mqttBridge, getMode }) {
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
      res.status(201).json({ accepted: true, telemetry: result.telemetry });
    }
  );

  return router;
}
```

---

## `server/routes/incidentRoutes.js`

```js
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
```

---

## `server/routes/valveRoutes.js`

```js
import crypto from 'node:crypto';
import express from 'express';
import { authenticateToken, recordAuditLog, requireRole } from '../security/auth.js';

export function createValveRouter(db, { mqttBridge, mockEngine, io, getMode, getLatestLiveTelemetry }) {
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
```

---

## `server/security/auth.js`

```js
import crypto from 'node:crypto';
import { config } from '../config.js';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signToken(payload) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: nowSec,
      exp: nowSec + config.jwtExpiresSec,
    })
  );
  const sig = crypto
    .createHmac('sha256', config.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', config.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(body));
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const alt = req.headers['x-auth-token'];
  if (typeof alt === 'string' && alt.trim()) {
    return alt.trim();
  }
  return null;
}

export function authenticateToken(db) {
  return (req, res, next) => {
    const token = extractBearerToken(req);
    const decoded = verifyToken(token);
    if (!decoded || !decoded.sub) {
      return res.status(401).json({
        error: 'Authentication required. Provide a valid Bearer token.',
        code: 'UNAUTHORIZED',
      });
    }
    const user = db
      .prepare('SELECT id, username, email, role, is_active FROM users WHERE id = ?')
      .get(decoded.sub);
    if (!user || !user.is_active) {
      return res.status(401).json({
        error: 'Session invalid or user deactivated.',
        code: 'UNAUTHORIZED',
      });
    }
    req.user = user;
    next();
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden. Requires role: ${roles.join(' or ')}.`,
        code: 'FORBIDDEN',
      });
    }
    next();
  };
}

export function createRateLimiter({ windowMs, maxRequests }) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please slow down and try again shortly.',
        code: 'RATE_LIMITED',
      });
    }
    next();
  };
}

export function recordAuditLog(db, { userId = null, username = 'system', action, resource, details = '', ipAddress = '' }) {
  try {
    db.prepare(
      `INSERT INTO audit_logs (user_id, username, action, resource, details, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(userId, username, action, resource, details, ipAddress, new Date().toISOString());
  } catch (err) {
    console.warn('[Audit] Failed to write audit log:', err.message);
  }
}
```

---

## `server/services/telemetryProcessor.js`

```js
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
```

---

## `server/tests/backend.test.mjs`

```js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { io as ioClient } from 'socket.io-client';
import { createFlowBalanceServer } from '../index.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowbalance-test-'));
const dbFile = path.join(tmpDir, 'test_flowbalance.sqlite');

async function startTestInstance() {
  const srv = createFlowBalanceServer({
    dbPath: dbFile,
    enableBackgroundLoop: false,
    enableMqtt: false,
  });
  await new Promise((resolve) => srv.server.listen(0, '127.0.0.1', resolve));
  const addr = srv.server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { ...srv, baseUrl };
}

async function runTests() {
  console.log('Running FlowBalance Full Backend Audit Test Suite (15 Cases)...');

  let ctx = await startTestInstance();
  let adminToken = '';
  let operatorToken = '';
  let createdIncidentId = '';

  const socket = ioClient(ctx.baseUrl, { transports: ['websocket'] });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Socket connect timeout')), 5000);
    socket.on('connect', () => {
      clearTimeout(t);
      resolve();
    });
  });

  const receivedTelemetryEvents = [];
  socket.on('telemetry:update', (data) => receivedTelemetryEvents.push(data));

  try {
    // ------------------------------------------------------------------
    // TEST 12: Unauthorized API requests blocked (401)
    // ------------------------------------------------------------------
    {
      const r1 = await fetch(`${ctx.baseUrl}/api/valve/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: 'CLOSE_COMMAND_ISSUED' }),
      });
      assert.equal(r1.status, 401, 'Valve command without token must return 401');

      const r2 = await fetch(`${ctx.baseUrl}/api/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_id: 'ESP_TEST', name: 'Test Node' }),
      });
      assert.equal(r2.status, 401, 'Device registration without token must return 401');

      const r3 = await fetch(`${ctx.baseUrl}/api/audit-logs`);
      assert.equal(r3.status, 401, 'Audit logs without token must return 401');
      console.log('PASS [12] Unauthorized API requests rejected (401)');
    }

    // ------------------------------------------------------------------
    // Register Admin + Operator & TEST 13: Invalid Login
    // ------------------------------------------------------------------
    {
      const regAdmin = await fetch(`${ctx.baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'admin01',
          email: 'admin01@flowbalance.local',
          password: 'StrongPassword123!',
        }),
      }).then((r) => r.json());
      assert.equal(regAdmin.user.role, 'ADMIN');
      adminToken = regAdmin.token;

      const regOp = await fetch(`${ctx.baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'operator01',
          email: 'operator01@flowbalance.local',
          password: 'OperatorPassword123!',
        }),
      }).then((r) => r.json());
      assert.equal(regOp.user.role, 'OPERATOR');
      operatorToken = regOp.token;

      // Operator cannot access Admin-only /api/audit-logs
      const opAudit = await fetch(`${ctx.baseUrl}/api/audit-logs`, {
        headers: { Authorization: `Bearer ${operatorToken}` },
      });
      assert.equal(opAudit.status, 403);

      // Invalid login returns 401
      const badLogin = await fetch(`${ctx.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'admin01', password: 'WrongPassword!' }),
      });
      assert.equal(badLogin.status, 401);
      console.log('PASS [13] Auth registration, RBAC roles, and invalid login (401/403)');
    }

    // Switch to LIVE mode with authenticated operator
    {
      const res = await fetch(`${ctx.baseUrl}/api/mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({ mode: 'LIVE' }),
      }).then((r) => r.json());
      assert.equal(res.mode, 'LIVE');
    }

    // ------------------------------------------------------------------
    // TEST 15 (part A): Demo scenarios rejected while in LIVE mode
    // ------------------------------------------------------------------
    {
      const res = await fetch(`${ctx.baseUrl}/api/demo/scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: 'POSSIBLE_LEAK' }),
      });
      assert.equal(res.status, 400);
    }

    // ------------------------------------------------------------------
    // TEST 1 & 7: Valid telemetry received (both sensors operating normally)
    // ------------------------------------------------------------------
    const t0 = Date.now();
    const ts = (offsetSec) => new Date(t0 + offsetSec * 1000).toISOString();

    {
      const r1 = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 1,
          timestamp: ts(0),
          inlet_flow: 10.0,
          outlet_flow: 9.8,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
          valve_command: 'OPEN',
        }),
      });
      assert.equal(r1.status, 201);
      const j1 = await r1.json();
      assert.equal(j1.telemetry.system_status, 'NORMAL');
      assert.equal(j1.telemetry.flow_difference, 0.2);
      assert.equal(j1.telemetry.pct_imbalance, 2);
      assert.equal(j1.telemetry.simulated, false);
      console.log('PASS [1 & 7] Valid telemetry received & normal balanced operation');
    }

    // ------------------------------------------------------------------
    // TEST 2: Invalid telemetry rejected (400)
    // ------------------------------------------------------------------
    {
      const bad1 = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 2,
          timestamp: ts(1),
          inlet_flow: -12,
          outlet_flow: 5,
        }),
      });
      assert.equal(bad1.status, 400);

      const bad2 = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 2,
          timestamp: 'not-a-date',
          inlet_flow: 10,
          outlet_flow: 10,
        }),
      });
      assert.equal(bad2.status, 400);
      console.log('PASS [2] Invalid telemetry payloads rejected (400)');
    }

    // ------------------------------------------------------------------
    // TEST 3: Duplicate sequence message rejected (409)
    // ------------------------------------------------------------------
    {
      const dup = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 1,
          timestamp: ts(0),
          inlet_flow: 10.0,
          outlet_flow: 9.8,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      });
      assert.equal(dup.status, 409);
      console.log('PASS [3] Duplicate telemetry sequence rejected (409)');
    }

    // ------------------------------------------------------------------
    // TEST 6: One sensor disconnected (missing reading never treated as 0)
    // ------------------------------------------------------------------
    {
      const sf = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 2,
          timestamp: ts(2),
          inlet_flow: 10.0,
          outlet_flow: null,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'DISCONNECTED',
        }),
      }).then((r) => r.json());
      assert.equal(sf.telemetry.system_status, 'SENSOR_FAULT');
      assert.equal(sf.telemetry.raw_outlet_flow, null);
      assert.equal(sf.telemetry.water_loss_rate, 0);
      console.log('PASS [6] Sensor disconnected handled as SENSOR_FAULT without fake 0 flow');
    }

    // ------------------------------------------------------------------
    // TEST 8: Possible leak detected after persistence window (5s)
    // ------------------------------------------------------------------
    {
      await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${operatorToken}` },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 3,
          timestamp: ts(5),
          inlet_flow: 10.0,
          outlet_flow: 7.0,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      });

      const leakRes = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${operatorToken}` },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 4,
          timestamp: ts(11),
          inlet_flow: 10.0,
          outlet_flow: 7.0,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      }).then((r) => r.json());
      assert.equal(leakRes.telemetry.system_status, 'POSSIBLE_LEAK');
      console.log('PASS [8] Possible leak detected across persistence window');
    }

    // ------------------------------------------------------------------
    // TEST 9: Suspected burst detected after persistence window
    // ------------------------------------------------------------------
    {
      await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${operatorToken}` },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 5,
          timestamp: ts(15),
          inlet_flow: 15.0,
          outlet_flow: 2.0,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      });

      const burstRes = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${operatorToken}` },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 6,
          timestamp: ts(21),
          inlet_flow: 15.0,
          outlet_flow: 2.0,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      }).then((r) => r.json());
      assert.equal(burstRes.telemetry.system_status, 'SUSPECTED_BURST');

      const incList = await fetch(`${ctx.baseUrl}/api/incidents?category=SUSPECTED_BURST`).then((r) =>
        r.json()
      );
      assert.ok(incList.incidents.length >= 1);
      createdIncidentId = incList.incidents[0].id;
      console.log('PASS [9] Suspected major burst detected & persisted');
    }

    // ------------------------------------------------------------------
    // TEST 10: Incident resolved & events recorded
    // ------------------------------------------------------------------
    {
      const resolved = await fetch(`${ctx.baseUrl}/api/incidents/${createdIncidentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({ status: 'RESOLVED', note: 'Repaired joint' }),
      }).then((r) => r.json());
      assert.equal(resolved.status, 'RESOLVED');

      const events = await fetch(`${ctx.baseUrl}/api/incidents/${createdIncidentId}/events`).then((r) =>
        r.json()
      );
      assert.ok(events.events.length >= 2);
      console.log('PASS [10] Incident resolved with persistent audit trail');
    }

    // ------------------------------------------------------------------
    // TEST 14: Valve command without hardware ack -> NOT VERIFIED; with MQTT ack -> ACKNOWLEDGED & still NOT_VERIFIED
    // ------------------------------------------------------------------
    {
      // Simulate MQTT client connected for live publish test
      let publishedTopic = '';
      let publishedPayload = null;
      ctx.mqttBridge.enabled = true;
      ctx.mqttBridge.connected = true;
      ctx.mqttBridge.client = {
        publish: (topic, msg) => {
          publishedTopic = topic;
          publishedPayload = JSON.parse(msg);
        },
        end: () => {},
      };

      const cmdRes = await fetch(`${ctx.baseUrl}/api/valve/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({ command: 'CLOSE_COMMAND_ISSUED', reason: 'Burst isolation check' }),
      }).then((r) => r.json());

      assert.equal(cmdRes.delivery_status, 'SENT');
      assert.equal(cmdRes.ack_status, 'PENDING');
      assert.equal(cmdRes.physical_state, 'NOT_VERIFIED');
      assert.equal(publishedTopic, 'flowbalance/FLOWBALANCE_01/commands');

      // Simulate ESP32 publishing command_ack
      ctx.mqttBridge.onCommandAck({
        command_id: publishedPayload.command_id,
        device_id: 'FLOWBALANCE_01',
        ack_status: 'ACKNOWLEDGED',
        message: 'Relay energized',
      });

      const cmdHistory = await fetch(`${ctx.baseUrl}/api/valve/commands`).then((r) => r.json());
      const latestCmd = cmdHistory.commands.find((c) => c.command_id === publishedPayload.command_id);
      assert.equal(latestCmd.ack_status, 'ACKNOWLEDGED');
      assert.equal(latestCmd.physical_state, 'NOT_VERIFIED');
      console.log('PASS [14] Valve command lifecycle (SENT -> ACKNOWLEDGED, physical NOT_VERIFIED)');
    }

    // ------------------------------------------------------------------
    // TEST 4 & 5: ESP32 / Wi-Fi Disconnected (stale watchdog marks OFFLINE)
    // ------------------------------------------------------------------
    {
      const stalePast = new Date(Date.now() - 30000).toISOString();
      ctx.db
        .prepare(`UPDATE devices SET status = 'ONLINE', last_seen_at = ? WHERE device_id = 'FLOWBALANCE_01'`)
        .run(stalePast);

      ctx.processor.markStaleDevices(10000, 'LIVE');

      const devStatus = await fetch(`${ctx.baseUrl}/api/devices/FLOWBALANCE_01/status`).then((r) =>
        r.json()
      );
      assert.equal(devStatus.device.status, 'OFFLINE');
      console.log('PASS [4 & 5] Stale ESP32 / Wi-Fi disconnection detected & marked OFFLINE');
    }

    // ------------------------------------------------------------------
    // TEST 15 (part B): Demo mode separated from live mode + Dashboard Socket.IO live check
    // ------------------------------------------------------------------
    {
      await fetch(`${ctx.baseUrl}/api/mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({ mode: 'DEMO' }),
      });

      const demoCmd = await fetch(`${ctx.baseUrl}/api/valve/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${operatorToken}`,
        },
        body: JSON.stringify({ command: 'CLOSE_COMMAND_ISSUED' }),
      }).then((r) => r.json());
      assert.equal(demoCmd.delivery_status, 'BLOCKED_DEMO');
      assert.equal(demoCmd.hardwareTransmitted, false);
      assert.ok(receivedTelemetryEvents.length >= 1, 'Socket.IO received live updates');
      console.log('PASS [15] Demo mode strictly isolated from hardware & Socket.IO streaming verified');
    }

    // Record maintenance item for persistence test
    {
      const mnt = await fetch(`${ctx.baseUrl}/api/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          technician: 'Test Engineer',
          component: 'YF-S201 Inlet',
          action: 'Calibration check',
          notes: 'Persisted across restart check',
        }),
      });
      assert.equal(mnt.status, 201);
    }

    // ------------------------------------------------------------------
    // TEST 11: Database persistence after full server restart
    // ------------------------------------------------------------------
    socket.disconnect();
    ctx.close();

    ctx = await startTestInstance();
    {
      const loginAgain = await fetch(`${ctx.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'admin01', password: 'StrongPassword123!' }),
      });
      assert.equal(loginAgain.status, 200);

      const historyRes = await fetch(
        `${ctx.baseUrl}/api/telemetry/history?device_id=FLOWBALANCE_01&simulated=0`
      ).then((r) => r.json());
      assert.ok(historyRes.count >= 6, 'Live readings persisted across restart');

      const incRes = await fetch(`${ctx.baseUrl}/api/incidents?category=SUSPECTED_BURST`).then((r) =>
        r.json()
      );
      assert.ok(incRes.incidents.some((i) => i.id === createdIncidentId && i.status === 'RESOLVED'));

      const mntRes = await fetch(`${ctx.baseUrl}/api/maintenance`).then((r) => r.json());
      assert.ok(mntRes.records.some((r) => r.technician === 'Test Engineer'));

      const analytics = await fetch(`${ctx.baseUrl}/api/analytics/summary?simulated=0`).then((r) =>
        r.json()
      );
      assert.ok(analytics.total_readings >= 6);
      assert.ok(analytics.cumulative_inlet_l > 0);
      console.log('PASS [11] Database persistence verified across full server restart');
    }

    // ------------------------------------------------------------------
    // TEST 16: Automatic valve shut-off & alert creation on threshold breach
    // ------------------------------------------------------------------
    {
      const loginAdmin = await fetch(`${ctx.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'admin01', password: 'StrongPassword123!' }),
      }).then((r) => r.json());

      const updatedSettings = await fetch(`${ctx.baseUrl}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginAdmin.token}`,
        },
        body: JSON.stringify({
          autoShutOffEnabled: true,
          autoShutOffLeakLitres: 0.5,
          leakWarningThresholdLpm: 1.5,
          criticalBurstThresholdLpm: 6.0,
          persistenceDurationSec: 5,
        }),
      }).then((r) => r.json());
      assert.equal(updatedSettings.autoShutOffEnabled, true);
      assert.equal(updatedSettings.autoShutOffLeakLitres, 0.5);

      await fetch(`${ctx.baseUrl}/api/mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginAdmin.token}`,
        },
        body: JSON.stringify({ mode: 'LIVE' }),
      });

      let autoTopic = '';
      let autoPayload = null;
      ctx.mqttBridge.enabled = true;
      ctx.mqttBridge.connected = true;
      ctx.mqttBridge.client = {
        publish: (topic, msg) => {
          autoTopic = topic;
          autoPayload = JSON.parse(msg);
        },
        end: () => {},
      };

      const ingestAuto = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginAdmin.token}`,
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_01',
          seq: 99,
          timestamp: new Date(Date.now() + 60000).toISOString(),
          inlet_flow: 12.0,
          outlet_flow: 8.5,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      }).then((r) => r.json());

      assert.equal(ingestAuto.telemetry.valve_command, 'CLOSE_COMMAND_ISSUED');
      assert.equal(autoTopic, 'flowbalance/FLOWBALANCE_01/commands');
      assert.equal(autoPayload.command, 'CLOSE_COMMAND_ISSUED');
      assert.equal(autoPayload.issued_by, 'app-auto-guard');

      const autoInc = await fetch(`${ctx.baseUrl}/api/incidents?category=AUTO_VALVE_SHUTOFF`).then(
        (r) => r.json()
      );
      assert.ok(autoInc.incidents.length >= 1, 'AUTO_VALVE_SHUTOFF incident persisted');

      // Also verify cumulative leak volume limit triggers even at low instantaneous diff (0.2 L/min)
      const baseT = Date.now() + 90000;
      for (let i = 1; i <= 4; i += 1) {
        const resLow = await fetch(`${ctx.baseUrl}/api/telemetry/ingest`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${loginAdmin.token}`,
          },
          body: JSON.stringify({
            device_id: 'FLOWBALANCE_02',
            seq: i,
            timestamp: new Date(baseT + i * 60000).toISOString(),
            inlet_flow: 10.0,
            outlet_flow: 9.8,
            sensor_inlet_status: 'OK',
            sensor_outlet_status: 'OK',
          }),
        }).then((r) => r.json());

        if (i === 4) {
          assert.equal(resLow.telemetry.valve_command, 'CLOSE_COMMAND_ISSUED');
        }
      }
      const autoInc2 = await fetch(`${ctx.baseUrl}/api/incidents?category=AUTO_VALVE_SHUTOFF`).then(
        (r) => r.json()
      );
      assert.ok(
        autoInc2.incidents.some((inc) => inc.inlet_flow === 10 && inc.outlet_flow === 9.8),
        'Low-rate cumulative leak triggered AUTO_VALVE_SHUTOFF alert'
      );
      console.log('PASS [16] Automatic valve shut-off & proper alert verified on threshold exceedance');
    }

    console.log('\nALL_16_BACKEND_TESTS_PASSED');
  } finally {
    socket.disconnect();
    ctx.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
```

---

## `src/App.tsx`

```tsx
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FlowBalanceProvider, useFlowBalance } from './context/FlowBalanceContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DemoControlBar } from './components/common/DemoControlBar';
import { EmergencyBanner } from './components/common/EmergencyBanner';
import { ToastContainer } from './components/common/ToastContainer';
import { ValveReopenModal } from './components/common/ValveReopenModal';
import { AuthModal } from './components/common/AuthModal';
import { BuildingInspectorModal } from './components/village/BuildingInspectorModal';
import { HomeownerApp } from './components/app/HomeownerApp';
import { OverviewPage } from './pages/OverviewPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { PipelineZonesPage } from './pages/PipelineZonesPage';
import { WaterAnalyticsPage } from './pages/WaterAnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ValveControlPage } from './pages/ValveControlPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { BattleLogPage } from './pages/BattleLogPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

const DashboardShell: React.FC = () => {
  const { activeNav, settings, appViewMode } = useFlowBalance();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activeNav) {
      case 'overview':
        return <OverviewPage />;
      case 'monitoring':
        return <LiveMonitoringPage />;
      case 'zones':
        return <PipelineZonesPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'analytics':
        return <WaterAnalyticsPage />;
      case 'valve':
        return <ValveControlPage />;
      case 'maintenance':
        return <MaintenancePage />;
      case 'battlelog':
        return <BattleLogPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  if (appViewMode === 'CONSUMER') {
    return (
      <>
        <HomeownerApp />
        <ValveReopenModal />
        <AuthModal />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-[#2A4D1E] via-[#24431A] to-[#1D3514] text-[#2A1D12]">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <DemoControlBar />

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6">
          <div className="mx-auto max-w-[1440px]">
            <EmergencyBanner />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeNav}
                initial={settings.reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={settings.reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: settings.reducedMotion ? 0 : 0.16 }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <BuildingInspectorModal />
      <ValveReopenModal />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <FlowBalanceProvider>
      <DashboardShell />
    </FlowBalanceProvider>
  );
}

export default App;
```

---

## `src/components/app/HomeownerApp.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  Castle,
  Check,
  CheckCheck,
  Download,
  Droplets,
  Lock,
  LogIn,
  Phone,
  Power,
  RotateCcw,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Swords,
  Unlock,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { formatDateTime, formatTimeShort } from '../common/StatusBadge';
import { AlertCategory, EmergencyContact } from '../../types/flowbalance';

function getProperAlertTitle(category: AlertCategory): string {
  switch (category) {
    case 'AUTO_VALVE_SHUTOFF':
      return 'Automatic Valve Shut-Off Activated — Water Turned Off';
    case 'POSSIBLE_LEAK':
      return 'Water Leak Detected in Your Pipeline';
    case 'SUSPECTED_BURST':
      return 'Critical Pipe Burst Alert — Automatic Shut-Off Activated';
    case 'SENSOR_DISCONNECTION':
      return 'Water Flow Sensor Disconnected';
    case 'COMMUNICATION_LOSS':
      return 'Device Connection Lost';
    case 'VALVE_COMMAND_FAILURE':
      return 'Valve Control Command Failed';
    case 'ABNORMAL_FLOW':
      return 'Abnormal Water Flow Detected';
  }
}

export const HomeownerApp: React.FC = () => {
  const {
    telemetry,
    history,
    alerts,
    acknowledgeAlert,
    resolveAlert,
    mode,
    setMode,
    demoScenario,
    triggerDemoScenario,
    resetDemo,
    issueValveCommand,
    setReopenModalOpen,
    settings,
    saveSettings,
    contacts,
    saveContacts,
    notificationPermission,
    enableNotifications,
    sendTestNotification,
    canInstallApp,
    isStandalone,
    promptInstallApp,
    setAppViewMode,
    consumerTab,
    setConsumerTab,
    currentUser,
    setAuthModalOpen,
    townHallLevel,
  } = useFlowBalance();

  const [warnThreshold, setWarnThreshold] = useState(settings.leakWarningThresholdLpm);
  const [burstThreshold, setBurstThreshold] = useState(settings.criticalBurstThresholdLpm);
  const [persistSec, setPersistSec] = useState(settings.persistenceDurationSec);
  const [autoShutOffEnabled, setAutoShutOffEnabled] = useState(settings.autoShutOffEnabled);
  const [autoShutOffLeakLitres, setAutoShutOffLeakLitres] = useState(settings.autoShutOffLeakLitres);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundAlertsEnabled);
  const [thresholdErr, setThresholdErr] = useState<string | null>(null);

  const [editingContacts, setEditingContacts] = useState(false);
  const [draftContacts, setDraftContacts] = useState<EmergencyContact[]>(contacts);

  useEffect(() => {
    setWarnThreshold(settings.leakWarningThresholdLpm);
    setBurstThreshold(settings.criticalBurstThresholdLpm);
    setPersistSec(settings.persistenceDurationSec);
    setAutoShutOffEnabled(settings.autoShutOffEnabled);
    setAutoShutOffLeakLitres(settings.autoShutOffLeakLitres);
    setSoundEnabled(settings.soundAlertsEnabled);
  }, [settings]);

  useEffect(() => {
    setDraftContacts(contacts);
  }, [contacts]);

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');

  const chartData = history.slice(-30).map((f) => ({
    time: formatTimeShort(f.timestamp),
    inlet: f.inlet_flow,
    outlet: f.outlet_flow,
  }));

  const statusMeta = (() => {
    if (
      telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' &&
      telemetry.system_status !== 'SUSPECTED_BURST'
    ) {
      const isAuto = telemetry.valve_reason.toLowerCase().includes('auto');
      return {
        title: isAuto
          ? 'Automatic Valve Shut-Off Activated — Water Turned Off'
          : 'Main Water Valve Closed',
        subtitle: `${telemetry.valve_reason}. Total water leaked: ${telemetry.estimated_water_loss.toFixed(
          2
        )} L (limit: ${settings.autoShutOffLeakLitres.toFixed(
          1
        )} L). Please inspect your pipes before manually reopening the valve.`,
        cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
        badgeClass: 'bg-[#D92D20] text-white',
        badgeText: isAuto ? 'AUTO SHUT-OFF' : 'VALVE CLOSED',
        Icon: ShieldAlert,
      };
    }

    if (
      settings.autoShutOffEnabled &&
      telemetry.estimated_water_loss >= settings.autoShutOffLeakLitres &&
      telemetry.system_status === 'NORMAL'
    ) {
      return {
        title: 'Leak Threshold Exceeded — Shut-Off Triggered',
        subtitle: `Total water leaked (${telemetry.estimated_water_loss.toFixed(
          2
        )} L) reached your safety limit of ${settings.autoShutOffLeakLitres.toFixed(
          1
        )} L. Check the main valve and inspect your pipeline.`,
        cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
        badgeClass: 'bg-[#D92D20] text-white',
        badgeText: 'LIMIT EXCEEDED',
        Icon: ShieldAlert,
      };
    }

    switch (telemetry.system_status) {
      case 'NORMAL':
        return {
          title: 'Your Water Pipes Are Safe',
          subtitle:
            'Incoming and outgoing water flows are balanced. No leaks or bursts are active.',
          cardClass: 'border-[#166534] bg-[#DCFCE7] text-[#14532D]',
          badgeClass: 'bg-[#166534] text-white',
          badgeText: 'PEACEFUL • SAFE',
          Icon: ShieldCheck,
        };
      case 'POSSIBLE_LEAK':
        return {
          title: 'Water Leak Detected in Your Pipeline',
          subtitle: `${telemetry.inlet_flow.toFixed(
            1
          )} L/min is entering while ${telemetry.outlet_flow.toFixed(
            1
          )} L/min is leaving (${telemetry.flow_difference.toFixed(
            1
          )} L/min unaccounted). Total water leaked so far: ${telemetry.estimated_water_loss.toFixed(
            2
          )} L. Please inspect taps and pipe joints.`,
          cardClass: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
          badgeClass: 'bg-[#D97706] text-white',
          badgeText: 'LEAK DETECTED',
          Icon: AlertTriangle,
        };
      case 'SUSPECTED_BURST':
        return {
          title: 'Critical Pipe Burst Alert — Automatic Shut-Off Sent',
          subtitle: `Severe imbalance detected (${telemetry.inlet_flow.toFixed(
            1
          )} L/min in vs ${telemetry.outlet_flow.toFixed(
            1
          )} L/min out). An automatic close command was sent to the main valve. Keep clear of wet electrical outlets and contact a plumber immediately.`,
          cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
          badgeClass: 'bg-[#D92D20] text-white',
          badgeText: 'CRITICAL BURST',
          Icon: ShieldAlert,
        };
      case 'SENSOR_FAULT':
        return {
          title: 'Water Flow Sensor Disconnected',
          subtitle:
            'One or more water flow sensors stopped sending valid readings. Leak detection accuracy is reduced until the sensor connection is checked.',
          cardClass: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
          badgeClass: 'bg-[#92400E] text-[#FEF3C7]',
          badgeText: 'SENSOR CHECK',
          Icon: Wrench,
        };
      case 'COMM_FAILURE':
        return {
          title: 'Device Connection Lost — Local Protection Active',
          subtitle:
            'Your FlowBalance monitor is offline, but local automatic burst protection remains active on the ESP32 controller.',
          cardClass: 'border-[#475569] bg-[#E2E8F0] text-[#1E293B]',
          badgeClass: 'bg-[#334155] text-white',
          badgeText: 'OFFLINE',
          Icon: WifiOff,
        };
    }
  })();

  const StatusIcon = statusMeta.Icon;

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (warnThreshold <= 0 || burstThreshold <= 0) {
      setThresholdErr('Thresholds must be greater than 0 L/min.');
      return;
    }
    if (warnThreshold >= burstThreshold) {
      setThresholdErr('Leak alert threshold must be lower than Major Burst threshold.');
      return;
    }
    if (autoShutOffLeakLitres <= 0) {
      setThresholdErr('Auto shut-off leak volume limit must be greater than 0 L.');
      return;
    }
    setThresholdErr(null);
    await saveSettings({
      ...settings,
      leakWarningThresholdLpm: Number(warnThreshold),
      criticalBurstThresholdLpm: Number(burstThreshold),
      persistenceDurationSec: Number(persistSec),
      autoShutOffEnabled,
      autoShutOffLeakLitres: Number(autoShutOffLeakLitres),
      soundAlertsEnabled: soundEnabled,
    });
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveContacts(draftContacts);
    setEditingContacts(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2A4D1E] via-[#24431A] to-[#1D3514] pb-24 text-[#2A1D12]">
      {/* Clash of Clans Wood & Gold App Header */}
      <header className="sticky top-0 z-30 border-b-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] px-4 py-3 text-[#FBF3DF] shadow-lg">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F5C542] bg-gradient-to-b from-[#2997FF] to-[#125EAB] text-white shadow-game-sm">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-[#F5C542] sm:text-base">
                  FLOWBALANCE
                </span>
                <span className="rounded-full border border-[#F5C542]/50 bg-[#2E1C0D] px-2 py-0.5 font-mono text-[9px] font-bold text-[#F5C542]">
                  TH {townHallLevel}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                    mode === 'DEMO'
                      ? 'bg-[#6D28D9] text-white'
                      : 'bg-[#166534] text-white'
                  }`}
                >
                  {mode}
                </span>
              </div>
              <p className="text-[10px] text-[#EFE0BC]">Defend Every Drop • {settings.buildingName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {canInstallApp && !isStandalone && (
              <button
                type="button"
                onClick={promptInstallApp}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-2.5 py-1.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] px-2.5 py-1.5 text-xs font-semibold text-[#FBF3DF] hover:bg-[#4E331B]"
              title="Account Sign In"
            >
              <LogIn className="h-3.5 w-3.5 text-[#F5C542]" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.username : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAppViewMode('PRO')}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-2.5 py-1.5 font-display text-xs font-bold text-[#F5C542] shadow-game-sm hover:bg-[#634022]"
              title="Open Pipeline Kingdom Village View"
            >
              <Castle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Village Map</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      <main className="mx-auto max-w-3xl space-y-4 px-3.5 pt-4 sm:px-4">
        {/* Notification Permission Banner */}
        {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
          <div className="kingdom-card flex flex-col justify-between gap-3 border-[#F5C542] bg-[#FEF3C7] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
              <div>
                <p className="font-display text-sm font-bold text-[#2A1D12]">
                  Enable Instant Leak Alerts
                </p>
                <p className="text-xs text-[#634A32]">
                  Receive an immediate notification on this device whenever a leak or burst is
                  detected.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={enableNotifications}
              className="shrink-0 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              Enable Alerts
            </button>
          </div>
        )}

        {/* TAB 1: LIVE HOME */}
        {consumerTab === 'home' && (
          <div className="space-y-4">
            {/* Hero Status Card */}
            <div className={`rounded-2xl border-4 p-5 shadow-game ${statusMeta.cardClass}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-black/15 bg-white/85 p-2.5 shadow-sm">
                    <StatusIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.badgeText}
                    </span>
                    <h1 className="mt-1.5 font-display text-lg font-bold">{statusMeta.title}</h1>
                    <p className="mt-0.5 text-xs leading-relaxed opacity-95">
                      {statusMeta.subtitle}
                    </p>
                  </div>
                </div>
                {telemetry.simulated && (
                  <span className="shrink-0 rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                    SIMULATED
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/15 pt-3 text-xs font-semibold">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    Defense Valve:{' '}
                    <strong className="font-mono">
                      {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
                        ? 'CLOSE SENT (Unverified)'
                        : 'OPEN'}
                    </strong>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      settings.autoShutOffEnabled
                        ? 'bg-[#166534] text-white'
                        : 'bg-[#475569] text-white'
                    }`}
                  >
                    Auto Shut-Off: {settings.autoShutOffEnabled ? 'ARMED' : 'OFF'}
                  </span>
                </div>
                <span className="font-mono text-[11px] opacity-85">
                  Updated {formatTimeShort(telemetry.timestamp)}
                </span>
              </div>
            </div>

            {/* Inline Active Alert Messages right on Home */}
            {activeAlerts.length > 0 && (
              <div className="space-y-2.5">
                {activeAlerts.slice(0, 2).map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border-2 p-4 shadow-game-sm ${
                      alert.severity === 'CRITICAL'
                        ? 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]'
                        : 'border-[#D97706] bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold">
                        {getProperAlertTitle(alert.category)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="rounded-lg border border-[#7D5128] bg-[#F5C542] px-2.5 py-1 text-[11px] font-bold text-[#2A1D12]"
                        >
                          Acknowledge
                        </button>
                        <button
                          type="button"
                          onClick={() => setConsumerTab('alerts')}
                          className="rounded-lg border border-black/20 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#2A1D12]"
                        >
                          View All
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed">{alert.recommended_action}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Live Flow & Total Water Leaked Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Water Entering</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#125EAB]">
                  {telemetry.sensor_inlet_status === 'DISCONNECTED'
                    ? '--'
                    : telemetry.inlet_flow.toFixed(1)}
                  <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                </p>
              </div>
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Water Leaving</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#166534]">
                  {telemetry.sensor_outlet_status === 'DISCONNECTED'
                    ? '--'
                    : telemetry.outlet_flow.toFixed(1)}
                  <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                </p>
              </div>
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Flow Difference</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#B45309]">
                  {telemetry.system_status === 'SENSOR_FAULT'
                    ? 'ERR'
                    : telemetry.flow_difference.toFixed(1)}
                  {telemetry.system_status !== 'SENSOR_FAULT' && (
                    <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                  )}
                </p>
              </div>
              <div className="kingdom-card border-[#D97706] bg-[#FEF3C7] p-3.5">
                <p className="text-[11px] font-bold text-[#92400E]">Total Water Leaked</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#B91C1C]">
                  {telemetry.estimated_water_loss.toFixed(2)}
                  <span className="ml-1 text-xs font-normal text-[#78350F]">L</span>
                </p>
              </div>
            </div>

            {/* Live Flow Chart */}
            <div className="kingdom-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Live Pipeline Flow Stream
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Real-time inlet vs outlet comparison (Zone A)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={sendTestNotification}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1 text-[11px] font-bold text-[#2A1D12] hover:bg-[#F5C542]"
                >
                  <Bell className="h-3 w-3 text-[#B45309]" />
                  Test Alert
                </button>
              </div>

              <div className="h-52 w-full rounded-xl border border-[#D9C08C] bg-white/80 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="time" tick={{ fill: '#634A32', fontSize: 10 }} minTickGap={20} />
                    <YAxis tick={{ fill: '#634A32', fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF3DF',
                        borderColor: '#7D5128',
                        color: '#2A1D12',
                        fontSize: '11px',
                        borderRadius: '10px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="inlet"
                      name="Entering (L/m)"
                      stroke="#125EAB"
                      fill="#93C5FD"
                      fillOpacity={0.45}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="outlet"
                      name="Leaving (L/m)"
                      stroke="#166534"
                      fill="#86EFAC"
                      fillOpacity={0.35}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Mode Switcher & Demo Raid Tester */}
            <div className="kingdom-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Connection Mode &amp; Leak Simulator
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Use LIVE when your ESP32 hardware is connected, or test leak alerts in DEMO.
                  </p>
                </div>
                <div className="flex rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] p-0.5">
                  <button
                    type="button"
                    onClick={() => setMode('DEMO')}
                    className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                      mode === 'DEMO' ? 'bg-[#F5C542] text-[#2A1D12]' : 'text-[#D9C08C]'
                    }`}
                  >
                    DEMO
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('LIVE')}
                    className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                      mode === 'LIVE' ? 'bg-[#22C55E] text-[#052E16]' : 'text-[#D9C08C]'
                    }`}
                  >
                    LIVE
                  </button>
                </div>
              </div>

              {mode === 'DEMO' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { id: 'NORMAL' as const, label: 'Peaceful Flow' },
                    { id: 'POSSIBLE_LEAK' as const, label: 'Simulate Leak' },
                    { id: 'SUSPECTED_BURST' as const, label: 'Simulate Burst' },
                    { id: 'SENSOR_FAULT' as const, label: 'Sensor Fault' },
                    { id: 'WIFI_DISCONNECTED' as const, label: 'Wi-Fi Offline' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => triggerDemoScenario(s.id)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition ${
                        demoScenario === s.id
                          ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                          : 'border-[#D9C08C] bg-[#EFE0BC] text-[#2A1D12] hover:border-[#7D5128]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetDemo}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-3 py-1.5 text-xs font-bold text-[#F5C542]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DEFENSE VALVE CONTROL */}
        {consumerTab === 'valve' && (
          <div className="space-y-4">
            <div className="kingdom-card p-5">
              <div className="flex items-center justify-between border-b border-[#D9C08C] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#7D5128] bg-[#4E331B] text-[#F5C542]">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="font-display text-base font-bold text-[#2A1D12]">
                      Main Water Shut-Off Valve
                    </h1>
                    <p className="text-xs text-[#634A32]">
                      12V Solenoid Defense Gate •{' '}
                      {mode === 'DEMO' ? 'Demo Simulation Mode' : 'Live Hardware Mode'}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                    telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
                      ? 'bg-[#D92D20] text-white'
                      : 'bg-[#166534] text-white'
                  }`}
                >
                  {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSE SENT' : 'OPEN'}
                </span>
              </div>

              <div className="mt-4 rounded-xl border-2 border-[#D97706] bg-[#FEF3C7] p-3.5 text-xs text-[#78350F]">
                <p className="font-bold">Physical Position: NOT VERIFIED</p>
                <p className="mt-0.5">
                  This valve has no position feedback sensor. Always check a tap or visible pipe to
                  confirm water actually stopped flowing.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    issueValveCommand(
                      'CLOSE_COMMAND_ISSUED',
                      'User requested water shut-off from FlowBalance app'
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#7F1D1D] bg-[#D92D20] px-5 py-4 font-display text-sm font-bold text-white shadow-game-sm hover:bg-[#B91C1C]"
                >
                  <Lock className="h-5 w-5" />
                  Turn Off Water (Close Valve)
                </button>

                <button
                  type="button"
                  onClick={() => setReopenModalOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#14532D] bg-[#166534] px-5 py-4 font-display text-sm font-bold text-white shadow-game-sm hover:bg-[#15803D]"
                >
                  <Unlock className="h-5 w-5" />
                  Turn Water On (Open Valve)
                </button>
              </div>

              <p className="mt-4 text-xs text-[#634A32]">
                Last command: {formatDateTime(telemetry.valve_command_timestamp)} —{' '}
                {telemetry.valve_reason}
              </p>
            </div>

            <div className="kingdom-card p-4 text-xs text-[#2A1D12]">
              <div className="flex items-start gap-2.5">
                <Power className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                <div>
                  <strong>App &amp; Local Auto Shut-Off:</strong>{' '}
                  {settings.autoShutOffEnabled ? (
                    <span>
                      Enabled — FlowBalance automatically commands valve closure when leak rate reaches{' '}
                      <strong className="font-mono">{settings.leakWarningThresholdLpm.toFixed(1)} L/min</strong>{' '}
                      or total leaked reaches{' '}
                      <strong className="font-mono">{settings.autoShutOffLeakLitres.toFixed(1)} L</strong>,
                      and raises a critical alert. Local ESP32 burst protection also stays active offline.
                    </span>
                  ) : (
                    <span>
                      App auto shut-off is currently paused (local ESP32 burst protection remains active offline). You can re-enable it in the Thresholds tab.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: THRESHOLD SETTINGS */}
        {consumerTab === 'thresholds' && (
          <form onSubmit={handleSaveThresholds} className="kingdom-card space-y-4 p-5">
            <div>
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Leak Sensitivity &amp; Thresholds
              </h1>
              <p className="text-xs text-[#634A32]">
                Adjust how much water imbalance triggers leak warnings or major burst alerts.
              </p>
            </div>

            {thresholdErr && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs font-semibold text-[#7F1D1D]">
                {thresholdErr}
              </div>
            )}

            <div className="space-y-4">
              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Small Leak Alert Threshold
                  </label>
                  <span className="font-mono text-sm font-bold text-[#B45309]">
                    {warnThreshold.toFixed(1)} L/min
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={warnThreshold}
                  onChange={(e) => setWarnThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D97706]"
                />
                <p className="mt-1 text-[11px] text-[#634A32]">
                  Sends a leak warning when water entering exceeds water leaving by this amount.
                </p>
              </div>

              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Major Burst Alert Threshold
                  </label>
                  <span className="font-mono text-sm font-bold text-[#D92D20]">
                    {burstThreshold.toFixed(1)} L/min
                  </span>
                </div>
                <input
                  type="range"
                  min="3.0"
                  max="20.0"
                  step="0.5"
                  value={burstThreshold}
                  onChange={(e) => setBurstThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D92D20]"
                />
                <p className="mt-1 text-[11px] text-[#634A32]">
                  Triggers a critical burst alarm when water loss exceeds this threshold.
                </p>
              </div>

              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Delay Before Alert (Ignore Brief Taps)
                  </label>
                  <span className="font-mono text-sm font-bold text-[#125EAB]">{persistSec} sec</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="1"
                  value={persistSec}
                  onChange={(e) => setPersistSec(Number(e.target.value))}
                  className="mt-2 w-full accent-[#125EAB]"
                />
              </div>

              <div className="rounded-xl border-2 border-[#7D5128] bg-[#EFE0BC] p-4 space-y-3">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-bold text-[#2A1D12]">
                      Auto Turn Off Valve When Leak Exceeds Threshold
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#634A32]">
                      Automatically issues a valve CLOSE command and sends a critical alert as soon as leak rate or total leaked passes your limit.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoShutOffEnabled}
                    onChange={(e) => setAutoShutOffEnabled(e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#166534]"
                  />
                </label>

                <div className="border-t border-[#D9C08C] pt-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#2A1D12]">
                      Max Total Water Leaked Before Auto Shut-Off
                    </label>
                    <span className="font-mono text-sm font-bold text-[#B91C1C]">
                      {autoShutOffLeakLitres.toFixed(1)} L
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="25.0"
                    step="0.5"
                    value={autoShutOffLeakLitres}
                    onChange={(e) => setAutoShutOffLeakLitres(Number(e.target.value))}
                    disabled={!autoShutOffEnabled}
                    className="mt-2 w-full accent-[#D92D20] disabled:opacity-50"
                  />
                  <p className="mt-1 text-[11px] text-[#634A32]">
                    Also auto-closes immediately whenever leak rate stays above{' '}
                    {warnThreshold.toFixed(1)} L/min for {persistSec} sec.
                  </p>
                </div>
              </div>

              <label className="kingdom-inset flex cursor-pointer items-center justify-between p-4">
                <span className="text-xs font-bold text-[#2A1D12]">Play Alert Sound Chime</span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#7D5128]"
                />
              </label>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#7D5128] bg-[#F5C542] px-5 py-3.5 font-display text-sm font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              <Save className="h-4 w-4" />
              Save Threshold Settings
            </button>
          </form>
        )}

        {/* TAB 4: PROPER ALERT MESSAGES & EMERGENCY CONTACTS */}
        {consumerTab === 'alerts' && (
          <div className="space-y-4">
            <div className="kingdom-card p-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-base font-bold text-[#2A1D12]">
                  Pipeline Alert Log ({activeAlerts.length} Active)
                </h1>
                <span className="font-mono text-xs font-bold text-[#B91C1C]">
                  Total Leaked: {telemetry.estimated_water_loss.toFixed(2)} L
                </span>
              </div>

              {alerts.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#634A32]">
                  Your pipeline is peaceful — no leaks or alerts have been recorded.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {alerts.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-xl border-2 p-3.5 text-xs ${
                        a.severity === 'CRITICAL'
                          ? 'border-[#991B1B] bg-[#FEE2E2]'
                          : 'border-[#D97706] bg-[#FEF3C7]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#2A1D12]">
                          {getProperAlertTitle(a.category)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            a.status === 'ACTIVE'
                              ? 'bg-[#D92D20] text-white'
                              : a.status === 'ACKNOWLEDGED'
                              ? 'bg-[#F5C542] text-[#2A1D12]'
                              : 'bg-[#166534] text-white'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>

                      <p className="mt-1.5 leading-relaxed text-[#2A1D12]">
                        {a.recommended_action}
                      </p>

                      <p className="mt-1.5 font-mono text-[10px] text-[#634A32]">
                        {formatDateTime(a.timestamp)} • Entering: {a.inlet_flow.toFixed(1)} L/m •
                        Leaving: {a.outlet_flow.toFixed(1)} L/m • Total Water Leaked:{' '}
                        {a.estimated_water_loss.toFixed(2)} L
                      </p>

                      {a.status !== 'RESOLVED' && (
                        <div className="mt-2.5 flex gap-2">
                          {a.status === 'ACTIVE' && (
                            <button
                              type="button"
                              onClick={() => acknowledgeAlert(a.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#F5C542] px-3 py-1 font-bold text-[#2A1D12]"
                            >
                              <Check className="h-3 w-3" /> Acknowledge
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => resolveAlert(a.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#166534] px-3 py-1 font-bold text-white"
                          >
                            <CheckCheck className="h-3 w-3" /> Mark Resolved
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Emergency Contacts */}
            <div className="kingdom-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Emergency Plumber &amp; Contacts
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Enter your trusted plumber or building manager phone numbers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingContacts((v) => !v)}
                  className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3 py-1 text-xs font-bold text-[#2A1D12]"
                >
                  {editingContacts ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {editingContacts ? (
                <form onSubmit={handleSaveContacts} className="mt-3 space-y-2.5">
                  {draftContacts.slice(0, 3).map((c) => (
                    <div key={c.id} className="kingdom-inset p-3 text-xs">
                      <p className="font-bold text-[#2A1D12]">{c.role}</p>
                      <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Name"
                          value={c.name}
                          onChange={(e) =>
                            setDraftContacts((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x))
                            )
                          }
                          className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5"
                        />
                        <input
                          type="tel"
                          placeholder="Phone number"
                          value={c.phone}
                          onChange={(e) =>
                            setDraftContacts((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, phone: e.target.value } : x))
                            )
                          }
                          className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="submit"
                    className="w-full rounded-xl border-2 border-[#7D5128] bg-[#F5C542] py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
                  >
                    Save Contacts
                  </button>
                </form>
              ) : (
                <div className="mt-3 space-y-2">
                  {contacts.filter((c) => c.name.trim() && c.phone.trim()).length === 0 ? (
                    <p className="text-xs text-[#634A32]">
                      No contacts saved yet. Tap Edit to add your plumber or building manager.
                    </p>
                  ) : (
                    contacts
                      .filter((c) => c.name.trim() && c.phone.trim())
                      .map((c) => (
                        <a
                          key={c.id}
                          href={`tel:${c.phone.replace(/\s+/g, '')}`}
                          className="flex items-center justify-between rounded-xl border-2 border-[#166534] bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-bold text-[#14532D]"
                        >
                          <span>
                            {c.name} ({c.role}) — {c.phone}
                          </span>
                          <Phone className="h-4 w-4 text-[#166534]" />
                        </a>
                      ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Clash of Clans Wood & Gold Bottom App Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] text-[#EFE0BC] shadow-2xl">
        <div className="mx-auto grid max-w-3xl grid-cols-4">
          {(
            [
              { id: 'home', label: 'Live', icon: Activity },
              { id: 'valve', label: 'Valve', icon: Lock },
              { id: 'thresholds', label: 'Thresholds', icon: Sliders },
              {
                id: 'alerts',
                label: 'Alerts',
                icon: Swords,
                badge: activeAlerts.length > 0 ? activeAlerts.length : undefined,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = consumerTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setConsumerTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-2.5 font-display text-[11px] font-bold transition ${
                  active ? 'bg-[#2E1C0D] text-[#F5C542]' : 'text-[#EFE0BC] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-0.5">{item.label}</span>
                {'badge' in item && item.badge !== undefined && (
                  <span className="absolute right-1/4 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-[#D92D20] px-1 font-mono text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
```

---

## `src/components/common/AuthModal.tsx`

```tsx
import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register, currentUser, logout } =
    useFlowBalance();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res =
      tab === 'login'
        ? await login(identifier, password)
        : await register(username, email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed');
      return;
    }
    setPassword('');
    setAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#F5C542]" />
            <h3 className="font-display text-sm font-bold text-[#F5C542]">
              Operator Authentication
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF] hover:bg-[#7D5128]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 text-xs">
          {currentUser ? (
            <div className="space-y-4">
              <div className="kingdom-inset flex items-center gap-3 p-3.5">
                <ShieldCheck className="h-6 w-6 text-[#166534]" />
                <div>
                  <p className="font-bold text-[#2A1D12]">
                    Signed in as {currentUser.username} ({currentUser.role})
                  </p>
                  <p className="text-[11px] text-[#634A32]">{currentUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setAuthModalOpen(false);
                }}
                className="w-full rounded-xl border-2 border-[#7F1D1D] bg-[#D92D20] py-2 font-display font-bold text-white"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex gap-2 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 font-display font-bold ${
                    tab === 'login' ? 'bg-[#4E331B] text-[#F5C542]' : 'text-[#634A32]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 font-display font-bold ${
                    tab === 'register' ? 'bg-[#4E331B] text-[#F5C542]' : 'text-[#634A32]'
                  }`}
                >
                  Register Account
                </button>
              </div>

              {error && (
                <div className="mb-3 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-2.5 text-[#7F1D1D]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {tab === 'login' ? (
                  <div>
                    <label className="block font-semibold text-[#634A32]">
                      Username or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block font-semibold text-[#634A32]">Username</label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. commander01"
                        className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#634A32]">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="operator@facility.org"
                        className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block font-semibold text-[#634A32]">
                    Password {tab === 'register' && '(min 8 chars)'}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] py-2 font-display font-bold text-[#2A1D12] shadow-game-sm"
                >
                  {tab === 'login' ? (
                    <>
                      <LogIn className="h-4 w-4" />
                      {submitting ? 'Signing In...' : 'Sign In'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      {submitting ? 'Creating...' : 'Create Account'}
                    </>
                  )}
                </button>
              </form>

              <p className="mt-3 text-[11px] text-[#634A32]">
                First registered account becomes Facility Administrator; subsequent accounts start
                with Operator permissions.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/common/DemoControlBar.tsx`

```tsx
import React from 'react';
import {
  Activity,
  AlertTriangle,
  Droplets,
  Flame,
  RotateCcw,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { DemoScenario, FaultTarget } from '../../types/flowbalance';

export const DemoControlBar: React.FC = () => {
  const { mode, demoScenario, faultTarget, triggerDemoScenario, resetDemo } = useFlowBalance();

  if (mode !== 'DEMO') return null;

  const scenarios: {
    id: DemoScenario;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
    activeClass: string;
  }[] = [
    {
      id: 'NORMAL',
      label: 'Peaceful Flow',
      sub: '10.0 / 9.8',
      icon: Droplets,
      activeClass: 'border-[#166534] bg-[#22C55E] text-[#052E16]',
    },
    {
      id: 'POSSIBLE_LEAK',
      label: 'Leak Raid',
      sub: '10.0 / 7.0',
      icon: AlertTriangle,
      activeClass: 'border-[#92400E] bg-[#F5C542] text-[#2A1D12]',
    },
    {
      id: 'SUSPECTED_BURST',
      label: 'Burst Raid!',
      sub: '15.0 / 2.0',
      icon: Flame,
      activeClass: 'border-[#7F1D1D] bg-[#D92D20] text-white',
    },
    {
      id: 'SENSOR_FAULT',
      label: 'Sensor Fault',
      sub: 'Tower Damaged',
      icon: Wrench,
      activeClass: 'border-[#78350F] bg-[#F59E0B] text-[#2A1D12]',
    },
    {
      id: 'WIFI_DISCONNECTED',
      label: 'Wi-Fi Lost',
      sub: 'ESP32 Guard On',
      icon: WifiOff,
      activeClass: 'border-slate-700 bg-slate-700 text-white',
    },
  ];

  return (
    <div className="border-b-2 border-[#7D5128] bg-[#EFE0BC] px-4 py-2.5 text-[#2A1D12] lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            <Activity className="h-3 w-3" />
            Demo Raid Simulator
          </span>
          <span className="hidden text-xs font-medium text-[#634A32] xl:inline">
            Simulated telemetry only — never operates physical ESP32 hardware
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {scenarios.map((s) => {
            const Icon = s.icon;
            const active = demoScenario === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => triggerDemoScenario(s.id, faultTarget)}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-left transition ${
                  active
                    ? `${s.activeClass} font-bold shadow-game-sm`
                    : 'border-[#C9A86A] bg-[#FBF3DF] text-[#2A1D12] hover:border-[#7D5128]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-semibold leading-none">{s.label}</span>
                <span className="hidden font-mono text-[10px] opacity-80 sm:inline">{s.sub}</span>
              </button>
            );
          })}

          {demoScenario === 'SENSOR_FAULT' && (
            <select
              aria-label="Fault sensor channel"
              value={faultTarget}
              onChange={(e) => triggerDemoScenario('SENSOR_FAULT', e.target.value as FaultTarget)}
              className="rounded-xl border-2 border-[#7D5128] bg-[#FBF3DF] px-2 py-1 font-mono text-[11px] font-semibold text-[#2A1D12] focus:outline-none"
            >
              <option value="outlet">Outlet Disconnected</option>
              <option value="inlet">Inlet Disconnected</option>
              <option value="both">Both Inconsistent</option>
            </select>
          )}

          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-2.5 py-1 text-[11px] font-bold text-[#F5C542] transition hover:bg-[#3B2411]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/common/EmergencyBanner.tsx`

```tsx
import React from 'react';
import { ArrowRight, Phone, ShieldAlert } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { formatDateTime, SimulatedTag, ValveCommandBadge } from './StatusBadge';

export const EmergencyBanner: React.FC = () => {
  const { telemetry, contacts, openEmergencyCentre, setActiveNav } = useFlowBalance();

  const isCritical =
    telemetry.system_status === 'SUSPECTED_BURST' || telemetry.valve_command === 'FAULT';

  if (!isCritical) return null;

  const configuredContacts = contacts.filter((c) => c.name.trim() && c.phone.trim());
  const primary = configuredContacts.find((c) => c.priority === 'PRIMARY') || configuredContacts[0];
  const secondary =
    configuredContacts.find((c) => c.id !== primary?.id && c.priority === 'SECONDARY') ||
    configuredContacts.find((c) => c.id !== primary?.id);

  return (
    <div className="mb-5 rounded-2xl border-4 border-[#991B1B] bg-gradient-to-r from-[#FEE2E2] via-[#FEF2F2] to-[#FBF3DF] p-4 text-[#2A1D12] shadow-game">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D92D20] px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              <ShieldAlert className="h-3.5 w-3.5" />
              CRITICAL RAID ALERT
            </span>
            <ValveCommandBadge command={telemetry.valve_command} />
            {telemetry.simulated && <SimulatedTag />}
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-[#7F1D1D]">
              Suspected Major Pipeline Burst — Kitchen Keep (Zone A)
            </h2>
            <p className="mt-0.5 text-xs text-[#450A0A]">
              Detected: <span className="font-mono">{formatDateTime(telemetry.timestamp)}</span> •
              Inlet <span className="font-mono font-bold">{telemetry.inlet_flow.toFixed(1)} L/min</span>{' '}
              vs Outlet{' '}
              <span className="font-mono font-bold">{telemetry.outlet_flow.toFixed(1)} L/min</span> •
              Est. Unaccounted Loss:{' '}
              <span className="font-mono font-bold">
                {telemetry.estimated_water_loss.toFixed(2)} L
              </span>
            </p>
          </div>

          <ol className="grid gap-1.5 text-xs font-medium text-[#450A0A] sm:grid-cols-2">
            <li>1. Confirm close command in Defense Command; check downstream taps.</li>
            <li>2. Stay clear of wet electrical outlets, panels, or power strips.</li>
            <li>3. Inform building maintenance &amp; contact a licensed plumber.</li>
            <li>4. Do NOT reopen the valve until physically inspected and repaired.</li>
          </ol>
        </div>

        <div className="flex shrink-0 flex-col gap-2 rounded-xl border-2 border-[#7D5128] bg-[#FBF3DF] p-3 lg:w-72">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7D5128]">
            Emergency Contacts
          </p>
          {primary ? (
            <div className="space-y-2">
              <a
                href={`tel:${primary.phone.replace(/\s+/g, '')}`}
                className="flex items-center justify-between rounded-lg bg-[#D92D20] px-3 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
              >
                <span className="truncate">
                  Call {primary.name} ({primary.role})
                </span>
                <Phone className="h-3.5 w-3.5 shrink-0" />
              </a>
              {secondary && (
                <a
                  href={`tel:${secondary.phone.replace(/\s+/g, '')}`}
                  className="flex items-center justify-between rounded-lg border border-[#7D5128] bg-[#EFE0BC] px-3 py-2 text-xs font-semibold text-[#2A1D12]"
                >
                  <span className="truncate">
                    Call {secondary.name} ({secondary.role})
                  </span>
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#125EAB]" />
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[#634A32]">
                No emergency phone numbers configured yet. Enter administrator-verified contacts.
              </p>
              <button
                type="button"
                onClick={openEmergencyCentre}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3 py-1.5 text-xs font-bold text-[#2A1D12]"
              >
                Configure Contacts <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 text-[11px] font-bold">
            <button type="button" onClick={() => setActiveNav('valve')} className="text-[#B91C1C] hover:underline">
              Defense Command
            </button>
            <button type="button" onClick={openEmergencyCentre} className="text-[#125EAB] hover:underline">
              Emergency Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/common/StatusBadge.tsx`

```tsx
import React from 'react';
import { SystemStatus, ValveCommandState } from '../../types/flowbalance';

export const SystemStatusBadge: React.FC<{ status: SystemStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  const styles: Record<SystemStatus, { bg: string; text: string; dot: string; label: string }> = {
    NORMAL: {
      bg: 'bg-[#166534] border-[#4ADE80]',
      text: 'text-white',
      dot: 'bg-[#4ADE80]',
      label: 'PEACEFUL • NORMAL',
    },
    POSSIBLE_LEAK: {
      bg: 'bg-[#D97706] border-[#FDE68A]',
      text: 'text-white',
      dot: 'bg-[#FEF08A] animate-pulse',
      label: 'RAID WARN • LEAK',
    },
    SUSPECTED_BURST: {
      bg: 'bg-[#B91C1C] border-[#FCA5A5]',
      text: 'text-white',
      dot: 'bg-white animate-ping',
      label: 'BURST RAID!',
    },
    SENSOR_FAULT: {
      bg: 'bg-[#92400E] border-[#F5C542]',
      text: 'text-[#FEF3C7]',
      dot: 'bg-[#F5C542]',
      label: 'SENSOR FAULT',
    },
    COMM_FAILURE: {
      bg: 'bg-[#334155] border-[#94A3B8]',
      text: 'text-slate-100',
      dot: 'bg-slate-300',
      label: 'LINK OFFLINE',
    },
  };

  const s = styles[status];
  const pad = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 font-mono font-bold tracking-wider shadow-sm ${s.bg} ${s.text} ${pad}`}
    >
      <span className="relative flex h-2 w-2">
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  );
};

export const ValveCommandBadge: React.FC<{ command: ValveCommandState }> = ({ command }) => {
  if (command === 'OPEN') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4ADE80] bg-[#166534] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
        CMD: OPEN
      </span>
    );
  }
  if (command === 'CLOSE_COMMAND_ISSUED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FCA5A5] bg-[#B91C1C] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
        CLOSE CMD ISSUED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542] bg-[#92400E] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FEF3C7]">
      VALVE FAULT
    </span>
  );
};

export const SimulatedTag: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center rounded-full border border-[#C4B5FD] bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white ${className}`}
  >
    SIMULATED
  </span>
);

export function formatTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--:--';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return 'Unknown';
  }
}
```

---

## `src/components/common/ToastContainer.tsx`

```tsx
import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFlowBalance();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const styles = {
            info: 'border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12]',
            success: 'border-[#166534] bg-[#DCFCE7] text-[#14532D]',
            warning: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
            critical: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
          }[toast.variant];

          const Icon = {
            info: Info,
            success: CheckCircle2,
            warning: AlertTriangle,
            critical: ShieldAlert,
          }[toast.variant];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 shadow-xl ${styles}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xs font-bold tracking-wide">{toast.title}</p>
                <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-1 opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
```

---

## `src/components/common/ValveReopenModal.tsx`

```tsx
import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const ValveReopenModal: React.FC = () => {
  const { reopenModalOpen, setReopenModalOpen, issueValveCommand, mode, telemetry } =
    useFlowBalance();

  const [inspectedPipes, setInspectedPipes] = useState(false);
  const [tapsClosed, setTapsClosed] = useState(false);
  const [dryElectrical, setDryElectrical] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!reopenModalOpen) return null;

  const allChecked = inspectedPipes && tapsClosed && dryElectrical;

  const handleConfirm = async () => {
    if (!allChecked) return;
    setSubmitting(true);
    const res = await issueValveCommand(
      'OPEN',
      'Operator confirmed physical inspection safety checklist before reopening',
      true
    );
    setSubmitting(false);
    if (res.ok) {
      setInspectedPipes(false);
      setTapsClosed(false);
      setDryElectrical(false);
      setReopenModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#F5C542]" />
            <h3 className="font-display text-sm font-bold tracking-wide text-[#F5C542]">
              Safety Confirmation — Reopen Defense Valve
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setReopenModalOpen(false)}
            className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF] hover:bg-[#7D5128]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs leading-relaxed">
          <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-[#7F1D1D]">
            <p className="font-bold">Warning Before Reopening</p>
            <p className="mt-1">
              FlowBalance never automatically reopens a valve after an isolation event. Physical valve
              closure and downstream repair cannot be verified electronically because the prototype has no
              position feedback switch or pressure sensor.
            </p>
          </div>

          {telemetry.system_status === 'SUSPECTED_BURST' && (
            <p className="rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-2.5 font-medium text-[#78350F]">
              Current state is <strong>SUSPECTED BURST</strong>. Confirm a plumber or qualified
              maintenance technician has inspected the line before restoring water.
            </p>
          )}

          {mode === 'DEMO' && (
            <p className="rounded-xl border border-[#C4B5FD] bg-[#EDE9FE] p-2.5 text-[#4C1D95]">
              <strong>Demo Mode Active:</strong> Confirming updates the simulated valve state only.
              No real hardware command will be transmitted.
            </p>
          )}

          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={inspectedPipes}
                onChange={(e) => setInspectedPipes(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm the monitored pipeline section has been physically inspected and any leak or
                burst has been repaired.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={tapsClosed}
                onChange={(e) => setTapsClosed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm downstream taps/appliances are in a safe state and I will monitor Live
                Telemetry for 3–5 minutes after reopening.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={dryElectrical}
                onChange={(e) => setDryElectrical(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm the area around the 12V solenoid valve, relay module, and ESP32 power supply
                is dry and electrically safe.
              </span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#D9C08C] bg-[#EFE0BC] px-5 py-3.5">
          <button
            type="button"
            onClick={() => setReopenModalOpen(false)}
            className="rounded-xl border border-[#7D5128] bg-[#FBF3DF] px-3.5 py-2 text-xs font-semibold text-[#2A1D12]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!allChecked || submitting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 text-xs font-bold text-[#2A1D12] shadow-game-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Confirm & Request Reopening'}
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/layout/Sidebar.tsx`

```tsx
import React from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Castle,
  Hammer,
  MapPin,
  ScrollText,
  Settings,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { NavSection } from '../../types/flowbalance';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeNav, setActiveNav, alerts, telemetry, battleLogs, kingdomXp, townHallLevel } =
    useFlowBalance();

  const activeAlertsCount = alerts.filter((a) => a.status === 'ACTIVE').length;
  const isEmergency = telemetry.system_status === 'SUSPECTED_BURST';

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
    badgeTone?: 'red' | 'gold' | 'green';
  }[] = [
    { id: 'overview', label: 'Kingdom Overview', icon: Castle },
    { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
    { id: 'zones', label: 'Pipeline Zones', icon: MapPin },
    {
      id: 'alerts',
      label: 'Raid Alerts',
      icon: Swords,
      badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
      badgeTone: isEmergency ? 'red' : 'gold',
    },
    { id: 'analytics', label: 'Resource Analytics', icon: BarChart3 },
    {
      id: 'valve',
      label: 'Defense Command',
      icon: Shield,
      badge: telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSED' : undefined,
      badgeTone: 'red',
    },
    { id: 'maintenance', label: "Builder's Workshop", icon: Hammer },
    {
      id: 'battlelog',
      label: 'Battle Log',
      icon: ScrollText,
      badge: battleLogs.length > 0 ? battleLogs.length : undefined,
      badgeTone: 'gold',
    },
    { id: 'achievements', label: 'Achievements', icon: Award, badge: `${kingdomXp} XP`, badgeTone: 'green' },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: NavSection) => {
    setActiveNav(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col border-r-4 border-[#7D5128] bg-gradient-to-b from-[#4E331B] via-[#3E2714] to-[#2B1B0E] text-[#FBF3DF]">
      <div className="flex h-16 items-center justify-between border-b-2 border-[#7D5128] px-4">
        <div>
          <p className="font-display text-base font-bold tracking-wide text-[#F5C542]">
            FLOWBALANCE
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#EFE0BC]">
            Pipeline Kingdom • TH {townHallLevel}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg bg-[#2E1C0D] p-1.5 text-[#F5C542] hover:bg-[#7D5128] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'border-[#F5C542] bg-[#FBF3DF] text-[#2A1D12] shadow-game-sm'
                  : 'border-[#634022]/60 bg-[#321F0F]/80 text-[#FBF3DF] hover:border-[#C98F1B] hover:bg-[#5A3B1F]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[#B45309]' : 'text-[#F5C542]'}`}
                />
                <span className="font-display tracking-wide">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    item.badgeTone === 'red'
                      ? 'bg-[#D92D20] text-white'
                      : item.badgeTone === 'green'
                      ? 'bg-[#166534] text-[#BBF7D0]'
                      : 'bg-[#F5C542] text-[#2A1D12]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t-2 border-[#7D5128] p-3.5">
        <div className="rounded-xl border border-[#7D5128] bg-[#2B1B0E] p-3 text-[11px]">
          <p className="font-display font-bold text-[#F5C542]">ESP32 Hardware Guard</p>
          <p className="mt-1 text-[#EFE0BC]">
            ESP32-WROOM • 2× YF-S201 • 12V NC Solenoid Relay
          </p>
          <p className="mt-1 text-[10px] text-[#D9C08C]">
            No pressure sensor • No physical valve switch
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={onCloseMobile} />
          <aside className="relative z-10 w-72 max-w-[85vw]">{content}</aside>
        </div>
      )}
    </>
  );
};
```

---

## `src/components/layout/TopBar.tsx`

```tsx
import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Castle,
  Droplets,
  LifeBuoy,
  Menu,
  Radio,
  ShieldAlert,
  ShieldCheck,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { SystemStatusBadge } from '../common/StatusBadge';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    mode,
    setMode,
    telemetry,
    alerts,
    mqttStatus,
    settings,
    townHallLevel,
    setActiveNav,
    openEmergencyCentre,
    setSelectedBuilding,
    setAppViewMode,
  } = useFlowBalance();

  const [notifOpen, setNotifOpen] = useState(false);
  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const isCommLost = telemetry.system_status === 'COMM_FAILURE' || telemetry.stale;

  return (
    <header className="sticky top-0 z-30 border-b-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] px-3 py-2 text-[#FBF3DF] shadow-lg lg:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Emblem + Kingdom Title + Town Hall Level */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] p-2 text-[#F5C542] hover:bg-[#4E331B] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Original FlowBalance Crest Emblem */}
          <button
            type="button"
            onClick={() => setActiveNav('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F5C542] bg-gradient-to-b from-[#2997FF] to-[#125EAB] shadow-game-sm">
              <Droplets className="h-5 w-5 text-white drop-shadow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-[#F5C542] sm:text-base">
                  PIPELINE KINGDOM
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBuilding('town-hall');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#F5C542]/60 bg-[#2E1C0D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#F5C542] hover:bg-[#4E331B]"
                  title="Inspect Town Hall"
                >
                  <Castle className="h-3 w-3" /> TH {townHallLevel}
                </span>
              </div>
              <p className="text-[10px] text-[#EFE0BC]">
                Defend Every Drop. • {settings.buildingName}
              </p>
            </div>
          </button>

          <div className="hidden xl:block">
            <SystemStatusBadge status={telemetry.system_status} />
          </div>
        </div>

        {/* Center: Game-Style Resource Indicators */}
        <div className="hidden flex-wrap items-center gap-2 2xl:flex">
          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Total monitored water volume"
          >
            <Droplets className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-white">
              {telemetry.total_monitored_volume.toFixed(1)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">Monitored</span>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Estimated water potentially unaccounted for (not a direct leak volume meter)"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-[#F5C542]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#F5C542]">
              {telemetry.estimated_water_loss.toFixed(2)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">
              {telemetry.simulated ? 'Est. Loss (Sim)' : 'Est. Loss'}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Estimated water conserved via isolation"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#4ADE80]">
              {telemetry.estimated_water_saved.toFixed(2)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">
              {telemetry.simulated ? 'Conserved (Sim)' : 'Est. Saved'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1">
            <ShieldAlert className="h-3.5 w-3.5 text-[#F87171]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-white">
              {activeAlerts.length}
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">Incidents</span>
          </div>
        </div>

        {/* Right: Connectivity, Mode Toggle, SOS, Bell, Operator */}
        <div className="flex items-center gap-2">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold sm:flex ${
              isCommLost
                ? 'border-red-400 bg-[#B91C1C] text-white'
                : mode === 'DEMO'
                ? 'border-[#C4B5FD] bg-[#6D28D9] text-white'
                : mqttStatus.connected
                ? 'border-[#4ADE80] bg-[#166534] text-white'
                : 'border-[#F5C542] bg-[#92400E] text-[#FEF3C7]'
            }`}
          >
            {isCommLost ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
            <span>
              {isCommLost
                ? 'LINK LOST'
                : mode === 'DEMO'
                ? 'DEMO SIM'
                : mqttStatus.connected
                ? 'MQTT LIVE'
                : 'BROKER WAIT'}
            </span>
          </div>

          {/* Explicit DEMO / LIVE Switcher */}
          <div className="flex items-center rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] p-0.5">
            <button
              type="button"
              onClick={() => setMode('DEMO')}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                mode === 'DEMO'
                  ? 'bg-[#F5C542] text-[#2A1D12] shadow-sm'
                  : 'text-[#D9C08C] hover:text-white'
              }`}
            >
              DEMO
            </button>
            <button
              type="button"
              onClick={() => setMode('LIVE')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                mode === 'LIVE'
                  ? 'bg-[#22C55E] text-[#052E16] shadow-sm'
                  : 'text-[#D9C08C] hover:text-white'
              }`}
            >
              <Radio className="h-2.5 w-2.5" />
              LIVE
            </button>
          </div>

          {/* Switch back to Homeowner Mobile App Mode */}
          <button
            type="button"
            onClick={() => setAppViewMode('CONSUMER')}
            className="hidden items-center gap-1 rounded-lg border-2 border-[#7D5128] bg-[#2997FF] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-game-sm hover:bg-[#1D4ED8] sm:inline-flex"
            title="Switch to Simple Homeowner App"
          >
            App View
          </button>

          {/* Quick Emergency Assistance Button */}
          <button
            type="button"
            onClick={openEmergencyCentre}
            className="hidden items-center gap-1 rounded-lg border-2 border-[#FCA5A5] bg-[#B91C1C] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-game-sm transition hover:bg-[#D92D20] md:inline-flex"
            title="Open Emergency Assistance & Contacts"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            SOS Guide
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] p-2 text-[#F5C542] hover:bg-[#4E331B]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {activeAlerts.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-[#D92D20] px-1 font-mono text-[10px] font-bold text-white">
                  {activeAlerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border-2 border-[#7D5128] bg-[#FBF3DF] p-3 text-[#2A1D12] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#D9C08C] pb-2">
                  <span className="font-display text-xs font-bold">
                    Active Raids ({activeAlerts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveNav('alerts');
                    }}
                    className="text-[11px] font-bold text-[#125EAB] hover:underline"
                  >
                    Open Raid Alerts
                  </button>
                </div>
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {activeAlerts.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#634A32]">
                      Village is peaceful — no active raids.
                    </p>
                  ) : (
                    activeAlerts.slice(0, 5).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveNav('alerts');
                        }}
                        className="w-full rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-2.5 text-left hover:border-[#7D5128]"
                      >
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            a.severity === 'CRITICAL' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                          }`}
                        >
                          {a.severity} • {a.category.replace(/_/g, ' ')}
                        </span>
                        <p className="mt-1 line-clamp-2 text-[11px] text-[#2A1D12]">
                          {a.recommended_action}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Operator Profile */}
          <button
            type="button"
            onClick={() => setActiveNav('achievements')}
            className="hidden items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] px-2.5 py-1.5 text-left hover:bg-[#4E331B] sm:flex"
            title="View Commander Achievements"
          >
            <User className="h-3.5 w-3.5 text-[#F5C542]" />
            <span className="text-[11px] font-semibold text-[#FBF3DF]">Commander</span>
          </button>
        </div>
      </div>

      {/* Compact Resource Strip on smaller screens */}
      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#7D5128]/60 pt-2 text-[10px] 2xl:hidden">
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#38BDF8]">
          Monitored: {telemetry.total_monitored_volume.toFixed(1)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#F5C542]">
          Est. Loss{telemetry.simulated ? ' (Sim)' : ''}: {telemetry.estimated_water_loss.toFixed(2)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#4ADE80]">
          Conserved{telemetry.simulated ? ' (Sim)' : ''}: {telemetry.estimated_water_saved.toFixed(2)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#FCA5A5]">
          Incidents: {activeAlerts.length}
        </span>
      </div>
    </header>
  );
};
```

---

## `src/components/village/BuildingInspectorModal.tsx`

```tsx
import React from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Castle,
  Cpu,
  Droplets,
  Hammer,
  MapPin,
  Shield,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { formatDateTime, SimulatedTag, SystemStatusBadge, ValveCommandBadge } from '../common/StatusBadge';

export const BuildingInspectorModal: React.FC = () => {
  const {
    selectedBuilding,
    setSelectedBuilding,
    telemetry,
    alerts,
    mode,
    settings,
    townHallLevel,
    kingdomXp,
    upgradeTownHall,
    setActiveNav,
    openEmergencyCentre,
  } = useFlowBalance();

  if (!selectedBuilding) return null;

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const connectedSensorsCount =
    (telemetry.sensor_inlet_status === 'OK' ? 1 : 0) +
    (telemetry.sensor_outlet_status === 'OK' ? 1 : 0);

  const nextThCost = townHallLevel * 100;

  const go = (nav: Parameters<typeof setActiveNav>[0]) => {
    setSelectedBuilding(null);
    setActiveNav(nav);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
        {/* Wood Header */}
        <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] px-5 py-3.5 text-[#FBF3DF]">
          <div className="flex items-center gap-2.5">
            <Castle className="h-5 w-5 text-[#F5C542]" />
            <div>
              <h3 className="font-display text-base font-bold tracking-wide text-[#F5C542]">
                {selectedBuilding === 'town-hall' && `Town Hall — Facility Command Center (Lv.${townHallLevel})`}
                {selectedBuilding === 'water-collector' && 'Water Collector — Inlet YF-S201 Sensor'}
                {selectedBuilding === 'distribution-collector' && 'Distribution Collector — Outlet YF-S201 Sensor'}
                {selectedBuilding === 'water-storage' && 'Water Storage — Cumulative Monitored Volume'}
                {selectedBuilding === 'watchtower' && 'Watchtower — Dual-Flow Anomaly Detection'}
                {selectedBuilding === 'defense-tower' && 'Defense Tower — 12V Solenoid Valve Guard'}
                {selectedBuilding === 'builder-hut' && 'Builder Hut — Workshop & Repair Operations'}
                {selectedBuilding === 'pipeline-walls' && 'Pipeline Walls — Network Protection Perimeter'}
                {selectedBuilding === 'pipeline-zones' && 'Pipeline Zones — Village District Overview'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedBuilding(null)}
            className="rounded-lg bg-[#2E1C0D] p-1.5 text-[#FBF3DF] hover:bg-[#7D5128]"
            aria-label="Close building inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[78vh] space-y-4 overflow-y-auto p-5 text-xs">
          {selectedBuilding === 'town-hall' && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Facility ID
                  </span>
                  <span className="mt-1 block font-mono font-bold text-[#2A1D12]">
                    {telemetry.device_id}
                  </span>
                  <span className="text-[11px] text-[#634A32]">{settings.buildingName}</span>
                </div>
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Overall Health
                  </span>
                  <div className="mt-1">
                    <SystemStatusBadge status={telemetry.system_status} />
                  </div>
                </div>
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Connected Sensors
                  </span>
                  <span className="mt-1 block font-mono text-base font-bold text-[#125EAB]">
                    {connectedSensorsCount} / 2 OK
                  </span>
                </div>
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Active Incidents
                  </span>
                  <span className="mt-1 block font-mono text-base font-bold text-[#D92D20]">
                    {activeAlerts.length}
                  </span>
                </div>
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Total Monitored
                  </span>
                  <span className="mt-1 flex items-center gap-1 font-mono text-sm font-bold text-[#125EAB]">
                    {telemetry.total_monitored_volume.toFixed(1)} L
                    {telemetry.simulated && <SimulatedTag />}
                  </span>
                </div>
                <div className="kingdom-inset p-3">
                  <span className="block text-[10px] font-semibold uppercase text-[#634A32]">
                    Operational Mode
                  </span>
                  <span className="mt-1 block font-mono font-bold text-[#2A1D12]">{mode} MODE</span>
                </div>
              </div>

              <div className="kingdom-inset flex items-center justify-between px-3.5 py-2.5">
                <span className="font-semibold text-[#634A32]">Last Telemetry Received</span>
                <span className="font-mono font-semibold text-[#2A1D12]">
                  {formatDateTime(telemetry.timestamp)}
                </span>
              </div>

              {/* Town Hall Cosmetic Upgrade Screen */}
              <div className="rounded-xl border-2 border-[#C98F1B] bg-[#EFE0BC] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#C98F1B]" />
                    <span className="font-display text-sm font-bold text-[#2A1D12]">
                      Town Hall Visual Upgrade (Lv.{townHallLevel} / 5)
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#4E331B] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#F5C542]">
                    <Award className="h-3 w-3" /> {kingdomXp} XP
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#634A32]">
                  Visual keep presentation upgrade only — does <strong>not</strong> claim or alter
                  real ESP32 hardware specs, sensor precision, or valve capabilities.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#2A1D12]">
                    {townHallLevel >= 5
                      ? 'Maximum visual Town Hall tier reached!'
                      : `Next Level Cost: ${nextThCost} Kingdom XP`}
                  </span>
                  {townHallLevel < 5 && (
                    <button
                      type="button"
                      onClick={upgradeTownHall}
                      className="rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-1.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
                    >
                      Upgrade Keep Appearance
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {selectedBuilding === 'water-collector' && (
            <div className="space-y-3">
              <div className="kingdom-inset grid grid-cols-2 gap-3 p-3.5">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Inlet Flow Rate
                  </span>
                  <p className="mt-1 font-mono text-xl font-bold text-[#125EAB]">
                    {telemetry.sensor_inlet_status === 'DISCONNECTED'
                      ? 'UNAVAILABLE'
                      : `${telemetry.inlet_flow.toFixed(2)} L/min`}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Sensor Health
                  </span>
                  <p className="mt-1 font-mono text-sm font-bold text-[#2A1D12]">
                    {telemetry.sensor_inlet_status}
                  </p>
                </div>
              </div>
              <p className="text-[#634A32]">
                Physical component: <strong>Inlet YF-S201 Hall-Effect Flow Sensor</strong> positioned
                upstream of the protected pipeline span. Calibration factor (configurable):{' '}
                <span className="font-mono font-semibold text-[#2A1D12]">
                  {settings.inletCalibrationFactor}
                </span>
                .
              </p>
              <button
                type="button"
                onClick={() => go('monitoring')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#2997FF] px-3.5 py-2 font-semibold text-white"
              >
                <Activity className="h-3.5 w-3.5" /> Open Live Flow Telemetry
              </button>
            </div>
          )}

          {selectedBuilding === 'distribution-collector' && (
            <div className="space-y-3">
              <div className="kingdom-inset grid grid-cols-2 gap-3 p-3.5">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Outlet Flow Rate
                  </span>
                  <p className="mt-1 font-mono text-xl font-bold text-[#166534]">
                    {telemetry.sensor_outlet_status === 'DISCONNECTED'
                      ? 'UNAVAILABLE'
                      : `${telemetry.outlet_flow.toFixed(2)} L/min`}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Sensor Health
                  </span>
                  <p className="mt-1 font-mono text-sm font-bold text-[#2A1D12]">
                    {telemetry.sensor_outlet_status}
                  </p>
                </div>
              </div>
              <p className="text-[#634A32]">
                Physical component: <strong>Outlet YF-S201 Hall-Effect Flow Sensor</strong> downstream
                of the protected span. Missing readings are never treated as valid zero flow.
              </p>
              <button
                type="button"
                onClick={() => go('monitoring')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#2997FF] px-3.5 py-2 font-semibold text-white"
              >
                <Activity className="h-3.5 w-3.5" /> Open Live Flow Telemetry
              </button>
            </div>
          )}

          {selectedBuilding === 'water-storage' && (
            <div className="space-y-3">
              <div className="kingdom-inset grid grid-cols-3 gap-3 p-3.5">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Total Monitored
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-[#125EAB]">
                    {telemetry.total_monitored_volume.toFixed(1)} L
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Est. Unaccounted
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-[#B45309]">
                    {telemetry.estimated_water_loss.toFixed(2)} L
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-[#634A32]">
                    Est. Conserved
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-[#166534]">
                    {telemetry.estimated_water_saved.toFixed(2)} L
                  </p>
                </div>
              </div>
              <p className="text-[#634A32]">
                Loss and conservation figures are integrated estimates from positive flow imbalance{' '}
                <span className="font-mono">max(0, inlet − outlet)</span> and are clearly labelled
                when simulated.
              </p>
              <button
                type="button"
                onClick={() => go('analytics')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-2 font-bold text-[#2A1D12]"
              >
                <Droplets className="h-3.5 w-3.5" /> Open Resource Analytics
              </button>
            </div>
          )}

          {selectedBuilding === 'watchtower' && (
            <div className="space-y-3">
              <div className="kingdom-inset flex items-center justify-between p-3.5">
                <span className="font-semibold text-[#634A32]">Detection Classification</span>
                <SystemStatusBadge status={telemetry.system_status} size="md" />
              </div>
              <p className="text-[#634A32]">
                The Watchtower compares inlet and outlet flow continuously on the ESP32-WROOM without
                a pressure sensor. Current imbalance:{' '}
                <span className="font-mono font-bold text-[#2A1D12]">
                  {telemetry.system_status === 'SENSOR_FAULT'
                    ? 'UNRELIABLE (Sensor Fault)'
                    : `${telemetry.flow_difference.toFixed(2)} L/min`}
                </span>
                .
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => go('alerts')}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-2 font-bold text-[#2A1D12]"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> View Raid Alerts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBuilding(null);
                    openEmergencyCentre();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#D92D20] px-3.5 py-2 font-bold text-white"
                >
                  Emergency Guide &amp; Contacts
                </button>
              </div>
            </div>
          )}

          {selectedBuilding === 'defense-tower' && (
            <div className="space-y-3">
              <div className="kingdom-inset space-y-2 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#634A32]">Commanded State</span>
                  <ValveCommandBadge command={telemetry.valve_command} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#634A32]">Physical Closure Verified</span>
                  <span className="rounded bg-[#F5C542]/40 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2A1D12]">
                    NOT VERIFIED (No Feedback Sensor)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#634A32]">Last Command Time</span>
                  <span className="font-mono">{formatDateTime(telemetry.valve_command_timestamp)}</span>
                </div>
              </div>
              <p className="text-[#634A32]">{telemetry.valve_reason}</p>
              <button
                type="button"
                onClick={() => go('valve')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#D92D20] px-3.5 py-2 font-bold text-white"
              >
                <Shield className="h-3.5 w-3.5" /> Open Defense Command Center
              </button>
            </div>
          )}

          {selectedBuilding === 'builder-hut' && (
            <div className="space-y-3">
              <div className="kingdom-inset p-3.5">
                <p className="font-semibold text-[#2A1D12]">Hardware Workshop &amp; Diagnostics</p>
                <p className="mt-1 text-[#634A32]">
                  Inspect YF-S201 impellers, verify relay wiring, test MQTT heartbeats, and log
                  verified maintenance tasks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('maintenance')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-2 font-bold text-[#2A1D12]"
              >
                <Hammer className="h-3.5 w-3.5" /> Enter Builder&apos;s Workshop
              </button>
            </div>
          )}

          {(selectedBuilding === 'pipeline-walls' || selectedBuilding === 'pipeline-zones') && (
            <div className="space-y-3">
              <div className="kingdom-inset p-3.5">
                <p className="flex items-center gap-1.5 font-semibold text-[#2A1D12]">
                  <Cpu className="h-4 w-4 text-[#125EAB]" />
                  Monitored Boundary &amp; Zone Scope
                </p>
                <p className="mt-1 text-[#634A32]">
                  Zone A (Kitchen Keep) maps to the single physical prototype sensor pair. Zones B, C,
                  and D are simulated district examples; exact room pinpointing requires dedicated
                  branch sensor nodes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('zones')}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-2 font-bold text-[#2A1D12]"
              >
                <MapPin className="h-3.5 w-3.5" /> Inspect Pipeline Districts
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/village/isoMath.ts`

```ts
/**
 * True 2:1 isometric projection utilities for Pipeline Kingdom (40x40 world grid).
 */

export const ISO_ORIGIN_X = 950;
export const ISO_ORIGIN_Y = 30;
export const TILE_W = 24;
export const TILE_H = 12;

export interface IsoPoint {
  x: number;
  y: number;
}

export function iso(gx: number, gy: number, elev = 0): IsoPoint {
  return {
    x: Number((ISO_ORIGIN_X + (gx - gy) * TILE_W).toFixed(1)),
    y: Number((ISO_ORIGIN_Y + (gx + gy) * TILE_H - elev).toFixed(1)),
  };
}

export function pts(points: IsoPoint[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

export function isoBoxFaces(
  gx: number,
  gy: number,
  dx: number,
  dy: number,
  h: number,
  z0 = 0
): {
  top: string;
  left: string;
  right: string;
  shadow: string;
} {
  const b1 = iso(gx + dx, gy, z0);
  const b2 = iso(gx + dx, gy + dy, z0);
  const b3 = iso(gx, gy + dy, z0);

  const t0 = iso(gx, gy, z0 + h);
  const t1 = iso(gx + dx, gy, z0 + h);
  const t2 = iso(gx + dx, gy + dy, z0 + h);
  const t3 = iso(gx, gy + dy, z0 + h);

  const sOff = Math.min(1.5, Math.max(0.35, h * 0.024));
  const s1 = iso(gx + dx + sOff, gy + sOff * 0.55, z0);
  const s2 = iso(gx + dx + sOff, gy + dy + sOff * 0.55, z0);
  const s3 = iso(gx + sOff * 0.4, gy + dy + sOff * 0.55, z0);

  return {
    top: pts([t0, t1, t2, t3]),
    left: pts([b3, b2, t2, t3]),
    right: pts([b1, b2, t2, t1]),
    shadow: pts([b1, s1, s2, s3, b3, b2]),
  };
}

export function isoPyramidFaces(
  gx: number,
  gy: number,
  dx: number,
  dy: number,
  peakH: number,
  z0: number
): {
  leftFace: string;
  rightFace: string;
  backLeftFace: string;
  backRightFace: string;
} {
  const c0 = iso(gx, gy, z0);
  const c1 = iso(gx + dx, gy, z0);
  const c2 = iso(gx + dx, gy + dy, z0);
  const c3 = iso(gx, gy + dy, z0);
  const apex = iso(gx + dx / 2, gy + dy / 2, z0 + peakH);

  return {
    leftFace: pts([c3, c2, apex]),
    rightFace: pts([c1, c2, apex]),
    backLeftFace: pts([c0, c3, apex]),
    backRightFace: pts([c0, c1, apex]),
  };
}

export function isoDiamond(gx: number, gy: number, dx: number, dy: number, z = 0): string {
  return pts([
    iso(gx, gy, z),
    iso(gx + dx, gy, z),
    iso(gx + dx, gy + dy, z),
    iso(gx, gy + dy, z),
  ]);
}
```

---

## `src/components/village/IsometricVillage.tsx`

```tsx
import React, { useMemo, useRef, useState } from 'react';
import { Compass, Hand, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { VillageBuildingId } from '../../types/flowbalance';
import { iso, isoDiamond, pts } from './isoMath';
import { buildBaseWallNetwork, ConnectedWallTile } from './WallSystem';
import {
  AnomalyTowerStructure,
  BannerFlagProp,
  BoulderProp,
  BuilderWorkshopStructure,
  BushClusterProp,
  CommTowerStructure,
  DistributionCollectorStructure,
  DistributionHubStructure,
  DistrictPavilionStructure,
  IsolationTowerStructure,
  LanternProp,
  OakTreeProp,
  PineTreeProp,
  SensorDefenseTowerStructure,
  TownHallStructure,
  WatchtowerStructure,
  WaterCollectorStructure,
  WaterStorageStructure,
  WoodenFenceProp,
} from './VillageStructures';

interface HoverMeta {
  id: VillageBuildingId;
  title: string;
  subtitle: string;
  reading: string;
  compartment?: { gx: number; gy: number; dx: number; dy: number };
}

interface RenderItem {
  key: string;
  depth: number;
  node: React.ReactNode;
}

export const IsometricVillage: React.FC = () => {
  const {
    telemetry,
    townHallLevel,
    selectedBuilding,
    setSelectedBuilding,
    settings,
    mode,
  } = useFlowBalance();

  const [zoom, setZoom] = useState<number>(1.08);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<HoverMeta | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const reducedMotion = settings.reducedMotion;
  const isBurst = telemetry.system_status === 'SUSPECTED_BURST';
  const isLeak = telemetry.system_status === 'POSSIBLE_LEAK';
  const isSensorFault = telemetry.system_status === 'SENSOR_FAULT';
  const isCommLoss = telemetry.system_status === 'COMM_FAILURE';
  const isValveClosed = telemetry.valve_command === 'CLOSE_COMMAND_ISSUED';
  const flowActive = !isValveClosed && telemetry.inlet_flow > 0.2 && !isCommLoss;

  const pipeWaterColor = isBurst
    ? '#EF4444'
    : isLeak
    ? '#F59E0B'
    : isSensorFault || isCommLoss
    ? '#94A3B8'
    : '#38BDF8';

  const wallNetwork = useMemo(() => buildBaseWallNetwork(), []);

  // Natural grass mosaic across the entire battlefield
  const terrainTiles = useMemo(() => {
    const tiles: { gx: number; gy: number; color: string }[] = [];
    for (let gx = 0; gx < 40; gx += 4) {
      for (let gy = 0; gy < 40; gy += 4) {
        const idx = ((gx / 4) * 7 + (gy / 4) * 13) % 4;
        const colors = ['#5EA83A', '#66B440', '#569D34', '#6DBE46'];
        tiles.push({ gx, gy, color: colors[idx] });
      }
    }
    return tiles;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan({
      x: Math.max(-520, Math.min(520, dragRef.current.origX + dx)),
      y: Math.max(-340, Math.min(340, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const selectStructure = (id: VillageBuildingId) => {
    if (dragRef.current.moved) return;
    setSelectedBuilding(id);
  };

  const resetCamera = () => {
    setZoom(1.08);
    setPan({ x: 0, y: 0 });
  };

  const interactiveProps = (meta: HoverMeta) => ({
    className: `cursor-pointer transition-all duration-150 ${
      selectedBuilding === meta.id ? 'brightness-110' : 'hover:brightness-105'
    }`,
    onMouseEnter: () => setHovered(meta),
    onMouseLeave: () => setHovered(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      selectStructure(meta.id);
    },
  });

  // Physical metallic pipeline segment renderer
  const renderPhysicalPipe = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    highlightColor: string,
    isAffected = false,
    hasInspectionValve = false
  ) => {
    const pA = iso(ax, ay, 4.5);
    const pB = iso(bx, by, 4.5);
    const mid = iso((ax + bx) / 2, (ay + by) / 2, 4.5);
    const q1 = iso(ax + (bx - ax) * 0.25, ay + (by - ay) * 0.25, 4.5);
    const q3 = iso(ax + (bx - ax) * 0.75, ay + (by - ay) * 0.75, 4.5);

    return (
      <g>
        <line
          x1={pA.x}
          y1={pA.y + 4}
          x2={pB.x}
          y2={pB.y + 4}
          stroke="#14240C"
          strokeOpacity="0.4"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <line
          x1={pA.x}
          y1={pA.y}
          x2={pB.x}
          y2={pB.y}
          stroke="#334155"
          strokeWidth="11"
          strokeLinecap="round"
        />
        {isAffected && (
          <line
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke={highlightColor}
            strokeOpacity="0.55"
            strokeWidth="16"
            strokeLinecap="round"
          />
        )}
        <line
          x1={pA.x}
          y1={pA.y}
          x2={pB.x}
          y2={pB.y}
          stroke={highlightColor}
          strokeOpacity="0.75"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {flowActive && !reducedMotion && (
          <line
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke="#E0F2FE"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={isBurst ? 'animate-pipe-flow-fast' : 'animate-pipe-flow'}
          />
        )}
        {[q1, mid, q3].map((j, idx) => (
          <circle
            key={idx}
            cx={j.x}
            cy={j.y}
            r="4.2"
            fill="#64748B"
            stroke="#1E293B"
            strokeWidth="1.2"
          />
        ))}
        {hasInspectionValve && (
          <g transform={`translate(${mid.x}, ${mid.y - 6})`}>
            <circle cx="0" cy="0" r="5" fill="#F5C542" stroke="#451A03" strokeWidth="1.5" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#451A03" strokeWidth="1.4" />
          </g>
        )}
      </g>
    );
  };

  // Build unified depth-sorted list of all 3D walls, buildings, defenses & foreground props
  const depthItems: RenderItem[] = [];

  // 1. Interconnected Wall Network (100+ tiles)
  wallNetwork.tiles.forEach((tile) => {
    depthItems.push({
      key: `w-${tile.gx}-${tile.gy}`,
      depth: tile.gx + tile.gy + 0.5,
      node: (
        <ConnectedWallTile
          tile={tile}
          tileSet={wallNetwork.tileSet}
          status={telemetry.system_status}
          onClick={() => selectStructure('pipeline-walls')}
        />
      ),
    });
  });

  // 2. Central Core Buildings (Town Hall, Distribution Hub, Isolation Tower, Watchtowers)
  depthItems.push({
    key: 'b-townhall',
    depth: 18.0 + 18.0 + 3.2,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: `Pipeline Kingdom Town Hall (Lv.${townHallLevel})`,
          subtitle: 'Central Facility Command & Telemetry Citadel',
          reading: `${telemetry.device_id} • ${mode} MODE`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <TownHallStructure
          gx={18.0}
          gy={17.8}
          level={townHallLevel}
          status={telemetry.system_status}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-disthub',
    depth: 15.2 + 15.2 + 2.2,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: 'Main Water Distribution Hub',
          subtitle: 'Inner-core manifold & pressure-free flow splitter',
          reading: `Total Monitored: ${telemetry.total_monitored_volume.toFixed(1)} L`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <DistributionHubStructure gx={15.2} gy={15.2} status={telemetry.system_status} />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-isolation',
    depth: 15.2 + 21.0 + 2.2,
    node: (
      <g
        {...interactiveProps({
          id: 'defense-tower',
          title: 'Emergency Isolation Tower (12V NC Solenoid)',
          subtitle: 'Commanded vs Physical State (NOT VERIFIED)',
          reading: `Command: ${telemetry.valve_command}`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <IsolationTowerStructure
          gx={15.2}
          gy={21.0}
          valveCommand={telemetry.valve_command}
          sensorFault={isSensorFault}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-watchtower-core',
    depth: 22.3 + 15.4 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'Flow Watchtower (Inner Core)',
          subtitle: 'Continuous ΔQ = Q_in − Q_out lookout',
          reading:
            telemetry.system_status === 'SENSOR_FAULT'
              ? 'Detection confidence reduced'
              : `Imbalance: ${telemetry.flow_difference.toFixed(2)} L/min`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <WatchtowerStructure
          gx={22.3}
          gy={15.4}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-anomaly-core',
    depth: 22.4 + 21.8 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'Anomaly Detection Tower',
          subtitle: 'Threshold & persistence analyzer',
          reading: `System: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <AnomalyTowerStructure
          gx={22.4}
          gy={21.8}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  // 3. NW Compartment — Zone A Kitchen Keep & Sensor Defense Tower
  depthItems.push({
    key: 'b-zone-a',
    depth: 8.8 + 10.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone A — Kitchen Keep (Prototype Span)',
          subtitle: 'Monitored by physical ESP32-WROOM sensor pair',
          reading: `Status: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 7.6, gy: 8.6, dx: 6.4, dy: 6.2 },
        })}
      >
        <DistrictPavilionStructure
          gx={8.8}
          gy={10.2}
          roofColor="#D97706"
          wallColor="#F5E6C4"
          highlightColor={isBurst ? '#EF4444' : isLeak ? '#F59E0B' : null}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-nw',
    depth: 11.6 + 12.4 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'water-collector',
          title: 'Inlet Sensor Defense Tower',
          subtitle: 'Protects Zone A Kitchen Keep intake',
          reading: `Inlet YF-S201: ${telemetry.sensor_inlet_status}`,
          compartment: { gx: 7.6, gy: 8.6, dx: 6.4, dy: 6.2 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={11.6}
          gy={12.4}
          sensorStatus={telemetry.sensor_inlet_status}
        />
      </g>
    ),
  });

  // 4. NE Compartment — Telemetry & Comms Wing
  depthItems.push({
    key: 'b-anomaly-ne',
    depth: 18.6 + 8.5 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'North-East Anomaly Spire',
          subtitle: 'Secondary pipeline balance sentinel',
          reading: `Status: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 17.2, gy: 6.6, dx: 4.8, dy: 7.2 },
        })}
      >
        <AnomalyTowerStructure
          gx={18.6}
          gy={8.5}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-comm-ne',
    depth: 25.0 + 9.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: 'Communication & MQTT Spire',
          subtitle: 'ESP32 Wi-Fi / MQTT uplink monitor',
          reading: isCommLoss ? 'LINK LOST (Local Guard Active)' : 'Telemetry Active',
          compartment: { gx: 22.5, gy: 6.6, dx: 6.5, dy: 7.4 },
        })}
      >
        <CommTowerStructure gx={25.0} gy={9.2} commLost={isCommLoss} />
      </g>
    ),
  });

  // 5. West Compartment — Water Storage & Intake Bastion
  depthItems.push({
    key: 'b-storage-w',
    depth: 10.6 + 19.2 + 2.5,
    node: (
      <g
        {...interactiveProps({
          id: 'water-storage',
          title: 'Main Water Storage Reservoir',
          subtitle: 'Monitored cumulative flow volume',
          reading: `${telemetry.total_monitored_volume.toFixed(1)} L Monitored`,
          compartment: { gx: 6.6, gy: 16.0, dx: 7.4, dy: 8.0 },
        })}
      >
        <WaterStorageStructure
          gx={10.6}
          gy={19.2}
          volumeLitres={telemetry.total_monitored_volume}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-w',
    depth: 7.4 + 16.8 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'defense-tower',
          title: 'Western Intake Bastion',
          subtitle: 'Monitors intake gate & upstream sensor',
          reading: `Valve: ${telemetry.valve_command}`,
          compartment: { gx: 6.6, gy: 16.0, dx: 7.4, dy: 8.0 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={7.4}
          gy={16.8}
          sensorStatus={telemetry.sensor_inlet_status}
        />
      </g>
    ),
  });

  // 6. SW Compartment — Zone B Bathhouse District [SIMULATED]
  depthItems.push({
    key: 'b-zone-b',
    depth: 10.4 + 27.0 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone B — Bathhouse District [SIMULATED]',
          subtitle: 'Simulated multi-zone branch (not physically metered)',
          reading: 'Simulated: 6.4 / 6.3 L/min',
          compartment: { gx: 8.6, gy: 24.6, dx: 7.2, dy: 7.2 },
        })}
      >
        <DistrictPavilionStructure gx={10.4} gy={27.0} roofColor="#0284C7" wallColor="#E2E8F0" />
      </g>
    ),
  });

  // 7. SE & East Compartments — Zones C & D + Builder's Workshop + Distribution Station
  depthItems.push({
    key: 'b-zone-c',
    depth: 27.2 + 16.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone C — Terrace Aqueduct [SIMULATED]',
          subtitle: 'Simulated overhead branch (not physically metered)',
          reading: 'Simulated: 4.2 / 4.2 L/min',
          compartment: { gx: 25.6, gy: 14.8, dx: 5.2, dy: 9.0 },
        })}
      >
        <DistrictPavilionStructure gx={27.2} gy={16.2} roofColor="#0D9488" wallColor="#F5E6C4" />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-e',
    depth: 28.0 + 20.4 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'distribution-collector',
          title: 'Eastern Outlet Guard Tower',
          subtitle: 'Guards downstream distribution flow',
          reading: `Outlet YF-S201: ${telemetry.sensor_outlet_status}`,
          compartment: { gx: 25.6, gy: 14.8, dx: 5.2, dy: 9.0 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={28.0}
          gy={20.4}
          sensorStatus={telemetry.sensor_outlet_status}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-workshop',
    depth: 19.6 + 27.6 + 2.4,
    node: (
      <g
        {...interactiveProps({
          id: 'builder-hut',
          title: "Builder's Workshop",
          subtitle: 'Hardware maintenance, calibration & repair bay',
          reading: 'Click to open diagnostics & repair log',
          compartment: { gx: 16.6, gy: 25.6, dx: 7.2, dy: 5.2 },
        })}
      >
        <BuilderWorkshopStructure gx={19.6} gy={27.6} reducedMotion={reducedMotion} />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-zone-d',
    depth: 25.0 + 26.6 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone D — Utility Mill [SIMULATED]',
          subtitle: 'Simulated utility branch (not physically metered)',
          reading: 'Simulated: 0.0 / 0.0 L/min',
          compartment: { gx: 24.4, gy: 24.6, dx: 3.6, dy: 6.2 },
        })}
      >
        <DistrictPavilionStructure gx={25.0} gy={26.6} roofColor="#475569" wallColor="#CBD5E1" />
      </g>
    ),
  });

  // 8. Outer Flank Resource Stations (Inlet Water Collector & Outlet Distribution Collector)
  depthItems.push({
    key: 'b-inlet-collector',
    depth: 2.6 + 17.8 + 2.6,
    node: (
      <g
        {...interactiveProps({
          id: 'water-collector',
          title: 'Inlet Water Collector (YF-S201 #1)',
          subtitle: 'Riverside pumping & upstream metering station',
          reading:
            telemetry.sensor_inlet_status === 'DISCONNECTED'
              ? 'UNAVAILABLE (Disconnected)'
              : `${telemetry.inlet_flow.toFixed(2)} L/min • ${telemetry.sensor_inlet_status}`,
        })}
      >
        <WaterCollectorStructure
          gx={2.6}
          gy={17.8}
          flowActive={flowActive}
          sensorStatus={telemetry.sensor_inlet_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-outlet-collector',
    depth: 33.4 + 16.8 + 2.6,
    node: (
      <g
        {...interactiveProps({
          id: 'distribution-collector',
          title: 'Distribution Collector (YF-S201 #2)',
          subtitle: 'Downstream metering & outflow manifold station',
          reading:
            telemetry.sensor_outlet_status === 'DISCONNECTED'
              ? 'UNAVAILABLE (Disconnected)'
              : `${telemetry.outlet_flow.toFixed(2)} L/min • ${telemetry.sensor_outlet_status}`,
        })}
      >
        <DistributionCollectorStructure
          gx={33.4}
          gy={16.8}
          sensorStatus={telemetry.sensor_outlet_status}
        />
      </g>
    ),
  });

  // 9. Perimeter Trees, Bushes, Boulders, Flags & Lanterns (depth-sorted)
  const propsList: { gx: number; gy: number; kind: 'pine' | 'oak' | 'rock' | 'bush' | 'lamp' | 'flag'; scale?: number }[] = [
    { gx: 4.5, gy: 4.0, kind: 'pine', scale: 1.15 },
    { gx: 9.0, gy: 3.0, kind: 'oak', scale: 1.05 },
    { gx: 14.5, gy: 2.5, kind: 'pine', scale: 1.15 },
    { gx: 21.0, gy: 2.5, kind: 'oak', scale: 1.1 },
    { gx: 27.5, gy: 3.2, kind: 'pine', scale: 1.15 },
    { gx: 33.5, gy: 5.5, kind: 'oak', scale: 1.05 },
    { gx: 35.5, gy: 11.0, kind: 'pine', scale: 1.1 },
    { gx: 35.5, gy: 24.5, kind: 'oak', scale: 1.1 },
    { gx: 33.0, gy: 30.0, kind: 'pine', scale: 1.15 },
    { gx: 28.5, gy: 34.0, kind: 'oak', scale: 1.1 },
    { gx: 21.5, gy: 35.0, kind: 'pine', scale: 1.1 },
    { gx: 13.0, gy: 35.0, kind: 'oak', scale: 1.1 },
    { gx: 5.5, gy: 33.0, kind: 'pine', scale: 1.15 },
    { gx: 3.5, gy: 26.5, kind: 'oak', scale: 1.0 },
    { gx: 4.0, gy: 9.0, kind: 'pine', scale: 1.0 },
    { gx: 16.0, gy: 5.2, kind: 'rock' },
    { gx: 31.2, gy: 7.5, kind: 'rock' },
    { gx: 5.2, gy: 24.8, kind: 'rock' },
    { gx: 30.2, gy: 28.0, kind: 'rock' },
    { gx: 15.8, gy: 13.4, kind: 'bush' },
    { gx: 26.2, gy: 13.6, kind: 'bush' },
    { gx: 13.2, gy: 24.4, kind: 'bush' },
    { gx: 27.4, gy: 24.4, kind: 'bush' },
    { gx: 13.6, gy: 18.6, kind: 'lamp' },
    { gx: 25.4, gy: 18.6, kind: 'lamp' },
    { gx: 18.6, gy: 25.6, kind: 'lamp' },
    { gx: 19.6, gy: 13.6, kind: 'flag' },
    { gx: 14.0, gy: 25.4, kind: 'flag' },
  ];

  propsList.forEach((pr, idx) => {
    depthItems.push({
      key: `prop-${idx}`,
      depth: pr.gx + pr.gy,
      node:
        pr.kind === 'pine' ? (
          <PineTreeProp gx={pr.gx} gy={pr.gy} scale={pr.scale} />
        ) : pr.kind === 'oak' ? (
          <OakTreeProp gx={pr.gx} gy={pr.gy} scale={pr.scale} />
        ) : pr.kind === 'rock' ? (
          <BoulderProp gx={pr.gx} gy={pr.gy} />
        ) : pr.kind === 'bush' ? (
          <BushClusterProp gx={pr.gx} gy={pr.gy} />
        ) : pr.kind === 'lamp' ? (
          <LanternProp gx={pr.gx} gy={pr.gy} />
        ) : (
          <BannerFlagProp gx={pr.gx} gy={pr.gy} />
        ),
    });
  });

  depthItems.sort((a, b) => a.depth - b.depth);

  const activeInfo: HoverMeta = hovered || {
    id: 'town-hall',
    title: `Pipeline Kingdom Base (TH ${townHallLevel})`,
    subtitle: `${mode} MODE • Drag to pan, zoom, or click any building/compartment`,
    reading: `Inlet ${
      telemetry.sensor_inlet_status === 'DISCONNECTED'
        ? 'UNAVAIL'
        : `${telemetry.inlet_flow.toFixed(1)} L/m`
    } • Outlet ${
      telemetry.sensor_outlet_status === 'DISCONNECTED'
        ? 'UNAVAIL'
        : `${telemetry.outlet_flow.toFixed(1)} L/m`
    }`,
  };

  return (
    <div className="kingdom-card relative overflow-hidden">
      {/* Compact Map Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#7D5128] bg-gradient-to-r from-[#4E331B] via-[#5E3E22] to-[#4E331B] px-4 py-2 text-[#FBF3DF]">
        <div className="flex flex-wrap items-center gap-2">
          <Compass className="h-4 w-4 text-[#F5C542]" />
          <span className="font-display text-sm font-bold tracking-wide text-[#F5C542]">
            PIPELINE KINGDOM BASE
          </span>
          <span className="hidden items-center gap-1 rounded-full bg-[#2E1C0D] px-2.5 py-0.5 text-[10px] font-medium text-[#EFE0BC] sm:inline-flex">
            <Hand className="h-3 w-3 text-[#F5C542]" /> Drag to pan • Click structures to inspect
          </span>
          {telemetry.simulated && (
            <span className="rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              SIMULATED
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#7D5128] bg-[#2E1C0D] p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            aria-label="Zoom out base"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[42px] text-center font-mono text-[10px] font-bold text-[#F5C542]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            aria-label="Zoom in base"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            title="Center base"
            aria-label="Center base camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Raid Status Alert Strip */}
      {(isLeak || isBurst || isSensorFault || isCommLoss) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs font-bold ${
            isBurst
              ? 'bg-[#D92D20] text-white'
              : isLeak
              ? 'bg-[#F59E0B] text-[#2A1D12]'
              : 'bg-[#4E331B] text-[#F5C542]'
          }`}
        >
          <span>
            {isBurst
              ? 'RAID IN PROGRESS: Suspected Major Burst in Kitchen Keep (Zone A)! Emergency Isolation Tower issued CLOSE command.'
              : isLeak
              ? `RAID WARNING: Possible Leak in Kitchen Keep (Zone A) — Imbalance ${telemetry.flow_difference.toFixed(
                  2
                )} L/min.`
              : isSensorFault
              ? 'SENSOR FAULT: Collector/sensor unavailable — missing readings are NOT zero flow.'
              : 'COMMUNICATION LOST: Telemetry stale — ESP32 local autonomous defense remains active.'}
          </span>
        </div>
      )}

      {/* Full-Bleed Continuous Meadow Battlefield Viewport */}
      <div
        className="relative h-[64vh] min-h-[500px] max-h-[780px] w-full cursor-grab overflow-hidden bg-[#4C8E32] active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Contextual Hover HUD Pill */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 max-w-xs rounded-xl border-2 border-[#7D5128] bg-[#FBF3DF]/95 px-3.5 py-2 text-[#2A1D12] shadow-lg backdrop-blur-sm">
          <p className="font-display text-xs font-bold text-[#2A1D12]">{activeInfo.title}</p>
          <p className="text-[10px] text-[#634A32]">{activeInfo.subtitle}</p>
          <p className="mt-0.5 font-mono text-[10px] font-bold text-[#125EAB]">
            {activeInfo.reading}
          </p>
        </div>

        {/* Camera Pan/Zoom Layer */}
        <div
          className="flex h-full w-full items-center justify-center transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <svg
            viewBox="0 0 1900 1040"
            className="h-full w-full max-w-none select-none"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Pipeline Kingdom Town Hall 10 Style Isometric Defensive Base"
          >
            <defs>
              <linearGradient id="riverWaterGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>

            {/* Edge-to-Edge Continuous Meadow Turf */}
            <rect x="0" y="0" width="1900" height="1040" fill="#539A32" />

            {/* Natural Isometric Grass Mosaic */}
            {terrainTiles.map((t, idx) => (
              <polygon
                key={idx}
                points={isoDiamond(t.gx, t.gy, 4, 4, 0)}
                fill={t.color}
                opacity="0.7"
              />
            ))}

            {/* Worn Earth / Dirt Foundations inside Compartments */}
            {[
              { gx: 7.4, gy: 8.6, dx: 6.8, dy: 6.4 }, // NW Zone A
              { gx: 17.2, gy: 6.4, dx: 11.8, dy: 7.8 }, // NE Comms
              { gx: 6.4, gy: 15.8, dx: 7.6, dy: 8.2 }, // West Storage
              { gx: 8.4, gy: 24.4, dx: 7.6, dy: 7.6 }, // SW Bathhouse
              { gx: 16.6, gy: 25.4, dx: 11.4, dy: 5.6 }, // SE Workshop & Utility
              { gx: 25.4, gy: 14.8, dx: 5.6, dy: 9.2 }, // East Terrace
            ].map((pad, i) => (
              <polygon
                key={`pad-${i}`}
                points={isoDiamond(pad.gx, pad.gy, pad.dx, pad.dy, 0.2)}
                fill="#9E895C"
                fillOpacity="0.35"
              />
            ))}

            {/* Central Citadel Flagstone Courtyard */}
            <polygon
              points={isoDiamond(14.3, 14.3, 10.9, 10.9, 0.4)}
              fill="#BCAE8E"
              stroke="#7D6C4D"
              strokeWidth="1.5"
            />
            <polygon
              points={isoDiamond(16.0, 16.0, 7.5, 7.5, 0.6)}
              fill="#D4C7A9"
              stroke="#9C8B6C"
              strokeWidth="1.2"
            />

            {/* Western Winding River & Eastern Outflow Canal */}
            <polygon
              points={pts([
                iso(-1, 0, 0),
                iso(2.2, 0, 0),
                iso(2.2, 40, 0),
                iso(-1, 40, 0),
              ])}
              fill="url(#riverWaterGrad)"
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />
            <polygon
              points={pts([
                iso(36.2, 14, 0),
                iso(41, 14, 0),
                iso(41, 21.5, 0),
                iso(36.2, 21.5, 0),
              ])}
              fill="url(#riverWaterGrad)"
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />

            {/* Wooden Bridges & Fences */}
            <polygon
              points={isoDiamond(-0.6, 18.0, 3.0, 2.2, 2.5)}
              fill="#92400E"
              stroke="#451A03"
              strokeWidth="1.8"
            />
            <WoodenFenceProp gx={3.0} gy={14.8} dx={0} dy={2.4} />
            <WoodenFenceProp gx={3.0} gy={21.2} dx={0} dy={2.6} />

            {/* Compartment Hover / Active Highlight */}
            {hovered?.compartment && (
              <polygon
                points={isoDiamond(
                  hovered.compartment.gx,
                  hovered.compartment.gy,
                  hovered.compartment.dx,
                  hovered.compartment.dy,
                  1
                )}
                fill="#F5C542"
                fillOpacity="0.18"
                stroke="#F5C542"
                strokeWidth="2.5"
              />
            )}

            {/* Leak / Burst Ground Warning in Zone A Kitchen Keep */}
            {(isLeak || isBurst) && (
              <polygon
                points={isoDiamond(7.6, 8.6, 6.4, 6.2, 1.5)}
                fill={isBurst ? '#EF4444' : '#F59E0B'}
                fillOpacity="0.26"
                stroke={isBurst ? '#EF4444' : '#F59E0B'}
                strokeWidth="3"
                className={!reducedMotion ? 'animate-pulse' : ''}
              />
            )}

            {/* Integrated Physical Pipeline Network */}
            {renderPhysicalPipe(
              5.4,
              19.4,
              15.2,
              19.4,
              pipeWaterColor,
              isSensorFault && telemetry.sensor_inlet_status !== 'OK',
              true
            )}
            {renderPhysicalPipe(16.6, 19.4, 18.2, 18.2, pipeWaterColor, false, false)}
            {renderPhysicalPipe(
              21.6,
              18.2,
              33.4,
              18.2,
              pipeWaterColor,
              isSensorFault && telemetry.sensor_outlet_status !== 'OK',
              true
            )}
            {/* NW Branch into Zone A Kitchen Keep */}
            {renderPhysicalPipe(16.4, 15.2, 11.2, 12.2, pipeWaterColor, isLeak || isBurst, true)}
            {/* SW Branch to Storage & Zone B */}
            {renderPhysicalPipe(15.2, 22.8, 12.2, 26.8, '#38BDF8', false, false)}
            {/* SE Branch to Workshop & Zone D */}
            {renderPhysicalPipe(21.2, 22.8, 23.2, 27.2, '#38BDF8', false, true)}

            {/* Depth-Sorted Walls, Buildings, Towers & Props */}
            {depthItems.map((item) => (
              <React.Fragment key={item.key}>{item.node}</React.Fragment>
            ))}

            {/* Minimal Diegetic Readout Badges (zero clutter) */}
            {[
              {
                gx: 4.0,
                gy: 17.8,
                elev: 62,
                text:
                  telemetry.sensor_inlet_status === 'DISCONNECTED'
                    ? 'IN: ERR'
                    : `IN ${telemetry.inlet_flow.toFixed(1)} L/m`,
                bg: '#125EAB',
              },
              {
                gx: 34.8,
                gy: 16.8,
                elev: 56,
                text:
                  telemetry.sensor_outlet_status === 'DISCONNECTED'
                    ? 'OUT: ERR'
                    : `OUT ${telemetry.outlet_flow.toFixed(1)} L/m`,
                bg: '#0F766E',
              },
              {
                gx: 20.0,
                gy: 19.8,
                elev: 120,
                text: `TH ${townHallLevel}`,
                bg: '#3B2411',
              },
            ].map((pill, i) => {
              const p = iso(pill.gx, pill.gy, pill.elev);
              return (
                <g key={i} transform={`translate(${p.x}, ${p.y})`} className="pointer-events-none">
                  <rect
                    x="-36"
                    y="-10"
                    width="72"
                    height="19"
                    rx="9.5"
                    fill={pill.bg}
                    stroke="#F5C542"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {pill.text}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/components/village/VillageStructures.tsx`

```tsx
import React from 'react';
import { iso, isoBoxFaces, isoDiamond, isoPyramidFaces, pts } from './isoMath';
import { SensorHealthStatus, SystemStatus, ValveCommandState } from '../../types/flowbalance';

/* ============================================================================
   TH10-INSPIRED LAYERED STONE & METAL DEFENSIVE WALLS
   ============================================================================ */
export const WallSegment3D: React.FC<{
  gx: number;
  gy: number;
  dx: number;
  dy: number;
  status: SystemStatus;
  onClick?: () => void;
}> = ({ gx, gy, dx, dy, status, onClick }) => {
  const base = isoBoxFaces(gx, gy, dx, dy, 16, 0);
  const cap = isoBoxFaces(gx + 0.06, gy + 0.06, dx - 0.12, dy - 0.12, 5, 16);
  const accentColor =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  const topMidA = iso(gx + 0.12, gy + 0.12, 21.5);
  const topMidB = iso(gx + dx - 0.12, gy + dy - 0.12, 21.5);

  return (
    <g className={onClick ? 'cursor-pointer' : ''} onClick={onClick}>
      <polygon points={base.shadow} fill="#16280E" opacity="0.38" />
      <polygon points={base.left} fill="#36323B" stroke="#1E1B22" strokeWidth="1" />
      <polygon points={base.right} fill="#25222A" stroke="#1E1B22" strokeWidth="1" />
      <polygon points={base.top} fill="#4D4854" stroke="#1E1B22" strokeWidth="1" />
      {/* Metallic Gold & Energy Crest */}
      <polygon points={cap.left} fill="#78633A" stroke="#2A1D12" strokeWidth="0.9" />
      <polygon points={cap.right} fill="#5C4A28" stroke="#2A1D12" strokeWidth="0.9" />
      <polygon points={cap.top} fill="#B38A3C" stroke="#2A1D12" strokeWidth="0.9" />
      <line
        x1={topMidA.x}
        y1={topMidA.y}
        x2={topMidB.x}
        y2={topMidB.y}
        stroke={accentColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.9"
      />
    </g>
  );
};

/* ============================================================================
   1. PIPELINE KINGDOM TOWN HALL (TH10-GRADE MULTI-TIER FORTRESS)
   ============================================================================ */
export const TownHallStructure: React.FC<{
  gx: number;
  gy: number;
  level: number;
  status: SystemStatus;
}> = ({ gx, gy, level, status }) => {
  // Stepped Stone Plinth
  const plinth = isoBoxFaces(gx - 0.3, gy - 0.3, 4.6, 4.6, 12, 0);
  // Main Citadel Keep
  const keep = isoBoxFaces(gx + 0.1, gy + 0.1, 3.8, 3.8, 34, 12);
  // Upper Command Tier
  const upper = isoBoxFaces(gx + 0.75, gy + 0.75, 2.5, 2.5, 24, 46);
  // Corner Bastions
  const bastionFL = isoBoxFaces(gx - 0.15, gy + 3.05, 1.0, 1.0, 42, 12);
  const bastionFR = isoBoxFaces(gx + 3.05, gy + 3.05, 1.0, 1.0, 46, 12);
  const bastionBR = isoBoxFaces(gx + 3.05, gy - 0.15, 1.0, 1.0, 42, 12);

  // Roofs
  const mainRoof = isoPyramidFaces(gx + 0.55, gy + 0.55, 2.9, 2.9, 24, 70);
  const crown = isoPyramidFaces(gx + 1.35, gy + 1.35, 1.3, 1.3, 18, 86);

  // TH10 crimson/obsidian/gold palette scaling subtly with TH level
  const roofLeft = level >= 4 ? '#991B1B' : level === 3 ? '#0F766E' : level === 2 ? '#B45309' : '#B91C1C';
  const roofRight = level >= 4 ? '#7F1D1D' : level === 3 ? '#115E59' : level === 2 ? '#92400E' : '#991B1B';
  const coreGlow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  const doorBaseL = iso(gx + 1.5, gy + 3.92, 12);
  const doorBaseR = iso(gx + 2.5, gy + 3.92, 12);
  const doorTopL = iso(gx + 1.5, gy + 3.92, 32);
  const doorTopR = iso(gx + 2.5, gy + 3.92, 32);

  const win1 = iso(gx + 3.92, gy + 1.4, 28);
  const win2 = iso(gx + 3.92, gy + 2.6, 28);
  const orb = iso(gx + 2.0, gy + 2.0, 108);
  const bannerTop = iso(gx + 0.7, gy + 3.93, 42);
  const bannerBot = iso(gx + 0.7, gy + 3.93, 21);

  return (
    <g>
      {/* Ambient Shadow */}
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.45" />
      <polygon points={keep.shadow} fill="#14240C" opacity="0.35" />

      {/* Courtyard Stairs (front SW) */}
      <polygon
        points={isoDiamond(gx + 1.2, gy + 4.3, 1.6, 0.7, 2)}
        fill="#94A3B8"
        stroke="#334155"
        strokeWidth="1.2"
      />

      {/* Stepped Plinth */}
      <polygon points={plinth.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />

      {/* Main Keep */}
      <polygon points={keep.left} fill="#3F3A47" stroke="#1C1921" strokeWidth="1.4" />
      <polygon points={keep.right} fill="#2B2732" stroke="#1C1921" strokeWidth="1.4" />
      <polygon points={keep.top} fill="#5B5566" stroke="#1C1921" strokeWidth="1.4" />

      {/* Gold Trim Band around Keep */}
      <line
        x1={iso(gx + 0.1, gy + 3.9, 44).x}
        y1={iso(gx + 0.1, gy + 3.9, 44).y}
        x2={iso(gx + 3.9, gy + 3.9, 44).x}
        y2={iso(gx + 3.9, gy + 3.9, 44).y}
        stroke="#F5C542"
        strokeWidth="3.2"
      />
      <line
        x1={iso(gx + 3.9, gy + 3.9, 44).x}
        y1={iso(gx + 3.9, gy + 3.9, 44).y}
        x2={iso(gx + 3.9, gy + 0.1, 44).x}
        y2={iso(gx + 3.9, gy + 0.1, 44).y}
        stroke="#C98F1B"
        strokeWidth="3.2"
      />

      {/* Studded Oak & Brass Citadel Gate */}
      <polygon
        points={pts([doorBaseL, doorBaseR, doorTopR, doorTopL])}
        fill="#5C3618"
        stroke="#F5C542"
        strokeWidth="2"
      />
      <line
        x1={(doorBaseL.x + doorBaseR.x) / 2}
        y1={(doorBaseL.y + doorBaseR.y) / 2}
        x2={(doorTopL.x + doorTopR.x) / 2}
        y2={(doorTopL.y + doorTopR.y) / 2}
        stroke="#2E1A0B"
        strokeWidth="1.8"
      />

      {/* Glowing Hydro Windows on SE Facade */}
      {[win1, win2].map((w, idx) => (
        <g key={idx}>
          <ellipse cx={w.x} cy={w.y} rx="5" ry="7.5" fill={coreGlow} stroke="#F5C542" strokeWidth="1.4" />
        </g>
      ))}

      {/* Decorative FlowBalance Banner */}
      <line x1={bannerTop.x} y1={bannerTop.y} x2={bannerBot.x} y2={bannerBot.y} stroke="#B91C1C" strokeWidth="8" />
      <line x1={bannerTop.x} y1={bannerTop.y + 4} x2={bannerBot.x} y2={bannerBot.y - 3} stroke="#F5C542" strokeWidth="2.5" />

      {/* Corner Bastion Turrets */}
      {[bastionFL, bastionBR, bastionFR].map((b, i) => (
        <g key={i}>
          <polygon points={b.left} fill="#524C5C" stroke="#1E1B24" strokeWidth="1.2" />
          <polygon points={b.right} fill="#36323E" stroke="#1E1B24" strokeWidth="1.2" />
          <polygon points={b.top} fill="#F5C542" stroke="#5C4212" strokeWidth="1.2" />
        </g>
      ))}

      {/* Upper Command Tier */}
      <polygon points={upper.left} fill="#4A4454" stroke="#1E1B24" strokeWidth="1.3" />
      <polygon points={upper.right} fill="#312D38" stroke="#1E1B24" strokeWidth="1.3" />
      <polygon points={upper.top} fill="#696275" stroke="#1E1B24" strokeWidth="1.3" />

      {/* Hipped Crimson & Gold Roof */}
      <polygon points={mainRoof.backLeftFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={mainRoof.backRightFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={mainRoof.leftFace} fill={roofLeft} stroke="#2A1D12" strokeWidth="1.5" />
      <polygon points={mainRoof.rightFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.5" />

      {/* Golden Spire Crown */}
      <polygon points={crown.leftFace} fill="#F5C542" stroke="#785314" strokeWidth="1.3" />
      <polygon points={crown.rightFace} fill="#C98F1B" stroke="#785314" strokeWidth="1.3" />

      {/* Hydro-Core Energy Crystal Orb */}
      <circle cx={orb.x} cy={orb.y} r="9" fill={coreGlow} stroke="#FFF8E7" strokeWidth="2" />
      <circle cx={orb.x - 2.5} cy={orb.y - 2.5} r="3" fill="#FFFFFF" opacity="0.75" />
    </g>
  );
};

/* ============================================================================
   2. WATER COLLECTOR (SUBSTANTIAL INLET PUMPING STATION & WATERWHEEL)
   ============================================================================ */
export const WaterCollectorStructure: React.FC<{
  gx: number;
  gy: number;
  flowActive: boolean;
  sensorStatus: SensorHealthStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, flowActive, sensorStatus, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.8, 2.8, 18, 0);
  const tank = isoBoxFaces(gx + 0.3, gy + 0.3, 1.4, 1.4, 24, 18);
  const roof = isoPyramidFaces(gx + 0.2, gy + 0.2, 1.6, 1.6, 14, 42);
  const wheelCenter = iso(gx + 0.05, gy + 1.8, 16);
  const glassTop = iso(gx + 2.1, gy + 1.1, 34);
  const glassBot = iso(gx + 2.1, gy + 1.1, 18);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#5D6B7A" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.right} fill="#414D59" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.top} fill="#8292A3" stroke="#1E293B" strokeWidth="1.3" />

      {/* Copper / Blue Sight-Glass Meter Cylinder */}
      <rect
        x={glassTop.x - 9}
        y={glassTop.y}
        width="18"
        height={glassBot.y - glassTop.y}
        rx="4"
        fill={sensorStatus === 'OK' ? '#2997FF' : '#D97706'}
        stroke="#B45309"
        strokeWidth="2.2"
      />
      <ellipse cx={glassTop.x} cy={glassTop.y} rx="9" ry="4" fill="#93C5FD" stroke="#B45309" strokeWidth="1.8" />

      {/* Pump House */}
      <polygon points={tank.left} fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.3" />
      <polygon points={tank.right} fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#92400E" stroke="#451A03" strokeWidth="1.3" />

      {/* Rotating Isometric Waterwheel */}
      <g
        transform={`translate(${wheelCenter.x}, ${wheelCenter.y})`}
        className={flowActive && !reducedMotion ? 'animate-wheel-spin' : ''}
      >
        <circle cx="0" cy="0" r="14" fill="none" stroke="#78350F" strokeWidth="4.5" />
        <circle cx="0" cy="0" r="10" fill="none" stroke="#F5C542" strokeWidth="1.5" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#78350F" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#78350F" strokeWidth="3" />
      </g>

      {sensorStatus !== 'OK' && (
        <g transform={`translate(${glassTop.x}, ${glassTop.y - 16})`}>
          <circle cx="0" cy="0" r="10" fill="#F59E0B" stroke="#2A1D12" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="900">
            !
          </text>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   3. DISTRIBUTION COLLECTOR (OUTLET METERING & MANIFOLD STATION)
   ============================================================================ */
export const DistributionCollectorStructure: React.FC<{
  gx: number;
  gy: number;
  sensorStatus: SensorHealthStatus;
}> = ({ gx, gy, sensorStatus }) => {
  const base = isoBoxFaces(gx, gy, 2.8, 2.8, 16, 0);
  const house = isoBoxFaces(gx + 0.4, gy + 0.4, 1.9, 1.8, 22, 16);
  const roof = isoPyramidFaces(gx + 0.3, gy + 0.3, 2.1, 2.0, 14, 38);
  const dialPos = iso(gx + 2.32, gy + 1.3, 27);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.right} fill="#475569" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.3" />

      <polygon points={house.left} fill="#0F766E" stroke="#134E4A" strokeWidth="1.3" />
      <polygon points={house.right} fill="#115E59" stroke="#134E4A" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#B45309" stroke="#78350F" strokeWidth="1.3" />

      {/* Brass Flow Dial Gauge */}
      <circle
        cx={dialPos.x}
        cy={dialPos.y}
        r="7.5"
        fill={sensorStatus === 'OK' ? '#ECFDF5' : '#FEF3C7'}
        stroke="#F5C542"
        strokeWidth="2.2"
      />
      <line
        x1={dialPos.x}
        y1={dialPos.y}
        x2={dialPos.x + 4}
        y2={dialPos.y - 3}
        stroke="#166534"
        strokeWidth="1.8"
      />

      {sensorStatus !== 'OK' && (
        <g transform={`translate(${dialPos.x}, ${dialPos.y - 24})`}>
          <circle cx="0" cy="0" r="10" fill="#F59E0B" stroke="#2A1D12" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="900">
            !
          </text>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   4. WATER STORAGE (REINFORCED RESERVOIR TANK WITH WATER LEVEL)
   ============================================================================ */
export const WaterStorageStructure: React.FC<{
  gx: number;
  gy: number;
  volumeLitres: number;
}> = ({ gx, gy, volumeLitres }) => {
  const plinth = isoBoxFaces(gx, gy, 2.7, 2.7, 10, 0);
  const center = iso(gx + 1.35, gy + 1.35, 10);
  const fillPct = Math.min(0.88, Math.max(0.28, (volumeLitres % 300) / 300));
  const tankH = 38;
  const waterH = Math.round(tankH * fillPct);

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={plinth.left} fill="#57534E" stroke="#292524" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#44403C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#78716C" stroke="#292524" strokeWidth="1.2" />

      {/* Tank Glass Cylinder */}
      <rect
        x={center.x - 24}
        y={center.y - tankH}
        width="48"
        height={tankH}
        rx="6"
        fill="#BAE6FD"
        fillOpacity="0.45"
        stroke="#4E331B"
        strokeWidth="2.5"
      />
      {/* Dynamic Water Fill */}
      <rect
        x={center.x - 22}
        y={center.y - waterH}
        width="44"
        height={waterH - 1}
        rx="4"
        fill="#2997FF"
        fillOpacity="0.85"
      />
      {/* Iron Reinforcement Hoops */}
      <line x1={center.x - 24} y1={center.y - 14} x2={center.x + 24} y2={center.y - 14} stroke="#334155" strokeWidth="3.5" />
      <line x1={center.x - 24} y1={center.y - 27} x2={center.x + 24} y2={center.y - 27} stroke="#334155" strokeWidth="3.5" />
      {/* Top Cap */}
      <ellipse cx={center.x} cy={center.y - tankH} rx="24" ry="9" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
      <ellipse cx={center.x} cy={center.y - tankH - 4} rx="10" ry="4" fill="#F5C542" stroke="#78350F" strokeWidth="1.5" />
    </g>
  );
};

/* ============================================================================
   5. DEFENSIVE TOWERS (FLOW WATCHTOWER, ANOMALY TOWER, COMM TOWER, ISOLATION TOWER)
   ============================================================================ */
export const WatchtowerStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, status, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.0, 2.0, 14, 0);
  const shaft = isoBoxFaces(gx + 0.3, gy + 0.3, 1.4, 1.4, 34, 14);
  const deck = isoBoxFaces(gx + 0.05, gy + 0.05, 1.9, 1.9, 8, 48);
  const roof = isoPyramidFaces(gx + 0.05, gy + 0.05, 1.9, 1.9, 14, 56);
  const beacon = iso(gx + 1.0, gy + 1.0, 76);

  const glow =
    status === 'SUSPECTED_BURST'
      ? '#EF4444'
      : status === 'POSSIBLE_LEAK' || status === 'SENSOR_FAULT'
      ? '#F59E0B'
      : '#22C55E';

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.right} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />

      <polygon points={shaft.left} fill="#78716C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={shaft.right} fill="#57534E" stroke="#292524" strokeWidth="1.2" />

      <polygon points={deck.left} fill="#7D5128" stroke="#3B2411" strokeWidth="1.2" />
      <polygon points={deck.right} fill="#5C3A1B" stroke="#3B2411" strokeWidth="1.2" />
      <polygon points={deck.top} fill="#A36F3B" stroke="#3B2411" strokeWidth="1.2" />

      <polygon points={roof.leftFace} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />

      <circle
        cx={beacon.x}
        cy={beacon.y}
        r="7.5"
        fill={glow}
        stroke="#FFF8E7"
        strokeWidth="2"
        className={!reducedMotion && (status === 'SUSPECTED_BURST' || status === 'POSSIBLE_LEAK') ? 'animate-pulse' : ''}
      />
    </g>
  );
};

export const AnomalyTowerStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, status, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.0, 2.0, 16, 0);
  const spire = isoPyramidFaces(gx + 0.25, gy + 0.25, 1.5, 1.5, 48, 16);
  const crystal = iso(gx + 1.0, gy + 1.0, 72);
  const glow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#3B3545" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={base.right} fill="#282330" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={base.top} fill="#524A61" stroke="#1E1B24" strokeWidth="1.2" />

      <polygon points={spire.leftFace} fill="#4C445C" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={spire.rightFace} fill="#322C3D" stroke="#1E1B24" strokeWidth="1.2" />

      <ellipse
        cx={crystal.x}
        cy={crystal.y + 8}
        rx="13"
        ry="5"
        fill="none"
        stroke="#F5C542"
        strokeWidth="2"
      />
      <polygon
        points={`${crystal.x},${crystal.y - 10} ${crystal.x + 7},${crystal.y} ${crystal.x},${crystal.y + 8} ${crystal.x - 7},${crystal.y}`}
        fill={glow}
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className={!reducedMotion ? 'animate-float-gentle' : ''}
      />
    </g>
  );
};

export const CommTowerStructure: React.FC<{
  gx: number;
  gy: number;
  commLost: boolean;
}> = ({ gx, gy, commLost }) => {
  const base = isoBoxFaces(gx, gy, 1.9, 1.9, 14, 0);
  const mastBase = iso(gx + 0.95, gy + 0.95, 14);
  const mastTop = iso(gx + 0.95, gy + 0.95, 68);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.right} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />

      {/* Iron Lattice Spire */}
      <line x1={mastBase.x - 10} y1={mastBase.y} x2={mastTop.x} y2={mastTop.y} stroke="#CBD5E1" strokeWidth="2.5" />
      <line x1={mastBase.x + 10} y1={mastBase.y} x2={mastTop.x} y2={mastTop.y} stroke="#94A3B8" strokeWidth="2.5" />
      <line x1={mastBase.x - 5} y1={mastBase.y - 24} x2={mastBase.x + 5} y2={mastBase.y - 24} stroke="#F5C542" strokeWidth="2" />

      <circle
        cx={mastTop.x}
        cy={mastTop.y}
        r="6"
        fill={commLost ? '#EF4444' : '#22C55E'}
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
    </g>
  );
};

/* ============================================================================
   6. EMERGENCY ISOLATION TOWER (FORTIFIED SOLENOID VALVE BASTION)
   ============================================================================ */
export const IsolationTowerStructure: React.FC<{
  gx: number;
  gy: number;
  valveCommand: ValveCommandState;
  sensorFault: boolean;
}> = ({ gx, gy, valveCommand, sensorFault }) => {
  const plinth = isoBoxFaces(gx, gy, 2.5, 2.5, 14, 0);
  const tower = isoBoxFaces(gx + 0.25, gy + 0.25, 2.0, 2.0, 28, 14);
  const wheel = iso(gx + 1.25, gy + 2.28, 28);
  const beacon = iso(gx + 1.25, gy + 1.25, 52);
  const isClosed = valveCommand === 'CLOSE_COMMAND_ISSUED';

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.45" />
      <polygon points={plinth.left} fill="#475569" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={plinth.right} fill="#334155" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={plinth.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />

      {/* Fortified Iron Bastion */}
      <polygon points={tower.left} fill="#3F3F46" stroke="#18181B" strokeWidth="1.4" />
      <polygon points={tower.right} fill="#27272A" stroke="#18181B" strokeWidth="1.4" />
      <polygon points={tower.top} fill="#71717A" stroke="#18181B" strokeWidth="1.4" />

      {/* Mechanical Solenoid Valve Handwheel */}
      <circle
        cx={wheel.x}
        cy={wheel.y}
        r="11"
        fill="none"
        stroke={isClosed ? '#EF4444' : '#22C55E'}
        strokeWidth="4"
      />
      <line x1={wheel.x - 10} y1={wheel.y} x2={wheel.x + 10} y2={wheel.y} stroke="#F5C542" strokeWidth="2.5" />
      <line x1={wheel.x} y1={wheel.y - 10} x2={wheel.x} y2={wheel.y + 10} stroke="#F5C542" strokeWidth="2.5" />

      {/* Top Valve Actuator Dome */}
      <circle
        cx={beacon.x}
        cy={beacon.y}
        r="9"
        fill={isClosed ? '#D92D20' : '#16A34A'}
        stroke="#F5C542"
        strokeWidth="2.2"
      />

      {/* Sensor Fault Smoke / Crack visual */}
      {sensorFault && (
        <g>
          <path
            d={`M ${beacon.x - 14} ${beacon.y + 10} L ${beacon.x - 4} ${beacon.y + 18} L ${beacon.x - 10} ${beacon.y + 26}`}
            stroke="#F59E0B"
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx={beacon.x + 14} cy={beacon.y - 12} r="7" fill="#CBD5E1" opacity="0.7" />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   7. BUILDER'S WORKSHOP (WOODEN & STONE REPAIR FORGE)
   ============================================================================ */
export const BuilderWorkshopStructure: React.FC<{
  gx: number;
  gy: number;
  reducedMotion: boolean;
}> = ({ gx, gy, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.7, 2.5, 10, 0);
  const hut = isoBoxFaces(gx + 0.2, gy + 0.2, 2.2, 2.0, 20, 10);
  const roof = isoPyramidFaces(gx + 0.1, gy + 0.1, 2.4, 2.2, 16, 30);
  const gear = iso(gx + 2.42, gy + 1.2, 22);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#78716C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={base.right} fill="#57534E" stroke="#292524" strokeWidth="1.2" />
      <polygon points={base.top} fill="#A8A29E" stroke="#292524" strokeWidth="1.2" />

      <polygon points={hut.left} fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={hut.right} fill="#92400E" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#78350F" stroke="#2A1D12" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#5C280B" stroke="#2A1D12" strokeWidth="1.3" />

      {/* Mechanical Gearwheel on Workshop Wall */}
      <g
        transform={`translate(${gear.x}, ${gear.y})`}
        className={!reducedMotion ? 'animate-wheel-spin' : ''}
      >
        <circle cx="0" cy="0" r="8" fill="#F5C542" stroke="#451A03" strokeWidth="2" />
        <circle cx="0" cy="0" r="3" fill="#451A03" />
      </g>
    </g>
  );
};

/* ============================================================================
   9. PIPELINE ZONE DISTRICT PAVILIONS (ZONE A PROTOTYPE + ZONES B-D SIMULATED)
   ============================================================================ */
export const DistrictPavilionStructure: React.FC<{
  gx: number;
  gy: number;
  roofColor: string;
  wallColor: string;
  highlightColor?: string | null;
}> = ({ gx, gy, roofColor, wallColor, highlightColor }) => {
  const base = isoBoxFaces(gx, gy, 2.2, 2.2, 8, 0);
  const body = isoBoxFaces(gx + 0.25, gy + 0.25, 1.7, 1.7, 16, 8);
  const roof = isoPyramidFaces(gx + 0.15, gy + 0.15, 1.9, 1.9, 13, 24);

  return (
    <g>
      {highlightColor && (
        <polygon
          points={isoDiamond(gx - 0.35, gy - 0.35, 2.9, 2.9, 1)}
          fill={highlightColor}
          fillOpacity="0.28"
          stroke={highlightColor}
          strokeWidth="2.5"
        />
      )}
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#78716C" stroke="#292524" strokeWidth="1.1" />
      <polygon points={base.right} fill="#57534E" stroke="#292524" strokeWidth="1.1" />
      <polygon points={base.top} fill="#A8A29E" stroke="#292524" strokeWidth="1.1" />

      <polygon points={body.left} fill={wallColor} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={body.right} fill={wallColor} stroke="#2A1D12" strokeWidth="1.2" opacity="0.88" />
      <polygon points={roof.leftFace} fill={roofColor} stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill={roofColor} stroke="#1E1B24" strokeWidth="1.2" opacity="0.82" />
    </g>
  );
};

/* ============================================================================
   ENVIRONMENTAL PROPS (TREES, BOULDERS, LAMP POSTS, BRIDGE)
   ============================================================================ */
export const PineTreeProp: React.FC<{ gx: number; gy: number; scale?: number }> = ({
  gx,
  gy,
  scale = 1,
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y}) scale(${scale})`}>
      <ellipse cx="3" cy="5" rx="14" ry="7" fill="#182C0E" opacity="0.38" />
      <rect x="-3" y="-6" width="6" height="10" fill="#5C3618" />
      <polygon points="-15,-4 0,-26 15,-4" fill="#1F5E24" stroke="#133D17" strokeWidth="1" />
      <polygon points="-12,-14 0,-36 12,-14" fill="#2A7A30" stroke="#133D17" strokeWidth="1" />
      <polygon points="-8,-25 0,-44 8,-25" fill="#3B9B42" stroke="#133D17" strokeWidth="1" />
    </g>
  );
};

export const OakTreeProp: React.FC<{ gx: number; gy: number; scale?: number }> = ({
  gx,
  gy,
  scale = 1,
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y}) scale(${scale})`}>
      <ellipse cx="4" cy="5" rx="17" ry="8" fill="#182C0E" opacity="0.38" />
      <rect x="-4" y="-8" width="8" height="12" rx="2" fill="#6E4423" />
      <circle cx="0" cy="-16" r="15" fill="#2F7A23" />
      <circle cx="-8" cy="-19" r="11" fill="#469F34" />
      <circle cx="8" cy="-18" r="10" fill="#3B8D2C" />
    </g>
  );
};

export const BoulderProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <ellipse cx="2" cy="4" rx="14" ry="6" fill="#182C0E" opacity="0.35" />
      <polygon points="-12,2 -7,-10 5,-12 13,-2 8,5 -7,5" fill="#78716C" stroke="#44403C" strokeWidth="1.2" />
      <polygon points="-7,-10 5,-12 7,-3 -4,-2" fill="#A8A29E" />
    </g>
  );
};

export const LanternProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <rect x="-2" y="-16" width="4" height="16" fill="#334155" />
      <circle cx="0" cy="-18" r="4.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    </g>
  );
};

/* ============================================================================
   MAIN WATER DISTRIBUTION HUB & SENSOR DEFENSE TOWER (NEW CORE/COMPARTMENT DEFENSES)
   ============================================================================ */
export const DistributionHubStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
}> = ({ gx, gy, status }) => {
  const plinth = isoBoxFaces(gx, gy, 2.4, 2.4, 10, 0);
  const body = isoBoxFaces(gx + 0.25, gy + 0.25, 1.9, 1.9, 20, 10);
  const roof = isoPyramidFaces(gx + 0.2, gy + 0.2, 2.0, 2.0, 12, 30);
  const dome = iso(gx + 1.2, gy + 1.2, 46);
  const glow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={plinth.left} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />

      <polygon points={body.left} fill="#1E3A8A" stroke="#172554" strokeWidth="1.2" />
      <polygon points={body.right} fill="#172554" stroke="#0F172A" strokeWidth="1.2" />
      <polygon points={roof.leftFace} fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill="#64748B" stroke="#334155" strokeWidth="1.2" />

      <circle cx={dome.x} cy={dome.y} r="6.5" fill={glow} stroke="#F5C542" strokeWidth="2" />
    </g>
  );
};

export const SensorDefenseTowerStructure: React.FC<{
  gx: number;
  gy: number;
  sensorStatus: SensorHealthStatus;
}> = ({ gx, gy, sensorStatus }) => {
  const base = isoBoxFaces(gx, gy, 1.8, 1.8, 12, 0);
  const turret = isoBoxFaces(gx + 0.25, gy + 0.25, 1.3, 1.3, 22, 12);
  const cap = isoPyramidFaces(gx + 0.2, gy + 0.2, 1.4, 1.4, 12, 34);
  const orb = iso(gx + 0.9, gy + 0.9, 50);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#475569" stroke="#1E293B" strokeWidth="1.1" />
      <polygon points={base.right} fill="#334155" stroke="#1E293B" strokeWidth="1.1" />
      <polygon points={base.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.1" />

      <polygon points={turret.left} fill="#524B5C" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={turret.right} fill="#36323D" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={cap.leftFace} fill="#C99635" stroke="#451A03" strokeWidth="1.1" />
      <polygon points={cap.rightFace} fill="#8C672A" stroke="#451A03" strokeWidth="1.1" />

      <circle
        cx={orb.x}
        cy={orb.y}
        r="5.5"
        fill={sensorStatus === 'OK' ? '#22C55E' : '#F59E0B'}
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    </g>
  );
};

export const BushClusterProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <ellipse cx="1" cy="3" rx="12" ry="5" fill="#182C0E" opacity="0.32" />
      <circle cx="-5" cy="-2" r="7" fill="#2E7D22" />
      <circle cx="5" cy="-1" r="6.5" fill="#3B962B" />
      <circle cx="0" cy="-5" r="7.5" fill="#4BAE38" />
    </g>
  );
};

export const BannerFlagProp: React.FC<{ gx: number; gy: number; color?: string }> = ({
  gx,
  gy,
  color = '#B91C1C',
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <line x1="0" y1="2" x2="0" y2="-24" stroke="#4E331B" strokeWidth="2.5" />
      <polygon points="1,-23 15,-18 1,-13" fill={color} stroke="#F5C542" strokeWidth="1" />
    </g>
  );
};

export const WoodenFenceProp: React.FC<{ gx: number; gy: number; dx: number; dy: number }> = ({
  gx,
  gy,
  dx,
  dy,
}) => {
  const a = iso(gx, gy, 0);
  const b = iso(gx + dx, gy + dy, 0);
  return (
    <g>
      <line x1={a.x} y1={a.y - 6} x2={b.x} y2={b.y - 6} stroke="#78350F" strokeWidth="3" />
      <line x1={a.x} y1={a.y - 12} x2={b.x} y2={b.y - 12} stroke="#92400E" strokeWidth="3" />
      <line x1={a.x} y1={a.y + 2} x2={a.x} y2={a.y - 15} stroke="#451A03" strokeWidth="3.5" />
      <line x1={b.x} y1={b.y + 2} x2={b.x} y2={b.y - 15} stroke="#451A03" strokeWidth="3.5" />
    </g>
  );
};
```

---

## `src/components/village/WallSystem.tsx`

```tsx
import React from 'react';
import { iso, isoBoxFaces } from './isoMath';
import { SystemStatus } from '../../types/flowbalance';

export interface WallTile {
  gx: number;
  gy: number;
  isPipeGate?: boolean;
}

/**
 * Generates an asymmetric, multi-compartment Clash-of-Clans TH10-inspired wall layout
 * on a 40x40 grid (center Town Hall around 18..22, 18..22).
 */
export function buildBaseWallNetwork(): {
  tiles: WallTile[];
  tileSet: Set<string>;
} {
  const coords = new Map<string, WallTile>();

  const addLine = (x1: number, y1: number, x2: number, y2: number) => {
    const sx = Math.min(x1, x2);
    const ex = Math.max(x1, x2);
    const sy = Math.min(y1, y2);
    const ey = Math.max(y1, y2);
    for (let x = sx; x <= ex; x++) {
      for (let y = sy; y <= ey; y++) {
        coords.set(`${x},${y}`, { gx: x, gy: y });
      }
    }
  };

  const remove = (x: number, y: number) => {
    coords.delete(`${x},${y}`);
  };

  const markPipeGate = (x: number, y: number) => {
    coords.set(`${x},${y}`, { gx: x, gy: y, isPipeGate: true });
  };

  // 1. INNER CITADEL CORE (gx: 14..25, gy: 14..25) — double front bastion & staggered entries
  addLine(14, 14, 25, 14);
  addLine(14, 25, 25, 25);
  addLine(14, 14, 14, 25);
  addLine(25, 14, 25, 25);
  // Staggered defensive entryways
  remove(19, 14);
  remove(25, 20);
  // Core outer shield wall spur (SE double-layer defense)
  addLine(16, 27, 24, 27);
  addLine(27, 16, 27, 24);

  // 2. NORTH-WEST COMPARTMENT — Zone A Kitchen Keep (gx: 7..14, gy: 8..15)
  addLine(7, 8, 15, 8);
  addLine(7, 8, 7, 16);
  addLine(7, 15, 14, 15);
  addLine(14, 8, 14, 14);
  // Flanking NW bastion pocket
  addLine(5, 10, 7, 10);
  addLine(5, 10, 5, 14);
  addLine(5, 14, 7, 14);

  // 3. NORTH-EAST COMPARTMENT — Telemetry, Watch & Comms (gx: 16..30, gy: 6..14)
  addLine(17, 6, 29, 6);
  addLine(29, 6, 29, 15);
  addLine(22, 6, 22, 14); // Internal compartment divider!
  addLine(25, 14, 30, 14);
  // NE spur
  addLine(29, 10, 32, 10);
  addLine(32, 10, 32, 14);

  // 4. WEST COMPARTMENT — Intake Bastion & Main Storage (gx: 6..14, gy: 16..24)
  addLine(6, 16, 6, 24);
  addLine(6, 24, 14, 24);
  addLine(10, 16, 10, 20); // Internal baffle wall

  // 5. SOUTH-WEST COMPARTMENT — Zone B Bathhouse District (gx: 8..16, gy: 24..32)
  addLine(8, 24, 8, 32);
  addLine(8, 32, 17, 32);
  addLine(16, 25, 16, 32);
  // SW corner spur
  addLine(6, 28, 8, 28);
  addLine(6, 28, 6, 31);

  // 6. SOUTH-EAST & EAST COMPARTMENTS — Distribution, Zones C/D & Workshop (gx: 17..32, gy: 15..31)
  addLine(31, 15, 31, 25);
  addLine(26, 24, 31, 24);
  addLine(24, 24, 24, 31);
  addLine(17, 31, 28, 31);
  addLine(28, 24, 28, 31);
  // Outer SE defensive tooth wall
  addLine(31, 20, 33, 20);
  addLine(33, 20, 33, 24);

  // Mark reinforced Pipeline Gate Arches where physical main pipelines pass through walls
  markPipeGate(6, 19);
  markPipeGate(14, 19);
  markPipeGate(25, 18);
  markPipeGate(31, 18);
  markPipeGate(14, 12);
  markPipeGate(15, 25);
  markPipeGate(21, 25);

  const tiles = Array.from(coords.values()).sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
  return { tiles, tileSet: new Set(coords.keys()) };
}

/**
 * Renders a single neighbor-aware 3D isometric TH10-style wall segment.
 * Automatically fuses connecting beams with N, S, E, W adjacent wall tiles.
 */
export const ConnectedWallTile: React.FC<{
  tile: WallTile;
  tileSet: Set<string>;
  status: SystemStatus;
  onClick?: () => void;
}> = ({ tile, tileSet, status, onClick }) => {
  const { gx, gy, isPipeGate } = tile;
  const hasE = tileSet.has(`${gx + 1},${gy}`);
  const hasS = tileSet.has(`${gx},${gy + 1}`);
  const hasW = tileSet.has(`${gx - 1},${gy}`);
  const hasN = tileSet.has(`${gx},${gy - 1}`);

  const h = isPipeGate ? 24 : 21;
  const pillar = isoBoxFaces(gx + 0.14, gy + 0.14, 0.72, 0.72, h, 0);
  const cap = isoBoxFaces(gx + 0.18, gy + 0.18, 0.64, 0.64, 4.5, h);

  // Connecting beams to E (+gx) and S (+gy) neighbors so segments lock seamlessly
  const beamE = hasE ? isoBoxFaces(gx + 0.78, gy + 0.25, 0.44, 0.5, h - 3, 0) : null;
  const beamS = hasS ? isoBoxFaces(gx + 0.25, gy + 0.78, 0.5, 0.44, h - 3, 0) : null;
  const beamW = hasW ? isoBoxFaces(gx - 0.12, gy + 0.25, 0.34, 0.5, h - 3, 0) : null;
  const beamN = hasN ? isoBoxFaces(gx + 0.25, gy - 0.12, 0.5, 0.34, h - 3, 0) : null;

  const runeColor =
    status === 'SUSPECTED_BURST'
      ? '#EF4444'
      : status === 'POSSIBLE_LEAK'
      ? '#F59E0B'
      : '#38BDF8';

  const centerTop = iso(gx + 0.5, gy + 0.5, h + 4.8);

  return (
    <g className={onClick ? 'cursor-pointer hover:brightness-110' : ''} onClick={onClick}>
      {/* Ground Shadow */}
      <polygon points={pillar.shadow} fill="#14240C" opacity="0.38" />

      {/* Back Connectors (N / W) */}
      {beamN && (
        <g>
          <polygon points={beamN.left} fill="#312D38" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamN.right} fill="#232029" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamN.top} fill="#4D4757" stroke="#18151C" strokeWidth="0.7" />
        </g>
      )}
      {beamW && (
        <g>
          <polygon points={beamW.left} fill="#312D38" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamW.right} fill="#232029" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamW.top} fill="#4D4757" stroke="#18151C" strokeWidth="0.7" />
        </g>
      )}

      {/* Main Obsidian & Iron Wall Pillar */}
      <polygon points={pillar.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.9" />
      <polygon points={pillar.right} fill="#26222C" stroke="#18151C" strokeWidth="0.9" />
      <polygon points={pillar.top} fill="#524B5C" stroke="#18151C" strokeWidth="0.9" />

      {/* Metallic Gold/Bronze Cap */}
      <polygon points={cap.left} fill="#8C672A" stroke="#2A1D12" strokeWidth="0.8" />
      <polygon points={cap.right} fill="#664B1D" stroke="#2A1D12" strokeWidth="0.8" />
      <polygon points={cap.top} fill="#C99635" stroke="#2A1D12" strokeWidth="0.8" />

      {/* Front Connectors (E / S) */}
      {beamE && (
        <g>
          <polygon points={beamE.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamE.right} fill="#26222C" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamE.top} fill="#9E7630" stroke="#2A1D12" strokeWidth="0.7" />
        </g>
      )}
      {beamS && (
        <g>
          <polygon points={beamS.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamS.right} fill="#26222C" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamS.top} fill="#9E7630" stroke="#2A1D12" strokeWidth="0.7" />
        </g>
      )}

      {/* Hydro Energy Crest Stud or Pipe Gate Collar */}
      <circle
        cx={centerTop.x}
        cy={centerTop.y}
        r={isPipeGate ? '4' : '2.3'}
        fill={isPipeGate ? '#F5C542' : runeColor}
        stroke="#1E1B24"
        strokeWidth="0.8"
      />
    </g>
  );
};
```

---

## `src/context/FlowBalanceContext.tsx`

```tsx
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Achievement,
  AlertCategory,
  AlertIncident,
  AlertSeverity,
  AlertStatus,
  BattleLogEntry,
  DemoScenario,
  EmergencyContact,
  FaultTarget,
  LossEventRecord,
  MaintenanceLogEntry,
  MqttStatus,
  NavSection,
  OperatingMode,
  SystemSettings,
  TelemetryFrame,
  ToastItem,
  ValveCommandState,
  VillageBuildingId,
} from '../types/flowbalance';
import { ClientMockEngine } from '../services/clientMockEngine';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_MAINTENANCE_LOGS,
  INITIAL_SIMULATED_LOSS_EVENTS,
} from '../data/hardwareInventory';
import {
  getNotificationPermission,
  NotificationPermState,
  registerServiceWorker,
  requestNotificationPermission,
  sendLeakSystemNotification,
} from '../services/notificationService';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type AppViewMode = 'CONSUMER' | 'PRO';
export type ConsumerTab = 'home' | 'valve' | 'thresholds' | 'alerts';

const STORAGE_CONTACTS_KEY = 'flowbalance_emergency_contacts_v1';
const STORAGE_SETTINGS_KEY = 'flowbalance_settings_v2';
const STORAGE_MAINTENANCE_KEY = 'flowbalance_maintenance_logs_v1';
const STORAGE_TH_LEVEL_KEY = 'flowbalance_town_hall_level_v1';
const STORAGE_AUTH_TOKEN_KEY = 'flowbalance_auth_token_v1';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
}

const DEFAULT_CONTACTS: EmergencyContact[] = [
  { id: 'c-maint', role: 'Building Maintenance Contact', name: '', phone: '', email: '', priority: 'PRIMARY' },
  { id: 'c-mgr', role: 'Building Manager', name: '', phone: '', email: '', priority: 'SECONDARY' },
  { id: 'c-plumber', role: 'Preferred Plumber', name: '', phone: '', email: '', priority: 'PRIMARY' },
  { id: 'c-elec', role: 'Emergency Electrician', name: '', phone: '', email: '', priority: 'SECONDARY' },
  { id: 'c-backup', role: 'Backup Maintenance Contact', name: '', phone: '', email: '', priority: 'SECONDARY' },
];

const DEFAULT_SETTINGS: SystemSettings = {
  buildingName: 'Pipeline Kingdom Keep',
  deviceName: 'FLOWBALANCE_01',
  inletCalibrationFactor: 7.5,
  outletCalibrationFactor: 7.5,
  leakWarningThresholdLpm: 1.5,
  criticalBurstThresholdLpm: 6.0,
  persistenceDurationSec: 5,
  autoShutOffEnabled: true,
  autoShutOffLeakLitres: 2.0,
  soundAlertsEnabled: true,
  desktopNotificationsEnabled: false,
  reducedMotion: false,
};

interface FlowBalanceContextValue {
  activeNav: NavSection;
  setActiveNav: (section: NavSection) => void;
  alertsSubTab: 'raids' | 'emergency';
  setAlertsSubTab: (tab: 'raids' | 'emergency') => void;
  openEmergencyCentre: () => void;
  selectedBuilding: VillageBuildingId | null;
  setSelectedBuilding: (id: VillageBuildingId | null) => void;
  townHallLevel: number;
  kingdomXp: number;
  upgradeTownHall: () => void;
  mode: OperatingMode;
  setMode: (mode: OperatingMode) => Promise<void>;
  demoScenario: DemoScenario;
  faultTarget: FaultTarget;
  triggerDemoScenario: (scenario: DemoScenario, target?: FaultTarget) => Promise<void>;
  resetDemo: () => Promise<void>;
  telemetry: TelemetryFrame;
  history: TelemetryFrame[];
  alerts: AlertIncident[];
  battleLogs: BattleLogEntry[];
  achievements: Achievement[];
  acknowledgeAlert: (id: string) => Promise<void>;
  resolveAlert: (id: string) => Promise<void>;
  issueValveCommand: (
    command: ValveCommandState,
    reason: string,
    confirmedSafetyChecklist?: boolean
  ) => Promise<{ ok: boolean; message: string }>;
  backendConnected: boolean;
  mqttStatus: MqttStatus;
  contacts: EmergencyContact[];
  saveContacts: (next: EmergencyContact[]) => Promise<void>;
  settings: SystemSettings;
  saveSettings: (next: SystemSettings) => Promise<void>;
  lossEvents: LossEventRecord[];
  maintenanceLogs: MaintenanceLogEntry[];
  addMaintenanceLog: (entry: Omit<MaintenanceLogEntry, 'id' | 'timestamp'>) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  reopenModalOpen: boolean;
  setReopenModalOpen: (open: boolean) => void;
  authToken: string | null;
  currentUser: AuthUser | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  appViewMode: AppViewMode;
  setAppViewMode: (mode: AppViewMode) => void;
  consumerTab: ConsumerTab;
  setConsumerTab: (tab: ConsumerTab) => void;
  notificationPermission: NotificationPermState;
  enableNotifications: () => Promise<NotificationPermState>;
  sendTestNotification: () => Promise<void>;
  canInstallApp: boolean;
  isStandalone: boolean;
  promptInstallApp: () => Promise<void>;
}

const FlowBalanceContext = createContext<FlowBalanceContextValue | null>(null);

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const FlowBalanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const clientEngineRef = useRef<ClientMockEngine>(new ClientMockEngine());
  const socketRef = useRef<Socket | null>(null);
  const autoLeakTicksRef = useRef<number>(0);
  const lastAutoShutOffAtRef = useRef<number>(0);
  const demoAutoClosedReasonRef = useRef<string | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [alertsSubTab, setAlertsSubTab] = useState<'raids' | 'emergency'>('raids');
  const [selectedBuilding, setSelectedBuilding] = useState<VillageBuildingId | null>(null);
  const [townHallLevel, setTownHallLevel] = useState<number>(() =>
    loadStored(STORAGE_TH_LEVEL_KEY, 1)
  );
  const [mode, setModeState] = useState<OperatingMode>('DEMO');
  const [demoScenario, setDemoScenario] = useState<DemoScenario>('NORMAL');
  const [faultTarget, setFaultTarget] = useState<FaultTarget>('outlet');
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const [telemetry, setTelemetry] = useState<TelemetryFrame>(() => clientEngineRef.current.nextFrame());
  const [history, setHistory] = useState<TelemetryFrame[]>(() => [clientEngineRef.current.nextFrame()]);
  const [alerts, setAlerts] = useState<AlertIncident[]>([]);
  const [battleLogs, setBattleLogs] = useState<BattleLogEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [mqttStatus, setMqttStatus] = useState<MqttStatus>({
    enabled: false,
    connected: false,
    brokerUrl: 'mock://local-simulator',
    error: null,
  });

  const [contacts, setContacts] = useState<EmergencyContact[]>(() =>
    loadStored(STORAGE_CONTACTS_KEY, DEFAULT_CONTACTS)
  );
  const [settings, setSettings] = useState<SystemSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadStored(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS),
  }));
  const [lossEvents, setLossEvents] = useState<LossEventRecord[]>(INITIAL_SIMULATED_LOSS_EVENTS);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLogEntry[]>(() =>
    loadStored(STORAGE_MAINTENANCE_KEY, INITIAL_MAINTENANCE_LOGS)
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [reopenModalOpen, setReopenModalOpen] = useState<boolean>(false);
  const [authToken, setAuthToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_AUTH_TOKEN_KEY)
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [appViewMode, setAppViewMode] = useState<AppViewMode>('CONSUMER');
  const [consumerTab, setConsumerTab] = useState<ConsumerTab>('home');
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermState>(() =>
    getNotificationPermission()
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Register PWA Service Worker & Capture Install Prompt
  useEffect(() => {
    registerServiceWorker(() => {
      setConsumerTab('alerts');
      setActiveNav('alerts');
    });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const enableNotifications = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      await sendLeakSystemNotification({
        title: 'FlowBalance Leak Alerts Enabled',
        body: 'You will receive instant notifications whenever a water leak or burst is detected.',
        tag: 'flowbalance-welcome',
        soundEnabled: settings.soundAlertsEnabled,
      });
    }
    return perm;
  }, [settings.soundAlertsEnabled]);

  const promptInstallApp = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredInstallPrompt(null);
    }
  }, [deferredInstallPrompt]);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  const sendTestNotification = useCallback(async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    if (perm !== 'granted') {
      pushToast({
        title: 'Notifications Blocked',
        message: 'Allow browser notifications in site settings to receive OS leak alerts.',
        variant: 'warning',
      });
      return;
    }
    await sendLeakSystemNotification({
      title: 'FlowBalance Test Alert',
      body: 'Leak notification test succeeded! Alerts will fire automatically on leaks or bursts.',
      tag: `flowbalance-test-${Date.now()}`,
      critical: false,
      soundEnabled: settings.soundAlertsEnabled,
    });
    pushToast({
      title: 'Test Notification Sent',
      message: 'Check your device notification tray.',
      variant: 'success',
    });
  }, [pushToast, settings.soundAlertsEnabled]);

  const unlockAchievement = useCallback(
    (id: string, simulatedBasis: boolean) => {
      setAchievements((prev) => {
        const target = prev.find((a) => a.id === id);
        if (!target || target.unlocked) return prev;
        pushToast({
          title: `Achievement Unlocked: ${target.title}`,
          message: `+${target.xpReward} Kingdom XP (${simulatedBasis ? 'Simulated event' : 'Verified action'})`,
          variant: 'success',
        });
        return prev.map((a) =>
          a.id === id
            ? { ...a, unlocked: true, unlockedAt: new Date().toISOString(), simulatedBasis }
            : a
        );
      });
    },
    [pushToast]
  );

  const openEmergencyCentre = useCallback(() => {
    setAlertsSubTab('emergency');
    setActiveNav('alerts');
  }, []);

  const recordBattleForAlert = useCallback((alert: AlertIncident) => {
    setBattleLogs((prev) => {
      if (prev.some((b) => b.id === alert.id)) return prev;
      const entry: BattleLogEntry = {
        id: alert.id,
        timestamp: alert.timestamp,
        raidType: alert.category,
        severity: alert.severity,
        zoneName: alert.section,
        inletFlow: alert.inlet_flow,
        outletFlow: alert.outlet_flow,
        estimatedLossBeforeIsolation: alert.estimated_water_loss,
        estimatedSavedAfterIsolation: null,
        resolutionStatus: 'RAID ACTIVE',
        simulated: alert.simulated,
        summary: alert.recommended_action,
      };
      return [entry, ...prev].slice(0, 60);
    });
  }, []);

  const appendAlertIfNew = useCallback(
    (frame: TelemetryFrame) => {
      let category: AlertCategory | null = null;
      let severity: AlertSeverity = 'WARNING';
      let action = '';

      if (frame.system_status === 'POSSIBLE_LEAK') {
        category = 'POSSIBLE_LEAK';
        severity = 'WARNING';
        action = `Water leak detected: ${frame.inlet_flow.toFixed(
          1
        )} L/min entering vs ${frame.outlet_flow.toFixed(
          1
        )} L/min leaving (${frame.flow_difference.toFixed(
          1
        )} L/min lost). Total water leaked: ${frame.estimated_water_loss.toFixed(
          2
        )} L. Please inspect visible pipes, joints, and taps.`;
        unlockAchievement('ach-leak-detective', frame.simulated);
      } else if (frame.system_status === 'SUSPECTED_BURST') {
        category = 'SUSPECTED_BURST';
        severity = 'CRITICAL';
        action = `Critical pipe burst suspected (${frame.inlet_flow.toFixed(
          1
        )} L/min in vs ${frame.outlet_flow.toFixed(
          1
        )} L/min out). Automatic shut-off command issued to the main valve. Stay clear of wet electrical outlets and contact a plumber immediately.`;
      } else if (frame.system_status === 'SENSOR_FAULT') {
        category = 'SENSOR_DISCONNECTION';
        severity = 'WARNING';
        action =
          'Flow sensor disconnected or reporting unreliable readings. Please check sensor wiring and power on the ESP32 unit.';
        unlockAchievement('ach-sensor-steward', frame.simulated);
      } else if (frame.system_status === 'COMM_FAILURE') {
        category = 'COMMUNICATION_LOSS';
        severity = 'WARNING';
        action =
          'Device Wi-Fi or MQTT connection lost. Local automatic burst protection remains active on the controller.';
      }

      if (!category) return;

      setAlerts((prev) => {
        if (prev.some((a) => a.category === category && a.status === 'ACTIVE')) {
          return prev;
        }
        const nextAlert: AlertIncident = {
          id: `RAID-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
          category,
          severity,
          timestamp: new Date().toISOString(),
          section: 'Zone A — Kitchen Keep (Prototype Span)',
          inlet_flow: frame.inlet_flow,
          outlet_flow: frame.outlet_flow,
          flow_imbalance: frame.flow_difference,
          estimated_water_loss: frame.estimated_water_loss,
          recommended_action: action,
          status: 'ACTIVE',
          simulated: frame.simulated,
        };
        recordBattleForAlert(nextAlert);
        const notifTitle =
          category === 'SUSPECTED_BURST'
            ? 'Critical Pipe Burst Alert — Automatic Shut-Off Sent'
            : category === 'POSSIBLE_LEAK'
            ? 'Water Leak Detected in Your Pipeline'
            : category === 'SENSOR_DISCONNECTION'
            ? 'Water Flow Sensor Disconnected'
            : 'FlowBalance Device Offline';
        void sendLeakSystemNotification({
          title: notifTitle,
          body: action,
          tag: `flowbalance-${category}`,
          critical: severity === 'CRITICAL',
          soundEnabled: settings.soundAlertsEnabled,
        });
        return [nextAlert, ...prev].slice(0, 100);
      });
    },
    [recordBattleForAlert, settings.soundAlertsEnabled, unlockAchievement]
  );

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return headers;
  }, [authToken]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Invalid credentials' };
        }
        setAuthToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(STORAGE_AUTH_TOKEN_KEY, data.token);
        pushToast({
          title: 'Authenticated',
          message: `Signed in as ${data.user.username} (${data.user.role}).`,
          variant: 'success',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Backend API unavailable.' };
      }
    },
    [pushToast]
  );

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Registration failed' };
        }
        setAuthToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(STORAGE_AUTH_TOKEN_KEY, data.token);
        pushToast({
          title: 'Account Created',
          message: `Welcome ${data.user.username} (${data.user.role}).`,
          variant: 'success',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Backend API unavailable.' };
      }
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_AUTH_TOKEN_KEY);
    pushToast({
      title: 'Signed Out',
      message: 'Operator session cleared.',
      variant: 'info',
    });
  }, [pushToast]);

  // Verify existing token & hydrate persisted DB state when backend is connected
  useEffect(() => {
    if (!backendConnected) return;
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
        if (Array.isArray(data.contacts) && data.contacts.length > 0) setContacts(data.contacts);
        if (Array.isArray(data.history) && data.history.length > 0) setHistory(data.history);
        if (Array.isArray(data.alerts)) {
          setAlerts(data.alerts);
        }
      })
      .catch(() => {});

    fetch('/api/maintenance')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.records) && data.records.length > 0) {
          setMaintenanceLogs(
            data.records.map((rec: {
              id: string;
              created_at: string;
              technician: string;
              component: string;
              action: string;
              notes: string;
            }) => ({
              id: rec.id,
              timestamp: rec.created_at,
              technician: rec.technician,
              component: rec.component,
              action: rec.action,
              notes: rec.notes,
            }))
          );
        }
      })
      .catch(() => {});

    if (authToken) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.user) setCurrentUser(data.user);
          else {
            setAuthToken(null);
            localStorage.removeItem(STORAGE_AUTH_TOKEN_KEY);
          }
        })
        .catch(() => {});
    }
  }, [backendConnected, authToken]);

  // Conservation achievement check based on actual frame values
  useEffect(() => {
    if (telemetry.estimated_water_saved >= 5.0) {
      unlockAchievement('ach-drop-saver', telemetry.simulated);
    }
  }, [telemetry.estimated_water_saved, telemetry.simulated, unlockAchievement]);

  // Connect to Express + Socket.IO backend if available
  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
      timeout: 3000,
    });
    socketRef.current = socket;

    socket.on('connect', () => setBackendConnected(true));
    socket.on('disconnect', () => setBackendConnected(false));
    socket.on('connect_error', () => setBackendConnected(false));

    socket.on('init', (payload) => {
      if (payload.mode) setModeState(payload.mode);
      if (payload.demoScenario) setDemoScenario(payload.demoScenario);
      if (payload.telemetry) setTelemetry(payload.telemetry);
      if (Array.isArray(payload.history) && payload.history.length > 0) {
        setHistory(payload.history);
      }
      if (Array.isArray(payload.alerts)) {
        setAlerts(payload.alerts);
        payload.alerts.forEach((a: AlertIncident) => recordBattleForAlert(a));
      }
      if (payload.mqttStatus) setMqttStatus(payload.mqttStatus);
    });

    socket.on('telemetry:update', (frame: TelemetryFrame) => {
      if (frame.valve_command === 'CLOSE_COMMAND_ISSUED') {
        demoAutoClosedReasonRef.current = null;
      }
      const effectiveFrame: TelemetryFrame =
        frame.valve_command === 'OPEN' && demoAutoClosedReasonRef.current
          ? {
              ...frame,
              inlet_flow: 0,
              outlet_flow: 0,
              flow_difference: 0,
              water_loss_rate: 0,
              valve_command: 'CLOSE_COMMAND_ISSUED',
              valve_reason: demoAutoClosedReasonRef.current,
            }
          : frame;
      setTelemetry(effectiveFrame);
      setHistory((prev) => [...prev.slice(-1799), effectiveFrame]);
    });

    socket.on('alert:new', (alert: AlertIncident) => {
      setAlerts((prev) => {
        if (prev.some((a) => a.id === alert.id)) return prev;
        return [alert, ...prev].slice(0, 100);
      });
      recordBattleForAlert(alert);
      if (alert.category === 'POSSIBLE_LEAK') unlockAchievement('ach-leak-detective', alert.simulated);
      if (alert.category === 'SENSOR_DISCONNECTION') unlockAchievement('ach-sensor-steward', alert.simulated);

      const alertTitle =
        alert.category === 'AUTO_VALVE_SHUTOFF'
          ? 'Automatic Valve Shut-Off Activated — Water Turned Off'
          : alert.category === 'SUSPECTED_BURST'
          ? 'Critical Pipe Burst Alert — Automatic Shut-Off Sent'
          : alert.category === 'POSSIBLE_LEAK'
          ? 'Water Leak Detected in Your Pipeline'
          : alert.category === 'SENSOR_DISCONNECTION'
          ? 'Water Flow Sensor Disconnected'
          : alert.category === 'COMMUNICATION_LOSS'
          ? 'FlowBalance Device Offline'
          : 'Pipeline Alert';

      pushToast({
        title: alertTitle,
        message: alert.recommended_action,
        variant: alert.severity === 'CRITICAL' ? 'critical' : 'warning',
      });
      void sendLeakSystemNotification({
        title: alertTitle,
        body: alert.recommended_action,
        tag: `flowbalance-${alert.category}`,
        critical: alert.severity === 'CRITICAL',
        soundEnabled: settings.soundAlertsEnabled,
      });
    });

    socket.on('alert:updated', (updated: AlertIncident) => {
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    });

    socket.on('connection:status', (status: MqttStatus) => setMqttStatus(status));

    socket.on('settings:updated', (next: Partial<SystemSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
    });

    socket.on('demo:reset', (payload) => {
      autoLeakTicksRef.current = 0;
      lastAutoShutOffAtRef.current = 0;
      demoAutoClosedReasonRef.current = null;
      setDemoScenario('NORMAL');
      setAlerts([]);
      if (payload?.telemetry) {
        setTelemetry(payload.telemetry);
        setHistory([payload.telemetry]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [pushToast, recordBattleForAlert, unlockAchievement]);

  // Fallback client-side simulation tick when backend is offline in DEMO mode
  useEffect(() => {
    if (backendConnected) return;
    const timer = setInterval(() => {
      if (mode === 'DEMO') {
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        setHistory((prev) => [...prev.slice(-1799), frame]);
        appendAlertIfNew(frame);
      } else {
        setTelemetry((prev) => ({
          ...prev,
          system_status: 'COMM_FAILURE',
          stale: true,
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [backendConnected, mode, appendAlertIfNew]);

  // App-managed automatic valve shut-off when leak rate or total leaked exceeds threshold
  useEffect(() => {
    if (!settings.autoShutOffEnabled) {
      autoLeakTicksRef.current = 0;
      return;
    }

    if (
      telemetry.valve_command !== 'OPEN' ||
      telemetry.system_status === 'SENSOR_FAULT' ||
      telemetry.system_status === 'COMM_FAILURE'
    ) {
      if (telemetry.valve_command !== 'OPEN') {
        autoLeakTicksRef.current = 0;
      }
      return;
    }

    const rateExceeded =
      telemetry.system_status === 'POSSIBLE_LEAK' ||
      telemetry.system_status === 'SUSPECTED_BURST' ||
      telemetry.flow_difference >= settings.leakWarningThresholdLpm;
    const volumeExceeded = telemetry.estimated_water_loss >= settings.autoShutOffLeakLitres;

    if (!rateExceeded && !volumeExceeded) {
      autoLeakTicksRef.current = 0;
      lastAutoShutOffAtRef.current = 0;
      return;
    }

    autoLeakTicksRef.current += 1;
    const baseTicks = Math.max(1, Math.min(3, Math.round(settings.persistenceDurationSec)));
    // When backend is connected, allow backend loop/processor 1 tick to act first on rate breaches,
    // while cumulative volume breaches act immediately so total leaked never silently passes the limit.
    const requiredTicks = backendConnected ? baseTicks + 1 : baseTicks;
    const immediate = telemetry.system_status === 'SUSPECTED_BURST' || volumeExceeded;

    if (!immediate && autoLeakTicksRef.current < requiredTicks) {
      return;
    }

    const nowMs = Date.now();
    if (nowMs - lastAutoShutOffAtRef.current < 15000) {
      return;
    }
    lastAutoShutOffAtRef.current = nowMs;
    autoLeakTicksRef.current = 0;

    const reason = volumeExceeded
      ? `Total water leaked (${telemetry.estimated_water_loss.toFixed(
          2
        )} L) exceeded safety limit (${settings.autoShutOffLeakLitres.toFixed(1)} L)`
      : `Water leak rate (${telemetry.flow_difference.toFixed(
          1
        )} L/min) exceeded threshold (${settings.leakWarningThresholdLpm.toFixed(1)} L/min)`;

    const emitFrontendAutoAlert = (alertMessage: string) => {
      const nowIso = new Date().toISOString();
      const autoAlert: AlertIncident = {
        id: `AUTO-${nowMs.toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
        category: 'AUTO_VALVE_SHUTOFF',
        severity: 'CRITICAL',
        timestamp: nowIso,
        section: 'Zone A — Kitchen Keep (Prototype Span)',
        inlet_flow: telemetry.inlet_flow,
        outlet_flow: telemetry.outlet_flow,
        flow_imbalance: telemetry.flow_difference,
        estimated_water_loss: telemetry.estimated_water_loss,
        recommended_action: alertMessage,
        status: 'ACTIVE',
        simulated: telemetry.simulated,
      };
      setAlerts((prev) => {
        if (prev.some((a) => a.category === 'AUTO_VALVE_SHUTOFF' && a.status === 'ACTIVE')) {
          return prev;
        }
        recordBattleForAlert(autoAlert);
        return [autoAlert, ...prev].slice(0, 100);
      });
      pushToast({
        title: 'Automatic Valve Shut-Off Activated',
        message: alertMessage,
        variant: 'critical',
      });
      void sendLeakSystemNotification({
        title: 'Automatic Valve Shut-Off Activated — Water Turned Off',
        body: alertMessage,
        tag: 'flowbalance-AUTO_VALVE_SHUTOFF',
        critical: true,
        soundEnabled: settings.soundAlertsEnabled,
      });
    };

    if (mode === 'DEMO') {
      if (backendConnected) {
        void fetch('/api/demo/auto-shutoff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason }),
        })
          .then(async (r) => {
            if (!r.ok) throw new Error('demo auto-shutoff endpoint unavailable');
            return r.json();
          })
          .then((data) => {
            if (data?.telemetry) setTelemetry(data.telemetry);
          })
          .catch(() => {
            // Fallback when running against an older backend process or offline cache
            const fallbackReason = `App Auto Shut-Off: ${reason}`;
            demoAutoClosedReasonRef.current = fallbackReason;
            clientEngineRef.current.issueManualValveCommand(
              'CLOSE_COMMAND_ISSUED',
              fallbackReason
            );
            setTelemetry((prev) => ({
              ...prev,
              inlet_flow: 0,
              outlet_flow: 0,
              flow_difference: 0,
              water_loss_rate: 0,
              valve_command: 'CLOSE_COMMAND_ISSUED',
              valve_command_timestamp: new Date().toISOString(),
              valve_reason: fallbackReason,
            }));
            emitFrontendAutoAlert(
              `Automatic Shut-Off Activated (Demo): ${reason}. The app automatically switched the main valve to CLOSE (Demo mode — no hardware triggered). Inspect pipes before reopening.`
            );
          });
      } else {
        clientEngineRef.current.issueManualValveCommand(
          'CLOSE_COMMAND_ISSUED',
          `App Auto Shut-Off: ${reason}`
        );
        const closedFrame = clientEngineRef.current.nextFrame();
        setTelemetry(closedFrame);
        emitFrontendAutoAlert(
          `Automatic Shut-Off Activated (Demo): ${reason}. The app automatically switched the main valve to CLOSE (Demo mode — no hardware triggered). Inspect pipes before reopening.`
        );
      }
      return;
    }

    if (backendConnected && authToken) {
      void fetch('/api/valve/command', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          command: 'CLOSE_COMMAND_ISSUED',
          reason: `App Auto Shut-Off: ${reason}`,
          confirmedSafetyChecklist: false,
        }),
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            emitFrontendAutoAlert(
              `Automatic Shut-Off Activated: ${reason}. App issued CLOSE command to your main shut-off valve (physical closure NOT VERIFIED without feedback sensor).`
            );
          } else {
            emitFrontendAutoAlert(
              `Automatic Shut-Off Failed — Manual Action Required: ${reason}. Delivery failed (${
                data?.error || 'MQTT unavailable'
              }). Shut off your main water valve manually!`
            );
          }
        })
        .catch(() => {
          emitFrontendAutoAlert(
            `Automatic Shut-Off Failed — Manual Action Required: ${reason}. Unable to reach backend controller. Turn off the main water valve manually!`
          );
        });
    } else {
      emitFrontendAutoAlert(
        `URGENT Leak Threshold Exceeded (${reason}) — Sign in & connect MQTT to let FlowBalance send live CLOSE commands, or turn off your main water valve manually!`
      );
    }
  }, [
    authHeaders,
    authToken,
    backendConnected,
    mode,
    pushToast,
    recordBattleForAlert,
    settings.autoShutOffEnabled,
    settings.autoShutOffLeakLitres,
    settings.leakWarningThresholdLpm,
    settings.persistenceDurationSec,
    settings.soundAlertsEnabled,
    telemetry,
  ]);

  const setMode = useCallback(
    async (nextMode: OperatingMode) => {
      if (backendConnected) {
        try {
          const res = await fetch('/api/mode', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ mode: nextMode }),
          });
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Sign-In Required',
              message: 'Please sign in as an Operator or Admin to switch operating modes.',
              variant: 'warning',
            });
            return;
          }
        } catch {
          // ignore
        }
      }
      setModeState(nextMode);
      pushToast({
        title: `Switched to ${nextMode} Mode`,
        message:
          nextMode === 'DEMO'
            ? 'Simulated readings active. Physical hardware commands remain disabled.'
            : 'Listening for live ESP32 MQTT telemetry.',
        variant: nextMode === 'DEMO' ? 'info' : 'success',
      });
    },
    [authHeaders, backendConnected, pushToast]
  );

  const triggerDemoScenario = useCallback(
    async (scenario: DemoScenario, target: FaultTarget = 'outlet') => {
      if (mode !== 'DEMO') {
        await setMode('DEMO');
      }
      setDemoScenario(scenario);
      setFaultTarget(target);

      if (scenario === 'POSSIBLE_LEAK' || scenario === 'SUSPECTED_BURST') {
        setLossEvents((prev) => [
          {
            id: `EVT-${Date.now().toString().slice(-4)}`,
            timestamp: new Date().toISOString(),
            eventType: scenario,
            durationLabel: 'Active raid scenario',
            peakImbalanceLpm: scenario === 'SUSPECTED_BURST' ? 13.0 : 3.0,
            estimatedLossLitres: scenario === 'SUSPECTED_BURST' ? 2.6 : 1.1,
            estimatedSavedLitres: scenario === 'SUSPECTED_BURST' ? 13.0 : 0,
            isolatedAutomatically: scenario === 'SUSPECTED_BURST',
            simulated: true,
          },
          ...prev.slice(0, 14),
        ]);
      }

      if (backendConnected) {
        try {
          const res = await fetch('/api/demo/scenario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenario, faultTarget: target }),
          });
          if (res.ok) {
            const json = await res.json();
            if (json.telemetry) setTelemetry(json.telemetry);
          }
        } catch {
          // fallback
        }
      } else {
        clientEngineRef.current.setScenario(scenario, target);
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        setHistory((prev) => [...prev.slice(-1799), frame]);
        appendAlertIfNew(frame);
      }

      const labels: Record<DemoScenario, string> = {
        NORMAL: 'Peaceful Kingdom (10.0 / 9.8 L/min)',
        POSSIBLE_LEAK: 'Leak Raid Warning (10.0 / 7.0 L/min)',
        SUSPECTED_BURST: 'Major Burst Raid! (15.0 / 2.0 L/min — Auto-Close Issued)',
        SENSOR_FAULT: `Watchtower / Sensor Fault (${target.toUpperCase()})`,
        WIFI_DISCONNECTED: 'Wi-Fi / MQTT Link Lost (Local ESP32 Guard Active)',
      };

      pushToast({
        title: 'Kingdom Demo Scenario',
        message: labels[scenario],
        variant:
          scenario === 'SUSPECTED_BURST'
            ? 'critical'
            : scenario === 'NORMAL'
            ? 'success'
            : 'warning',
      });
    },
    [mode, setMode, backendConnected, appendAlertIfNew, pushToast]
  );

  const resetDemo = useCallback(async () => {
    autoLeakTicksRef.current = 0;
    lastAutoShutOffAtRef.current = 0;
    demoAutoClosedReasonRef.current = null;
    setDemoScenario('NORMAL');
    setFaultTarget('outlet');
    setAlerts([]);
    setLossEvents(INITIAL_SIMULATED_LOSS_EVENTS);

    if (backendConnected) {
      try {
        const res = await fetch('/api/demo/reset', { method: 'POST' });
        if (res.ok) {
          const json = await res.json();
          if (json.telemetry) {
            setTelemetry(json.telemetry);
            setHistory([json.telemetry]);
          }
        }
      } catch {
        // ignore
      }
    } else {
      clientEngineRef.current.reset();
      const frame = clientEngineRef.current.nextFrame();
      setTelemetry(frame);
      setHistory([frame]);
    }

    pushToast({
      title: 'Kingdom Reset',
      message: 'Pipeline telemetry, active raids, and simulated valve state reset to peaceful baseline.',
      variant: 'info',
    });
  }, [backendConnected, pushToast]);

  const acknowledgeAlert = useCallback(
    async (id: string) => {
      const updateStatus = (status: AlertStatus) => {
        setAlerts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a))
        );
      };
      updateStatus('ACKNOWLEDGED');
      setBattleLogs((prev) =>
        prev.map((b) => (b.id === id ? { ...b, resolutionStatus: 'ACKNOWLEDGED' } : b))
      );
      if (backendConnected) {
        try {
          const res = await fetch(`/api/alerts/${id}`, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify({ status: 'ACKNOWLEDGED' }),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // optimistic
        }
      }
      pushToast({
        title: 'Raid Acknowledged',
        message: `Incident ${id} acknowledged by Kingdom Commander.`,
        variant: 'info',
      });
    },
    [backendConnected, pushToast]
  );

  const resolveAlert = useCallback(
    async (id: string) => {
      const targetAlert = alerts.find((a) => a.id === id);
      const nowIso = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'RESOLVED', updatedAt: nowIso } : a))
      );
      setBattleLogs((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                resolvedAt: nowIso,
                resolutionStatus: 'SUCCESSFUL DEFENSE',
                estimatedSavedAfterIsolation:
                  telemetry.estimated_water_saved > 0 ? telemetry.estimated_water_saved : null,
              }
            : b
        )
      );
      unlockAchievement('ach-kingdom-guardian', Boolean(targetAlert?.simulated ?? telemetry.simulated));
      if (backendConnected) {
        try {
          const res = await fetch(`/api/alerts/${id}`, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify({ status: 'RESOLVED' }),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // optimistic
        }
      }
      pushToast({
        title: 'Successful Defense Recorded!',
        message: `Incident ${id} resolved and logged in the Kingdom Battle Log.`,
        variant: 'success',
      });
    },
    [alerts, backendConnected, pushToast, telemetry.estimated_water_saved, telemetry.simulated, unlockAchievement]
  );

  const issueValveCommand = useCallback(
    async (
      command: ValveCommandState,
      reason: string,
      confirmedSafetyChecklist = false
    ): Promise<{ ok: boolean; message: string }> => {
      if (
        command === 'OPEN' &&
        (telemetry.system_status === 'SUSPECTED_BURST' ||
          telemetry.valve_command === 'CLOSE_COMMAND_ISSUED') &&
        !confirmedSafetyChecklist
      ) {
        return {
          ok: false,
          message: 'Safety checklist confirmation is required before reopening the valve.',
        };
      }

      if (command === 'OPEN') {
        demoAutoClosedReasonRef.current = null;
      }

      if (backendConnected) {
        try {
          const res = await fetch('/api/valve/command', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ command, reason, confirmedSafetyChecklist }),
          });
          const data = await res.json();
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Operator Sign-In Required',
              message: 'Please sign in before issuing Defense Tower valve commands.',
              variant: 'warning',
            });
            return { ok: false, message: 'Authentication required' };
          }
          if (!res.ok) {
            pushToast({
              title: 'Defense Command Blocked',
              message: data.error || 'Command failed.',
              variant: 'critical',
            });
            return { ok: false, message: data.error || 'Command failed' };
          }
          if (data.telemetry) setTelemetry(data.telemetry);
          pushToast({
            title: mode === 'DEMO' ? 'Simulated Defense Command' : 'Valve Command Sent',
            message: data.message,
            variant: command === 'OPEN' ? 'warning' : 'info',
          });
          return { ok: true, message: data.message };
        } catch {
          // fall through
        }
      }

      if (mode === 'DEMO') {
        clientEngineRef.current.issueManualValveCommand(command, reason);
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        const msg =
          'Demo mode active: simulated valve state updated. No hardware command transmitted.';
        pushToast({
          title: 'Simulated Defense Command',
          message: msg,
          variant: 'info',
        });
        return { ok: true, message: msg };
      }

      const errMsg = 'Cannot transmit live valve command: backend MQTT bridge disconnected.';
      pushToast({ title: 'Command Failed', message: errMsg, variant: 'critical' });
      return { ok: false, message: errMsg };
    },
    [backendConnected, mode, pushToast, telemetry.system_status, telemetry.valve_command]
  );

  const saveContacts = useCallback(
    async (next: EmergencyContact[]) => {
      setContacts(next);
      localStorage.setItem(STORAGE_CONTACTS_KEY, JSON.stringify(next));
      if (backendConnected) {
        try {
          const res = await fetch('/api/contacts', {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(next),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // persisted
        }
      }
      pushToast({
        title: 'Emergency Contacts Saved',
        message: 'Administrator-verified emergency contact list updated.',
        variant: 'success',
      });
    },
    [backendConnected, pushToast]
  );

  const saveSettings = useCallback(
    async (next: SystemSettings) => {
      setSettings(next);
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
      if (backendConnected) {
        try {
          const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(next),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // persisted
        }
      }
      pushToast({
        title: 'Kingdom Settings Saved',
        message: 'Thresholds and calibration parameters updated locally.',
        variant: 'success',
      });
    },
    [backendConnected, pushToast]
  );

  const addMaintenanceLog = useCallback(
    async (entry: Omit<MaintenanceLogEntry, 'id' | 'timestamp'>) => {
      let createdId = `MNT-${Date.now().toString().slice(-4)}`;
      let createdTs = new Date().toISOString();

      if (backendConnected) {
        try {
          const res = await fetch('/api/maintenance', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
              technician: entry.technician,
              component: entry.component,
              action: entry.action,
              notes: entry.notes,
            }),
          });
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Operator Sign-In Required',
              message: 'Sign in to persist maintenance records to the server database.',
              variant: 'warning',
            });
            return;
          }
          if (res.ok) {
            const json = await res.json();
            if (json.record) {
              createdId = json.record.id;
              createdTs = json.record.created_at;
            }
          }
        } catch {
          // fallback
        }
      }

      const nextEntry: MaintenanceLogEntry = {
        ...entry,
        id: createdId,
        timestamp: createdTs,
      };
      setMaintenanceLogs((prev) => {
        const updated = [nextEntry, ...prev];
        localStorage.setItem(STORAGE_MAINTENANCE_KEY, JSON.stringify(updated));
        return updated;
      });
      unlockAchievement('ach-master-builder', false);
      pushToast({
        title: 'Workshop Log Recorded',
        message: `${entry.component}: ${entry.action}`,
        variant: 'success',
      });
    },
    [authHeaders, backendConnected, pushToast, unlockAchievement]
  );

  const kingdomXp = useMemo(
    () => achievements.filter((a) => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0),
    [achievements]
  );

  const upgradeTownHall = useCallback(() => {
    const requiredXp = townHallLevel * 100;
    if (townHallLevel >= 5) return;
    if (kingdomXp < requiredXp) {
      pushToast({
        title: 'More Kingdom XP Needed',
        message: `Earn ${requiredXp} XP via monitoring, raid defenses, or workshop inspections (current: ${kingdomXp} XP).`,
        variant: 'warning',
      });
      return;
    }
    const next = townHallLevel + 1;
    setTownHallLevel(next);
    localStorage.setItem(STORAGE_TH_LEVEL_KEY, String(next));
    pushToast({
      title: `Town Hall Upgraded to Level ${next}!`,
      message: 'Visual keep presentation upgraded (hardware specs remain accurately unchanged).',
      variant: 'success',
    });
  }, [kingdomXp, pushToast, townHallLevel]);

  const value = useMemo<FlowBalanceContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      alertsSubTab,
      setAlertsSubTab,
      openEmergencyCentre,
      selectedBuilding,
      setSelectedBuilding,
      townHallLevel,
      kingdomXp,
      upgradeTownHall,
      mode,
      setMode,
      demoScenario,
      faultTarget,
      triggerDemoScenario,
      resetDemo,
      telemetry,
      history,
      alerts,
      battleLogs,
      achievements,
      acknowledgeAlert,
      resolveAlert,
      issueValveCommand,
      backendConnected,
      mqttStatus,
      contacts,
      saveContacts,
      settings,
      saveSettings,
      lossEvents,
      maintenanceLogs,
      addMaintenanceLog,
      toasts,
      dismissToast,
      pushToast,
      reopenModalOpen,
      setReopenModalOpen,
      authToken,
      currentUser,
      authModalOpen,
      setAuthModalOpen,
      login,
      register,
      logout,
      appViewMode,
      setAppViewMode,
      consumerTab,
      setConsumerTab,
      notificationPermission,
      enableNotifications,
      sendTestNotification,
      canInstallApp: Boolean(deferredInstallPrompt),
      isStandalone,
      promptInstallApp,
    }),
    [
      activeNav,
      alertsSubTab,
      openEmergencyCentre,
      selectedBuilding,
      townHallLevel,
      kingdomXp,
      upgradeTownHall,
      mode,
      setMode,
      demoScenario,
      faultTarget,
      triggerDemoScenario,
      resetDemo,
      telemetry,
      history,
      alerts,
      battleLogs,
      achievements,
      acknowledgeAlert,
      resolveAlert,
      issueValveCommand,
      backendConnected,
      mqttStatus,
      contacts,
      saveContacts,
      settings,
      saveSettings,
      lossEvents,
      maintenanceLogs,
      addMaintenanceLog,
      toasts,
      dismissToast,
      pushToast,
      reopenModalOpen,
      authToken,
      currentUser,
      authModalOpen,
      login,
      register,
      logout,
      appViewMode,
      consumerTab,
      notificationPermission,
      enableNotifications,
      sendTestNotification,
      deferredInstallPrompt,
      isStandalone,
      promptInstallApp,
    ]
  );

  return <FlowBalanceContext.Provider value={value}>{children}</FlowBalanceContext.Provider>;
};

export function useFlowBalance(): FlowBalanceContextValue {
  const ctx = useContext(FlowBalanceContext);
  if (!ctx) {
    throw new Error('useFlowBalance must be used inside FlowBalanceProvider');
  }
  return ctx;
}
```

---

## `src/data/emergencyGuides.ts`

```ts
import { EmergencyGuide } from '../types/flowbalance';

export const EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    id: 'possible-leak',
    code: 'A',
    title: 'Possible Water Leak',
    severity: 'WARNING',
    relatedStatuses: ['POSSIBLE_LEAK'],
    whatHappened:
      'More water is entering the monitored pipe than leaving it for a sustained period. A small-to-moderate amount of water is unaccounted for between the inlet and outlet sensors.',
    whatSystemKnows:
      'The inlet YF-S201 sensor is measuring a higher flow rate (L/min) than the outlet sensor, and the difference has persisted beyond the warning timer.',
    whatSystemCannotConfirm:
      'Because FlowBalance uses two flow sensors without a pressure sensor or multiple branch sensors, it cannot pinpoint the exact pipe joint or room where water is escaping, nor distinguish a slow pipe drip from an unmonitored tap between the two sensors.',
    immediateActions: [
      'Walk along the visible monitored pipeline and inspect pipe joints, couplings, and under-sink or utility connections for dampness or dripping.',
      'Check whether any unmonitored outlet or appliance valve between the two sensors is partially open.',
      'Watch the Live Monitoring chart for 2–3 minutes to see whether the imbalance decreases or grows worse.',
      'If water is visible or the imbalance continues, close the manual isolation valve or request valve closure from the Valve Control page.',
    ],
    whoToContact:
      'Building Maintenance Contact first; contact the Preferred Plumber if a pipe joint or concealed leak is suspected.',
    whenProfessionalRequired:
      'Whenever dampness appears on walls/floors, the imbalance persists for more than 10–15 minutes with all taps closed, or you cannot find the source visually.',
  },
  {
    id: 'suspected-burst',
    code: 'B',
    title: 'Suspected Major Burst',
    severity: 'CRITICAL',
    relatedStatuses: ['SUSPECTED_BURST'],
    whatHappened:
      'A large, persistent drop in flow occurred between the inlet and outlet sensors. The ESP32 controller issued an automatic close command to the 12V solenoid valve to limit potential flooding.',
    whatSystemKnows:
      'Inlet flow dramatically exceeded outlet flow, triggering the ESP32 local safety threshold and energizing/de-energizing the relay for valve closure.',
    whatSystemCannotConfirm:
      'The system does NOT have a valve position feedback switch or pressure sensor. It can confirm that a close command was issued, NOT that the solenoid physically sealed 100% or exactly where the burst occurred.',
    immediateActions: [
      'Check the Valve Control screen to confirm a close command was issued, and visually verify that water flow has stopped at downstream taps.',
      'STAY AWAY from any wet areas near electrical outlets, power strips, appliances, or the 12V/ESP32 enclosure.',
      'If water is still flowing or pooling, shut off the building main mechanical gate valve manually if safe to reach.',
      'Do NOT reopen the solenoid valve from the dashboard until the pipeline has been physically inspected and repaired.',
      'Contact Building Maintenance and your Preferred Plumber immediately using the click-to-call buttons.',
    ],
    whoToContact:
      'Preferred Plumber and Building Maintenance Contact immediately. Contact the Emergency Electrician if water is near electrical panels or wiring.',
    whenProfessionalRequired:
      'Immediately in every suspected burst event before water service is restored.',
  },
  {
    id: 'sensor-disconnected',
    code: 'C',
    title: 'Flow Sensor Disconnected',
    severity: 'WARNING',
    relatedStatuses: ['SENSOR_FAULT'],
    whatHappened:
      'One of the Hall-effect water flow sensors (Inlet or Outlet YF-S201) stopped sending valid pulse signals or reported zero flow while the paired sensor detected active water movement.',
    whatSystemKnows:
      'Which sensor channel (Inlet or Outlet) is missing pulses or reporting a disconnected/fault status, meaning leak-detection confidence is reduced.',
    whatSystemCannotConfirm:
      'With only one healthy sensor, FlowBalance cannot verify whether water is leaking between the inlet and outlet, nor confirm whether the valve is leaking.',
    immediateActions: [
      'Check the Sensor Health card to see whether the Inlet or Outlet sensor is flagged.',
      'Inspect the sensor cable connector (5V, GND, and signal wire) only if the area around the electronics enclosure is completely dry.',
      'Look for jammed impeller debris if water is running but the sensor stays at 0.0 L/min.',
      'Manually check visible piping periodically until sensor telemetry returns to OK.',
    ],
    whoToContact:
      'Building Maintenance Contact or technician familiar with the FlowBalance ESP32 wiring.',
    whenProfessionalRequired:
      'If wiring appears intact but readings remain at zero or erratic, the YF-S201 sensor may need cleaning or replacement by a technician.',
  },
  {
    id: 'both-sensors-inconsistent',
    code: 'D',
    title: 'Both Flow Sensors Reporting Inconsistent Readings',
    severity: 'WARNING',
    relatedStatuses: ['SENSOR_FAULT'],
    whatHappened:
      'Both inlet and outlet flow sensors are producing erratic, spiking, or physically implausible readings (for example, outlet flow vastly exceeding inlet flow repeatedly).',
    whatSystemKnows:
      'The difference between inlet and outlet telemetry violates normal hydraulic behaviour, indicating electrical noise, trapped air bubbles, or calibration drift.',
    whatSystemCannotConfirm:
      'The system cannot reliably confirm normal flow or detect a leak until sensor signals stabilize.',
    immediateActions: [
      'Do not rely on automated imbalance numbers while Sensor Fault is active.',
      'Run a downstream tap briefly to purge air pockets if plumbing maintenance was recently performed.',
      'Keep the ESP32 power supply stable and check for loose ground connections (only if dry).',
      'Check the configurable YF-S201 calibration factors in Settings if sensors were recently swapped.',
    ],
    whoToContact:
      'Building Maintenance Contact for physical inspection; qualified electrician if power/grounding interference is suspected.',
    whenProfessionalRequired:
      'If inconsistent readings continue after purging air from the line or if electrical interference near the pump/relay is suspected.',
  },
  {
    id: 'wifi-mqtt-disconnected',
    code: 'E',
    title: 'Wi-Fi or MQTT Disconnection',
    severity: 'INFO',
    relatedStatuses: ['COMM_FAILURE'],
    whatHappened:
      'The web dashboard has not received fresh telemetry from the ESP32 over Wi-Fi/MQTT within the expected timeout window.',
    whatSystemKnows:
      'The last valid telemetry timestamp before the connection dropped. Displayed flow values are marked STALE.',
    whatSystemCannotConfirm:
      'Current real-time flow rates or whether a new leak/burst occurred after the communication drop.',
    immediateActions: [
      'Remember: FlowBalance local ESP32 burst protection runs directly on the microcontroller and does NOT require Wi-Fi or this website to close the valve.',
      'Check whether the building Wi-Fi router and MQTT broker are powered on and reachable.',
      'Check the local status LEDs or optional OLED screen on the ESP32 enclosure if safely accessible.',
      'Avoid assuming displayed stale readings reflect live flow until connectivity is restored.',
    ],
    whoToContact:
      'Building Manager or IT/Facility support for router/network issues; Building Maintenance if the ESP32 unit appears unpowered.',
    whenProfessionalRequired:
      'If the local Wi-Fi network is working normally but the ESP32 stays offline after a safe power check.',
  },
  {
    id: 'valve-close-failure',
    code: 'F',
    title: 'Valve Close Command Failure',
    severity: 'CRITICAL',
    relatedStatuses: ['SUSPECTED_BURST'],
    whatHappened:
      'A valve closure command failed to transmit, was rejected by the relay driver, or flow continued strongly after a close command was issued.',
    whatSystemKnows:
      'The dashboard either failed to publish the command to MQTT or downstream flow readings did not drop after a closure command.',
    whatSystemCannotConfirm:
      'Because there is no valve position feedback sensor, the software cannot confirm whether the solenoid is mechanically stuck, unpowered, or jammed by debris.',
    immediateActions: [
      'Immediately locate and close the manual mechanical shut-off valve upstream of the protected pipeline.',
      'Keep away from any standing water near the 12V solenoid power adapter or relay module.',
      'Alert occupants not to open downstream taps while isolating the line.',
      'Contact Building Maintenance and your Preferred Plumber right away.',
    ],
    whoToContact:
      'Building Maintenance Contact and Preferred Plumber immediately; Emergency Electrician if relay/power supply fault is suspected.',
    whenProfessionalRequired:
      'Immediately — a malfunctioning shut-off valve leaves the pipeline unprotected until serviced or replaced.',
  },
  {
    id: 'valve-reopening-request',
    code: 'G',
    title: 'Valve Reopening Request',
    severity: 'WARNING',
    relatedStatuses: [],
    whatHappened:
      'An operator or homeowner wants to reopen the 12V normally-closed solenoid valve after a manual or automatic isolation event.',
    whatSystemKnows:
      'The timestamp and reason for the prior closure command, and whether any alerts remain unacknowledged.',
    whatSystemCannotConfirm:
      'The software cannot verify that a broken pipe was physically repaired or that all downstream outlets are closed.',
    immediateActions: [
      'Confirm that a qualified person physically inspected the entire monitored section and repaired any leak or burst.',
      'Ensure all downstream taps and appliances are closed before restoring water flow.',
      'Reopen the valve slowly/deliberately using the Valve Control safety confirmation checklist.',
      'Watch Live Monitoring for at least 3–5 minutes immediately after reopening to verify inlet and outlet flows match.',
    ],
    whoToContact:
      'Building Maintenance Contact or Preferred Plumber should sign off before restoring flow after a suspected burst.',
    whenProfessionalRequired:
      'Mandatory before reopening whenever the closure was triggered by a Suspected Major Burst.',
  },
  {
    id: 'power-interruption',
    code: 'H',
    title: 'System Power Interruption',
    severity: 'WARNING',
    relatedStatuses: ['COMM_FAILURE'],
    whatHappened:
      'The ESP32 controller or 12V solenoid valve power supply lost AC/DC power.',
    whatSystemKnows:
      'Telemetry ceased abruptly and the last known state was recorded prior to power loss.',
    whatSystemCannotConfirm:
      'Whether water is currently flowing manually or whether a leak occurred during the outage.',
    immediateActions: [
      'Note the fail-safe behavior: the FlowBalance prototype uses a 12V NORMALLY-CLOSED solenoid valve — when 12V power is lost, the valve defaults to the closed position (blocking flow unless bypassed).',
      'Do NOT touch wet power adapters, extension cords, or electrical breaker panels.',
      'Check if a building breaker tripped due to moisture before restoring power.',
      'Once power returns, verify both flow sensors and valve command status return to normal.',
    ],
    whoToContact:
      'Building Manager and Emergency Electrician if a circuit breaker tripped repeatedly or water contacted electrical gear.',
    whenProfessionalRequired:
      'Immediately if power loss coincided with water leakage or tripped GFCI/RCD breakers.',
  },
];
```

---

## `src/data/hardwareInventory.ts`

```ts
import { Achievement, LossEventRecord, MaintenanceLogEntry, ZoneInfo } from '../types/flowbalance';

export interface HardwareComponentSpec {
  id: string;
  name: string;
  model: string;
  role: string;
  notes: string;
}

export const PROTOTYPE_HARDWARE: HardwareComponentSpec[] = [
  {
    id: 'mcu',
    name: 'Microcontroller & Wi-Fi Node',
    model: 'ESP32-WROOM-32',
    role: 'Local flow comparison, autonomous shut-off logic, and MQTT telemetry publisher',
    notes: 'Runs independent safety loop locally; does not depend on dashboard connectivity for emergency isolation.',
  },
  {
    id: 'inlet-sensor',
    name: 'Inlet Flow Sensor',
    model: 'YF-S201 Hall-Effect (1/2")',
    role: 'Measures incoming water flow rate (L/min) before protected section',
    notes: 'Configurable K-factor pulse calibration (nominal ~7.5 × Q Hz; requires site calibration).',
  },
  {
    id: 'outlet-sensor',
    name: 'Outlet Flow Sensor',
    model: 'YF-S201 Hall-Effect (1/2")',
    role: 'Measures leaving water flow rate (L/min) after protected section',
    notes: 'Compared continuously against inlet flow to detect unaccounted water loss.',
  },
  {
    id: 'relay',
    name: 'Actuator Driver',
    model: 'Opto-isolated Relay Module',
    role: 'Switches 12V DC supply to the solenoid valve upon ESP32 command',
    notes: 'No physical limit-switch feedback installed; software tracks command state only.',
  },
  {
    id: 'valve',
    name: 'Isolation Valve',
    model: '12V DC Normally-Closed Solenoid Valve',
    role: 'Cuts off water supply to the monitored section during suspected burst or manual command',
    notes: 'Fail-safe normally-closed architecture when unpowered; physical closure cannot be verified electronically.',
  },
  {
    id: 'indicators',
    name: 'Local Alert Indicators',
    model: 'Active Piezo Buzzer, Status LEDs & Optional 0.96" OLED',
    role: 'Provides immediate on-device audible/visual warning even during Wi-Fi outage',
    notes: 'Ensures building occupants receive alerts locally without relying on cloud/browser access.',
  },
];

export const PIPELINE_ZONES: ZoneInfo[] = [
  {
    id: 'zone-a',
    code: 'ZONE A',
    name: 'Kitchen Supply Line',
    districtTitle: 'Kitchen Keep',
    description:
      'Primary monitored village district — links directly to the physical ESP32-WROOM + dual YF-S201 prototype when LIVE.',
    isPrototypeLinked: true,
    simulatedOnly: false,
    baseInletLpm: 10.0,
    baseOutletLpm: 9.8,
    valveLabel: '12V NC Solenoid (Relay Ch-1)',
  },
  {
    id: 'zone-b',
    code: 'ZONE B',
    name: 'Bathroom Riser',
    districtTitle: 'Bathhouse District',
    description:
      'Simulated secondary village district demonstrating multi-branch water architecture.',
    isPrototypeLinked: false,
    simulatedOnly: true,
    baseInletLpm: 6.4,
    baseOutletLpm: 6.3,
    valveLabel: 'Simulated Branch Valve B',
  },
  {
    id: 'zone-c',
    code: 'ZONE C',
    name: 'Terrace & Overhead Feed',
    districtTitle: 'Terrace Aqueduct',
    description:
      'Simulated overhead district (requires a dedicated ESP32 node for physical monitoring).',
    isPrototypeLinked: false,
    simulatedOnly: true,
    baseInletLpm: 4.2,
    baseOutletLpm: 4.2,
    valveLabel: 'Simulated Branch Valve C',
  },
  {
    id: 'zone-d',
    code: 'ZONE D',
    name: 'Utility & Laundry Room',
    districtTitle: 'Utility Mill',
    description:
      'Simulated utility district (requires a dedicated ESP32 node for physical monitoring).',
    isPrototypeLinked: false,
    simulatedOnly: true,
    baseInletLpm: 0.0,
    baseOutletLpm: 0.0,
    valveLabel: 'Simulated Branch Valve D',
  },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-line',
    title: 'First Line of Defense',
    description: 'Start an active Pipeline Kingdom monitoring session.',
    category: 'DEFENSE',
    xpReward: 50,
    unlocked: true,
    unlockedAt: new Date().toISOString(),
    simulatedBasis: true,
  },
  {
    id: 'ach-leak-detective',
    title: 'Leak Detective',
    description: 'Detect a persistent flow imbalance anomaly (Possible Leak raid warning).',
    category: 'DETECTION',
    xpReward: 100,
    unlocked: false,
    simulatedBasis: true,
  },
  {
    id: 'ach-kingdom-guardian',
    title: 'Kingdom Guardian',
    description: 'Resolve a raid alert or burst defense event and log the successful defense.',
    category: 'DEFENSE',
    xpReward: 150,
    unlocked: false,
    simulatedBasis: true,
  },
  {
    id: 'ach-drop-saver',
    title: 'Drop Saver',
    description: 'Record at least 5.0 L of estimated water saved after an isolation event.',
    category: 'CONSERVATION',
    xpReward: 120,
    unlocked: false,
    simulatedBasis: true,
  },
  {
    id: 'ach-master-builder',
    title: 'Master Builder',
    description: 'Complete and log a hardware inspection or repair in Builder’s Workshop.',
    category: 'MAINTENANCE',
    xpReward: 100,
    unlocked: false,
    simulatedBasis: false,
  },
  {
    id: 'ach-sensor-steward',
    title: 'Sensor Steward',
    description: 'Identify a disconnected or inconsistent sensor without mistaking it for zero flow.',
    category: 'DETECTION',
    xpReward: 90,
    unlocked: false,
    simulatedBasis: true,
  },
];

export const INITIAL_SIMULATED_LOSS_EVENTS: LossEventRecord[] = [
  {
    id: 'EVT-101',
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    eventType: 'POSSIBLE_LEAK',
    durationLabel: '3m 20s (Sample)',
    peakImbalanceLpm: 3.1,
    estimatedLossLitres: 9.4,
    estimatedSavedLitres: 0,
    isolatedAutomatically: false,
    simulated: true,
  },
  {
    id: 'EVT-102',
    timestamp: new Date(Date.now() - 1000 * 60 * 52).toISOString(),
    eventType: 'SUSPECTED_BURST',
    durationLabel: '18s pre-isolation (Sample)',
    peakImbalanceLpm: 13.0,
    estimatedLossLitres: 3.9,
    estimatedSavedLitres: 45.5,
    isolatedAutomatically: true,
    simulated: true,
  },
];

export const INITIAL_MAINTENANCE_LOGS: MaintenanceLogEntry[] = [
  {
    id: 'MNT-01',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    technician: 'Prototype Bench Setup',
    component: 'Inlet & Outlet YF-S201',
    action: 'Baseline pulse continuity check',
    notes: 'Verified 5V supply and pull-up pulse pins on ESP32-WROOM bench rig. Calibration factor set to nominal default (configurable).',
  },
  {
    id: 'MNT-02',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    technician: 'Prototype Bench Setup',
    component: '12V NC Solenoid & Relay',
    action: 'Relay actuation check',
    notes: 'Confirmed relay clicks on GPIO trigger. Note: physical valve seal cannot be electronically verified without limit switch hardware.',
  },
];
```

---

## `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-[#213B18] text-[#2A1D12] font-sans;
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Warm wood & parchment game scrollbars */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #2b1b0e;
}

::-webkit-scrollbar-thumb {
  background: #8c5a2b;
  border-radius: 999px;
  border: 2px solid #2b1b0e;
}

::-webkit-scrollbar-thumb:hover {
  background: #c98f1b;
}

@keyframes pipe-flow {
  0% {
    stroke-dashoffset: 36;
  }
  100% {
    stroke-dashoffset: 0;
  }
}

@keyframes wheel-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes float-gentle {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-3px);
  }
}

@keyframes raid-pulse {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.98);
  }
  50% {
    opacity: 0.95;
    transform: scale(1.03);
  }
}

.animate-pipe-flow {
  stroke-dasharray: 9 9;
  animation: pipe-flow 1.05s linear infinite;
}

.animate-pipe-flow-fast {
  stroke-dasharray: 10 8;
  animation: pipe-flow 0.45s linear infinite;
}

.animate-wheel-spin {
  transform-box: fill-box;
  transform-origin: center;
  animation: wheel-spin 4s linear infinite;
}

.animate-float-gentle {
  animation: float-gentle 3.4s ease-in-out infinite;
}

.animate-raid-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: raid-pulse 1.3s ease-in-out infinite;
}

/* Game-style tactile panel */
.kingdom-card {
  @apply rounded-2xl border-2 border-[#7D5128] bg-[#FBF3DF] shadow-game;
}

.kingdom-inset {
  @apply rounded-xl border border-[#D9C08C] bg-[#EFE0BC]/75;
}

.kingdom-wood-bar {
  @apply border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] text-[#FBF3DF];
}

@media (prefers-reduced-motion: reduce) {
  .animate-pipe-flow,
  .animate-pipe-flow-fast,
  .animate-wheel-spin,
  .animate-float-gentle,
  .animate-raid-pulse,
  .animate-ping,
  .animate-pulse {
    animation: none !important;
  }
}
```

---

## `src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

---

## `src/pages/AchievementsPage.tsx`

```tsx
import React from 'react';
import { Award, Castle, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { formatDateTime, SimulatedTag } from '../components/common/StatusBadge';

export const AchievementsPage: React.FC = () => {
  const { achievements, kingdomXp, townHallLevel, upgradeTownHall } = useFlowBalance();

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const nextThXp = townHallLevel * 100;
  const progressPct = Math.min(100, Math.round((kingdomXp / nextThXp) * 100));

  return (
    <div className="space-y-5">
      {/* Progression & Town Hall Visual Tier Card */}
      <div className="kingdom-card p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm">
              <Castle className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-bold text-[#2A1D12]">
                  Kingdom Progression &amp; Achievements
                </h1>
                <span className="rounded-full bg-[#4E331B] px-3 py-0.5 font-mono text-xs font-bold text-[#F5C542]">
                  TH Lv.{townHallLevel} / 5
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#634A32]">
                Achievements unlock strictly from real or clearly labelled simulated events — never
                from fabricated water savings. Town Hall upgrades change game presentation only.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="kingdom-inset px-4 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#634A32]">
                Kingdom XP
              </span>
              <span className="font-mono text-lg font-bold text-[#125EAB]">{kingdomXp} XP</span>
            </div>
            {townHallLevel < 5 && (
              <button
                type="button"
                onClick={upgradeTownHall}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
              >
                <Sparkles className="h-4 w-4" />
                Upgrade TH ({nextThXp} XP)
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-[11px] font-semibold text-[#634A32]">
            <span>
              Unlocked {unlockedCount} of {achievements.length} Achievements
            </span>
            <span className="font-mono">
              {townHallLevel >= 5 ? 'Max Visual Tier' : `${kingdomXp} / ${nextThXp} XP to TH ${townHallLevel + 1}`}
            </span>
          </div>
          <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full border border-[#7D5128] bg-[#EFE0BC]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#F5C542] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`kingdom-card flex flex-col justify-between p-4 ${
              ach.unlocked ? 'border-[#166534] bg-[#FBF3DF]' : 'opacity-85'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 ${
                      ach.unlocked
                        ? 'border-[#166534] bg-[#DCFCE7] text-[#166534]'
                        : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                    }`}
                  >
                    {ach.unlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#7D5128]">
                      {ach.category} • +{ach.xpReward} XP
                    </span>
                    <h2 className="font-display text-sm font-bold text-[#2A1D12]">{ach.title}</h2>
                  </div>
                </div>
                {ach.unlocked && ach.simulatedBasis && <SimulatedTag />}
              </div>

              <p className="mt-2.5 text-xs text-[#634A32]">{ach.description}</p>
            </div>

            <div className="mt-3 border-t border-[#D9C08C] pt-2.5 text-[11px]">
              {ach.unlocked ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#166534]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Unlocked {ach.unlockedAt ? formatDateTime(ach.unlockedAt) : ''}
                </span>
              ) : (
                <span className="font-medium text-[#634A32]">
                  Locked — Trigger or resolve the corresponding event to earn
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## `src/pages/AlertsPage.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Eye,
  Filter,
  LifeBuoy,
  Swords,
  X,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { AlertCategory, AlertIncident, AlertStatus } from '../types/flowbalance';
import { formatDateTime, SimulatedTag } from '../components/common/StatusBadge';
import { EmergencyAssistancePage } from './EmergencyAssistancePage';

export const AlertsPage: React.FC = () => {
  const {
    alerts,
    acknowledgeAlert,
    resolveAlert,
    alertsSubTab,
    setAlertsSubTab,
  } = useFlowBalance();

  const [statusFilter, setStatusFilter] = useState<'ALL' | AlertStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AlertCategory>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<AlertIncident | null>(null);

  const filtered = useMemo(
    () =>
      alerts.filter((a) => {
        if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
        if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
        return true;
      }),
    [alerts, statusFilter, categoryFilter]
  );

  return (
    <div className="space-y-5">
      {/* Sub-navigation between Raid Alerts and Emergency Assistance & Contacts */}
      <div className="kingdom-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAlertsSubTab('raids')}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 font-display text-xs font-bold transition ${
              alertsSubTab === 'raids'
                ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32] hover:text-[#2A1D12]'
            }`}
          >
            <Swords className="h-4 w-4" />
            Raid Alerts ({alerts.filter((a) => a.status === 'ACTIVE').length} Active)
          </button>

          <button
            type="button"
            onClick={() => setAlertsSubTab('emergency')}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 font-display text-xs font-bold transition ${
              alertsSubTab === 'emergency'
                ? 'border-[#7F1D1D] bg-[#D92D20] text-white shadow-game-sm'
                : 'border-[#D9C08C] bg-[#EFE0BC] text-[#7F1D1D] hover:bg-[#FEE2E2]'
            }`}
          >
            <LifeBuoy className="h-4 w-4" />
            Emergency Guide &amp; Contacts
          </button>
        </div>

        {alertsSubTab === 'raids' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1.5 text-xs">
              <Filter className="h-3.5 w-3.5 text-[#7D5128]" />
              <select
                aria-label="Filter by alert status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AlertStatus)}
                className="bg-transparent font-semibold text-[#2A1D12] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <select
              aria-label="Filter by alert category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | AlertCategory)}
              className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1.5 text-xs font-semibold text-[#2A1D12] focus:outline-none"
            >
              <option value="ALL">All Raid Types</option>
              <option value="POSSIBLE_LEAK">Possible Leak</option>
              <option value="SUSPECTED_BURST">Suspected Burst</option>
              <option value="AUTO_VALVE_SHUTOFF">Automatic Valve Shut-Off</option>
              <option value="SENSOR_DISCONNECTION">Sensor Disconnection</option>
              <option value="ABNORMAL_FLOW">Abnormal Flow</option>
              <option value="COMMUNICATION_LOSS">Communication Loss</option>
              <option value="VALVE_COMMAND_FAILURE">Valve Command Failure</option>
            </select>
          </div>
        )}
      </div>

      {alertsSubTab === 'emergency' ? (
        <EmergencyAssistancePage />
      ) : (
        <div className="kingdom-card p-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9C08C] bg-[#EFE0BC]/60 py-12 text-center">
              <Swords className="h-8 w-8 text-[#7D5128]" />
              <p className="mt-2 font-display text-sm font-bold text-[#2A1D12]">
                No Active or Matching Raids
              </p>
              <p className="mt-1 max-w-md text-xs text-[#634A32]">
                Use the Demo Raid Simulator bar above to trigger a Leak Raid, Burst Raid, Sensor
                Fault, or Wi-Fi Loss event.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex flex-col justify-between gap-4 rounded-xl border-2 p-4 lg:flex-row lg:items-center ${
                    alert.severity === 'CRITICAL'
                      ? 'border-[#FCA5A5] bg-[#FEE2E2]/80'
                      : 'border-[#D9C08C] bg-[#EFE0BC]/75'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          alert.severity === 'CRITICAL'
                            ? 'bg-[#D92D20] text-white'
                            : 'bg-[#F59E0B] text-[#2A1D12]'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="font-display text-sm font-bold text-[#2A1D12]">
                        {alert.category.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          alert.status === 'ACTIVE'
                            ? 'bg-[#B91C1C] text-white'
                            : alert.status === 'ACKNOWLEDGED'
                            ? 'bg-[#F5C542] text-[#2A1D12]'
                            : 'bg-[#166534] text-white'
                        }`}
                      >
                        {alert.status}
                      </span>
                      {alert.simulated && <SimulatedTag />}
                    </div>

                    <p className="text-xs font-medium text-[#2A1D12]">{alert.recommended_action}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#634A32]">
                      <span>Zone: {alert.section}</span>
                      <span>Time: {formatDateTime(alert.timestamp)}</span>
                      <span>
                        In: {alert.inlet_flow.toFixed(1)} L/m • Out: {alert.outlet_flow.toFixed(1)}{' '}
                        L/m • Imbalance: {alert.flow_imbalance.toFixed(2)} L/m
                      </span>
                      <span>Est. Loss: {alert.estimated_water_loss.toFixed(2)} L</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAlert(alert)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#FBF3DF] px-3 py-1.5 text-xs font-semibold text-[#2A1D12]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>

                    {alert.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#F5C542] px-3 py-1.5 text-xs font-bold text-[#2A1D12]"
                      >
                        <Check className="h-3.5 w-3.5" /> Acknowledge
                      </button>
                    )}

                    {alert.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#14532D] bg-[#166534] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Resolve Raid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Incident Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
              <div>
                <span className="font-mono text-[10px] text-[#F5C542]">{selectedAlert.id}</span>
                <h3 className="font-display text-sm font-bold">
                  {selectedAlert.category.replace(/_/g, ' ')} Raid Report
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-5 text-xs">
              <div className="kingdom-inset grid grid-cols-2 gap-3 p-3 font-mono">
                <div>
                  <span className="block text-[10px] text-[#634A32]">SEVERITY</span>
                  <span className="font-bold">{selectedAlert.severity}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">STATUS</span>
                  <span className="font-bold">{selectedAlert.status}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">INLET / OUTLET</span>
                  <span className="font-bold text-[#125EAB]">
                    {selectedAlert.inlet_flow.toFixed(2)} / {selectedAlert.outlet_flow.toFixed(2)}{' '}
                    L/m
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">IMBALANCE</span>
                  <span className="font-bold text-[#B45309]">
                    {selectedAlert.flow_imbalance.toFixed(2)} L/min
                  </span>
                </div>
              </div>

              <div>
                <p className="font-bold">Affected District</p>
                <p className="text-[#634A32]">{selectedAlert.section}</p>
              </div>
              <div>
                <p className="font-bold">Recommended Action</p>
                <p className="text-[#2A1D12]">{selectedAlert.recommended_action}</p>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#D9C08C] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAlert(null);
                    setAlertsSubTab('emergency');
                  }}
                  className="rounded-xl border border-[#7D5128] bg-[#D92D20] px-3 py-1.5 font-bold text-white"
                >
                  Open Emergency Guide
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAlert(null)}
                  className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3 py-1.5 font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## `src/pages/BattleLogPage.tsx`

```tsx
import React from 'react';
import { CheckCircle2, ScrollText, ShieldAlert, Swords } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { formatDateTime, SimulatedTag } from '../components/common/StatusBadge';

export const BattleLogPage: React.FC = () => {
  const { battleLogs, resolveAlert, setActiveNav } = useFlowBalance();

  return (
    <div className="space-y-5">
      <div className="kingdom-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#7D5128] bg-[#4E331B] text-[#F5C542]">
            <ScrollText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold text-[#2A1D12]">
              Kingdom Battle Log — Raid &amp; Defense Chronicle
            </h1>
            <p className="text-xs text-[#634A32]">
              Timestamps, severity, affected district, pre-isolation loss estimates, and defense
              resolution outcomes
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav('alerts')}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-3.5 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
        >
          <Swords className="h-3.5 w-3.5" /> Manage Active Raids
        </button>
      </div>

      <div className="kingdom-card p-5">
        {battleLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9C08C] bg-[#EFE0BC]/60 py-12 text-center">
            <ShieldAlert className="h-8 w-8 text-[#7D5128]" />
            <p className="mt-2 font-display text-sm font-bold text-[#2A1D12]">
              No Battles Recorded Yet
            </p>
            <p className="mt-1 max-w-md text-xs text-[#634A32]">
              Trigger a Leak Raid, Burst Raid, or Sensor Fault in the Demo Raid Simulator to record
              events and defenses in the Battle Log.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {battleLogs.map((entry) => {
              const defended = entry.resolutionStatus === 'SUCCESSFUL DEFENSE';
              return (
                <div
                  key={entry.id}
                  className={`flex flex-col justify-between gap-4 rounded-xl border-2 p-4 lg:flex-row lg:items-center ${
                    defended
                      ? 'border-[#86EFAC] bg-[#DCFCE7]/70'
                      : entry.severity === 'CRITICAL'
                      ? 'border-[#FCA5A5] bg-[#FEE2E2]/80'
                      : 'border-[#D9C08C] bg-[#EFE0BC]/75'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#2A1D12]">{entry.id}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          entry.severity === 'CRITICAL'
                            ? 'bg-[#D92D20] text-white'
                            : 'bg-[#F59E0B] text-[#2A1D12]'
                        }`}
                      >
                        {entry.severity}
                      </span>
                      <span className="font-display text-sm font-bold text-[#2A1D12]">
                        {entry.raidType.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          defended
                            ? 'bg-[#166534] text-white'
                            : entry.resolutionStatus === 'ACKNOWLEDGED'
                            ? 'bg-[#F5C542] text-[#2A1D12]'
                            : 'bg-[#B91C1C] text-white'
                        }`}
                      >
                        {defended && <CheckCircle2 className="h-3 w-3" />}
                        {entry.resolutionStatus}
                      </span>
                      {entry.simulated && <SimulatedTag />}
                    </div>

                    <p className="text-xs text-[#2A1D12]">{entry.summary}</p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#634A32]">
                      <span>Zone: {entry.zoneName}</span>
                      <span>Started: {formatDateTime(entry.timestamp)}</span>
                      {entry.resolvedAt && <span>Resolved: {formatDateTime(entry.resolvedAt)}</span>}
                      <span>
                        Est. Loss Before Isolation: {entry.estimatedLossBeforeIsolation.toFixed(2)} L
                      </span>
                      <span>
                        Est. Saved After Isolation:{' '}
                        {entry.estimatedSavedAfterIsolation !== null
                          ? `${entry.estimatedSavedAfterIsolation.toFixed(2)} L`
                          : 'N/A (not isolated / insufficient data)'}
                      </span>
                    </div>
                  </div>

                  {!defended && (
                    <button
                      type="button"
                      onClick={() => resolveAlert(entry.id)}
                      className="shrink-0 rounded-xl border-2 border-[#14532D] bg-[#166534] px-3.5 py-2 font-display text-xs font-bold text-white shadow-game-sm hover:bg-[#15803D]"
                    >
                      Mark Successful Defense
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## `src/pages/EmergencyAssistancePage.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Edit3,
  LifeBuoy,
  Phone,
  Save,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { EMERGENCY_GUIDES } from '../data/emergencyGuides';
import { EmergencyContact } from '../types/flowbalance';
import { formatDateTime, SimulatedTag, SystemStatusBadge } from '../components/common/StatusBadge';

export const EmergencyAssistancePage: React.FC = () => {
  const { telemetry, contacts, saveContacts } = useFlowBalance();

  const matchedGuide = useMemo(() => {
    const found = EMERGENCY_GUIDES.find((g) => g.relatedStatuses.includes(telemetry.system_status));
    return found?.id || EMERGENCY_GUIDES[0].id;
  }, [telemetry.system_status]);

  const [selectedGuideId, setSelectedGuideId] = useState<string>(matchedGuide);
  const [editingContacts, setEditingContacts] = useState(false);
  const [draftContacts, setDraftContacts] = useState<EmergencyContact[]>(contacts);
  const [validationError, setValidationError] = useState<string | null>(null);

  const activeGuide =
    EMERGENCY_GUIDES.find((g) => g.id === selectedGuideId) || EMERGENCY_GUIDES[0];

  const handleStartEdit = () => {
    setDraftContacts(contacts);
    setValidationError(null);
    setEditingContacts(true);
  };

  const handleUpdateDraft = (
    id: string,
    field: keyof EmergencyContact,
    value: string
  ) => {
    setDraftContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const c of draftContacts) {
      if ((c.name.trim() && !c.phone.trim()) || (!c.name.trim() && c.phone.trim())) {
        setValidationError(
          `Please enter both Name and Phone Number for "${c.role}", or leave both empty.`
        );
        return;
      }
      if (c.phone.trim() && !/^[+0-9()\-\s]{6,20}$/.test(c.phone.trim())) {
        setValidationError(`Phone number format looks invalid for "${c.role}".`);
        return;
      }
    }
    setValidationError(null);
    await saveContacts(draftContacts);
    setEditingContacts(false);
  };

  const configuredContacts = contacts.filter((c) => c.name.trim() && c.phone.trim());
  const primaryContact =
    configuredContacts.find((c) => c.priority === 'PRIMARY') || configuredContacts[0];
  const secondaryContact =
    configuredContacts.find((c) => c.id !== primaryContact?.id && c.priority === 'SECONDARY') ||
    configuredContacts.find((c) => c.id !== primaryContact?.id);

  return (
    <div className="space-y-6">
      <div
        className={`kingdom-card p-5 ${
          telemetry.system_status === 'SUSPECTED_BURST'
            ? 'border-[#991B1B] bg-[#FEE2E2]'
            : 'bg-[#FBF3DF]'
        }`}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-[#B91C1C]" />
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Emergency Assistance &amp; Homeowner Response Centre
              </h1>
              <SystemStatusBadge status={telemetry.system_status} />
              {telemetry.simulated && <SimulatedTag />}
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Clear response guides and administrator-verified click-to-call contacts. FlowBalance
              never invents contact names or phone numbers and never dials contacts automatically.
            </p>
          </div>

          <div className="kingdom-inset grid grid-cols-2 gap-3 p-3 font-mono text-[11px] sm:grid-cols-4">
            <div>
              <span className="block text-[9px] text-[#634A32]">INLET / OUTLET</span>
              <span className="font-bold text-[#125EAB]">
                {telemetry.inlet_flow.toFixed(1)} / {telemetry.outlet_flow.toFixed(1)} L/m
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">EST. LOSS</span>
              <span className="font-bold text-[#B45309]">
                {telemetry.estimated_water_loss.toFixed(2)} L
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">VALVE CMD</span>
              <span className="font-bold text-[#2A1D12]">
                {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSE SENT' : 'OPEN'}
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">TIMESTAMP</span>
              <span className="text-[#2A1D12]">{formatDateTime(telemetry.timestamp)}</span>
            </div>
          </div>
        </div>

        {primaryContact && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#D9C08C] pt-4">
            <span className="text-xs font-bold text-[#2A1D12]">Quick Call:</span>
            <a
              href={`tel:${primaryContact.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              <Phone className="h-3.5 w-3.5" />
              Primary: {primaryContact.name} ({primaryContact.role}) — {primaryContact.phone}
            </a>
            {secondaryContact && (
              <a
                href={`tel:${secondaryContact.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3.5 py-2 text-xs font-semibold text-[#2A1D12]"
              >
                <Phone className="h-3.5 w-3.5 text-[#125EAB]" />
                Secondary: {secondaryContact.name} ({secondaryContact.role}) —{' '}
                {secondaryContact.phone}
              </a>
            )}
          </div>
        )}
      </div>

      {/* 1. Emergency Contact Management */}
      <div className="kingdom-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9C08C] pb-3.5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              1. Administrator-Configured Emergency Contacts
            </h2>
            <p className="text-xs text-[#634A32]">
              All contact names and phone numbers must be entered and verified by your building
              administrator.
            </p>
          </div>

          {!editingContacts && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-3 py-1.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Contacts
            </button>
          )}
        </div>

        {editingContacts ? (
          <form onSubmit={handleSaveContacts} className="mt-4 space-y-4">
            {validationError && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
                {validationError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {draftContacts.map((contact) => (
                <div key={contact.id} className="kingdom-inset space-y-2.5 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2A1D12]">{contact.role}</span>
                    <select
                      aria-label={`${contact.role} priority`}
                      value={contact.priority}
                      onChange={(e) =>
                        handleUpdateDraft(
                          contact.id,
                          'priority',
                          e.target.value as 'PRIMARY' | 'SECONDARY'
                        )
                      }
                      className="rounded-lg border border-[#7D5128] bg-white px-2 py-0.5 font-mono text-[10px] font-bold"
                    >
                      <option value="PRIMARY">PRIMARY</option>
                      <option value="SECONDARY">SECONDARY</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Verified Contact Name"
                      value={contact.name}
                      onChange={(e) => handleUpdateDraft(contact.id, 'name', e.target.value)}
                      className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                    />
                    <input
                      type="tel"
                      placeholder="Phone (e.g. +1 555 0148)"
                      value={contact.phone}
                      onChange={(e) => handleUpdateDraft(contact.id, 'phone', e.target.value)}
                      className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Optional Email Address"
                    value={contact.email}
                    onChange={(e) => handleUpdateDraft(contact.id, 'email', e.target.value)}
                    className="w-full rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingContacts(false)}
                className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3.5 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
              >
                <Save className="h-3.5 w-3.5" />
                Save Verified Contacts
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {contacts.map((contact) => {
              const isConfigured = Boolean(contact.name.trim() && contact.phone.trim());
              return (
                <div key={contact.id} className="kingdom-inset flex flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2A1D12]">{contact.role}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                          contact.priority === 'PRIMARY'
                            ? 'bg-[#4E331B] text-[#F5C542]'
                            : 'bg-[#D9C08C] text-[#2A1D12]'
                        }`}
                      >
                        {contact.priority}
                      </span>
                    </div>

                    {isConfigured ? (
                      <div className="mt-2 space-y-1 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[#2A1D12]">
                          <UserCheck className="h-3.5 w-3.5 text-[#166534]" />
                          {contact.name}
                        </p>
                        <p className="font-mono font-semibold text-[#125EAB]">{contact.phone}</p>
                        {contact.email && (
                          <p className="text-[11px] text-[#634A32]">{contact.email}</p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-2.5 text-xs text-[#634A32]">
                        Not configured — click &ldquo;Edit Contacts&rdquo; to enter an
                        administrator-verified contact.
                      </p>
                    )}
                  </div>

                  {isConfigured && (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#14532D] bg-[#166534] px-3 py-2 text-xs font-bold text-white hover:bg-[#15803D]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Tap to Call
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Problem-Specific Emergency Response Guides (A–H) */}
      <div className="kingdom-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              2. Problem-Specific Response Guides (A–H)
            </h2>
            <p className="text-xs text-[#634A32]">
              Plain-language emergency instructions for homeowners and facility staff
            </p>
          </div>
          <BookOpen className="h-4 w-4 text-[#7D5128]" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-1.5">
            {EMERGENCY_GUIDES.map((guide) => {
              const isActiveMatch = guide.relatedStatuses.includes(telemetry.system_status);
              const isSelected = guide.id === activeGuide.id;

              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedGuideId(guide.id)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                      : 'border-[#D9C08C] bg-[#EFE0BC]/75 text-[#2A1D12] hover:border-[#7D5128]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                        guide.severity === 'CRITICAL'
                          ? 'bg-[#D92D20] text-white'
                          : guide.severity === 'WARNING'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#125EAB] text-white'
                      }`}
                    >
                      {guide.code}
                    </span>
                    <span>{guide.title}</span>
                  </span>
                  {isActiveMatch && (
                    <span className="rounded-full bg-[#D92D20] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                      CURRENT
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="kingdom-inset space-y-4 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                    activeGuide.severity === 'CRITICAL'
                      ? 'bg-[#D92D20] text-white'
                      : activeGuide.severity === 'WARNING'
                      ? 'bg-[#D97706] text-white'
                      : 'bg-[#125EAB] text-white'
                  }`}
                >
                  GUIDE {activeGuide.code}
                </span>
                <h3 className="font-display text-base font-bold text-[#2A1D12]">
                  {activeGuide.title}
                </h3>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#634A32]">
                Severity: {activeGuide.severity}
              </span>
            </div>

            <div className="space-y-3 text-sm leading-relaxed">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#125EAB]">
                  What Happened
                </h4>
                <p className="mt-1 text-[#2A1D12]">{activeGuide.whatHappened}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-3 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-[#166534]">
                    What the System Knows
                  </h4>
                  <p className="mt-1 text-[#14532D]">{activeGuide.whatSystemKnows}</p>
                </div>

                <div className="rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-3 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-[#92400E]">
                    What the System Cannot Confirm
                  </h4>
                  <p className="mt-1 text-[#78350F]">{activeGuide.whatSystemCannotConfirm}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                  Immediate Recommended Actions
                </h4>
                <ol className="mt-2 space-y-2">
                  {activeGuide.immediateActions.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-2.5 text-xs text-[#2A1D12]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4E331B] font-mono text-[11px] font-bold text-[#F5C542]">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
                <div className="rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-3 text-xs">
                  <h4 className="font-bold text-[#2A1D12]">Who Should Be Contacted</h4>
                  <p className="mt-1 text-[#634A32]">{activeGuide.whoToContact}</p>
                </div>
                <div className="rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-3 text-xs">
                  <h4 className="font-bold text-[#2A1D12]">
                    When Professional Maintenance Is Required
                  </h4>
                  <p className="mt-1 text-[#634A32]">{activeGuide.whenProfessionalRequired}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                <span>
                  <strong>Electrical Safety Rule:</strong> Never touch wet electrical adapters,
                  outlets, relay boards, or ESP32 power supplies during a leak or burst.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="kingdom-card flex items-start gap-2.5 p-3.5 text-xs text-[#634A32]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
        <span>
          FlowBalance assists emergency response with clear telemetry and guidance; physical
          isolation and licensed plumbing repair remain essential for major pipeline events.
        </span>
      </div>
    </div>
  );
};
```

---

## `src/pages/LiveMonitoringPage.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFlowBalance } from '../context/FlowBalanceContext';
import {
  formatTimeShort,
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';

type TimeWindow = '1m' | '5m' | '30m' | '24h';

export const LiveMonitoringPage: React.FC = () => {
  const { telemetry, history, settings } = useFlowBalance();
  const [windowRange, setWindowRange] = useState<TimeWindow>('1m');

  const oldestMs = history.length > 0 ? Date.parse(history[0].timestamp) : Date.now();
  const spanHours = (Date.now() - oldestMs) / (1000 * 60 * 60);
  const has24hData = spanHours >= 23.5;

  const filteredData = useMemo(() => {
    const now = Date.now();
    const limitMs =
      windowRange === '1m'
        ? 60 * 1000
        : windowRange === '5m'
        ? 5 * 60 * 1000
        : windowRange === '30m'
        ? 30 * 60 * 1000
        : 24 * 60 * 60 * 1000;

    return history
      .filter((f) => now - Date.parse(f.timestamp) <= limitMs)
      .map((f) => ({
        time: formatTimeShort(f.timestamp),
        inlet: f.inlet_flow,
        outlet: f.outlet_flow,
        imbalance: f.flow_difference,
      }));
  }, [history, windowRange]);

  const pipeColor =
    telemetry.system_status === 'SUSPECTED_BURST'
      ? '#DC2626'
      : telemetry.system_status === 'POSSIBLE_LEAK' || telemetry.system_status === 'SENSOR_FAULT'
      ? '#D97706'
      : telemetry.system_status === 'COMM_FAILURE'
      ? '#64748B'
      : '#2997FF';

  const isFlowActive =
    telemetry.valve_command !== 'CLOSE_COMMAND_ISSUED' &&
    telemetry.inlet_flow > 0.2 &&
    telemetry.system_status !== 'COMM_FAILURE';

  const detectionExplanation = (() => {
    switch (telemetry.system_status) {
      case 'NORMAL':
        return 'Water Collector (Inlet) and Distribution Collector (Outlet) measure approximately balanced flow. No persistent unaccounted water loss is detected.';
      case 'POSSIBLE_LEAK':
        return `Persistent positive imbalance of ${telemetry.flow_difference.toFixed(
          2
        )} L/min detected between inlet and outlet sensors. Indicates possible water loss inside the monitored span; physical inspection recommended.`;
      case 'SUSPECTED_BURST':
        return `Large persistent imbalance detected (peak ~${Math.max(
          telemetry.flow_difference,
          13
        ).toFixed(
          1
        )} L/min). Local ESP32 safety logic issued a close command to the 12V normally-closed solenoid valve.`;
      case 'SENSOR_FAULT':
        return 'One or both YF-S201 sensors reported disconnected or erratic readings. Missing readings are never treated as zero flow; detection confidence is reduced.';
      case 'COMM_FAILURE':
        return 'Dashboard telemetry link is interrupted (stale data). Local ESP32 autonomous protection remains active on the microcontroller.';
    }
  })();

  return (
    <div className="space-y-5">
      {/* Interactive Pipeline Schematic */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9C08C] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Live Pipeline Telemetry Schematic
              </h1>
              {telemetry.simulated && <SimulatedTag />}
            </div>
            <p className="text-xs text-[#634A32]">
              Kitchen Keep (Zone A) • Dual YF-S201 Flow Comparison (No Pressure Sensor)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SystemStatusBadge status={telemetry.system_status} size="md" />
            <ValveCommandBadge command={telemetry.valve_command} />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border-2 border-[#7D5128] bg-[#E8F4FA] p-4">
          <svg
            viewBox="0 0 980 230"
            className="h-auto w-full min-w-[740px]"
            role="img"
            aria-label="Live pipeline schematic showing Water Collector, Defense Valve, Protected Span, and Distribution Collector"
          >
            <line
              x1="70"
              y1="105"
              x2="910"
              y2="105"
              stroke="#64748B"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="105"
              x2="910"
              y2="105"
              stroke={pipeColor}
              strokeOpacity="0.35"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {isFlowActive && !settings.reducedMotion && (
              <line
                x1="80"
                y1="105"
                x2="900"
                y2="105"
                stroke={pipeColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                className={
                  telemetry.system_status === 'SUSPECTED_BURST'
                    ? 'animate-pipe-flow-fast'
                    : 'animate-pipe-flow'
                }
              />
            )}

            {/* Source */}
            <g transform="translate(20, 62)">
              <rect width="105" height="86" rx="10" fill="#FBF3DF" stroke="#7D5128" strokeWidth="2.5" />
              <text x="52" y="28" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                WATER SOURCE
              </text>
              <text x="52" y="48" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="800">
                Main Supply
              </text>
              <text x="52" y="68" textAnchor="middle" fill="#125EAB" fontSize="9.5" fontFamily="monospace">
                UNMETERED IN
              </text>
            </g>

            {/* Inlet Sensor */}
            <g transform="translate(175, 52)">
              <rect
                width="155"
                height="106"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.sensor_inlet_status === 'OK' ? '#125EAB' : '#D97706'}
                strokeWidth="2.5"
              />
              <text x="77" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                WATER COLLECTOR
              </text>
              <text
                x="77"
                y="52"
                textAnchor="middle"
                fill="#125EAB"
                fontSize="20"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.sensor_inlet_status === 'DISCONNECTED'
                  ? 'UNAVAIL'
                  : `${telemetry.inlet_flow.toFixed(1)}`}
              </text>
              <text x="77" y="69" textAnchor="middle" fill="#634A32" fontSize="10">
                L/min (YF-S201)
              </text>
              <text
                x="77"
                y="92"
                textAnchor="middle"
                fill={telemetry.sensor_inlet_status === 'OK' ? '#166534' : '#B45309'}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                STATUS: {telemetry.sensor_inlet_status}
              </text>
            </g>

            {/* Solenoid Valve */}
            <g transform="translate(380, 56)">
              <rect
                width="140"
                height="98"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? '#D92D20' : '#166534'}
                strokeWidth="2.5"
              />
              <text x="70" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                DEFENSE VALVE
              </text>
              <text
                x="70"
                y="49"
                textAnchor="middle"
                fill={telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? '#B91C1C' : '#166534'}
                fontSize="12"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CMD: CLOSE' : 'CMD: OPEN'}
              </text>
              <text x="70" y="69" textAnchor="middle" fill="#2A1D12" fontSize="9.5">
                12V NC Solenoid
              </text>
              <text x="70" y="86" textAnchor="middle" fill="#B45309" fontSize="9" fontWeight="700">
                Pos: NOT VERIFIED
              </text>
            </g>

            {/* Flow Imbalance */}
            <g transform="translate(548, 22)">
              <rect
                width="125"
                height="62"
                rx="10"
                fill="#EFE0BC"
                stroke={pipeColor}
                strokeWidth="2"
              />
              <text x="62" y="19" textAnchor="middle" fill="#634A32" fontSize="9.5" fontWeight="700">
                FLOW IMBALANCE
              </text>
              <text
                x="62"
                y="40"
                textAnchor="middle"
                fill={
                  telemetry.system_status === 'SUSPECTED_BURST'
                    ? '#B91C1C'
                    : telemetry.system_status === 'POSSIBLE_LEAK'
                    ? '#B45309'
                    : '#2A1D12'
                }
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.system_status === 'SENSOR_FAULT'
                  ? 'UNRELIABLE'
                  : `${telemetry.flow_difference.toFixed(2)} L/m`}
              </text>
              <text x="62" y="54" textAnchor="middle" fill="#634A32" fontSize="8.5">
                Protected Span
              </text>
            </g>

            {(telemetry.system_status === 'POSSIBLE_LEAK' ||
              telemetry.system_status === 'SUSPECTED_BURST') && (
              <g transform="translate(610, 120)">
                <path
                  d="M0 0 L-8 24 L8 24 Z"
                  fill={telemetry.system_status === 'SUSPECTED_BURST' ? '#D92D20' : '#D97706'}
                />
                <text
                  x="0"
                  y="42"
                  textAnchor="middle"
                  fill={telemetry.system_status === 'SUSPECTED_BURST' ? '#991B1B' : '#92400E'}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {telemetry.system_status === 'SUSPECTED_BURST'
                    ? 'SUSPECTED BURST RAID'
                    : 'POSSIBLE LEAK RAID'}
                </text>
                <text x="0" y="56" textAnchor="middle" fill="#634A32" fontSize="9">
                  Exact spot unknown (2-sensor limit)
                </text>
              </g>
            )}

            {/* Outlet Sensor */}
            <g transform="translate(698, 52)">
              <rect
                width="155"
                height="106"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.sensor_outlet_status === 'OK' ? '#166534' : '#D97706'}
                strokeWidth="2.5"
              />
              <text x="77" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                DIST. COLLECTOR
              </text>
              <text
                x="77"
                y="52"
                textAnchor="middle"
                fill="#166534"
                fontSize="20"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.sensor_outlet_status === 'DISCONNECTED'
                  ? 'UNAVAIL'
                  : `${telemetry.outlet_flow.toFixed(1)}`}
              </text>
              <text x="77" y="69" textAnchor="middle" fill="#634A32" fontSize="10">
                L/min (YF-S201)
              </text>
              <text
                x="77"
                y="92"
                textAnchor="middle"
                fill={telemetry.sensor_outlet_status === 'OK' ? '#166534' : '#B45309'}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                STATUS: {telemetry.sensor_outlet_status}
              </text>
            </g>

            {/* Outlet */}
            <g transform="translate(875, 62)">
              <rect width="90" height="86" rx="10" fill="#FBF3DF" stroke="#7D5128" strokeWidth="2.5" />
              <text x="45" y="30" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                OUTLET
              </text>
              <text x="45" y="50" textAnchor="middle" fill="#2A1D12" fontSize="11.5" fontWeight="800">
                Zone A Taps
              </text>
              <text x="45" y="68" textAnchor="middle" fill="#634A32" fontSize="9.5">
                Downstream
              </text>
            </g>
          </svg>
        </div>

        <div className="kingdom-inset mt-4 flex items-start gap-3 p-3.5 text-xs">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#125EAB]" />
          <div>
            <span className="font-bold text-[#2A1D12]">Watchtower Condition Analysis: </span>
            <span className="text-[#634A32]">{detectionExplanation}</span>
          </div>
        </div>
      </div>

      {/* Live Telemetry Chart */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Live Flow Stream (Inlet, Outlet &amp; Imbalance)
            </h2>
            <p className="text-xs text-[#634A32]">
              Real accumulated telemetry frames — historical intervals are never fabricated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] p-1">
            {(['1m', '5m', '30m', '24h'] as TimeWindow[]).map((range) => {
              const disabled = range === '24h' && !has24hData;
              const label =
                range === '1m'
                  ? 'Last 1 min'
                  : range === '5m'
                  ? 'Last 5 min'
                  : range === '30m'
                  ? 'Last 30 min'
                  : 'Last 24h';
              return (
                <button
                  key={range}
                  type="button"
                  disabled={disabled}
                  onClick={() => setWindowRange(range)}
                  title={
                    disabled
                      ? '24-hour history requires 24 hours of recorded telemetry'
                      : undefined
                  }
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                    windowRange === range
                      ? 'bg-[#4E331B] font-bold text-[#F5C542]'
                      : disabled
                      ? 'cursor-not-allowed text-[#A8926C]'
                      : 'text-[#2A1D12] hover:bg-[#FBF3DF]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-72 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: '#634A32', fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#D9C08C' }}
                minTickGap={25}
              />
              <YAxis tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FBF3DF',
                  borderColor: '#7D5128',
                  color: '#2A1D12',
                  fontSize: '11px',
                  borderRadius: '10px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="inlet"
                name="Inlet Flow (L/min)"
                stroke="#125EAB"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="outlet"
                name="Outlet Flow (L/min)"
                stroke="#166534"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="imbalance"
                name="Flow Imbalance (L/min)"
                stroke="#D97706"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dual-Flow Classification Logic */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Watchtower Dual-Flow Detection Rules
            </h2>
            <p className="text-xs text-[#634A32]">
              Configured thresholds: Warning ≥ {settings.leakWarningThresholdLpm} L/min • Burst ≥{' '}
              {settings.criticalBurstThresholdLpm} L/min ({settings.persistenceDurationSec}s persist)
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#166534]">PEACEFUL</span>
              <CheckCircle2 className="h-4 w-4 text-[#166534]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Inlet and outlet flows balanced within tolerance. No active raid.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#B45309]">POSSIBLE LEAK</span>
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Persistent moderate imbalance triggers yellow Raid Warning &amp; joint inspection.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#B91C1C]">SUSPECTED BURST</span>
              <ShieldAlert className="h-4 w-4 text-[#D92D20]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Large persistent imbalance triggers local ESP32 autonomous shut-off command.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#2A1D12]">SENSOR / COMMS</span>
              {telemetry.system_status === 'COMM_FAILURE' ? (
                <WifiOff className="h-4 w-4 text-[#634A32]" />
              ) : (
                <Cpu className="h-4 w-4 text-[#B45309]" />
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Marks missing readings unavailable — never misinterprets faults as zero flow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/MaintenancePage.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Hammer, Plus, Wrench } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { PROTOTYPE_HARDWARE } from '../data/hardwareInventory';
import { formatDateTime } from '../components/common/StatusBadge';

interface WorkshopItem {
  id: string;
  componentName: string;
  condition: 'HEALTHY' | 'ATTENTION' | 'FAULT';
  problemDetected: string;
  recommendedAction: string;
  status: 'OPERATIONAL' | 'REPAIR RECOMMENDED' | 'INSPECTING' | 'CHECK LOGGED';
}

export const MaintenancePage: React.FC = () => {
  const { telemetry, mqttStatus, maintenanceLogs, addMaintenanceLog, settings } = useFlowBalance();

  const [technician, setTechnician] = useState('');
  const [component, setComponent] = useState('Inlet & Outlet YF-S201');
  const [action, setAction] = useState('');
  const [notes, setNotes] = useState('');

  // Interactive workshop inspection animation state (never marks an unperformed repair complete)
  const [activeRepairId, setActiveRepairId] = useState<string | null>(null);
  const [repairProgress, setRepairProgress] = useState<number>(0);

  useEffect(() => {
    if (!activeRepairId) return;
    const timer = setInterval(() => {
      setRepairProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + 20;
      });
    }, 350);
    return () => clearInterval(timer);
  }, [activeRepairId]);

  const workshopItems: WorkshopItem[] = [
    {
      id: 'ws-inlet',
      componentName: 'Water Collector — Inlet YF-S201',
      condition: telemetry.sensor_inlet_status === 'OK' ? 'HEALTHY' : 'FAULT',
      problemDetected:
        telemetry.sensor_inlet_status === 'OK'
          ? 'None detected — pulse stream nominal.'
          : `Inlet sensor status: ${telemetry.sensor_inlet_status}.`,
      recommendedAction:
        telemetry.sensor_inlet_status === 'OK'
          ? 'Periodic impeller check & bucket calibration verification.'
          : 'Inspect 5V/GND/signal wiring and clear any sediment jamming the impeller.',
      status:
        telemetry.sensor_inlet_status === 'OK' ? 'OPERATIONAL' : 'REPAIR RECOMMENDED',
    },
    {
      id: 'ws-outlet',
      componentName: 'Distribution Collector — Outlet YF-S201',
      condition: telemetry.sensor_outlet_status === 'OK' ? 'HEALTHY' : 'FAULT',
      problemDetected:
        telemetry.sensor_outlet_status === 'OK'
          ? 'None detected — pulse stream nominal.'
          : `Outlet sensor status: ${telemetry.sensor_outlet_status}.`,
      recommendedAction:
        telemetry.sensor_outlet_status === 'OK'
          ? 'Verify matched calibration factor against inlet sensor.'
          : 'Check outlet pulse pin continuity and purge trapped air from pipeline.',
      status:
        telemetry.sensor_outlet_status === 'OK' ? 'OPERATIONAL' : 'REPAIR RECOMMENDED',
    },
    {
      id: 'ws-pipe',
      componentName: 'Zone A Pipeline Span & Joints',
      condition:
        telemetry.system_status === 'SUSPECTED_BURST'
          ? 'FAULT'
          : telemetry.system_status === 'POSSIBLE_LEAK'
          ? 'ATTENTION'
          : 'HEALTHY',
      problemDetected:
        telemetry.system_status === 'SUSPECTED_BURST'
          ? 'Suspected major burst imbalance detected.'
          : telemetry.system_status === 'POSSIBLE_LEAK'
          ? 'Persistent minor imbalance detected between collectors.'
          : 'No persistent imbalance detected.',
      recommendedAction:
        telemetry.system_status === 'NORMAL'
          ? 'Visual walk-through of exposed couplings.'
          : 'Inspect visible joints and call preferred plumber before restoring flow.',
      status:
        telemetry.system_status === 'NORMAL' ? 'OPERATIONAL' : 'REPAIR RECOMMENDED',
    },
    {
      id: 'ws-valve',
      componentName: 'Defense Tower — 12V NC Solenoid & Relay',
      condition: telemetry.valve_command === 'FAULT' ? 'FAULT' : 'HEALTHY',
      problemDetected:
        telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
          ? 'Close command issued — physical seal unverified without limit switch.'
          : 'Relay channel idle/open (no position feedback hardware).',
      recommendedAction:
        'Test manual isolation response and verify zero downstream drip when closed.',
      status: 'OPERATIONAL',
    },
    {
      id: 'ws-comms',
      componentName: 'ESP32-WROOM Wi-Fi / MQTT Link',
      condition: telemetry.system_status === 'COMM_FAILURE' ? 'FAULT' : 'HEALTHY',
      problemDetected:
        telemetry.system_status === 'COMM_FAILURE'
          ? 'Telemetry heartbeat stale or disconnected.'
          : mqttStatus.enabled
          ? 'MQTT link monitoring active.'
          : 'Running in local Demo Simulator mode.',
      recommendedAction:
        telemetry.system_status === 'COMM_FAILURE'
          ? 'Check router & MQTT broker reachability. Local ESP32 safety loop stays active.'
          : 'Confirm broker credentials remain stored only in server .env.',
      status:
        telemetry.system_status === 'COMM_FAILURE' ? 'REPAIR RECOMMENDED' : 'OPERATIONAL',
    },
  ];

  const handleStartCheck = (item: WorkshopItem) => {
    setActiveRepairId(item.id);
    setRepairProgress(0);
    setComponent(item.componentName);
    setAction(`Diagnostic check: ${item.recommendedAction}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!technician.trim() || !action.trim()) return;
    addMaintenanceLog({
      technician: technician.trim(),
      component,
      action: action.trim(),
      notes: notes.trim() || 'Physical inspection completed and verified by operator.',
    });
    setAction('');
    setNotes('');
    setActiveRepairId(null);
    setRepairProgress(0);
  };

  return (
    <div className="space-y-5">
      {/* Builder's Workshop Header & Active Component Checklist */}
      <div className="kingdom-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#7D5128] bg-[#F5C542] text-[#2A1D12]">
              <Hammer className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Builder&apos;s Workshop — Diagnostics &amp; Repair Operations
              </h1>
              <p className="text-xs text-[#634A32]">
                Sensor maintenance, pipeline inspection, valve checks &amp; communication
                diagnostics. Unperformed repairs are never marked complete.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#7D5128] bg-[#EFE0BC] px-3 py-1 font-mono text-[11px] font-bold text-[#2A1D12]">
            MQTT: {mqttStatus.enabled ? (mqttStatus.connected ? 'CONNECTED' : 'RETRYING') : 'MOCK MODE'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {workshopItems.map((item) => {
            const isInspecting = activeRepairId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-xl border-2 p-4 ${
                  item.condition === 'FAULT'
                    ? 'border-[#FCA5A5] bg-[#FEE2E2]/80'
                    : item.condition === 'ATTENTION'
                    ? 'border-[#F59E0B] bg-[#FEF3C7]'
                    : 'border-[#D9C08C] bg-[#EFE0BC]/75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    {item.componentName}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      item.condition === 'HEALTHY'
                        ? 'bg-[#166534] text-white'
                        : item.condition === 'ATTENTION'
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#D92D20] text-white'
                    }`}
                  >
                    {item.condition}
                  </span>
                </div>

                <div className="mt-2 space-y-1 text-xs">
                  <p className="text-[#2A1D12]">
                    <strong>Problem Detected:</strong> {item.problemDetected}
                  </p>
                  <p className="text-[#634A32]">
                    <strong>Recommended Action:</strong> {item.recommendedAction}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-[#7D5128]">
                    Status: {isInspecting ? `PREPARING LOG (${repairProgress}%)` : item.status}
                  </p>
                </div>

                {isInspecting && (
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border border-[#7D5128] bg-[#FBF3DF]">
                    <div
                      className={`h-full bg-[#F5C542] ${
                        settings.reducedMotion ? '' : 'transition-all duration-300'
                      }`}
                      style={{ width: `${repairProgress}%` }}
                    />
                  </div>
                )}

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleStartCheck(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#7D5128] bg-[#FBF3DF] px-3 py-1.5 text-[11px] font-bold text-[#2A1D12] hover:bg-[#F5C542]"
                  >
                    <Wrench className="h-3 w-3" />
                    {isInspecting && repairProgress >= 100
                      ? 'Ready to Sign Log Below ↓'
                      : 'Stage Inspection Task'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prototype Hardware Spec Strip */}
      <div className="kingdom-card p-5">
        <h2 className="font-display text-sm font-bold text-[#2A1D12]">
          Prototype Hardware Inventory
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {PROTOTYPE_HARDWARE.map((hw) => (
            <div key={hw.id} className="kingdom-inset p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#2A1D12]">
                <Cpu className="h-3.5 w-3.5 text-[#125EAB]" />
                {hw.name}
              </div>
              <p className="mt-1 font-mono text-[11px] font-semibold text-[#B45309]">{hw.model}</p>
              <p className="mt-1 text-[#634A32]">{hw.role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Record Verified Maintenance + Logbook */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <form onSubmit={handleSubmit} className="kingdom-card space-y-3 p-5">
          <div className="flex items-center gap-2 border-b border-[#D9C08C] pb-3">
            <Wrench className="h-4 w-4 text-[#7D5128]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              Log Completed Inspection / Repair
            </h2>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#634A32]">
              Builder / Technician Name
            </label>
            <input
              type="text"
              required
              value={technician}
              onChange={(e) => setTechnician(e.target.value)}
              placeholder="Enter technician name"
              className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#634A32]">Component</label>
            <input
              type="text"
              required
              value={component}
              onChange={(e) => setComponent(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#634A32]">
              Action Performed
            </label>
            <input
              type="text"
              required
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="e.g. Impeller cleaning & bucket calibration test"
              className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#634A32]">
              Verification Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observed flow consistency, wiring state, or valve check..."
              className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
          >
            <Plus className="h-3.5 w-3.5" />
            Sign &amp; Record Maintenance
          </button>
        </form>

        <div className="kingdom-card p-5 xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#D9C08C] pb-3">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              Maintenance &amp; Repair History
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#166534]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {maintenanceLogs.length} verified records
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {maintenanceLogs.map((log) => (
              <div key={log.id} className="kingdom-inset p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#2A1D12]">
                    {log.component} — {log.action}
                  </span>
                  <span className="font-mono text-[10px] text-[#634A32]">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-[#634A32]">{log.notes}</p>
                <p className="mt-1 font-mono text-[10px] font-semibold text-[#7D5128]">
                  Signed by: {log.technician} ({log.id})
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/OverviewPage.tsx`

```tsx
import React from 'react';
import {
  Activity,
  Award,
  Castle,
  Droplets,
  Hammer,
  Shield,
  Swords,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { IsometricVillage } from '../components/village/IsometricVillage';
import {
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';
import { VillageBuildingId } from '../types/flowbalance';

export const OverviewPage: React.FC = () => {
  const {
    telemetry,
    setSelectedBuilding,
    setActiveNav,
    townHallLevel,
    kingdomXp,
    mode,
  } = useFlowBalance();

  const quickBuildings: {
    id: VillageBuildingId;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'town-hall', label: `Town Hall (Lv.${townHallLevel})`, sub: 'Facility Command', icon: Castle },
    {
      id: 'water-collector',
      label: 'Water Collector',
      sub:
        telemetry.sensor_inlet_status === 'DISCONNECTED'
          ? 'Unavailable'
          : `${telemetry.inlet_flow.toFixed(1)} L/m`,
      icon: Droplets,
    },
    {
      id: 'distribution-collector',
      label: 'Dist. Collector',
      sub:
        telemetry.sensor_outlet_status === 'DISCONNECTED'
          ? 'Unavailable'
          : `${telemetry.outlet_flow.toFixed(1)} L/m`,
      icon: Activity,
    },
    {
      id: 'defense-tower',
      label: 'Defense Tower',
      sub: telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CMD: Close' : 'CMD: Open',
      icon: Shield,
    },
    { id: 'watchtower', label: 'Watchtower', sub: telemetry.system_status.replace(/_/g, ' '), icon: Swords },
    { id: 'builder-hut', label: 'Builder Hut', sub: 'Workshop & Repair', icon: Hammer },
  ];

  return (
    <div className="space-y-5">
      {/* Main Isometric Village Centerpiece */}
      <IsometricVillage />

      {/* Quick Building Inspector Bar */}
      <div className="kingdom-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Kingdom Structures &amp; Live Component Telemetry
            </h2>
            <SystemStatusBadge status={telemetry.system_status} />
            <ValveCommandBadge command={telemetry.valve_command} />
            {telemetry.simulated && <SimulatedTag />}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveNav('achievements')}
              className="inline-flex items-center gap-1 rounded-full border border-[#C98F1B] bg-[#EFE0BC] px-3 py-1 font-mono text-[11px] font-bold text-[#2A1D12] hover:bg-[#F5C542]"
            >
              <Award className="h-3.5 w-3.5 text-[#B45309]" />
              {kingdomXp} XP
            </button>
            <span className="font-mono text-[11px] font-semibold text-[#634A32]">
              Mode: {mode}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickBuildings.map((b) => {
            const Icon = b.icon;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBuilding(b.id)}
                className="flex flex-col items-start rounded-xl border-2 border-[#D9C08C] bg-[#EFE0BC]/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-[#7D5128] hover:bg-[#EFE0BC]"
              >
                <div className="flex items-center gap-1.5 text-[#7D5128]">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-display text-xs font-bold text-[#2A1D12]">{b.label}</span>
                </div>
                <span className="mt-1 font-mono text-[11px] font-semibold text-[#634A32]">
                  {b.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hackathon Guided Walkthrough Strip */}
      <div className="kingdom-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-2.5">
          <h2 className="font-display text-sm font-bold text-[#2A1D12]">
            Guided Hackathon Demonstration Flow
          </h2>
          <span className="text-[11px] font-medium text-[#634A32]">
            Use the Demo Raid Simulator bar above to step through every state without physical hardware
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#166534]">STEP 1–2 • DETECT</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Start in Peaceful Flow, then trigger <strong>Leak Raid</strong> to watch Zone A alert.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#B45309]">STEP 3–4 • INSPECT</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Click Watchtower or open <strong>Raid Alerts</strong> to inspect inlet/outlet readings.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#B91C1C]">STEP 5–7 • DEFEND</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Open <strong>Defense Command</strong> to test simulated isolation vs <em>NOT VERIFIED</em> status.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#125EAB]">STEP 8 • RECORD</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Resolve the raid and check <strong>Battle Log</strong> &amp; <strong>Resource Analytics</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/PipelineZonesPage.tsx`

```tsx
import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, MapPin, ShieldAlert } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { PIPELINE_ZONES } from '../data/hardwareInventory';
import {
  formatTimeShort,
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';

export const PipelineZonesPage: React.FC = () => {
  const { telemetry, alerts, mode } = useFlowBalance();
  const [selectedZoneId, setSelectedZoneId] = useState<string>('zone-a');

  const zones = PIPELINE_ZONES.map((zone) => {
    if (zone.isPrototypeLinked) {
      return {
        ...zone,
        status: telemetry.system_status,
        inlet: telemetry.inlet_flow,
        outlet: telemetry.outlet_flow,
        imbalance: telemetry.flow_difference,
        valve: telemetry.valve_command,
        updatedAt: telemetry.timestamp,
        alertCount: alerts.filter((a) => a.status === 'ACTIVE').length,
        sensorsConnected:
          (telemetry.sensor_inlet_status === 'OK' ? 1 : 0) +
          (telemetry.sensor_outlet_status === 'OK' ? 1 : 0),
        isSimulatedDisplay: telemetry.simulated || mode === 'DEMO',
      };
    }

    return {
      ...zone,
      status: 'NORMAL' as const,
      inlet: zone.baseInletLpm,
      outlet: zone.baseOutletLpm,
      imbalance: Number((zone.baseInletLpm - zone.baseOutletLpm).toFixed(2)),
      valve: 'OPEN' as const,
      updatedAt: telemetry.timestamp,
      alertCount: 0,
      sensorsConnected: 0,
      isSimulatedDisplay: true,
    };
  });

  const selected = zones.find((z) => z.id === selectedZoneId) || zones[0];

  return (
    <div className="space-y-5">
      {/* Scope & Localization Honesty Banner */}
      <div className="kingdom-card border-[#C98F1B] bg-[#FEF3C7] p-4 text-[#2A1D12]">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div className="space-y-1 text-xs">
            <h1 className="font-display font-bold">
              Village Districts &amp; Single-Sensor-Pair Scope
            </h1>
            <p className="text-[#634A32]">
              The physical prototype has one inlet/outlet YF-S201 sensor pair assigned to{' '}
              <strong className="text-[#2A1D12]">Zone A: Kitchen Keep</strong>. Districts B, C, and
              D are explicitly tagged <span className="font-mono font-bold text-[#6D28D9]">SIMULATED</span>.
              One sensor pair cannot pinpoint exact physical burst rooms without dedicated branch
              ESP32 sensor nodes.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Village District Map */}
        <div className="kingdom-card p-4 sm:p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                Pipeline Kingdom Districts
              </h2>
              <p className="text-xs text-[#634A32]">
                Select any village district to inspect sensor status, flows, and active raids
              </p>
            </div>
            <MapPin className="h-4 w-4 text-[#7D5128]" />
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border-2 border-[#48872C] bg-gradient-to-br from-[#6AB846] to-[#4A8B2E] p-4 sm:grid-cols-2">
            {zones.map((z) => {
              const isSelected = z.id === selected.id;
              const isCritical = z.status === 'SUSPECTED_BURST';
              const isWarn = z.status === 'POSSIBLE_LEAK' || z.status === 'SENSOR_FAULT';

              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left shadow-game-sm transition ${
                    isSelected
                      ? 'border-[#F5C542] bg-[#FBF3DF] ring-2 ring-[#F5C542]'
                      : isCritical
                      ? 'border-[#D92D20] bg-[#FEE2E2]'
                      : isWarn
                      ? 'border-[#D97706] bg-[#FEF3C7]'
                      : 'border-[#7D5128] bg-[#FBF3DF]/95 hover:bg-[#FBF3DF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-[#7D5128]">
                          {z.code}
                        </span>
                        {z.isPrototypeLinked ? (
                          <span className="rounded-full bg-[#166534] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                            PROTOTYPE LINKED
                          </span>
                        ) : (
                          <SimulatedTag />
                        )}
                        {z.isPrototypeLinked && z.isSimulatedDisplay && <SimulatedTag />}
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-[#2A1D12]">
                        {z.districtTitle}
                      </h3>
                      <p className="text-[11px] text-[#634A32]">{z.name}</p>
                    </div>
                    <SystemStatusBadge status={z.status} />
                  </div>

                  <div className="my-3 h-2 w-full overflow-hidden rounded-full bg-[#D9C08C]">
                    <div
                      className={`h-full rounded-full ${
                        isCritical
                          ? 'w-full bg-[#D92D20]'
                          : isWarn
                          ? 'w-3/4 bg-[#D97706]'
                          : 'w-full bg-[#2997FF]'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <div>
                      <span className="block text-[9px] text-[#634A32]">INLET</span>
                      <span className="font-bold text-[#125EAB]">{z.inlet.toFixed(1)} L/m</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-[#634A32]">OUTLET</span>
                      <span className="font-bold text-[#166534]">{z.outlet.toFixed(1)} L/m</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-[#634A32]">IMBALANCE</span>
                      <span className="font-bold text-[#2A1D12]">{z.imbalance.toFixed(1)} L/m</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* District Inspector */}
        <div className="kingdom-card p-4 sm:p-5">
          <div className="border-b border-[#D9C08C] pb-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#7D5128]">
                {selected.code} DISTRICT
              </span>
              {selected.isSimulatedDisplay && <SimulatedTag />}
            </div>
            <h2 className="mt-1 font-display text-base font-bold text-[#2A1D12]">
              {selected.districtTitle} — {selected.name}
            </h2>
            <p className="mt-1 text-xs text-[#634A32]">{selected.description}</p>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Health Status</span>
              <SystemStatusBadge status={selected.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Defense Valve</span>
              <ValveCommandBadge command={selected.valve} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Connected Physical Sensors</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {selected.isPrototypeLinked ? `${selected.sensorsConnected} / 2` : '0 (Simulated)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Inlet / Outlet Flow</span>
              <span className="font-mono font-bold text-[#125EAB]">
                {selected.inlet.toFixed(2)} / {selected.outlet.toFixed(2)} L/min
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Flow Imbalance</span>
              <span className="font-mono font-bold text-[#B45309]">
                {selected.imbalance.toFixed(2)} L/min
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Active Incidents</span>
              <span className="font-mono font-bold text-[#D92D20]">{selected.alertCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Last Updated</span>
              <span className="font-mono text-[#2A1D12]">{formatTimeShort(selected.updatedAt)}</span>
            </div>
          </div>

          <div className="kingdom-inset mt-4 p-3 text-[11px] text-[#2A1D12]">
            {selected.isPrototypeLinked ? (
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                <span>
                  Linked directly to the ESP32-WROOM dual-sensor prototype in LIVE mode.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  <strong>Simulated District:</strong> Separate ESP32 nodes are needed for live
                  multi-district sensing.
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-[11px] text-[#7F1D1D]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
            <span>
              Two flow sensors cannot localize exact burst coordinates inside a multi-room branch.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/SettingsPage.tsx`

```tsx
import React, { useState } from 'react';
import { ArrowRight, Radio, Save, ShieldAlert, Sliders } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { SystemSettings } from '../types/flowbalance';

export const SettingsPage: React.FC = () => {
  const { settings, saveSettings, mode, setMode, mqttStatus, openEmergencyCentre } =
    useFlowBalance();

  const [form, setForm] = useState<SystemSettings>(settings);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.buildingName.trim() || !form.deviceName.trim()) {
      setError('Facility / Kingdom name and Device ID cannot be empty.');
      return;
    }
    if (form.inletCalibrationFactor <= 0 || form.outletCalibrationFactor <= 0) {
      setError('YF-S201 calibration factors must be greater than zero.');
      return;
    }
    if (form.leakWarningThresholdLpm >= form.criticalBurstThresholdLpm) {
      setError('Leak warning threshold must be lower than critical burst threshold.');
      return;
    }
    setError(null);
    await saveSettings(form);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <form onSubmit={handleSubmit} className="kingdom-card space-y-5 p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
            <div>
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Kingdom &amp; Sensor Configuration
              </h1>
              <p className="text-xs text-[#634A32]">
                Configure facility identity, YF-S201 calibration constants, thresholds, and motion
                accessibility
              </p>
            </div>
            <Sliders className="h-4 w-4 text-[#7D5128]" />
          </div>

          {error && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Facility / Kingdom Name
              </label>
              <input
                type="text"
                value={form.buildingName}
                onChange={(e) => setForm({ ...form, buildingName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">ESP32 Device ID</label>
              <input
                type="text"
                value={form.deviceName}
                onChange={(e) => setForm({ ...form, deviceName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Inlet YF-S201 Calibration Factor{' '}
                <span className="font-mono text-[10px] text-[#125EAB]">(Configurable)</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={form.inletCalibrationFactor}
                onChange={(e) =>
                  setForm({ ...form, inletCalibrationFactor: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Outlet YF-S201 Calibration Factor{' '}
                <span className="font-mono text-[10px] text-[#125EAB]">(Configurable)</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={form.outletCalibrationFactor}
                onChange={(e) =>
                  setForm({ ...form, outletCalibrationFactor: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Leak Warning Threshold (L/min)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.leakWarningThresholdLpm}
                onChange={(e) =>
                  setForm({ ...form, leakWarningThresholdLpm: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Critical Imbalance Threshold (L/min)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.criticalBurstThresholdLpm}
                onChange={(e) =>
                  setForm({ ...form, criticalBurstThresholdLpm: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Persistence Duration (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={form.persistenceDurationSec}
                onChange={(e) =>
                  setForm({ ...form, persistenceDurationSec: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">Operating Mode</label>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('DEMO')}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold ${
                    mode === 'DEMO'
                      ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12]'
                      : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                  }`}
                >
                  DEMO MODE
                </button>
                <button
                  type="button"
                  onClick={() => setMode('LIVE')}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold ${
                    mode === 'LIVE'
                      ? 'border-[#14532D] bg-[#22C55E] text-[#052E16]'
                      : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                  }`}
                >
                  LIVE ESP32
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#D9C08C] pt-4 text-xs">
            <p className="font-bold text-[#2A1D12]">Preferences &amp; Accessibility</p>
            <label className="flex cursor-pointer items-center gap-2.5 text-[#2A1D12]">
              <input
                type="checkbox"
                checked={form.soundAlertsEnabled}
                onChange={(e) => setForm({ ...form, soundAlertsEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#7D5128]"
              />
              Enable toast &amp; visual raid notifications
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[#2A1D12]">
              <input
                type="checkbox"
                checked={form.reducedMotion}
                onChange={(e) => setForm({ ...form, reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-[#7D5128]"
              />
              Reduce village water &amp; pulse animations (Reduced Motion mode)
            </label>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-3 text-xs text-[#78350F]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              <strong>Safety Isolation Boundary:</strong> Changing thresholds in this UI does not
              override the ESP32&apos;s compiled fail-safe burst thresholds unless explicitly synced
              via validated device configuration.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={openEmergencyCentre}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#125EAB] hover:underline"
            >
              Configure Emergency Contacts &amp; Response Guides
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Settings
            </button>
          </div>
        </form>

        {/* MQTT Architecture Card */}
        <div className="kingdom-card space-y-4 p-5">
          <div className="flex items-center gap-2 border-b border-[#D9C08C] pb-3">
            <Radio className="h-4 w-4 text-[#166534]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              ESP32 MQTT Integration
            </h2>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#634A32]">Broker Mode</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {mqttStatus.enabled ? 'External MQTT' : 'Mock Simulator'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#634A32]">Endpoint</span>
              <span className="font-mono font-semibold text-[#125EAB]">{mqttStatus.brokerUrl}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#634A32]">Connection</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {mqttStatus.connected ? 'CONNECTED' : 'STANDBY'}
              </span>
            </div>
          </div>

          <div className="kingdom-inset p-3 font-mono text-[11px] text-[#2A1D12]">
            <p className="mb-1.5 text-[10px] font-bold uppercase text-[#7D5128]">
              Expected MQTT Topics
            </p>
            <p>flowbalance/device01/telemetry</p>
            <p>flowbalance/device01/status</p>
            <p>flowbalance/device01/alerts</p>
            <p>flowbalance/device01/commands</p>
          </div>

          <div className="kingdom-inset p-3 text-[11px] text-[#634A32]">
            <p className="font-bold text-[#2A1D12]">Credential Security</p>
            <p className="mt-1">
              MQTT broker usernames and passwords are never exposed in frontend code; they live
              exclusively in server <span className="font-mono font-bold text-[#2A1D12]">.env</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/ValveControlPage.tsx`

```tsx
import React from 'react';
import {
  AlertTriangle,
  Lock,
  Power,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import {
  formatDateTime,
  SimulatedTag,
  ValveCommandBadge,
} from '../components/common/StatusBadge';

export const ValveControlPage: React.FC = () => {
  const { telemetry, mode, mqttStatus, issueValveCommand, setReopenModalOpen } = useFlowBalance();

  const handleClose = async () => {
    await issueValveCommand(
      'CLOSE_COMMAND_ISSUED',
      mode === 'DEMO'
        ? 'Operator requested simulated valve closure from Defense Command Center'
        : 'Operator requested remote solenoid closure via MQTT'
    );
  };

  const handleEmergencyIsolation = async () => {
    await issueValveCommand(
      'CLOSE_COMMAND_ISSUED',
      'EMERGENCY ISOLATION requested by Kingdom Commander'
    );
  };

  const safetyRules = [
    'Never claim a valve physically closed merely because a close command was sent.',
    'Command state ("Command Sent") is separated strictly from physical verification.',
    'Because no limit switch or feedback sensor exists on the prototype, Physical State is marked NOT VERIFIED.',
    'In DEMO mode, all operations remain simulated and never touch physical ESP32 hardware.',
    'In LIVE mode, commands require an authorized MQTT hardware connection.',
    'Serious automatic isolation runs locally on the ESP32 and never depends on website animations.',
    'Manual reopening always requires confirming the physical inspection safety checklist.',
  ];

  const liveReady = mode === 'LIVE' && mqttStatus.enabled && mqttStatus.connected;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="kingdom-card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#7D5128] bg-[#4E331B] text-[#F5C542]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base font-bold text-[#2A1D12]">
                    Defense Command Center — Solenoid Valve
                  </h1>
                  {mode === 'DEMO' && <SimulatedTag />}
                </div>
                <p className="text-xs text-[#634A32]">
                  12V Normally-Closed Solenoid Valve via Relay Module (Defense Tower • Zone A)
                </p>
              </div>
            </div>
            <ValveCommandBadge command={telemetry.valve_command} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="kingdom-inset p-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#634A32]">
                Current Commanded State
              </span>
              <p className="mt-1.5 font-mono text-base font-bold text-[#2A1D12]">
                {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
                  ? 'CLOSE COMMAND SENT'
                  : telemetry.valve_command === 'OPEN'
                  ? 'OPEN COMMAND SENT'
                  : 'COMMAND FAULT'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#634A32]">
                Last command: {formatDateTime(telemetry.valve_command_timestamp)}
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#D97706] bg-[#FEF3C7] p-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                Actual Verified Physical State
              </span>
              <p className="mt-1.5 font-mono text-base font-bold text-[#78350F]">
                NOT VERIFIED
              </p>
              <p className="mt-1 text-[11px] text-[#92400E]">
                No feedback switch installed on prototype hardware — physical seal cannot be
                confirmed electronically.
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div className="kingdom-inset p-3">
              <span className="font-bold text-[#634A32]">Hardware Link Status</span>
              <p className="mt-1 font-mono font-semibold text-[#2A1D12]">
                {mode === 'DEMO'
                  ? 'SIMULATED (Hardware Blocked)'
                  : liveReady
                  ? 'AUTHORIZED MQTT CONNECTED'
                  : 'NO AUTHORIZED MQTT LINK'}
              </p>
            </div>
            <div className="kingdom-inset p-3">
              <span className="font-bold text-[#634A32]">Emergency Isolation Recommendation</span>
              <p className="mt-1 text-[#2A1D12]">
                {telemetry.system_status === 'SUSPECTED_BURST'
                  ? 'ISOLATE IMMEDIATELY & INSPECT BEFORE REOPENING'
                  : telemetry.system_status === 'POSSIBLE_LEAK'
                  ? 'Inspect joints; isolate manually if leak worsens'
                  : 'No isolation required during balanced flow'}
              </p>
            </div>
          </div>

          <div className="kingdom-inset mt-3 p-3.5 text-xs">
            <p className="font-bold text-[#2A1D12]">Reason for Current Valve State</p>
            <p className="mt-1 text-[#634A32]">{telemetry.valve_reason}</p>
          </div>

          {/* OPEN & CLOSE Controls */}
          <div className="mt-5 border-t border-[#D9C08C] pt-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              Valve Defense Controls
            </h2>
            {mode === 'DEMO' && (
              <p className="mt-1 text-[11px] font-semibold text-[#6D28D9]">
                DEMO MODE: Controls below simulate valve state transitions only and never operate
                real hardware.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm transition hover:bg-[#ffd666]"
              >
                <Lock className="h-4 w-4" />
                CLOSE Valve (Isolate)
              </button>

              <button
                type="button"
                onClick={() => setReopenModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#14532D] bg-[#166534] px-4 py-2.5 font-display text-xs font-bold text-white shadow-game-sm transition hover:bg-[#15803D]"
              >
                <Unlock className="h-4 w-4" />
                OPEN Valve (Safety Check)
              </button>

              <button
                type="button"
                onClick={handleEmergencyIsolation}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#7F1D1D] bg-[#D92D20] px-4 py-2.5 font-display text-xs font-bold text-white shadow-game-sm transition hover:bg-[#B91C1C]"
              >
                <Power className="h-4 w-4" />
                Emergency Isolation
              </button>
            </div>
          </div>
        </div>

        {/* Safety Rules */}
        <div className="kingdom-card p-5">
          <div className="flex items-center gap-2 border-b border-[#D9C08C] pb-3">
            <ShieldAlert className="h-4 w-4 text-[#B91C1C]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              Defense Safety Rules
            </h2>
          </div>

          <ul className="mt-3 space-y-2.5 text-xs text-[#2A1D12]">
            {safetyRules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-3 text-[11px] text-[#78350F]">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Always verify downstream tap flow physically stops after any closure command, and
                use the mechanical shut-off valve if water keeps flowing.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## `src/pages/WaterAnalyticsPage.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import { BarChart3, Droplets, Info, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { formatDateTime, formatTimeShort, SimulatedTag, SystemStatusBadge } from '../components/common/StatusBadge';

type AnalyticsFilter = 'session_5m' | 'session_30m' | 'all_session';

export const WaterAnalyticsPage: React.FC = () => {
  const { telemetry, history, lossEvents } = useFlowBalance();
  const [filter, setFilter] = useState<AnalyticsFilter>('session_5m');

  const filteredFrames = useMemo(() => {
    const now = Date.now();
    if (filter === 'session_5m') {
      return history.filter((f) => now - Date.parse(f.timestamp) <= 5 * 60 * 1000);
    }
    if (filter === 'session_30m') {
      return history.filter((f) => now - Date.parse(f.timestamp) <= 30 * 60 * 1000);
    }
    return history;
  }, [history, filter]);

  const flowLineData = useMemo(
    () =>
      filteredFrames.slice(-60).map((f) => ({
        time: formatTimeShort(f.timestamp),
        inlet: f.inlet_flow,
        outlet: f.outlet_flow,
        imbalance: f.flow_difference,
        cumulativeLoss: f.estimated_water_loss,
      })),
    [filteredFrames]
  );

  const barData = useMemo(() => {
    const slice = filteredFrames.slice(-60);
    const buckets: { slot: string; avgImbalanceLpm: number; avgLossRateLpm: number }[] = [];
    const chunkSize = Math.max(1, Math.ceil(slice.length / 8));
    for (let i = 0; i < slice.length; i += chunkSize) {
      const chunk = slice.slice(i, i + chunkSize);
      const avgImb =
        chunk.reduce((acc, cur) => acc + cur.flow_difference, 0) / Math.max(1, chunk.length);
      const avgLoss =
        chunk.reduce((acc, cur) => acc + cur.water_loss_rate, 0) / Math.max(1, chunk.length);
      buckets.push({
        slot: formatTimeShort(chunk[0].timestamp),
        avgImbalanceLpm: Number(avgImb.toFixed(2)),
        avgLossRateLpm: Number(avgLoss.toFixed(2)),
      });
    }
    return buckets;
  }, [filteredFrames]);

  return (
    <div className="space-y-5">
      {/* Methodology Banner */}
      <div className="kingdom-card p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#125EAB]" />
            <div className="text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-[#2A1D12]">
                  Kingdom Resource Analytics &amp; Conservation Estimates
                </h1>
                {telemetry.simulated && <SimulatedTag />}
              </div>
              <p className="mt-1 text-[#634A32]">
                Loss Rate ={' '}
                <span className="font-mono font-bold text-[#2A1D12]">
                  max(0, inlet_flow − outlet_flow)
                </span>
                . Cumulative unaccounted water integrates positive flow imbalance over time and is
                an <strong>estimate</strong>, not a verified direct leak meter.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] p-1">
            {(
              [
                { id: 'session_5m', label: 'Last 5m' },
                { id: 'session_30m', label: 'Last 30m' },
                { id: 'all_session', label: 'Session' },
              ] as { id: AnalyticsFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                  filter === opt.id
                    ? 'bg-[#4E331B] font-bold text-[#F5C542]'
                    : 'text-[#2A1D12] hover:bg-[#FBF3DF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Game-Inspired Resource Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#125EAB]">WATER</span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#2A1D12]">
            {telemetry.total_monitored_volume.toFixed(1)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Total monitored water volume</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#166534]">
              CONSERVATION
            </span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#166534]">
            {telemetry.estimated_water_saved.toFixed(2)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Estimated water conserved (post-isolation)</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#B45309]">LOSSES</span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
            {telemetry.estimated_water_loss.toFixed(2)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Estimated unaccounted water</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#7D5128]">
              PIPELINE HEALTH
            </span>
          </div>
          <div className="mt-2.5">
            <SystemStatusBadge status={telemetry.system_status} size="md" />
          </div>
          <p className="mt-2 text-[11px] text-[#634A32]">Overall monitoring condition</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="kingdom-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                Inlet vs Outlet Flow &amp; Cumulative Unaccounted Volume
              </h2>
              <p className="text-[11px] text-[#634A32]">
                Continuous dual-sensor readings (L/min) and cumulative loss (L)
              </p>
            </div>
            <Droplets className="h-4 w-4 text-[#125EAB]" />
          </div>

          <div className="h-64 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flowLineData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} />
                <YAxis tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FBF3DF',
                    borderColor: '#7D5128',
                    color: '#2A1D12',
                    fontSize: '11px',
                    borderRadius: '10px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="inlet"
                  name="Inlet (L/min)"
                  stroke="#125EAB"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="outlet"
                  name="Outlet (L/min)"
                  stroke="#166534"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeLoss"
                  name="Est. Cumulative Loss (L)"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kingdom-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                Flow Imbalance Over Time
              </h2>
              <p className="text-[11px] text-[#634A32]">
                Interval averages across {filteredFrames.length} recorded frames
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#B45309]" />
          </div>

          <div className="h-64 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="slot" tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} />
                <YAxis tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FBF3DF',
                    borderColor: '#7D5128',
                    color: '#2A1D12',
                    fontSize: '11px',
                    borderRadius: '10px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="avgLossRateLpm"
                  name="Positive Loss Rate (L/min)"
                  fill="#D97706"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="avgImbalanceLpm"
                  name="Net Imbalance (L/min)"
                  fill="#125EAB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monitoring & Conservation History */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Session &amp; Sample Event History
            </h2>
            <p className="text-xs text-[#634A32]">
              Daily/weekly monitoring history expands as real ESP32 telemetry persists over time
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#166534]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Estimated values never fabricated as measured totals
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {lossEvents.map((ev) => (
            <div key={ev.id} className="kingdom-inset flex items-center justify-between p-3.5 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#2A1D12]">{ev.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      ev.eventType === 'SUSPECTED_BURST'
                        ? 'bg-[#D92D20] text-white'
                        : 'bg-[#F59E0B] text-[#2A1D12]'
                    }`}
                  >
                    {ev.eventType.replace(/_/g, ' ')}
                  </span>
                  {ev.simulated && <SimulatedTag />}
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#634A32]">
                  {formatDateTime(ev.timestamp)} • Peak: {ev.peakImbalanceLpm.toFixed(1)} L/min
                </p>
              </div>
              <div className="text-right font-mono">
                <p className="font-bold text-[#B45309]">-{ev.estimatedLossLitres.toFixed(2)} L</p>
                <p className="text-[11px] font-bold text-[#166534]">
                  {ev.estimatedSavedLitres > 0
                    ? `+${ev.estimatedSavedLitres.toFixed(1)} L saved`
                    : 'No isolation'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

---

## `src/services/clientMockEngine.ts`

```ts
import {
  DemoScenario,
  FaultTarget,
  SensorHealthStatus,
  SystemStatus,
  TelemetryFrame,
  ValveCommandState,
} from '../types/flowbalance';

function jitter(base: number, magnitude = 0.08): number {
  const delta = (Math.random() - 0.5) * 2 * magnitude;
  return Math.max(0, Number((base + delta).toFixed(2)));
}

/**
 * Browser-side fallback telemetry simulator.
 * Used only when the Node/Express backend is not running so that judges
 * can still demonstrate FlowBalance seamlessly from a static build.
 */
export class ClientMockEngine {
  private scenario: DemoScenario = 'NORMAL';
  private faultTarget: FaultTarget = 'outlet';
  private valveCommand: ValveCommandState = 'OPEN';
  private valveCommandTimestamp: string = new Date().toISOString();
  private valveReason = 'Normal pipeline operation';
  private cumulativeLossLitres = 0.18;
  private totalMonitoredLitres = 142.5;
  private estimatedSavedLitres = 0;
  private burstTicks = 0;
  private lastTickMs = Date.now();
  private lastValidTimestamp = new Date().toISOString();

  reset() {
    this.scenario = 'NORMAL';
    this.faultTarget = 'outlet';
    this.valveCommand = 'OPEN';
    this.valveCommandTimestamp = new Date().toISOString();
    this.valveReason = 'Normal pipeline operation';
    this.cumulativeLossLitres = 0.18;
    this.totalMonitoredLitres = 142.5;
    this.estimatedSavedLitres = 0;
    this.burstTicks = 0;
    this.lastTickMs = Date.now();
    this.lastValidTimestamp = new Date().toISOString();
  }

  setScenario(scenario: DemoScenario, faultTarget: FaultTarget = 'outlet') {
    this.scenario = scenario;
    this.faultTarget = faultTarget;
    const now = new Date().toISOString();
    if (scenario === 'SUSPECTED_BURST') {
      this.valveCommand = 'CLOSE_COMMAND_ISSUED';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Local ESP32 autonomous shut-off: large persistent flow imbalance (15.0 vs 2.0 L/min)';
      this.burstTicks = 0;
    } else if (scenario === 'NORMAL') {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Normal balanced flow resumed';
    } else if (scenario === 'POSSIBLE_LEAK') {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Monitoring persistent minor imbalance (possible leak)';
    } else if (scenario === 'SENSOR_FAULT') {
      this.valveCommand = 'OPEN';
      this.valveCommandTimestamp = now;
      this.valveReason = 'Sensor integrity warning — detection confidence reduced';
    }
  }

  issueManualValveCommand(command: ValveCommandState, reason: string) {
    this.valveCommand = command;
    this.valveCommandTimestamp = new Date().toISOString();
    this.valveReason = reason;
  }

  nextFrame(): TelemetryFrame {
    const nowMs = Date.now();
    const dtMinutes = Math.max(0.01, (nowMs - this.lastTickMs) / 60000);
    this.lastTickMs = nowMs;

    if (this.scenario === 'WIFI_DISCONNECTED') {
      return {
        device_id: 'FLOWBALANCE_01',
        timestamp: this.lastValidTimestamp,
        inlet_flow: 10.0,
        outlet_flow: 9.8,
        flow_difference: 0.2,
        water_loss_rate: 0.2,
        estimated_water_loss: Number(this.cumulativeLossLitres.toFixed(3)),
        total_monitored_volume: Number(this.totalMonitoredLitres.toFixed(2)),
        estimated_water_saved: Number(this.estimatedSavedLitres.toFixed(2)),
        system_status: 'COMM_FAILURE',
        valve_command: this.valveCommand,
        valve_command_timestamp: this.valveCommandTimestamp,
        valve_reason: this.valveReason,
        physical_valve_verified: false,
        sensor_inlet_status: 'OK',
        sensor_outlet_status: 'OK',
        simulated: true,
        stale: true,
      };
    }

    let inlet = 10.0;
    let outlet = 9.8;
    let systemStatus: SystemStatus = 'NORMAL';
    let inletStatus: SensorHealthStatus = 'OK';
    let outletStatus: SensorHealthStatus = 'OK';

    if (this.scenario === 'NORMAL') {
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED') {
        inlet = 0;
        outlet = 0;
      } else {
        inlet = jitter(10.0, 0.1);
        outlet = jitter(9.8, 0.1);
      }
      systemStatus = 'NORMAL';
    } else if (this.scenario === 'POSSIBLE_LEAK') {
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED') {
        inlet = 0;
        outlet = 0;
        this.estimatedSavedLitres += 3.0 * dtMinutes;
      } else {
        inlet = jitter(10.0, 0.12);
        outlet = jitter(7.0, 0.15);
      }
      systemStatus = 'POSSIBLE_LEAK';
    } else if (this.scenario === 'SUSPECTED_BURST') {
      this.burstTicks += 1;
      if (this.valveCommand === 'CLOSE_COMMAND_ISSUED' && this.burstTicks > 4) {
        inlet = 0;
        outlet = 0;
        this.estimatedSavedLitres += 13.0 * dtMinutes;
      } else {
        inlet = jitter(15.0, 0.15);
        outlet = jitter(2.0, 0.15);
      }
      systemStatus = 'SUSPECTED_BURST';
    } else if (this.scenario === 'SENSOR_FAULT') {
      systemStatus = 'SENSOR_FAULT';
      if (this.faultTarget === 'inlet') {
        inlet = 0;
        outlet = jitter(9.6, 0.1);
        inletStatus = 'DISCONNECTED';
      } else if (this.faultTarget === 'both') {
        inlet = jitter(2.1, 1.5);
        outlet = jitter(14.4, 2.0);
        inletStatus = 'INCONSISTENT';
        outletStatus = 'INCONSISTENT';
      } else {
        inlet = jitter(10.0, 0.1);
        outlet = 0;
        outletStatus = 'DISCONNECTED';
      }
    }

    const flowDiff = Number((inlet - outlet).toFixed(2));
    const lossRate = systemStatus === 'SENSOR_FAULT' ? 0 : Number(Math.max(0, inlet - outlet).toFixed(2));
    this.cumulativeLossLitres += lossRate * dtMinutes;
    this.totalMonitoredLitres += inlet * dtMinutes;
    this.lastValidTimestamp = new Date().toISOString();

    return {
      device_id: 'FLOWBALANCE_01',
      timestamp: this.lastValidTimestamp,
      inlet_flow: inlet,
      outlet_flow: outlet,
      flow_difference: flowDiff,
      water_loss_rate: lossRate,
      estimated_water_loss: Number(this.cumulativeLossLitres.toFixed(3)),
      total_monitored_volume: Number(this.totalMonitoredLitres.toFixed(2)),
      estimated_water_saved: Number(this.estimatedSavedLitres.toFixed(2)),
      system_status: systemStatus,
      valve_command: this.valveCommand,
      valve_command_timestamp: this.valveCommandTimestamp,
      valve_reason: this.valveReason,
      physical_valve_verified: false,
      sensor_inlet_status: inletStatus,
      sensor_outlet_status: outletStatus,
      simulated: true,
      stale: false,
    };
  }
}
```

---

## `src/services/notificationService.ts`

```ts
/**
 * Browser & PWA OS Notification + Alert Chime Service.
 * Sends real system notifications via Service Worker when a leak or burst is detected.
 */

export type NotificationPermState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationPermState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function registerServiceWorker(onOpenAlerts?: () => void) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('[PWA] Service Worker registration failed:', err);
    });
  });

  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'OPEN_ALERTS_TAB') {
      onOpenAlerts?.();
    }
  });
}

export function playAlertChime(critical = false) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = critical ? 'square' : 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(critical ? 880 : 660, now);
    osc.frequency.setValueAtTime(critical ? 660 : 880, now + 0.14);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.start(now);
    osc.stop(now + 0.36);
  } catch {
    // Ignore autoplay restriction before user gesture
  }
}

export async function sendLeakSystemNotification(params: {
  title: string;
  body: string;
  tag: string;
  critical?: boolean;
  soundEnabled?: boolean;
}) {
  if (params.soundEnabled) {
    playAlertChime(params.critical);
  }

  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const options: NotificationOptions & { vibrate?: number[] } = {
    body: params.body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: params.tag,
    requireInteraction: Boolean(params.critical),
    vibrate: params.critical ? [300, 100, 300, 100, 300] : [200, 100, 200],
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(params.title, options);
        return true;
      }
    }
    new Notification(params.title, options);
    return true;
  } catch {
    return false;
  }
}
```

---

## `src/types/flowbalance.ts`

```ts
export type SystemStatus =
  | 'NORMAL'
  | 'POSSIBLE_LEAK'
  | 'SUSPECTED_BURST'
  | 'SENSOR_FAULT'
  | 'COMM_FAILURE';

export type ValveCommandState = 'OPEN' | 'CLOSE_COMMAND_ISSUED' | 'FAULT';

export type SensorHealthStatus = 'OK' | 'FAULT' | 'DISCONNECTED' | 'INCONSISTENT';

export type OperatingMode = 'DEMO' | 'LIVE';

export type DemoScenario =
  | 'NORMAL'
  | 'POSSIBLE_LEAK'
  | 'SUSPECTED_BURST'
  | 'SENSOR_FAULT'
  | 'WIFI_DISCONNECTED';

export type FaultTarget = 'inlet' | 'outlet' | 'both';

export type NavSection =
  | 'overview'
  | 'monitoring'
  | 'zones'
  | 'alerts'
  | 'analytics'
  | 'valve'
  | 'maintenance'
  | 'battlelog'
  | 'achievements'
  | 'settings';

export type VillageBuildingId =
  | 'town-hall'
  | 'water-collector'
  | 'distribution-collector'
  | 'water-storage'
  | 'watchtower'
  | 'defense-tower'
  | 'builder-hut'
  | 'pipeline-walls'
  | 'pipeline-zones';

export interface TelemetryFrame {
  device_id: string;
  timestamp: string;
  inlet_flow: number;
  outlet_flow: number;
  flow_difference: number;
  water_loss_rate: number;
  estimated_water_loss: number;
  total_monitored_volume: number;
  estimated_water_saved: number;
  system_status: SystemStatus;
  valve_command: ValveCommandState;
  valve_command_timestamp: string;
  valve_reason: string;
  physical_valve_verified: boolean;
  sensor_inlet_status: SensorHealthStatus;
  sensor_outlet_status: SensorHealthStatus;
  simulated: boolean;
  stale: boolean;
}

export type AlertCategory =
  | 'POSSIBLE_LEAK'
  | 'SUSPECTED_BURST'
  | 'AUTO_VALVE_SHUTOFF'
  | 'SENSOR_DISCONNECTION'
  | 'ABNORMAL_FLOW'
  | 'COMMUNICATION_LOSS'
  | 'VALVE_COMMAND_FAILURE';

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface AlertIncident {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  timestamp: string;
  updatedAt?: string;
  section: string;
  inlet_flow: number;
  outlet_flow: number;
  flow_imbalance: number;
  estimated_water_loss: number;
  recommended_action: string;
  status: AlertStatus;
  simulated: boolean;
}

export interface BattleLogEntry {
  id: string;
  timestamp: string;
  resolvedAt?: string;
  raidType: AlertCategory;
  severity: AlertSeverity;
  zoneName: string;
  inletFlow: number;
  outletFlow: number;
  estimatedLossBeforeIsolation: number;
  estimatedSavedAfterIsolation: number | null;
  resolutionStatus: 'RAID ACTIVE' | 'ACKNOWLEDGED' | 'SUCCESSFUL DEFENSE';
  simulated: boolean;
  summary: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'DEFENSE' | 'DETECTION' | 'MAINTENANCE' | 'CONSERVATION';
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  simulatedBasis: boolean;
}

export interface EmergencyContact {
  id: string;
  role: string;
  name: string;
  phone: string;
  email: string;
  priority: 'PRIMARY' | 'SECONDARY';
}

export interface SystemSettings {
  buildingName: string;
  deviceName: string;
  inletCalibrationFactor: number;
  outletCalibrationFactor: number;
  leakWarningThresholdLpm: number;
  criticalBurstThresholdLpm: number;
  persistenceDurationSec: number;
  autoShutOffEnabled: boolean;
  autoShutOffLeakLitres: number;
  soundAlertsEnabled: boolean;
  desktopNotificationsEnabled: boolean;
  reducedMotion: boolean;
}

export interface MqttStatus {
  enabled: boolean;
  connected: boolean;
  brokerUrl: string;
  error: string | null;
  topics?: {
    telemetry: string;
    status: string;
    alerts: string;
    commands: string;
  };
}

export interface LossEventRecord {
  id: string;
  timestamp: string;
  eventType: 'POSSIBLE_LEAK' | 'SUSPECTED_BURST';
  durationLabel: string;
  peakImbalanceLpm: number;
  estimatedLossLitres: number;
  estimatedSavedLitres: number;
  isolatedAutomatically: boolean;
  simulated: boolean;
}

export interface MaintenanceLogEntry {
  id: string;
  timestamp: string;
  technician: string;
  component: string;
  action: string;
  notes: string;
}

export interface ZoneInfo {
  id: string;
  code: string;
  name: string;
  districtTitle: string;
  description: string;
  isPrototypeLinked: boolean;
  simulatedOnly: boolean;
  baseInletLpm: number;
  baseOutletLpm: number;
  valveLabel: string;
}

export interface EmergencyGuide {
  id: string;
  code: string;
  title: string;
  severity: 'WARNING' | 'CRITICAL' | 'INFO';
  relatedStatuses: SystemStatus[];
  whatHappened: string;
  whatSystemKnows: string;
  whatSystemCannotConfirm: string;
  immediateActions: string[];
  whoToContact: string;
  whenProfessionalRequired: string;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'critical';
}
```

---

## `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kingdom: {
          turf: '#4C8B32',
          turfDark: '#2E581E',
          turfLight: '#73B84D',
          wood: '#4E331B',
          woodDark: '#311E0E',
          woodBorder: '#7D5128',
          parchment: '#FBF3DF',
          parchmentMid: '#EFE0BC',
          parchmentDark: '#D9C08C',
          stone: '#6D7682',
          gold: '#F5C542',
          goldDark: '#C98F1B',
          water: '#2997FF',
          waterDeep: '#125EAB',
          crimson: '#D92D20',
          elixir: '#8B5CF6',
          ink: '#2A1D12',
          inkMuted: '#634A32',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Fredoka', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        game: '0 4px 0 rgba(49, 30, 14, 0.45), 0 10px 24px rgba(15, 25, 10, 0.25)',
        'game-sm': '0 2px 0 rgba(49, 30, 14, 0.4)',
      },
    },
  },
  plugins: [],
};
```

---

## `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

---

## `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
    },
  },
});
```

