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
