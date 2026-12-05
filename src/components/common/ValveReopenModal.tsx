import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const ValveReopenModal: React.FC = () => {
  const { reopenModalOpen, setReopenModalOpen, issueValveCommand, mode, telemetry } =
    useFlowBalance();

  const [inspectedPipes, setInspectedPipes] = useState(false);
  const [tapsClosed, setTapsClosed] = useState(false);
  const [dryElectrical, setDryElectrical] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!reopenModalOpen) return null;

  const allChecked = inspectedPipes && tapsClosed && dryElectrical;

  const handleConfirm = async () => {
    if (!allChecked) return;
    setSubmitting(true);
    const res = await issueValveCommand(
      'OPEN',
      'Operator confirmed physical inspection safety checklist before reopening',
      true
    );
    setSubmitting(false);
    if (res.ok) {
      setInspectedPipes(false);
      setTapsClosed(false);
      setDryElectrical(false);
      setReopenModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#F5C542]" />
            <h3 className="font-display text-sm font-bold tracking-wide text-[#F5C542]">
              Safety Confirmation — Reopen Defense Valve
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setReopenModalOpen(false)}
            className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF] hover:bg-[#7D5128]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs leading-relaxed">
          <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-[#7F1D1D]">
            <p className="font-bold">Warning Before Reopening</p>
            <p className="mt-1">
              FlowBalance never automatically reopens a valve after an isolation event. Physical valve
              closure and downstream repair cannot be verified electronically because the prototype has no
              position feedback switch or pressure sensor.
            </p>
          </div>

          {telemetry.system_status === 'SUSPECTED_BURST' && (
            <p className="rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-2.5 font-medium text-[#78350F]">
              Current state is <strong>SUSPECTED BURST</strong>. Confirm a plumber or qualified
              maintenance technician has inspected the line before restoring water.
            </p>
          )}

          {mode === 'DEMO' && (
            <p className="rounded-xl border border-[#C4B5FD] bg-[#EDE9FE] p-2.5 text-[#4C1D95]">
              <strong>Demo Mode Active:</strong> Confirming updates the simulated valve state only.
              No real hardware command will be transmitted.
            </p>
          )}

          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={inspectedPipes}
                onChange={(e) => setInspectedPipes(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm the monitored pipeline section has been physically inspected and any leak or
                burst has been repaired.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={tapsClosed}
                onChange={(e) => setTapsClosed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm downstream taps/appliances are in a safe state and I will monitor Live
                Telemetry for 3–5 minutes after reopening.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-3">
              <input
                type="checkbox"
                checked={dryElectrical}
                onChange={(e) => setDryElectrical(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#166534]"
              />
              <span>
                I confirm the area around the 12V solenoid valve, relay module, and ESP32 power supply
                is dry and electrically safe.
              </span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#D9C08C] bg-[#EFE0BC] px-5 py-3.5">
          <button
            type="button"
            onClick={() => setReopenModalOpen(false)}
            className="rounded-xl border border-[#7D5128] bg-[#FBF3DF] px-3.5 py-2 text-xs font-semibold text-[#2A1D12]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!allChecked || submitting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 text-xs font-bold text-[#2A1D12] shadow-game-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Confirm & Request Reopening'}
          </button>
        </div>
      </div>
    </div>
  );
};
