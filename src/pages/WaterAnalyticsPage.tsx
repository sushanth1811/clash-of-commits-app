import React, { useMemo, useState } from 'react';
import { BarChart3, Droplets, Info, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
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
import { formatDateTime, formatTimeShort, SimulatedTag, SystemStatusBadge } from '../components/common/StatusBadge';

type AnalyticsFilter = 'session_5m' | 'session_30m' | 'all_session';

export const WaterAnalyticsPage: React.FC = () => {
  const { telemetry, history, lossEvents } = useFlowBalance();
  const [filter, setFilter] = useState<AnalyticsFilter>('session_5m');

  const filteredFrames = useMemo(() => {
    const now = Date.now();
    if (filter === 'session_5m') {
      return history.filter((f) => now - Date.parse(f.timestamp) <= 5 * 60 * 1000);
    }
    if (filter === 'session_30m') {
      return history.filter((f) => now - Date.parse(f.timestamp) <= 30 * 60 * 1000);
    }
    return history;
  }, [history, filter]);

  const flowLineData = useMemo(
    () =>
      filteredFrames.slice(-60).map((f) => ({
        time: formatTimeShort(f.timestamp),
        inlet: f.inlet_flow,
        outlet: f.outlet_flow,
        imbalance: f.flow_difference,
        cumulativeLoss: f.estimated_water_loss,
      })),
    [filteredFrames]
  );

  const barData = useMemo(() => {
    const slice = filteredFrames.slice(-60);
    const buckets: { slot: string; avgImbalanceLpm: number; avgLossRateLpm: number }[] = [];
    const chunkSize = Math.max(1, Math.ceil(slice.length / 8));
    for (let i = 0; i < slice.length; i += chunkSize) {
      const chunk = slice.slice(i, i + chunkSize);
      const avgImb =
        chunk.reduce((acc, cur) => acc + cur.flow_difference, 0) / Math.max(1, chunk.length);
      const avgLoss =
        chunk.reduce((acc, cur) => acc + cur.water_loss_rate, 0) / Math.max(1, chunk.length);
      buckets.push({
        slot: formatTimeShort(chunk[0].timestamp),
        avgImbalanceLpm: Number(avgImb.toFixed(2)),
        avgLossRateLpm: Number(avgLoss.toFixed(2)),
      });
    }
    return buckets;
  }, [filteredFrames]);

  return (
    <div className="space-y-5">
      {/* Methodology Banner */}
      <div className="kingdom-card p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#125EAB]" />
            <div className="text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-[#2A1D12]">
                  Kingdom Resource Analytics &amp; Conservation Estimates
                </h1>
                {telemetry.simulated && <SimulatedTag />}
              </div>
              <p className="mt-1 text-[#634A32]">
                Loss Rate ={' '}
                <span className="font-mono font-bold text-[#2A1D12]">
                  max(0, inlet_flow − outlet_flow)
                </span>
                . Cumulative unaccounted water integrates positive flow imbalance over time and is
                an <strong>estimate</strong>, not a verified direct leak meter.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] p-1">
            {(
              [
                { id: 'session_5m', label: 'Last 5m' },
                { id: 'session_30m', label: 'Last 30m' },
                { id: 'all_session', label: 'Session' },
              ] as { id: AnalyticsFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                  filter === opt.id
                    ? 'bg-[#4E331B] font-bold text-[#F5C542]'
                    : 'text-[#2A1D12] hover:bg-[#FBF3DF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Game-Inspired Resource Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#125EAB]">WATER</span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#2A1D12]">
            {telemetry.total_monitored_volume.toFixed(1)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Total monitored water volume</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#166534]">
              CONSERVATION
            </span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#166534]">
            {telemetry.estimated_water_saved.toFixed(2)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Estimated water conserved (post-isolation)</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#B45309]">LOSSES</span>
            {telemetry.simulated && <SimulatedTag />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
            {telemetry.estimated_water_loss.toFixed(2)}{' '}
            <span className="text-xs font-normal text-[#634A32]">L</span>
          </p>
          <p className="mt-1 text-[11px] text-[#634A32]">Estimated unaccounted water</p>
        </div>

        <div className="kingdom-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase text-[#7D5128]">
              PIPELINE HEALTH
            </span>
          </div>
          <div className="mt-2.5">
            <SystemStatusBadge status={telemetry.system_status} size="md" />
          </div>
          <p className="mt-2 text-[11px] text-[#634A32]">Overall monitoring condition</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="kingdom-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                Inlet vs Outlet Flow &amp; Cumulative Unaccounted Volume
              </h2>
              <p className="text-[11px] text-[#634A32]">
                Continuous dual-sensor readings (L/min) and cumulative loss (L)
              </p>
            </div>
            <Droplets className="h-4 w-4 text-[#125EAB]" />
          </div>

          <div className="h-64 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flowLineData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} />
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
                  name="Inlet (L/min)"
                  stroke="#125EAB"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="outlet"
                  name="Outlet (L/min)"
                  stroke="#166534"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeLoss"
                  name="Est. Cumulative Loss (L)"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kingdom-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                Flow Imbalance Over Time
              </h2>
              <p className="text-[11px] text-[#634A32]">
                Interval averages across {filteredFrames.length} recorded frames
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#B45309]" />
          </div>

          <div className="h-64 w-full rounded-xl border border-[#D9C08C] bg-white/75 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="slot" tick={{ fill: '#634A32', fontSize: 10 }} tickLine={false} />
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
                <Bar
                  dataKey="avgLossRateLpm"
                  name="Positive Loss Rate (L/min)"
                  fill="#D97706"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="avgImbalanceLpm"
                  name="Net Imbalance (L/min)"
                  fill="#125EAB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monitoring & Conservation History */}
      <div className="kingdom-card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              Session &amp; Sample Event History
            </h2>
            <p className="text-xs text-[#634A32]">
              Daily/weekly monitoring history expands as real ESP32 telemetry persists over time
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#166534]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Estimated values never fabricated as measured totals
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {lossEvents.map((ev) => (
            <div key={ev.id} className="kingdom-inset flex items-center justify-between p-3.5 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#2A1D12]">{ev.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      ev.eventType === 'SUSPECTED_BURST'
                        ? 'bg-[#D92D20] text-white'
                        : 'bg-[#F59E0B] text-[#2A1D12]'
                    }`}
                  >
                    {ev.eventType.replace(/_/g, ' ')}
                  </span>
                  {ev.simulated && <SimulatedTag />}
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#634A32]">
                  {formatDateTime(ev.timestamp)} • Peak: {ev.peakImbalanceLpm.toFixed(1)} L/min
                </p>
              </div>
              <div className="text-right font-mono">
                <p className="font-bold text-[#B45309]">-{ev.estimatedLossLitres.toFixed(2)} L</p>
                <p className="text-[11px] font-bold text-[#166534]">
                  {ev.estimatedSavedLitres > 0
                    ? `+${ev.estimatedSavedLitres.toFixed(1)} L saved`
                    : 'No isolation'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
