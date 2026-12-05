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
