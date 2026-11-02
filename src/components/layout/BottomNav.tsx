import React from 'react';
import { BookOpen, BarChart2, Pill } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'timeline' | 'analytics' | 'medications';
  setActiveTab: (tab: 'timeline' | 'analytics' | 'medications') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab
}) => {
  const navItems: { id: 'timeline' | 'analytics' | 'medications'; label: string; icon: typeof BookOpen }[] = [
    { id: 'timeline', label: 'Diário', icon: BookOpen },
    { id: 'analytics', label: 'Estatísticas', icon: BarChart2 },
    { id: 'medications', label: 'Medicamentos', icon: Pill },
  ];

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--card-bg)]/95 backdrop-blur-md border-t border-[var(--card-border)] px-3 py-1.5">
      <div className="grid grid-cols-3 gap-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-[4px] transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] font-semibold border border-[var(--card-border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
