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
