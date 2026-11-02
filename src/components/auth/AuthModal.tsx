import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { APP_VERSION } from '../../utils/constants';
import { X, User, LogOut, Sun, Moon } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: 'light' | 'dark';
  onThemeChange?: (theme: 'light' | 'dark') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  theme = 'light',
  onThemeChange
}) => {
  const { user, isFirebaseActive, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!isOpen || !user) return null;

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content text-[var(--text-primary)]">
        
        {/* Budgeter Modal Header */}
        <div className="px-5 py-4 bg-[var(--bg-secondary)] border-b border-[var(--card-border)] flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--color-primary)]" />
            Minha Conta
          </h2>
          <button
            onClick={onClose}
            className="btn btn-secondary p-1.5"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5">
          
          {/* User Card */}
          <div className="p-4 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--card-border)] space-y-3">
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Usuário'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[var(--card-border)] shrink-0"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                    color: 'var(--bg-primary)'
                  }}
                >
                  {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
              )}

              <div className="truncate flex-1 min-w-0">
                <p className="font-semibold text-sm text-[var(--text-primary)] truncate">
                  {user.displayName || 'Usuário Autenticado'}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {user.email || 'Sessão ativa'}
                </p>
              </div>
            </div>

            <div>
              {isFirebaseActive ? (
                <span className="badge badge-above normal-case font-semibold">
                  ✓ Conectado e Sincronizando
                </span>
              ) : (
                <span className="badge badge-neutral normal-case font-semibold">
                  Modo Local (Offline)
                </span>
              )}
            </div>

            <button
              onClick={handleLogout}
              disabled={loading}
              className="btn btn-secondary w-full text-xs py-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loading ? 'Encerrando sessão...' : 'Sair da Conta'}</span>
            </button>
          </div>

          {/* Budgeter Theme Selector */}
          {onThemeChange && (
            <div className="pt-4 border-t border-[var(--card-border)] space-y-2.5">
              <span className="form-label mb-0">Aparência</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  className={`btn text-xs py-2 ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Claro</span>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  className={`btn text-xs py-2 ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Escuro</span>
                </button>
              </div>
            </div>
          )}

          {/* System Version Row */}
          <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Versão do sistema</span>
            <span className="font-mono font-bold px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-[var(--text-secondary)]">
              v{APP_VERSION}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
