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
