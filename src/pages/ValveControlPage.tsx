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

  const liveReady =
    mode === 'LIVE' &&
    ((mqttStatus.enabled && mqttStatus.connected) || (!telemetry.simulated && !telemetry.stale));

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
