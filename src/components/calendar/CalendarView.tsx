import React, { useState, useEffect } from 'react';
import { CrisisRecord } from '../../types';
import { IntensityBadge } from '../common/IntensityBadge';
import {
  formatDateFull,
  getDaysSinceLastCrisis,
  getAccountStartDateString
} from '../../utils/dateUtils';
import { formatPeriod } from '../../utils/constants';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Edit3,
  Trash2,
  Plus,
  Pill,
  Sparkles,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Clock,
  X
} from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isAfter,
  startOfDay,
  format,
  addMonths,
  subMonths,
  parseISO
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

interface CalendarViewProps {
  crises: CrisisRecord[];
  selectedDate: string;
  selectedCalendarDay?: string | null;
  onSelectCalendarDay?: (date: string | null) => void;
  onSelectDate: (date: string) => void;
  onEditInForm: (date: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  crises,
  selectedDate,
  selectedCalendarDay: controlledSelectedCalendarDay,
  onSelectCalendarDay,
  onSelectDate,
  onEditInForm
}) => {
  const { deleteCrisis } = useData();
  const { user } = useAuth();
  const accountStartDateStr = getAccountStartDateString(user?.createdAt, crises);

  const [internalSelectedDay, setInternalSelectedDay] = useState<string | null>(null);

  const selectedCalendarDay = controlledSelectedCalendarDay !== undefined
    ? controlledSelectedCalendarDay
    : internalSelectedDay;

  const setSelectedCalendarDay = (day: string | null) => {
    if (onSelectCalendarDay) {
      onSelectCalendarDay(day);
    } else {
      setInternalSelectedDay(day);
    }
  };

  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    try {
      return parseISO(selectedDate);
    } catch {
      return new Date();
    }
  });

  useEffect(() => {
    if (selectedCalendarDay) {
      try {
        const dateObj = parseISO(selectedCalendarDay);
        if (!isSameMonth(dateObj, currentMonth)) {
          setCurrentMonth(dateObj);
        }
      } catch (err) {
        console.error('Error parsing selectedCalendarDay:', err);
      }
    }
  }, [selectedCalendarDay]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const monthOnlyDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getCrisesForDay = (day: Date) => {
    const formattedDay = format(day, 'yyyy-MM-dd');
    return crises.filter(c => c.date === formattedDay);
  };

  const currentMonthPrefix = format(currentMonth, 'yyyy-MM');
  const currentMonthCrises = crises.filter(c => c.date.startsWith(currentMonthPrefix));

  const totalDaysInMonth = parseInt(format(monthEnd, 'd'), 10);
  const daysWithCrisis = new Set(currentMonthCrises.map(c => c.date)).size;
  const painFreeDays = Math.max(0, totalDaysInMonth - daysWithCrisis);

  const activeCrisis = selectedCalendarDay ? crises.find(c => c.date === selectedCalendarDay) : null;

  const handleDelete = async () => {
    if (!activeCrisis || !selectedCalendarDay) return;
    if (window.confirm(`Deseja excluir o registro do dia ${formatDateFull(selectedCalendarDay)}?`)) {
      await deleteCrisis(activeCrisis.id);
    }
  };

  const painFreePercentage = totalDaysInMonth > 0 ? Math.round((painFreeDays / totalDaysInMonth) * 100) : 100;
  const crisisPercentage = 100 - painFreePercentage;
  const monthCrisesWithIntensity = currentMonthCrises.filter(c => c.intensity !== null && c.intensity !== undefined);
  const monthAvgIntensity = monthCrisesWithIntensity.length > 0
    ? (monthCrisesWithIntensity.reduce((acc, c) => acc + (c.intensity || 0), 0) / monthCrisesWithIntensity.length).toFixed(1)
    : '—';

  const { days: daysSinceLastCrisis, latestDate: lastCrisisDate } = getDaysSinceLastCrisis(crises);
  const todayStart = startOfDay(new Date());

  return (
    <div id="calendar-card" className="glass p-5 sm:p-6 space-y-5 animate-in scroll-mt-20">
      <div className="space-y-4">
        
        {/* Month Header & Quick Navigation (Budgeter Card Header Style) */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[var(--color-primary)]" />
            <h3 className="text-base font-bold text-[var(--text-primary)] capitalize tracking-tight">
              {format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const now = new Date();
                setCurrentMonth(now);
                const todayStr = format(now, 'yyyy-MM-dd');
                setSelectedCalendarDay(todayStr);
                onSelectDate(todayStr);
              }}
              className="btn btn-secondary py-1 px-2.5 text-xs hidden sm:inline-flex"
            >
              Hoje
            </button>
            <div className="flex items-center rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] p-0.5">
              <button
                onClick={prevMonth}
                className="p-1 rounded-[3px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-bg)] transition-colors cursor-pointer"
                title="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                className="p-1 rounded-[3px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-bg)] transition-colors cursor-pointer"
                title="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Budgeter-style KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* KPI 1: Última Crise */}
          <div
            className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] flex flex-col justify-between"
            title="Dias decorridos desde a última crise registrada"
          >
            <span className="text-[10px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider truncate">
              Última Crise
            </span>
            <span className={`font-display text-lg sm:text-xl font-extrabold mt-1 leading-tight ${
              daysSinceLastCrisis === null
                ? 'text-[var(--text-muted)]'
                : daysSinceLastCrisis === 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-[var(--color-above)]'
            }`}>
              {daysSinceLastCrisis !== null
                ? (daysSinceLastCrisis === 0 ? 'Hoje' : `${daysSinceLastCrisis}d`)
                : '—'}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
              {daysSinceLastCrisis !== null
                ? (daysSinceLastCrisis === 0 ? '0 dias livres' : daysSinceLastCrisis === 1 ? 'desde ontem' : `desde ${format(parseISO(lastCrisisDate!), 'dd/MM')}`)
                : 'Sem crises'}
            </span>
          </div>

          {/* KPI 2: Dias Livres */}
          <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider truncate">
              Dias Livres
            </span>
            <span className="font-display text-lg sm:text-xl font-extrabold text-[var(--color-above)] mt-1 leading-tight">
              {painFreeDays}d
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
              {painFreePercentage}% do mês
            </span>
          </div>

          {/* KPI 3: Com Registro */}
          <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider truncate">
              Com Registro
            </span>
            <span className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)] mt-1 leading-tight">
              {daysWithCrisis}d
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
              de {totalDaysInMonth} dias
            </span>
          </div>

          {/* KPI 4: Média de Dor */}
          <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider truncate">
              Média de Dor
            </span>
            <span className={`font-display text-lg sm:text-xl font-extrabold mt-1 leading-tight ${
              monthAvgIntensity !== '—' ? 'text-[var(--color-below)]' : 'text-[var(--text-muted)]'
            }`}>
              {monthAvgIntensity !== '—' ? `${monthAvgIntensity}/10` : '—'}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
              escala 1 a 10
            </span>
          </div>
        </div>

        {/* Budgeter Signature Segmented Monthly Bar */}
        <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)]/60 border border-[var(--card-border)] space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--color-above)] inline-block shrink-0" />
              <span className="font-bold text-[var(--color-above)]">{painFreePercentage}% Sem Dor</span>
              <span className="text-[var(--text-muted)]">({painFreeDays}d)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--color-below)] inline-block shrink-0" />
              <span className="font-bold text-[var(--color-below)]">{crisisPercentage}% Registrado</span>
              <span className="text-[var(--text-muted)]">({daysWithCrisis}d)</span>
            </div>
          </div>

          <div className="segmented-progress-bar">
            {monthOnlyDays.map(d => {
              const dStr = format(d, 'yyyy-MM-dd');
              const dayRec = crises.find(c => c.date === dStr);
              const isFuture = isAfter(startOfDay(d), todayStart);
              const isBeforeStart = Boolean(accountStartDateStr && dStr < accountStartDateStr);

              let segClass = 'segment-positive';
              if (dayRec) {
                if (dayRec.type === 'milagre') segClass = 'segment-positive';
                else if (dayRec.type === 'presenca') segClass = 'segment-presenca';
                else if (dayRec.type === 'aura') segClass = 'segment-aura';
                else segClass = 'segment-negative';
              } else if (isBeforeStart) {
                segClass = 'segment-pre-account';
              } else if (isFuture) {
                segClass = 'segment-future';
              }

              return (
                <div
                  key={dStr}
                  className={`progress-segment ${segClass}`}
                  title={`${format(d, 'dd/MM')}: ${
                    dayRec
                      ? (dayRec.type || 'Episódio')
                      : isBeforeStart
                      ? 'Anterior à criação da conta'
                      : isFuture
                      ? 'Dia futuro'
                      : 'Sem dor'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Main Calendar Grid */}
        <div>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1.5 text-center">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {days.map(day => {
              const formattedDayStr = format(day, 'yyyy-MM-dd');
              const isCurrentMonthDay = isSameMonth(day, monthStart);
              const isToday = isSameDay(day, new Date());
              const isSelected = formattedDayStr === selectedCalendarDay;
              const dayCrises = getCrisesForDay(day);
              const crisis = dayCrises[0];
              const intensity = crisis?.intensity ?? null;
              const crisisType = crisis?.type ?? (crisis ? 'dor' : null);
              const isBeforeAccountStart = Boolean(
                accountStartDateStr && formattedDayStr < accountStartDateStr
              );

              // Background cell fill color based on category (Mandatory Rule 1.5)
              let cellBgColor = isBeforeAccountStart
                ? 'bg-zinc-200/80 dark:bg-zinc-800/80 border-zinc-300/80 dark:border-zinc-700/60 text-zinc-400 dark:text-zinc-500'
                : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-secondary)]';
              let typeBadge = null;

              if (crisis) {
                if (crisisType === 'milagre') {
                  cellBgColor = 'bg-emerald-500/20 dark:bg-emerald-500/25 border-emerald-500/45 text-emerald-950 dark:text-emerald-100 font-medium';
                  typeBadge = '🍀';
                } else if (crisisType === 'presenca') {
                  cellBgColor = 'bg-sky-500/20 dark:bg-sky-500/25 border-sky-500/45 text-sky-950 dark:text-sky-100 font-medium';
                  typeBadge = '🌀';
                } else if (crisisType === 'aura') {
                  cellBgColor = 'bg-violet-500/20 dark:bg-violet-500/25 border-violet-500/45 text-violet-950 dark:text-violet-100 font-medium';
                  typeBadge = '✨';
                } else {
                  if (intensity !== null && intensity >= 8) {
                    cellBgColor = 'bg-rose-500/25 dark:bg-rose-500/30 border-rose-500/50 text-rose-950 dark:text-rose-100 font-medium';
                  } else if (intensity !== null && intensity >= 5) {
                    cellBgColor = 'bg-orange-500/25 dark:bg-orange-500/30 border-orange-500/50 text-orange-950 dark:text-orange-100 font-medium';
                  } else {
                    cellBgColor = 'bg-amber-500/25 dark:bg-amber-500/30 border-amber-500/50 text-amber-950 dark:text-amber-100 font-medium';
                  }
                  typeBadge = '💥';
                }
              }

              const hasMedications = Boolean(crisis?.medicationsTaken && crisis.medicationsTaken.length > 0);
              const totalMedsCount = crisis?.medicationsTaken ? crisis.medicationsTaken.reduce((acc, m) => acc + (m.quantity || 1), 0) : 0;

              return (
                <button
                  key={day.toISOString()}
                  title={isBeforeAccountStart && !crisis ? 'Anterior à criação da conta' : undefined}
                  onClick={() => {
                    if (selectedCalendarDay === formattedDayStr) {
                      setSelectedCalendarDay(null);
                    } else {
                      setSelectedCalendarDay(formattedDayStr);
                      onSelectDate(formattedDayStr);
                    }
                  }}
                  className={`min-h-[50px] sm:min-h-[58px] p-1 sm:p-1.5 rounded-[5px] border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                    !isCurrentMonthDay
                      ? 'opacity-20 border-transparent bg-transparent pointer-events-none'
                      : isSelected
                      ? `${cellBgColor} ring-2 ring-[var(--color-primary)] shadow-md z-10`
                      : `${cellBgColor} hover:border-[var(--card-border-hover)]`
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs rounded-[3px] w-5 h-5 flex items-center justify-center font-semibold ${
                        isToday
                          ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] shadow-sm'
                          : isSelected
                          ? 'text-[var(--text-primary)] font-bold'
                          : ''
                      }`}
                    >
                      {format(day, 'd')}
                    </span>

                    <div className="flex items-center gap-0.5">
                      {hasMedications && (
                        <span className="text-[10px]" title={`Remédios tomados: ${totalMedsCount} dose(s)`}>
                          💊
                        </span>
                      )}
                      {typeBadge && (
                        <span className="text-[11px]" title={`Tipo: ${crisisType}`}>
                          {typeBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {crisis ? (
                    <div className="mt-0.5 flex items-center justify-between text-[10px] font-semibold">
                      {intensity !== null ? (
                        <span className="px-1 rounded-[3px] bg-black/10 dark:bg-white/10">
                          {intensity}/10
                        </span>
                      ) : (
                        <span className="capitalize opacity-85 truncate">{crisisType || 'Crise'}</span>
                      )}

                      {hasMedications && totalMedsCount > 1 && (
                        <span className="text-[9px] opacity-80 font-mono">
                          {totalMedsCount}x
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="h-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 mt-3 border-t border-[var(--card-border)] text-[11px] text-[var(--text-muted)]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500/25 border border-emerald-500/50" />
              <span>🍀 Milagre</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-500/25 border border-sky-500/50" />
              <span>🌀 Presença</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-orange-500/25 border border-orange-500/50" />
              <span>💥 Dor</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-violet-500/25 border border-violet-500/50" />
              <span>✨ Aura</span>
            </div>
            <div className="flex items-center gap-1">
              <span>💊</span>
              <span>Medicação</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--card-bg)] border border-[var(--card-border)]" />
              <span>Sem Registro</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-zinc-200/90 dark:bg-zinc-800/90 border border-zinc-300 dark:border-zinc-700" />
              <span>Antes da Conta</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Day Details Panel */}
      {selectedCalendarDay && (
        <div className="pt-5 border-t border-[var(--card-border)] space-y-3.5 animate-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--card-border)]">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Detalhes do Dia Selecionado
              </span>
              <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-2 capitalize">
                <CalendarIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                {formatDateFull(selectedCalendarDay)}
              </h4>
            </div>

            <div className="flex items-center gap-2">
              {activeCrisis ? (
                <>
                  <button
                    onClick={() => onEditInForm(selectedCalendarDay)}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar no Formulário</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="btn btn-danger p-1.5"
                    title="Excluir este registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onEditInForm(selectedCalendarDay)}
                  className="btn btn-primary text-xs py-1.5 px-3"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Registrar este Dia</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedCalendarDay(null)}
                className="btn btn-secondary p-1.5"
                title="Fechar detalhes"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {activeCrisis ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeCrisis.startTime && (
                  <span className="badge badge-neutral normal-case text-[var(--text-primary)]">
                    <Clock className="w-3 h-3 text-[var(--text-secondary)]" />
                    {formatPeriod(activeCrisis.startTime)}
                  </span>
                )}

                {activeCrisis.type && (
                  <span className="badge badge-neutral normal-case text-[var(--text-primary)]">
                    {activeCrisis.type === 'milagre' && '🍀 Milagre'}
                    {activeCrisis.type === 'presenca' && '🌀 Presença'}
                    {activeCrisis.type === 'dor' && '💥 Dor'}
                    {activeCrisis.type === 'aura' && '✨ Aura'}
                  </span>
                )}

                {activeCrisis.type !== 'milagre' && (
                  <IntensityBadge level={activeCrisis.intensity} showLabel />
                )}

                {activeCrisis.type !== 'milagre' && activeCrisis.painLocation && (
                  <span className="badge badge-neutral normal-case text-[var(--text-primary)]">
                    {activeCrisis.painLocation === 'esquerda' ? '⬅️ Esquerda' : activeCrisis.painLocation === 'direita' ? '➡️ Direita' : '↔️ Mista'}
                  </span>
                )}
              </div>

              {activeCrisis.medicationsTaken && activeCrisis.medicationsTaken.length > 0 && (
                <div className="space-y-1.5 p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5" />
                    Medicamentos Tomados
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCrisis.medicationsTaken.map((m, idx) => {
                      const reliefMap = {
                        total: '🌟 Alívio Total',
                        partial: '⚖️ Alívio Parcial',
                        none: '❌ Sem Alívio',
                        unknown: ''
                      };
                      const reliefText = m.relief && reliefMap[m.relief] ? ` • ${reliefMap[m.relief]}` : '';
                      const qty = m.quantity && m.quantity > 1 ? `${m.quantity}x ` : '';
                      return (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] text-xs text-[var(--text-primary)]"
                        >
                          💊 {qty}<strong>{m.name}</strong> {m.dosage ? `(${m.dosage})` : ''}
                          <span className="text-[11px] text-[var(--text-muted)]">{reliefText}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCrisis.symptoms && activeCrisis.symptoms.length > 0 && (
                  <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Sintomas
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {activeCrisis.symptoms.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] text-xs text-[var(--text-secondary)]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {activeCrisis.triggers && activeCrisis.triggers.length > 0 && (
                  <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500" /> Gatilhos
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {activeCrisis.triggers.map((t, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] text-xs text-amber-700 dark:text-amber-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {activeCrisis.notes && (
                <div className="p-3 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                    <FileText className="w-3 h-3 text-[var(--text-muted)]" /> Observações
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap">
                    {activeCrisis.notes}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-4 text-center space-y-1">
              <CheckCircle2
                className={`w-6 h-6 mx-auto ${
                  selectedCalendarDay && accountStartDateStr && selectedCalendarDay < accountStartDateStr
                    ? 'text-[var(--text-muted)]'
                    : 'text-[var(--color-above)]'
                }`}
              />
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {selectedCalendarDay && accountStartDateStr && selectedCalendarDay < accountStartDateStr
                  ? 'Dia anterior à criação da conta'
                  : 'Nenhum registro salvo para este dia'}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Clique em &quot;Registrar este Dia&quot; para adicionar um episódio.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
