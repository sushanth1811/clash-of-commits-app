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
