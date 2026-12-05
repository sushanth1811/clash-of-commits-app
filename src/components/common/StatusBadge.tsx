import React from 'react';
import { SystemStatus, ValveCommandState } from '../../types/flowbalance';

export const SystemStatusBadge: React.FC<{ status: SystemStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  const styles: Record<SystemStatus, { bg: string; text: string; dot: string; label: string }> = {
    NORMAL: {
      bg: 'bg-[#166534] border-[#4ADE80]',
      text: 'text-white',
      dot: 'bg-[#4ADE80]',
      label: 'PEACEFUL • NORMAL',
    },
    POSSIBLE_LEAK: {
      bg: 'bg-[#D97706] border-[#FDE68A]',
      text: 'text-white',
      dot: 'bg-[#FEF08A] animate-pulse',
      label: 'RAID WARN • LEAK',
    },
    SUSPECTED_BURST: {
      bg: 'bg-[#B91C1C] border-[#FCA5A5]',
      text: 'text-white',
      dot: 'bg-white animate-ping',
      label: 'BURST RAID!',
    },
    SENSOR_FAULT: {
      bg: 'bg-[#92400E] border-[#F5C542]',
      text: 'text-[#FEF3C7]',
      dot: 'bg-[#F5C542]',
      label: 'SENSOR FAULT',
    },
    COMM_FAILURE: {
      bg: 'bg-[#334155] border-[#94A3B8]',
      text: 'text-slate-100',
      dot: 'bg-slate-300',
      label: 'LINK OFFLINE',
    },
  };

  const s = styles[status];
  const pad = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 font-mono font-bold tracking-wider shadow-sm ${s.bg} ${s.text} ${pad}`}
    >
      <span className="relative flex h-2 w-2">
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  );
};

export const ValveCommandBadge: React.FC<{ command: ValveCommandState }> = ({ command }) => {
  if (command === 'OPEN') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4ADE80] bg-[#166534] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
        CMD: OPEN
      </span>
    );
  }
  if (command === 'CLOSE_COMMAND_ISSUED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FCA5A5] bg-[#B91C1C] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
        CLOSE CMD ISSUED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542] bg-[#92400E] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FEF3C7]">
      VALVE FAULT
    </span>
  );
};

export const SimulatedTag: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center rounded-full border border-[#C4B5FD] bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white ${className}`}
  >
    SIMULATED
  </span>
);

export function formatTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--:--';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return 'Unknown';
  }
}
