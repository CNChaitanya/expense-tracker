import React from 'react';
import type { Toast } from '../hooks/useNotification';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastContainerProps { toasts: Toast[]; }

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] space-y-3 w-full max-w-sm pointer-events-none px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`glass-card p-4 rounded-xl shadow-xl flex items-center gap-3 pointer-events-auto border-l-4 ${
            toast.type === 'success' ? 'border-[var(--success)]' :
            toast.type === 'error' ? 'border-[var(--danger)]' : 'border-[var(--brand)]'
          }`}
        >
          {toast.type === 'success' && <CheckCircle className="text-[var(--success)]" size={18} />}
          {toast.type === 'error' && <AlertCircle className="text-[var(--danger)]" size={18} />}
          {toast.type === 'info' && <Info className="text-[var(--brand)]" size={18} />}
          <span className="text-sm font-medium flex-1">{toast.message}</span>
        </div>
      ))}
    </div>
  );
};
