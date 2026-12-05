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
