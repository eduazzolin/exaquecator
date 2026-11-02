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
import {
  getTodayDateString,
  formatDateFull,
  getDaysSinceLastCrisis,
  calculateCrisisStreaks
} from './utils/dateUtils';
import { APP_VERSION } from './utils/constants';
import { Calendar, Clock, Activity, ShieldCheck, Trophy, Pill, Star } from 'lucide-react';

export const App: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { crises, medications, loading } = useData();

  const [activeTab, setActiveTab] = useState<'timeline' | 'analytics' | 'medications'>('timeline');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  // Theme state (matching Budgeter's light/dark preference behavior)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('theme', theme);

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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div
            className="w-12 h-12 rounded-[10px] flex items-center justify-center overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              boxShadow: '0 0 15px var(--color-primary-glow)',
              padding: '2px'
            }}
          >
            <img src="/favicon.svg" alt="Enxaquecator Logo" className="w-full h-full object-cover rounded-[8px]" />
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

  const { days: daysSinceLastCrisis } = getDaysSinceLastCrisis(crises);
  const streakStats = crises.length > 0 ? calculateCrisisStreaks(crises) : null;
  const favMedsCount = medications.filter(m => m.isFavorite).length;

  return (
    <div className="min-h-screen flex flex-col justify-between transition-colors duration-200">
      
      {/* Toast Notifications */}
      <ToastContainer />

      {/* Top Floating Navbar (Budgeter Style) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Container */}
      <main className="max-w-[1200px] mx-auto px-3 sm:px-6 pt-6 pb-10 flex-1 w-full space-y-6">
        
        {/* VIEW 1: DIÁRIO (REGISTRO DIRETO + CALENDÁRIO + HISTÓRICO) */}
        {activeTab === 'timeline' && (
          loading ? (
            <TimelineSkeleton />
          ) : (
            <div className="space-y-6 animate-in">
              
              {/* Editorial Section Header (Budgeter style) */}
              <div className="space-y-1.5 px-0.5">
                <h1 className="hero-title">Diário Clínico</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    {formatDateFull(selectedDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    {daysSinceLastCrisis === null
                      ? 'Sem crises registradas'
                      : daysSinceLastCrisis === 0
                      ? 'Episódio registrado hoje'
                      : `${daysSinceLastCrisis} ${daysSinceLastCrisis === 1 ? 'dia livre' : 'dias livres'} desde o último registro`}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    {crises.length} {crises.length === 1 ? 'registro salvo' : 'registros salvos'}
                  </span>
                </div>
              </div>

              {/* 1. Formulário Direto na Tela Inicial */}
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
            <div className="space-y-6 animate-in">
              <div className="space-y-1.5 px-0.5">
                <h1 className="hero-title">Estatísticas & Evolução</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    {crises.length} {crises.length === 1 ? 'dia registrado' : 'dias registrados'}
                  </span>
                  {streakStats && (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-above)]" />
                        {streakStats.freeDaysPercentage}% de tempo sem dor
                      </span>
                      {streakStats.longestStreak && (
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          Recorde: {streakStats.longestStreak.days} {streakStats.longestStreak.days === 1 ? 'dia' : 'dias'}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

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
            <div className="space-y-6 animate-in">
              <div className="space-y-1.5 px-0.5">
                <h1 className="hero-title">Catálogo de Medicamentos</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    {medications.length} {medications.length === 1 ? 'medicamento cadastrado' : 'medicamentos cadastrados'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    {favMedsCount} {favMedsCount === 1 ? 'favorito rápido' : 'favoritos rápidos'}
                  </span>
                </div>
              </div>

              <MedicationManager />
            </div>
          )
        )}

      </main>

      {/* Budgeter-style App Footer */}
      <footer
        className="border-t border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] text-xs pb-20 sm:pb-4 pt-4 px-6 mt-8"
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between flex-wrap gap-3">
          <span>© {new Date().getFullYear()} Enxaquecator</span>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span>versão</span>
            <span className="font-bold px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-[var(--text-secondary)]">
              v{APP_VERSION}
            </span>
          </div>
        </div>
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
        theme={theme}
        onThemeChange={setTheme}
      />

    </div>
  );
};
