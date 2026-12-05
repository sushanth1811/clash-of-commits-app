import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFlowBalance();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const styles = {
            info: 'border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12]',
            success: 'border-[#166534] bg-[#DCFCE7] text-[#14532D]',
            warning: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
            critical: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
          }[toast.variant];

          const Icon = {
            info: Info,
            success: CheckCircle2,
            warning: AlertTriangle,
            critical: ShieldAlert,
          }[toast.variant];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 shadow-xl ${styles}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xs font-bold tracking-wide">{toast.title}</p>
                <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-1 opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
