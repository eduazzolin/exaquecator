import React from 'react';
import { CrisisRecord } from '../../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  formatDayMonth,
  calculateCrisisStreaks,
  formatStreakPeriod
} from '../../utils/dateUtils';
import {
  Activity,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Pill,
  Trophy
} from 'lucide-react';

interface AnalyticsDashboardProps {
  crises: CrisisRecord[];
  theme?: 'light' | 'dark';
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ crises, theme = 'light' }) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#a1a1aa' : '#71717a';
  const tooltipBg = isDark ? '#18181b' : '#ffffff';
  const tooltipBorder = isDark ? '#27272a' : '#e4e4e7';
  const tooltipText = isDark ? '#fafafa' : '#09090b';

  if (crises.length === 0) {
    return (
      <div className="glass p-12 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-16 h-16 rounded-full border border-dashed border-[var(--card-border)] flex items-center justify-center">
          <Activity className="w-7 h-7 text-[var(--text-muted)]" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">Sem dados suficientes</h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-sm">
            Adicione registros no Diário Clínico para visualizar gráficos de evolução, gatilhos e recordes.
          </p>
        </div>
      </div>
    );
  }

  const totalCrises = crises.length;
  const crisesWithIntensity = crises.filter(c => c.intensity !== null && c.intensity !== undefined);
  const avgIntensity = crisesWithIntensity.length > 0
    ? (crisesWithIntensity.reduce((acc, c) => acc + (c.intensity || 0), 0) / crisesWithIntensity.length).toFixed(1)
    : '-';

  // Triggers count
  const triggersMap: Record<string, number> = {};
  crises.forEach(c => {
    c.triggers?.forEach(t => { triggersMap[t] = (triggersMap[t] || 0) + 1; });
  });
  const triggersData = Object.entries(triggersMap)
    .map(([name, count]) => ({ name: name.split('/')[0].trim(), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Symptoms count
  const symptomsMap: Record<string, number> = {};
  crises.forEach(c => {
    c.symptoms?.forEach(s => { symptomsMap[s] = (symptomsMap[s] || 0) + 1; });
  });
  const symptomsData = Object.entries(symptomsMap)
    .map(([name, count]) => ({ name: name.split('(')[0].trim(), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Medication Efficacy
  const efficacyMap: Record<string, { total: number; partial: number; none: number }> = {};
  crises.forEach(c => {
    c.medicationsTaken?.forEach(m => {
      if (!efficacyMap[m.name]) {
        efficacyMap[m.name] = { total: 0, partial: 0, none: 0 };
      }
      if (m.relief === 'total') efficacyMap[m.name].total += 1;
      else if (m.relief === 'partial') efficacyMap[m.name].partial += 1;
      else if (m.relief === 'none') efficacyMap[m.name].none += 1;
    });
  });

  const medicationData = Object.entries(efficacyMap)
    .map(([name, stats]) => ({
      name,
      'Alívio Total': stats.total,
      'Alívio Parcial': stats.partial,
      'Sem Alívio': stats.none,
      totalCount: stats.total + stats.partial + stats.none
    }))
    .sort((a, b) => b.totalCount - a.totalCount)
    .slice(0, 5);

  // Streak & Records Stats
  const streakStats = calculateCrisisStreaks(crises);
  const {
    longestStreak,
    currentStreak,
    averageIntervalDays,
    totalMonitoredDays,
    totalFreeDays,
    freeDaysPercentage,
    topStreaks
  } = streakStats;

  const recordProgress = longestStreak && longestStreak.days > 0 && currentStreak
    ? Math.min(100, Math.round((currentStreak.days / longestStreak.days) * 100))
    : 0;

  // Timeline evolution data
  const timelineData = [...crises]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14)
    .map(c => ({
      date: formatDayMonth(c.date),
      intensidade: c.intensity !== null && c.intensity !== undefined ? c.intensity : 0,
      tipo: c.type || 'dor'
    }));

  // Budgeter-style hollow dot on chart
  const renderCustomDot = (props: any): React.ReactElement<SVGElement> => {
    const { cx, cy, payload } = props;
    if (!cx || !cy || isNaN(cx) || isNaN(cy)) return <g key={`empty-${cx}-${cy}`} />;
    const val = payload?.intensidade ?? 0;
    const strokeColor = val <= 3 ? 'var(--color-above)' : val >= 7 ? 'var(--color-below)' : '#d97706';
    return (
      <circle
        key={`dot-${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r={4}
        fill={tooltipBg}
        stroke={strokeColor}
        strokeWidth={2}
      />
    );
  };

  const CustomPainTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          style={{
            backgroundColor: tooltipBg,
            borderRadius: '8px',
            border: `1px solid ${tooltipBorder}`,
            boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
            padding: '10px 12px',
            fontSize: '0.8rem',
            color: tooltipText
          }}
        >
          <div style={{ borderBottom: `1px solid ${tooltipBorder}`, paddingBottom: '4px', marginBottom: '6px', fontWeight: 700 }}>
            Dia {label}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
            <span style={{ color: textColor }}>Intensidade:</span>
            <strong style={{ color: data.intensidade >= 7 ? 'var(--color-below)' : 'var(--text-primary)' }}>
              {data.intensidade > 0 ? `${data.intensidade}/10` : 'Sem dor'}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginTop: '2px' }}>
            <span style={{ color: textColor }}>Tipo:</span>
            <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{data.tipo}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: Budgeter Signature 3-Card KPI Grid (Margem / Valores Totais / Contagem Regressiva style) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* KPI Card 1: Tempo Sem Dor (Budgeter "Margem" style) */}
        <div className="glass p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Tempo Sem Dor
          </span>
          <div className="my-3">
            <span className="font-display text-4xl font-extrabold text-[var(--color-above)] leading-none block">
              {freeDaysPercentage}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>{totalFreeDays} de {totalMonitoredDays} dias livres</span>
            <span className="badge badge-above">Positivo</span>
          </div>
        </div>

        {/* KPI Card 2: Resumo Clínico (Budgeter "Valores Totais" ledger card with 1px + 3px double borders) */}
        <div className="glass p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Valores Clínicos
          </span>
          <div className="my-2.5 flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[var(--text-secondary)]">Total Registrado</span>
              <span className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                {totalCrises} {totalCrises === 1 ? 'dia' : 'dias'}
              </span>
            </div>
            <div className="border-t border-[var(--card-border)] pt-2 flex items-baseline justify-between">
              <span className="text-xs text-[var(--text-secondary)]">Intervalo Médio</span>
              <span className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                {averageIntervalDays !== null ? `~${averageIntervalDays}d` : '—'}
              </span>
            </div>
            <div
              className="pt-2 flex items-baseline justify-between"
              style={{ borderTop: '3px double var(--card-border)' }}
            >
              <span className="text-xs text-[var(--text-secondary)]">Média de Dor</span>
              <span className={`font-display text-xl font-extrabold ${avgIntensity !== '-' ? 'text-[var(--color-below)]' : 'text-[var(--text-muted)]'}`}>
                {avgIntensity !== '-' ? `${avgIntensity}/10` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* KPI Card 3: Sequência Atual & Recorde (Budgeter "Contagem Regressiva" style) */}
        <div className="glass p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Sequência Livre Atual
            </span>
            {currentStreak && longestStreak && currentStreak.days > 0 && currentStreak.days >= longestStreak.days && (
              <span className="badge badge-above">Recorde</span>
            )}
          </div>

          <div className="my-3">
            <div>
              <span className="font-display text-4xl font-extrabold text-[var(--text-primary)] leading-none">
                {currentStreak ? currentStreak.days : 0}
              </span>
              <span className="text-sm text-[var(--text-secondary)] ml-1.5">
                {currentStreak?.days === 1 ? 'dia livre' : 'dias livres'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Maior recorde: <strong className="text-[var(--text-primary)]">{longestStreak ? `${longestStreak.days} dias` : '—'}</strong>
            </p>
          </div>

          {/* Progress toward personal record */}
          <div className="w-full h-2 rounded-full bg-[var(--card-border)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${recordProgress}%`,
                background: 'linear-gradient(90deg, var(--color-above), #34d399)'
              }}
            />
          </div>
        </div>

      </div>

      {/* SECTION 2: Pain Evolution Chart (Budgeter Chart Card Style) */}
      <div className="glass p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--color-primary)]" />
            Evolução da Intensidade da Dor
          </h3>
          <span className="badge badge-neutral">Escala 0–10</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="painGradientBudgeter" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-below)" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="var(--color-below)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--card-border)" />
              <XAxis
                dataKey="date"
                stroke={textColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                domain={[0, 10]}
                ticks={[0, 2, 4, 6, 8, 10]}
                stroke={textColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomPainTooltip />} />
              <Area
                type="monotone"
                dataKey="intensidade"
                stroke="var(--color-below)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#painGradientBudgeter)"
                dot={renderCustomDot}
                activeDot={{ r: 6, fill: tooltipBg, stroke: 'var(--color-below)', strokeWidth: 2 }}
                name="Intensidade"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 3: Triggers & Symptoms Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Gatilhos Mais Frequentes
            </h3>
            {triggersData[0] && (
              <span className="text-[11px] text-[var(--text-muted)] font-mono">
                Top: {triggersData[0].count}x
              </span>
            )}
          </div>
          <div className="h-48 w-full">
            {triggersData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={triggersData} layout="vertical" margin={{ top: 5, right: 12, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--card-border)" />
                  <XAxis type="number" stroke={textColor} fontSize={10} allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" stroke={textColor} fontSize={11} width={100} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '8px', fontSize: '11px', color: tooltipText }}
                  />
                  <Bar dataKey="count" fill="#d97706" radius={[0, 4, 4, 0]} name="Ocorrências" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-[var(--text-muted)] text-center pt-16">Nenhum gatilho registrado</p>
            )}
          </div>
        </div>

        <div className="glass p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
              Sintomas Mais Comuns
            </h3>
            {symptomsData[0] && (
              <span className="text-[11px] text-[var(--text-muted)] font-mono">
                Top: {symptomsData[0].count}x
              </span>
            )}
          </div>
          <div className="h-48 w-full">
            {symptomsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={symptomsData} layout="vertical" margin={{ top: 5, right: 12, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--card-border)" />
                  <XAxis type="number" stroke={textColor} fontSize={10} allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" stroke={textColor} fontSize={11} width={100} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '8px', fontSize: '11px', color: tooltipText }}
                  />
                  <Bar dataKey="count" fill={isDark ? '#e4e4e7' : '#18181b'} radius={[0, 4, 4, 0]} name="Ocorrências" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-[var(--text-muted)] text-center pt-16">Nenhum sintoma registrado</p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 4: Medication Efficacy */}
      {medicationData.length > 0 && (
        <div className="glass p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
              <Pill className="w-4 h-4 text-[var(--color-primary)]" />
              Eficácia dos Medicamentos
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Total</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Parcial</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Sem Alívio</span>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={medicationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--card-border)" />
                <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke={textColor} fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '8px', fontSize: '11px', color: tooltipText }}
                />
                <Bar dataKey="Alívio Total" stackId="a" fill="#10b981" />
                <Bar dataKey="Alívio Parcial" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Sem Alívio" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* SECTION 5: Ranking Table (Budgeter Formal Table Style) */}
      <div className="glass p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            Tabela de Recordes Sem Crises
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Histórico dos maiores intervalos consecutivos sem episódios registrados.
          </p>
        </div>

        {topStreaks.length > 0 ? (
          <div className="table-container">
            <table className="budget-table">
              <thead>
                <tr>
                  <th style={{ width: '12%' }}>Pos.</th>
                  <th style={{ width: '48%' }}>Período</th>
                  <th style={{ width: '20%' }}>Status</th>
                  <th style={{ width: '20%', textAlign: 'right' }}>Duração</th>
                </tr>
              </thead>
              <tbody>
                {topStreaks.map((streak, idx) => {
                  const medal = idx === 0 ? '🥇 1º' : idx === 1 ? '🥈 2º' : idx === 2 ? '🥉 3º' : `#${idx + 1}`;
                  return (
                    <tr key={`${streak.startDate}-${streak.endDate}-${idx}`} className={streak.isCurrent ? 'active-row' : ''}>
                      <td className="font-semibold text-[var(--text-primary)] whitespace-nowrap">{medal}</td>
                      <td className="font-medium text-[var(--text-primary)]">{formatStreakPeriod(streak)}</td>
                      <td>
                        {streak.isCurrent ? (
                          <span className="badge badge-above">Em andamento</span>
                        ) : (
                          <span className="badge badge-neutral">Concluído</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} className="font-bold text-[var(--color-above)] whitespace-nowrap">
                        {streak.days} {streak.days === 1 ? 'dia' : 'dias'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-center">
            <p className="text-xs text-[var(--text-muted)]">
              Continue registrando seus dias para acompanhar os intervalos livres de dor.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
