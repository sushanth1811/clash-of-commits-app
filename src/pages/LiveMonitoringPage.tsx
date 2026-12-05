import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFlowBalance } from '../context/FlowBalanceContext';
import {
  formatTimeShort,
  SimulatedTag,
  SystemStatusBadge,
  ValveCommandBadge,
} from '../components/common/StatusBadge';

type TimeWindow = '1m' | '5m' | '30m' | '24h';

export const LiveMonitoringPage: React.FC = () => {
  const { telemetry, history, settings } = useFlowBalance();
  const [windowRange, setWindowRange] = useState<TimeWindow>('1m');

  const oldestMs = history.length > 0 ? Date.parse(history[0].timestamp) : Date.now();
  const spanHours = (Date.now() - oldestMs) / (1000 * 60 * 60);
  const has24hData = spanHours >= 23.5;

  const filteredData = useMemo(() => {
    const now = Date.now();
    const limitMs =
      windowRange === '1m'
        ? 60 * 1000
        : windowRange === '5m'
        ? 5 * 60 * 1000
        : windowRange === '30m'
        ? 30 * 60 * 1000
        : 24 * 60 * 60 * 1000;

    return history
      .filter((f) => now - Date.parse(f.timestamp) <= limitMs)
      .map((f) => ({
        time: formatTimeShort(f.timestamp),
        inlet: f.inlet_flow,
        outlet: f.outlet_flow,
        imbalance: f.flow_difference,
      }));
  }, [history, windowRange]);

  const pipeColor =
    telemetry.system_status === 'SUSPECTED_BURST'
      ? '#DC2626'
      : telemetry.system_status === 'POSSIBLE_LEAK' || telemetry.system_status === 'SENSOR_FAULT'
      ? '#D97706'
      : telemetry.system_status === 'COMM_FAILURE'
      ? '#64748B'
      : '#2997FF';

  const isFlowActive =
    telemetry.valve_command !== 'CLOSE_COMMAND_ISSUED' &&
    telemetry.inlet_flow > 0.2 &&
    telemetry.system_status !== 'COMM_FAILURE';

  const detectionExplanation = (() => {
    switch (telemetry.system_status) {
      case 'NORMAL':
        return 'Water Collector (Inlet) and Distribution Collector (Outlet) measure approximately balanced flow. No persistent unaccounted water loss is detected.';
      case 'POSSIBLE_LEAK':
        return `Persistent positive imbalance of ${telemetry.flow_difference.toFixed(
          2
        )} L/min detected between inlet and outlet sensors. Indicates possible water loss inside the monitored span; physical inspection recommended.`;
      case 'SUSPECTED_BURST':
        return `Large persistent imbalance detected (peak ~${Math.max(
          telemetry.flow_difference,
          13
        ).toFixed(
          1
        )} L/min). Local ESP32 safety logic issued a close command to the 12V normally-closed solenoid valve.`;
      case 'SENSOR_FAULT':
        return 'One or both YF-S201 sensors reported disconnected or erratic readings. Missing readings are never treated as zero flow; detection confidence is reduced.';
      case 'COMM_FAILURE':
        return 'Dashboard telemetry link is interrupted (stale data). Local ESP32 autonomous protection remains active on the microcontroller.';
    }
  })();

  return (
    <div className="space-y-5">
      {/* Interactive Pipeline Schematic */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9C08C] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Live Pipeline Telemetry Schematic
              </h1>
              {telemetry.simulated && <SimulatedTag />}
            </div>
            <p className="text-xs text-[#634A32]">
              Kitchen Keep (Zone A) • Dual YF-S201 Flow Comparison (No Pressure Sensor)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SystemStatusBadge status={telemetry.system_status} size="md" />
            <ValveCommandBadge command={telemetry.valve_command} />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border-2 border-[#7D5128] bg-[#E8F4FA] p-4">
          <svg
            viewBox="0 0 980 230"
            className="h-auto w-full min-w-[740px]"
            role="img"
            aria-label="Live pipeline schematic showing Water Collector, Defense Valve, Protected Span, and Distribution Collector"
          >
            <line
              x1="70"
              y1="105"
              x2="910"
              y2="105"
              stroke="#64748B"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="105"
              x2="910"
              y2="105"
              stroke={pipeColor}
              strokeOpacity="0.35"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {isFlowActive && !settings.reducedMotion && (
              <line
                x1="80"
                y1="105"
                x2="900"
                y2="105"
                stroke={pipeColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                className={
                  telemetry.system_status === 'SUSPECTED_BURST'
                    ? 'animate-pipe-flow-fast'
                    : 'animate-pipe-flow'
                }
              />
            )}

            {/* Source */}
            <g transform="translate(20, 62)">
              <rect width="105" height="86" rx="10" fill="#FBF3DF" stroke="#7D5128" strokeWidth="2.5" />
              <text x="52" y="28" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                WATER SOURCE
              </text>
              <text x="52" y="48" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="800">
                Main Supply
              </text>
              <text x="52" y="68" textAnchor="middle" fill="#125EAB" fontSize="9.5" fontFamily="monospace">
                UNMETERED IN
              </text>
            </g>

            {/* Inlet Sensor */}
            <g transform="translate(175, 52)">
              <rect
                width="155"
                height="106"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.sensor_inlet_status === 'OK' ? '#125EAB' : '#D97706'}
                strokeWidth="2.5"
              />
              <text x="77" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                WATER COLLECTOR
              </text>
              <text
                x="77"
                y="52"
                textAnchor="middle"
                fill="#125EAB"
                fontSize="20"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.sensor_inlet_status === 'DISCONNECTED'
                  ? 'UNAVAIL'
                  : `${telemetry.inlet_flow.toFixed(1)}`}
              </text>
              <text x="77" y="69" textAnchor="middle" fill="#634A32" fontSize="10">
                L/min (YF-S201)
              </text>
              <text
                x="77"
                y="92"
                textAnchor="middle"
                fill={telemetry.sensor_inlet_status === 'OK' ? '#166534' : '#B45309'}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                STATUS: {telemetry.sensor_inlet_status}
              </text>
            </g>

            {/* Solenoid Valve */}
            <g transform="translate(380, 56)">
              <rect
                width="140"
                height="98"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? '#D92D20' : '#166534'}
                strokeWidth="2.5"
              />
              <text x="70" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                DEFENSE VALVE
              </text>
              <text
                x="70"
                y="49"
                textAnchor="middle"
                fill={telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? '#B91C1C' : '#166534'}
                fontSize="12"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CMD: CLOSE' : 'CMD: OPEN'}
              </text>
              <text x="70" y="69" textAnchor="middle" fill="#2A1D12" fontSize="9.5">
                12V NC Solenoid
              </text>
              <text x="70" y="86" textAnchor="middle" fill="#B45309" fontSize="9" fontWeight="700">
                Pos: NOT VERIFIED
              </text>
            </g>

            {/* Flow Imbalance */}
            <g transform="translate(548, 22)">
              <rect
                width="125"
                height="62"
                rx="10"
                fill="#EFE0BC"
                stroke={pipeColor}
                strokeWidth="2"
              />
              <text x="62" y="19" textAnchor="middle" fill="#634A32" fontSize="9.5" fontWeight="700">
                FLOW IMBALANCE
              </text>
              <text
                x="62"
                y="40"
                textAnchor="middle"
                fill={
                  telemetry.system_status === 'SUSPECTED_BURST'
                    ? '#B91C1C'
                    : telemetry.system_status === 'POSSIBLE_LEAK'
                    ? '#B45309'
                    : '#2A1D12'
                }
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.system_status === 'SENSOR_FAULT'
                  ? 'UNRELIABLE'
                  : `${telemetry.flow_difference.toFixed(2)} L/m`}
              </text>
              <text x="62" y="54" textAnchor="middle" fill="#634A32" fontSize="8.5">
                Protected Span
              </text>
            </g>

            {(telemetry.system_status === 'POSSIBLE_LEAK' ||
              telemetry.system_status === 'SUSPECTED_BURST') && (
              <g transform="translate(610, 120)">
                <path
                  d="M0 0 L-8 24 L8 24 Z"
                  fill={telemetry.system_status === 'SUSPECTED_BURST' ? '#D92D20' : '#D97706'}
                />
                <text
                  x="0"
                  y="42"
                  textAnchor="middle"
                  fill={telemetry.system_status === 'SUSPECTED_BURST' ? '#991B1B' : '#92400E'}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {telemetry.system_status === 'SUSPECTED_BURST'
                    ? 'SUSPECTED BURST RAID'
                    : 'POSSIBLE LEAK RAID'}
                </text>
                <text x="0" y="56" textAnchor="middle" fill="#634A32" fontSize="9">
                  Exact spot unknown (2-sensor limit)
                </text>
              </g>
            )}

            {/* Outlet Sensor */}
            <g transform="translate(698, 52)">
              <rect
                width="155"
                height="106"
                rx="10"
                fill="#FBF3DF"
                stroke={telemetry.sensor_outlet_status === 'OK' ? '#166534' : '#D97706'}
                strokeWidth="2.5"
              />
              <text x="77" y="22" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                DIST. COLLECTOR
              </text>
              <text
                x="77"
                y="52"
                textAnchor="middle"
                fill="#166534"
                fontSize="20"
                fontWeight="800"
                fontFamily="monospace"
              >
                {telemetry.sensor_outlet_status === 'DISCONNECTED'
                  ? 'UNAVAIL'
                  : `${telemetry.outlet_flow.toFixed(1)}`}
              </text>
              <text x="77" y="69" textAnchor="middle" fill="#634A32" fontSize="10">
                L/min (YF-S201)
              </text>
              <text
                x="77"
                y="92"
                textAnchor="middle"
                fill={telemetry.sensor_outlet_status === 'OK' ? '#166534' : '#B45309'}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                STATUS: {telemetry.sensor_outlet_status}
              </text>
            </g>

            {/* Outlet */}
            <g transform="translate(875, 62)">
              <rect width="90" height="86" rx="10" fill="#FBF3DF" stroke="#7D5128" strokeWidth="2.5" />
              <text x="45" y="30" textAnchor="middle" fill="#634A32" fontSize="10" fontWeight="700">
                OUTLET
              </text>
              <text x="45" y="50" textAnchor="middle" fill="#2A1D12" fontSize="11.5" fontWeight="800">
                Zone A Taps
              </text>
              <text x="45" y="68" textAnchor="middle" fill="#634A32" fontSize="9.5">
                Downstream
              </text>
            </g>
          </svg>
        </div>

        <div className="kingdom-inset mt-4 flex items-start gap-3 p-3.5 text-xs">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#125EAB]" />
          <div>
            <span className="font-bold text-[#2A1D12]">Watchtower Condition Analysis: </span>
            <span className="text-[#634A32]">{detectionExplanation}</span>
          </div>
        </div>
      </div>

      {/* Live Telemetry Chart */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Live Flow Stream (Inlet, Outlet &amp; Imbalance)
            </h2>
            <p className="text-xs text-[#634A32]">
              Real accumulated telemetry frames — historical intervals are never fabricated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] p-1">
            {(['1m', '5m', '30m', '24h'] as TimeWindow[]).map((range) => {
              const disabled = range === '24h' && !has24hData;
              const label =
                range === '1m'
                  ? 'Last 1 min'
                  : range === '5m'
                  ? 'Last 5 min'
                  : range === '30m'
                  ? 'Last 30 min'
                  : 'Last 24h';
              return (
                <button
                  key={range}
                  type="button"
                  disabled={disabled}
                  onClick={() => setWindowRange(range)}
                  title={
                    disabled
                      ? '24-hour history requires 24 hours of recorded telemetry'
                      : undefined
                  }
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                    windowRange === range
                      ? 'bg-[#4E331B] font-bold text-[#F5C542]'
                      : disabled
                      ? 'cursor-not-allowed text-[#A8926C]'
                      : 'text-[#2A1D12] hover:bg-[#FBF3DF]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-72 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: '#634A32', fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#D9C08C' }}
                minTickGap={25}
              />
              <YAxis tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FBF3DF',
                  borderColor: '#7D5128',
                  color: '#2A1D12',
                  fontSize: '11px',
                  borderRadius: '10px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="inlet"
                name="Inlet Flow (L/min)"
                stroke="#125EAB"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="outlet"
                name="Outlet Flow (L/min)"
                stroke="#166534"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="imbalance"
                name="Flow Imbalance (L/min)"
                stroke="#D97706"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dual-Flow Classification Logic */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Watchtower Dual-Flow Detection Rules
            </h2>
            <p className="text-xs text-[#634A32]">
              Configured thresholds: Warning ≥ {settings.leakWarningThresholdLpm} L/min • Burst ≥{' '}
              {settings.criticalBurstThresholdLpm} L/min ({settings.persistenceDurationSec}s persist)
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#166534]">PEACEFUL</span>
              <CheckCircle2 className="h-4 w-4 text-[#166534]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Inlet and outlet flows balanced within tolerance. No active raid.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#B45309]">POSSIBLE LEAK</span>
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Persistent moderate imbalance triggers yellow Raid Warning &amp; joint inspection.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#B91C1C]">SUSPECTED BURST</span>
              <ShieldAlert className="h-4 w-4 text-[#D92D20]" />
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Large persistent imbalance triggers local ESP32 autonomous shut-off command.
            </p>
          </div>
          <div className="kingdom-inset p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#2A1D12]">SENSOR / COMMS</span>
              {telemetry.system_status === 'COMM_FAILURE' ? (
                <WifiOff className="h-4 w-4 text-[#634A32]" />
              ) : (
                <Cpu className="h-4 w-4 text-[#B45309]" />
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Marks missing readings unavailable — never misinterprets faults as zero flow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
