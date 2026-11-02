import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { APP_VERSION } from '../../utils/constants';
import {
  BarChart2,
  Pill,
  Download,
  User,
  BookOpen,
  Sun,
  Moon
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'timeline' | 'analytics' | 'medications';
  setActiveTab: (tab: 'timeline' | 'analytics' | 'medications') => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onOpenExport: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  theme = 'light',
  onToggleTheme,
  onOpenExport,
  onOpenAuth
}) => {
  const { isFirebaseActive, user } = useAuth();

  return (
    <div className="app-header-wrapper sticky top-0 z-40">
      <header className="glass app-header backdrop-blur-md bg-[var(--card-bg)]/95">
        
        {/* Brand Logo & Name (Budgeter style squircle + 800 display font + minimalist plain text version) */}
        <div
          onClick={() => setActiveTab('timeline')}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div
            className="w-9 h-9 rounded-[10px] flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105 shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              boxShadow: '0 0 15px var(--color-primary-glow)',
              padding: '2px'
            }}
          >
            <img
              src="/favicon.svg"
              alt="Enxaquecator Logo"
              className="w-full h-full object-cover rounded-[8px] select-none pointer-events-none"
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="font-display text-[var(--text-primary)] whitespace-nowrap"
              style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}
            >
              Enxaquecator
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              v{APP_VERSION}
            </span>
          </div>
        </div>

        {/* Desktop Segmented Navigation */}
        <nav className="hidden sm:flex items-center gap-1 bg-[var(--bg-secondary)] border border-[var(--card-border)] p-1 rounded-[6px]">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Diário</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Estatísticas</span>
          </button>

          <button
            onClick={() => setActiveTab('medications')}
            className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'medications'
                ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Medicamentos</span>
          </button>
        </nav>

        {/* Header Action Buttons (Budgeter .btn-secondary.header-btn style) */}
        <div className="flex items-center gap-2">
          
          {/* Export Button */}
          <button
            onClick={onOpenExport}
            className="btn btn-secondary header-btn"
            title="Exportar dados e Relatório Médico PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="header-btn-label">Exportar</span>
          </button>

          {/* Theme Switcher */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="btn btn-secondary header-btn"
              title={theme === 'dark' ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Auth / Minha Conta Button */}
          <button
            onClick={onOpenAuth}
            className="btn btn-secondary header-btn relative"
            title={user ? `Conectado como ${user.displayName || user.email}` : 'Minha Conta'}
          >
            <User className="w-3.5 h-3.5" />
            <span className="header-btn-label">{user ? 'Minha Conta' : 'Entrar'}</span>
            {isFirebaseActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-above)] shrink-0" />
            )}
          </button>

        </div>

      </header>
    </div>
  );
};
