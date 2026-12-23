import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 left-5 sm:left-auto z-[90] flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;
        const colorClasses =
          toast.type === 'error'
            ? 'bg-[#1F1A1D] text-white border-rose-500/40'
            : toast.type === 'info'
            ? 'bg-[#1F1A1D] text-white border-white/15'
            : 'bg-[#1F1A1D] text-white border-pink-400/40';
        const iconColor =
          toast.type === 'error'
            ? 'text-rose-400'
            : toast.type === 'info'
            ? 'text-sky-300'
            : 'text-[#F472B6]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg ${colorClasses}`}
          >
            <Icon className={`w-4.5 h-4.5 shrink-0 ${iconColor}`} />
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-white/60 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
