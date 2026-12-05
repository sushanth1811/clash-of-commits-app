import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, MapPin, ShieldAlert } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { PIPELINE_ZONES } from '../data/hardwareInventory';
import {
  formatTimeShort,
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';

export const PipelineZonesPage: React.FC = () => {
  const { telemetry, alerts, mode } = useFlowBalance();
  const [selectedZoneId, setSelectedZoneId] = useState<string>('zone-a');

  const zones = PIPELINE_ZONES.map((zone) => {
    if (zone.isPrototypeLinked) {
      return {
        ...zone,
        status: telemetry.system_status,
        inlet: telemetry.inlet_flow,
        outlet: telemetry.outlet_flow,
        imbalance: telemetry.flow_difference,
        valve: telemetry.valve_command,
        updatedAt: telemetry.timestamp,
        alertCount: alerts.filter((a) => a.status === 'ACTIVE').length,
        sensorsConnected:
          (telemetry.sensor_inlet_status === 'OK' ? 1 : 0) +
          (telemetry.sensor_outlet_status === 'OK' ? 1 : 0),
        isSimulatedDisplay: telemetry.simulated || mode === 'DEMO',
      };
    }

    return {
      ...zone,
      status: 'NORMAL' as const,
      inlet: zone.baseInletLpm,
      outlet: zone.baseOutletLpm,
      imbalance: Number((zone.baseInletLpm - zone.baseOutletLpm).toFixed(2)),
      valve: 'OPEN' as const,
      updatedAt: telemetry.timestamp,
      alertCount: 0,
      sensorsConnected: 0,
      isSimulatedDisplay: true,
    };
  });

  const selected = zones.find((z) => z.id === selectedZoneId) || zones[0];

  return (
    <div className="space-y-5">
      {/* Scope & Localization Honesty Banner */}
      <div className="kingdom-card border-[#C98F1B] bg-[#FEF3C7] p-4 text-[#2A1D12]">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div className="space-y-1 text-xs">
            <h1 className="font-display font-bold">
              Village Districts &amp; Single-Sensor-Pair Scope
            </h1>
            <p className="text-[#634A32]">
              The physical prototype has one inlet/outlet YF-S201 sensor pair assigned to{' '}
              <strong className="text-[#2A1D12]">Zone A: Kitchen Keep</strong>. Districts B, C, and
              D are explicitly tagged <span className="font-mono font-bold text-[#6D28D9]">SIMULATED</span>.
              One sensor pair cannot pinpoint exact physical burst rooms without dedicated branch
              ESP32 sensor nodes.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Village District Map */}
        <div className="kingdom-card p-4 sm:p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                Pipeline Kingdom Districts
              </h2>
              <p className="text-xs text-[#634A32]">
                Select any village district to inspect sensor status, flows, and active raids
              </p>
            </div>
            <MapPin className="h-4 w-4 text-[#7D5128]" />
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border-2 border-[#48872C] bg-gradient-to-br from-[#6AB846] to-[#4A8B2E] p-4 sm:grid-cols-2">
            {zones.map((z) => {
              const isSelected = z.id === selected.id;
              const isCritical = z.status === 'SUSPECTED_BURST';
              const isWarn = z.status === 'POSSIBLE_LEAK' || z.status === 'SENSOR_FAULT';

              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left shadow-game-sm transition ${
                    isSelected
                      ? 'border-[#F5C542] bg-[#FBF3DF] ring-2 ring-[#F5C542]'
                      : isCritical
                      ? 'border-[#D92D20] bg-[#FEE2E2]'
                      : isWarn
                      ? 'border-[#D97706] bg-[#FEF3C7]'
                      : 'border-[#7D5128] bg-[#FBF3DF]/95 hover:bg-[#FBF3DF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-[#7D5128]">
                          {z.code}
                        </span>
                        {z.isPrototypeLinked ? (
                          <span className="rounded-full bg-[#166534] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                            PROTOTYPE LINKED
                          </span>
                        ) : (
                          <SimulatedTag />
                        )}
                        {z.isPrototypeLinked && z.isSimulatedDisplay && <SimulatedTag />}
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-[#2A1D12]">
                        {z.districtTitle}
                      </h3>
                      <p className="text-[11px] text-[#634A32]">{z.name}</p>
                    </div>
                    <SystemStatusBadge status={z.status} />
                  </div>

                  <div className="my-3 h-2 w-full overflow-hidden rounded-full bg-[#D9C08C]">
                    <div
                      className={`h-full rounded-full ${
                        isCritical
                          ? 'w-full bg-[#D92D20]'
                          : isWarn
                          ? 'w-3/4 bg-[#D97706]'
                          : 'w-full bg-[#2997FF]'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <div>
                      <span className="block text-[9px] text-[#634A32]">INLET</span>
                      <span className="font-bold text-[#125EAB]">{z.inlet.toFixed(1)} L/m</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-[#634A32]">OUTLET</span>
                      <span className="font-bold text-[#166534]">{z.outlet.toFixed(1)} L/m</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-[#634A32]">IMBALANCE</span>
                      <span className="font-bold text-[#2A1D12]">{z.imbalance.toFixed(1)} L/m</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* District Inspector */}
        <div className="kingdom-card p-4 sm:p-5">
          <div className="border-b border-[#D9C08C] pb-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#7D5128]">
                {selected.code} DISTRICT
              </span>
              {selected.isSimulatedDisplay && <SimulatedTag />}
            </div>
            <h2 className="mt-1 font-display text-base font-bold text-[#2A1D12]">
              {selected.districtTitle} — {selected.name}
            </h2>
            <p className="mt-1 text-xs text-[#634A32]">{selected.description}</p>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Health Status</span>
              <SystemStatusBadge status={selected.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Defense Valve</span>
              <ValveCommandBadge command={selected.valve} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Connected Physical Sensors</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {selected.isPrototypeLinked ? `${selected.sensorsConnected} / 2` : '0 (Simulated)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Inlet / Outlet Flow</span>
              <span className="font-mono font-bold text-[#125EAB]">
                {selected.inlet.toFixed(2)} / {selected.outlet.toFixed(2)} L/min
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Flow Imbalance</span>
              <span className="font-mono font-bold text-[#B45309]">
                {selected.imbalance.toFixed(2)} L/min
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Active Incidents</span>
              <span className="font-mono font-bold text-[#D92D20]">{selected.alertCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#634A32]">Last Updated</span>
              <span className="font-mono text-[#2A1D12]">{formatTimeShort(selected.updatedAt)}</span>
            </div>
          </div>

          <div className="kingdom-inset mt-4 p-3 text-[11px] text-[#2A1D12]">
            {selected.isPrototypeLinked ? (
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                <span>
                  Linked directly to the ESP32-WROOM dual-sensor prototype in LIVE mode.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  <strong>Simulated District:</strong> Separate ESP32 nodes are needed for live
                  multi-district sensing.
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-[11px] text-[#7F1D1D]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
            <span>
              Two flow sensors cannot localize exact burst coordinates inside a multi-room branch.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
