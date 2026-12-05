import React from 'react';
import {
  Activity,
  Award,
  Castle,
  Droplets,
  Hammer,
  Shield,
  Swords,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { IsometricVillage } from '../components/village/IsometricVillage';
import {
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';
import { VillageBuildingId } from '../types/flowbalance';

export const OverviewPage: React.FC = () => {
  const {
    telemetry,
    setSelectedBuilding,
    setActiveNav,
    townHallLevel,
    kingdomXp,
    mode,
  } = useFlowBalance();

  const quickBuildings: {
    id: VillageBuildingId;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'town-hall', label: `Town Hall (Lv.${townHallLevel})`, sub: 'Facility Command', icon: Castle },
    {
      id: 'water-collector',
      label: 'Water Collector',
      sub:
        telemetry.sensor_inlet_status === 'DISCONNECTED'
          ? 'Unavailable'
          : `${telemetry.inlet_flow.toFixed(1)} L/m`,
      icon: Droplets,
    },
    {
      id: 'distribution-collector',
      label: 'Dist. Collector',
      sub:
        telemetry.sensor_outlet_status === 'DISCONNECTED'
          ? 'Unavailable'
          : `${telemetry.outlet_flow.toFixed(1)} L/m`,
      icon: Activity,
    },
    {
      id: 'defense-tower',
      label: 'Defense Tower',
      sub: telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CMD: Close' : 'CMD: Open',
      icon: Shield,
    },
    { id: 'watchtower', label: 'Watchtower', sub: telemetry.system_status.replace(/_/g, ' '), icon: Swords },
    { id: 'builder-hut', label: 'Builder Hut', sub: 'Workshop & Repair', icon: Hammer },
  ];

  return (
    <div className="space-y-5">
      {/* Main Isometric Village Centerpiece */}
      <IsometricVillage />

      {/* Quick Building Inspector Bar */}
      <div className="kingdom-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Kingdom Structures &amp; Live Component Telemetry
            </h2>
            <SystemStatusBadge status={telemetry.system_status} />
            <ValveCommandBadge command={telemetry.valve_command} />
            {telemetry.simulated && <SimulatedTag />}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveNav('achievements')}
              className="inline-flex items-center gap-1 rounded-full border border-[#C98F1B] bg-[#EFE0BC] px-3 py-1 font-mono text-[11px] font-bold text-[#2A1D12] hover:bg-[#F5C542]"
            >
              <Award className="h-3.5 w-3.5 text-[#B45309]" />
              {kingdomXp} XP
            </button>
            <span className="font-mono text-[11px] font-semibold text-[#634A32]">
              Mode: {mode}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickBuildings.map((b) => {
            const Icon = b.icon;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBuilding(b.id)}
                className="flex flex-col items-start rounded-xl border-2 border-[#D9C08C] bg-[#EFE0BC]/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-[#7D5128] hover:bg-[#EFE0BC]"
              >
                <div className="flex items-center gap-1.5 text-[#7D5128]">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-display text-xs font-bold text-[#2A1D12]">{b.label}</span>
                </div>
                <span className="mt-1 font-mono text-[11px] font-semibold text-[#634A32]">
                  {b.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hackathon Guided Walkthrough Strip */}
      <div className="kingdom-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-2.5">
          <h2 className="font-display text-sm font-bold text-[#2A1D12]">
            Guided Hackathon Demonstration Flow
          </h2>
          <span className="text-[11px] font-medium text-[#634A32]">
            Use the Demo Raid Simulator bar above to step through every state without physical hardware
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#166534]">STEP 1–2 • DETECT</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Start in Peaceful Flow, then trigger <strong>Leak Raid</strong> to watch Zone A alert.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#B45309]">STEP 3–4 • INSPECT</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Click Watchtower or open <strong>Raid Alerts</strong> to inspect inlet/outlet readings.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#B91C1C]">STEP 5–7 • DEFEND</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Open <strong>Defense Command</strong> to test simulated isolation vs <em>NOT VERIFIED</em> status.
            </p>
          </div>
          <div className="kingdom-inset p-2.5">
            <span className="font-mono text-[10px] font-bold text-[#125EAB]">STEP 8 • RECORD</span>
            <p className="mt-0.5 text-[#2A1D12]">
              Resolve the raid and check <strong>Battle Log</strong> &amp; <strong>Resource Analytics</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
