import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { ToastContainer } from './components/common/ToastContainer';
import { CrisisForm } from './components/crisis/CrisisForm';
import { RecentEpisodesFeed } from './components/crisis/RecentEpisodesFeed';
import { CalendarView } from './components/calendar/CalendarView';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { MedicationManager } from './components/medications/MedicationManager';
import { ExportModal } from './components/export/ExportModal';
import { AuthModal } from './components/auth/AuthModal';
import { LoginView } from './components/auth/LoginView';
import { TimelineSkeleton, AnalyticsSkeleton, MedicationSkeleton } from './components/common/Skeleton';
import { getTodayDateString } from './utils/dateUtils';
import { APP_VERSION } from './utils/constants';

export const App: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { crises, loading } = useData();

  const [activeTab, setActiveTab] = useState<'timeline' | 'analytics' | 'medications'>('timeline');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  // Theme state (inspired by budgeter)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'dark'; // default to dark for formal feel
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);

    // Update theme-color meta tags
    const themeColor = theme === 'dark' ? '#09090b' : '#fafafa';
    const metaTags = document.querySelectorAll('meta[name="theme-color"]');
    if (metaTags.length > 0) {
      metaTags.forEach(meta => meta.setAttribute('content', themeColor));
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectDateForEdit = (date: string) => {
    setSelectedDate(date);
    setIsFormExpanded(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Se estiver verificando a sessão e não houver usuário em cache
  if (authLoading && !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="w-12 h-12 rounded-xl border border-[var(--card-border)] flex items-center justify-center overflow-hidden shadow-sm">
            <img src="/favicon.svg" alt="Enxaquecator Logo" className="w-full h-full object-cover" />
          </div>
          <p className="text-xs font-mono text-[var(--text-muted)]">Carregando Enxaquecator...</p>
        </div>
      </div>
    );
  }

  // Se não estiver logado, bloqueia o sistema e renderiza a tela de login
  if (!user) {
    return (
      <>
        <ToastContainer />
        <LoginView theme={theme} onToggleTheme={toggleTheme} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 sm:pb-12 transition-colors duration-200">
      
      {/* Toast Notifications */}
      <ToastContainer />

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-3xl lg:max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex-1 w-full space-y-6">
        
        {/* VIEW 1: DIÁRIO (REGISTRO DIRETO E LIMPO NA TELA + CALENDÁRIO COM CORES + HISTÓRICO) */}
        {activeTab === 'timeline' && (
          loading ? (
            <TimelineSkeleton />
          ) : (
            <div className="space-y-6 animate-in">
              
              {/* 1. Formulário Direto, Limpo e Prático */}
              <CrisisForm
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                isExpanded={isFormExpanded}
                onToggleExpand={setIsFormExpanded}
              />

              {/* 2. Calendário e Feed de Episódios Lado a Lado na Web */}
              <div className={`grid grid-cols-1 ${crises.length > 0 ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
                <div className={crises.length > 0 ? 'lg:col-span-7' : 'w-full'}>
                  <CalendarView
                    crises={crises}
                    selectedDate={selectedDate}
                    selectedCalendarDay={selectedCalendarDay}
                    onSelectCalendarDay={setSelectedCalendarDay}
                    onSelectDate={setSelectedDate}
                    onEditInForm={handleSelectDateForEdit}
                  />
                </div>

                {crises.length > 0 && (
                  <div className="lg:col-span-5">
                    <RecentEpisodesFeed
                      crises={crises}
                      onEditEpisode={handleSelectDateForEdit}
                    />
                  </div>
                )}
              </div>

            </div>
          )
        )}

        {/* VIEW 2: ESTATÍSTICAS */}
        {activeTab === 'analytics' && (
          loading ? (
            <AnalyticsSkeleton />
          ) : (
            <div className="animate-in">
              <AnalyticsDashboard
                crises={crises}
                theme={theme}
              />
            </div>
          )
        )}

        {/* VIEW 3: MEDICAMENTOS */}
        {activeTab === 'medications' && (
          loading ? (
            <MedicationSkeleton />
          ) : (
            <div className="animate-in">
              <MedicationManager />
            </div>
          )
        )}

      </main>

      {/* Footer Version Info */}
      <footer className="py-6 text-center text-xs text-[var(--text-muted)] pb-24 sm:pb-8">
        <p className="font-mono text-[11px] opacity-75">
          Enxaquecator v{APP_VERSION}
        </p>
      </footer>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Modals */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        crises={crises}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

    </div>
  );
};
