import React from 'react';
import {
  Activity,
  AlertTriangle,
  Droplets,
  Flame,
  RotateCcw,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { DemoScenario, FaultTarget } from '../../types/flowbalance';

export const DemoControlBar: React.FC = () => {
  const { mode, demoScenario, faultTarget, triggerDemoScenario, resetDemo } = useFlowBalance();

  if (mode !== 'DEMO') return null;

  const scenarios: {
    id: DemoScenario;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
    activeClass: string;
  }[] = [
    {
      id: 'NORMAL',
      label: 'Peaceful Flow',
      sub: '10.0 / 9.8',
      icon: Droplets,
      activeClass: 'border-[#166534] bg-[#22C55E] text-[#052E16]',
    },
    {
      id: 'POSSIBLE_LEAK',
      label: 'Leak Raid',
      sub: '10.0 / 7.0',
      icon: AlertTriangle,
      activeClass: 'border-[#92400E] bg-[#F5C542] text-[#2A1D12]',
    },
    {
      id: 'SUSPECTED_BURST',
      label: 'Burst Raid!',
      sub: '15.0 / 2.0',
      icon: Flame,
      activeClass: 'border-[#7F1D1D] bg-[#D92D20] text-white',
    },
    {
      id: 'SENSOR_FAULT',
      label: 'Sensor Fault',
      sub: 'Tower Damaged',
      icon: Wrench,
      activeClass: 'border-[#78350F] bg-[#F59E0B] text-[#2A1D12]',
    },
    {
      id: 'WIFI_DISCONNECTED',
      label: 'Wi-Fi Lost',
      sub: 'ESP32 Guard On',
      icon: WifiOff,
      activeClass: 'border-slate-700 bg-slate-700 text-white',
    },
  ];

  return (
    <div className="border-b-2 border-[#7D5128] bg-[#EFE0BC] px-4 py-2.5 text-[#2A1D12] lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            <Activity className="h-3 w-3" />
            Demo Raid Simulator
          </span>
          <span className="hidden text-xs font-medium text-[#634A32] xl:inline">
            Simulated telemetry only — never operates physical ESP32 hardware
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {scenarios.map((s) => {
            const Icon = s.icon;
            const active = demoScenario === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => triggerDemoScenario(s.id, faultTarget)}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-left transition ${
                  active
                    ? `${s.activeClass} font-bold shadow-game-sm`
                    : 'border-[#C9A86A] bg-[#FBF3DF] text-[#2A1D12] hover:border-[#7D5128]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-semibold leading-none">{s.label}</span>
                <span className="hidden font-mono text-[10px] opacity-80 sm:inline">{s.sub}</span>
              </button>
            );
          })}

          {demoScenario === 'SENSOR_FAULT' && (
            <select
              aria-label="Fault sensor channel"
              value={faultTarget}
              onChange={(e) => triggerDemoScenario('SENSOR_FAULT', e.target.value as FaultTarget)}
              className="rounded-xl border-2 border-[#7D5128] bg-[#FBF3DF] px-2 py-1 font-mono text-[11px] font-semibold text-[#2A1D12] focus:outline-none"
            >
              <option value="outlet">Outlet Disconnected</option>
              <option value="inlet">Inlet Disconnected</option>
              <option value="both">Both Inconsistent</option>
            </select>
          )}

          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-2.5 py-1 text-[11px] font-bold text-[#F5C542] transition hover:bg-[#3B2411]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
