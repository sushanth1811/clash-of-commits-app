import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Eye,
  Filter,
  LifeBuoy,
  Swords,
  X,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { AlertCategory, AlertIncident, AlertStatus } from '../types/flowbalance';
import { formatDateTime, SimulatedTag } from '../components/common/StatusBadge';
import { EmergencyAssistancePage } from './EmergencyAssistancePage';

export const AlertsPage: React.FC = () => {
  const {
    alerts,
    acknowledgeAlert,
    resolveAlert,
    alertsSubTab,
    setAlertsSubTab,
  } = useFlowBalance();

  const [statusFilter, setStatusFilter] = useState<'ALL' | AlertStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AlertCategory>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<AlertIncident | null>(null);

  const filtered = useMemo(
    () =>
      alerts.filter((a) => {
        if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
        if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
        return true;
      }),
    [alerts, statusFilter, categoryFilter]
  );

  return (
    <div className="space-y-5">
      {/* Sub-navigation between Raid Alerts and Emergency Assistance & Contacts */}
      <div className="kingdom-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAlertsSubTab('raids')}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 font-display text-xs font-bold transition ${
              alertsSubTab === 'raids'
                ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32] hover:text-[#2A1D12]'
            }`}
          >
            <Swords className="h-4 w-4" />
            Raid Alerts ({alerts.filter((a) => a.status === 'ACTIVE').length} Active)
          </button>

          <button
            type="button"
            onClick={() => setAlertsSubTab('emergency')}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 font-display text-xs font-bold transition ${
              alertsSubTab === 'emergency'
                ? 'border-[#7F1D1D] bg-[#D92D20] text-white shadow-game-sm'
                : 'border-[#D9C08C] bg-[#EFE0BC] text-[#7F1D1D] hover:bg-[#FEE2E2]'
            }`}
          >
            <LifeBuoy className="h-4 w-4" />
            Emergency Guide &amp; Contacts
          </button>
        </div>

        {alertsSubTab === 'raids' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1.5 text-xs">
              <Filter className="h-3.5 w-3.5 text-[#7D5128]" />
              <select
                aria-label="Filter by alert status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AlertStatus)}
                className="bg-transparent font-semibold text-[#2A1D12] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <select
              aria-label="Filter by alert category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | AlertCategory)}
              className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1.5 text-xs font-semibold text-[#2A1D12] focus:outline-none"
            >
              <option value="ALL">All Raid Types</option>
              <option value="POSSIBLE_LEAK">Possible Leak</option>
              <option value="SUSPECTED_BURST">Suspected Burst</option>
              <option value="AUTO_VALVE_SHUTOFF">Automatic Valve Shut-Off</option>
              <option value="SENSOR_DISCONNECTION">Sensor Disconnection</option>
              <option value="ABNORMAL_FLOW">Abnormal Flow</option>
              <option value="COMMUNICATION_LOSS">Communication Loss</option>
              <option value="VALVE_COMMAND_FAILURE">Valve Command Failure</option>
            </select>
          </div>
        )}
      </div>

      {alertsSubTab === 'emergency' ? (
        <EmergencyAssistancePage />
      ) : (
        <div className="kingdom-card p-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9C08C] bg-[#EFE0BC]/60 py-12 text-center">
              <Swords className="h-8 w-8 text-[#7D5128]" />
              <p className="mt-2 font-display text-sm font-bold text-[#2A1D12]">
                No Active or Matching Raids
              </p>
              <p className="mt-1 max-w-md text-xs text-[#634A32]">
                Use the Demo Raid Simulator bar above to trigger a Leak Raid, Burst Raid, Sensor
                Fault, or Wi-Fi Loss event.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex flex-col justify-between gap-4 rounded-xl border-2 p-4 lg:flex-row lg:items-center ${
                    alert.severity === 'CRITICAL'
                      ? 'border-[#FCA5A5] bg-[#FEE2E2]/80'
                      : 'border-[#D9C08C] bg-[#EFE0BC]/75'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          alert.severity === 'CRITICAL'
                            ? 'bg-[#D92D20] text-white'
                            : 'bg-[#F59E0B] text-[#2A1D12]'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="font-display text-sm font-bold text-[#2A1D12]">
                        {alert.category.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          alert.status === 'ACTIVE'
                            ? 'bg-[#B91C1C] text-white'
                            : alert.status === 'ACKNOWLEDGED'
                            ? 'bg-[#F5C542] text-[#2A1D12]'
                            : 'bg-[#166534] text-white'
                        }`}
                      >
                        {alert.status}
                      </span>
                      {alert.simulated && <SimulatedTag />}
                    </div>

                    <p className="text-xs font-medium text-[#2A1D12]">{alert.recommended_action}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#634A32]">
                      <span>Zone: {alert.section}</span>
                      <span>Time: {formatDateTime(alert.timestamp)}</span>
                      <span>
                        In: {alert.inlet_flow.toFixed(1)} L/m • Out: {alert.outlet_flow.toFixed(1)}{' '}
                        L/m • Imbalance: {alert.flow_imbalance.toFixed(2)} L/m
                      </span>
                      <span>Est. Loss: {alert.estimated_water_loss.toFixed(2)} L</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAlert(alert)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#FBF3DF] px-3 py-1.5 text-xs font-semibold text-[#2A1D12]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>

                    {alert.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#F5C542] px-3 py-1.5 text-xs font-bold text-[#2A1D12]"
                      >
                        <Check className="h-3.5 w-3.5" /> Acknowledge
                      </button>
                    )}

                    {alert.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#14532D] bg-[#166534] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Resolve Raid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Incident Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
              <div>
                <span className="font-mono text-[10px] text-[#F5C542]">{selectedAlert.id}</span>
                <h3 className="font-display text-sm font-bold">
                  {selectedAlert.category.replace(/_/g, ' ')} Raid Report
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-5 text-xs">
              <div className="kingdom-inset grid grid-cols-2 gap-3 p-3 font-mono">
                <div>
                  <span className="block text-[10px] text-[#634A32]">SEVERITY</span>
                  <span className="font-bold">{selectedAlert.severity}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">STATUS</span>
                  <span className="font-bold">{selectedAlert.status}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">INLET / OUTLET</span>
                  <span className="font-bold text-[#125EAB]">
                    {selectedAlert.inlet_flow.toFixed(2)} / {selectedAlert.outlet_flow.toFixed(2)}{' '}
                    L/m
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#634A32]">IMBALANCE</span>
                  <span className="font-bold text-[#B45309]">
                    {selectedAlert.flow_imbalance.toFixed(2)} L/min
                  </span>
                </div>
              </div>

              <div>
                <p className="font-bold">Affected District</p>
                <p className="text-[#634A32]">{selectedAlert.section}</p>
              </div>
              <div>
                <p className="font-bold">Recommended Action</p>
                <p className="text-[#2A1D12]">{selectedAlert.recommended_action}</p>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#D9C08C] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAlert(null);
                    setAlertsSubTab('emergency');
                  }}
                  className="rounded-xl border border-[#7D5128] bg-[#D92D20] px-3 py-1.5 font-bold text-white"
                >
                  Open Emergency Guide
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAlert(null)}
                  className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3 py-1.5 font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
