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

    // ------------------------------------------------------------------
    // TEST 17: Direct Wi-Fi ESP32 HTTP Sync endpoint (/api/esp32/sync)
    // ------------------------------------------------------------------
    {
      const unauth = await fetch(`${ctx.baseUrl}/api/esp32/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_id: 'FLOWBALANCE_01', inlet_flow: 5, outlet_flow: 5 }),
      });
      assert.equal(unauth.status, 401);

      const loginAdmin = await fetch(`${ctx.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'admin01', password: 'StrongPassword123!' }),
      }).then((r) => r.json());

      const sync1 = await fetch(`${ctx.baseUrl}/api/esp32/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-device-key': 'flowbalance-esp32-key-01',
        },
        body: JSON.stringify({
          device_id: 'FLOWBALANCE_03',
          seq: 1,
          use_server_time: true,
          inlet_flow: 8.5,
          outlet_flow: 8.4,
          sensor_inlet_status: 'OK',
          sensor_outlet_status: 'OK',
        }),
      });
      assert.equal(sync1.status, 201);
      const syncJson = await sync1.json();
      assert.equal(syncJson.accepted, true);
      assert.equal(syncJson.telemetry.inlet_flow, 8.5);
      console.log('PASS [17] Direct Wi-Fi ESP32 HTTP sync endpoint verified');
    }

    console.log('\nALL_17_BACKEND_TESTS_PASSED');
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
