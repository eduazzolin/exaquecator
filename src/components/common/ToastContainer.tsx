import React from 'react';
import { useData } from '../../context/DataContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, dismissNotification } = useData();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map(n => {
        let border = 'border-[var(--card-border)]';
        let Icon = Info;
        let iconColor = 'text-sky-600 dark:text-sky-400';

        if (n.type === 'success') {
          border = 'border-emerald-500/40';
          Icon = CheckCircle2;
          iconColor = 'text-[var(--color-above)]';
        } else if (n.type === 'error') {
          border = 'border-rose-500/40';
          Icon = AlertCircle;
          iconColor = 'text-[var(--color-below)]';
        } else if (n.type === 'warning') {
          border = 'border-amber-500/40';
          Icon = AlertTriangle;
          iconColor = 'text-amber-500';
        }

        return (
          <div
            key={n.id}
            className={`pointer-events-auto glass flex items-center justify-between p-3.5 shadow-lg animate-in ${border}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span className="text-xs font-medium text-[var(--text-primary)] leading-snug">{n.message}</span>
            </div>
            <button
              onClick={() => dismissNotification(n.id)}
              className="p-1 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
