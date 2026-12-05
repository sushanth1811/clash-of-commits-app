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
