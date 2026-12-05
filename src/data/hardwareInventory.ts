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
