import React, { useState } from 'react';
import { CrisisRecord } from '../../types';
import { formatDateFull } from '../../utils/dateUtils';
import { IntensityBadge } from '../common/IntensityBadge';
import { formatPeriod } from '../../utils/constants';
import {
  Calendar,
  Pill,
  ChevronDown,
  ChevronUp,
  Sparkles,
  AlertTriangle,
  FileText,
  Edit3,
  Trash2
} from 'lucide-react';
import { useData } from '../../context/DataContext';

interface RecentEpisodesFeedProps {
  crises: CrisisRecord[];
  onEditEpisode?: (date: string) => void;
}

export const RecentEpisodesFeed: React.FC<RecentEpisodesFeedProps> = ({
  crises,
  onEditEpisode
}) => {
  const { deleteCrisis } = useData();
  const [expandedCrisisId, setExpandedCrisisId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const allSortedCrises = [...crises].sort((a, b) => b.date.localeCompare(a.date));
  const sortedCrises = showAll ? allSortedCrises : allSortedCrises.slice(0, 5);

  if (allSortedCrises.length === 0) return null;

  const toggleExpand = (crisisId: string) => {
    setExpandedCrisisId(prev => (prev === crisisId ? null : crisisId));
  };

  const handleDelete = async (e: React.MouseEvent, crisis: CrisisRecord) => {
    e.stopPropagation();
    if (window.confirm(`Deseja excluir o registro do dia ${formatDateFull(crisis.date)}?`)) {
      await deleteCrisis(crisis.id);
      if (expandedCrisisId === crisis.id) {
        setExpandedCrisisId(null);
      }
    }
  };

  return (
    <div className="glass p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between pb-3.5 border-b border-[var(--card-border)]">
        <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[var(--color-primary)]" />
          Episódios Recentes
        </h3>
        <span className="badge badge-neutral normal-case font-semibold">
          {allSortedCrises.length > 5 && !showAll
            ? `5 de ${allSortedCrises.length}`
            : `${allSortedCrises.length} ${allSortedCrises.length === 1 ? 'registro' : 'registros'}`}
        </span>
      </div>

      <div className="space-y-2.5">
        {sortedCrises.map(crisis => {
          const isExpanded = expandedCrisisId === crisis.id;

          return (
            <div
              key={crisis.id}
              className={`rounded-[6px] border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-[var(--bg-secondary)] border-[var(--color-primary)] shadow-sm'
                  : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--card-border-hover)]'
              }`}
            >
              {/* Card Header / Summary (Budgeter PeriodList item style) */}
              <div
                onClick={() => toggleExpand(crisis.id)}
                className="p-3.5 cursor-pointer flex items-center justify-between gap-3 group select-none"
                title={isExpanded ? 'Recolher detalhes' : 'Ver detalhes'}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-xs sm:text-sm text-[var(--text-primary)] capitalize">
                      {formatDateFull(crisis.date)}
                    </span>
                    {crisis.startTime && (
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatPeriod(crisis.startTime)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {crisis.type && (
                      <span className={`text-[11px] px-2 py-0.5 rounded-[4px] border font-semibold ${
                        crisis.type === 'milagre'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-[var(--bg-secondary)] border-[var(--card-border)] text-[var(--text-primary)]'
                      }`}>
                        {crisis.type === 'milagre' && '🍀 Milagre'}
                        {crisis.type === 'presenca' && '🌀 Presença'}
                        {crisis.type === 'dor' && '💥 Dor'}
                        {crisis.type === 'aura' && '✨ Aura'}
                      </span>
                    )}

                    {crisis.type !== 'milagre' && (
                      <IntensityBadge level={crisis.intensity} size="sm" />
                    )}

                    {crisis.type !== 'milagre' && crisis.painLocation && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-[var(--text-secondary)] font-medium">
                        {crisis.painLocation === 'esquerda' ? '⬅️ Esquerda' : crisis.painLocation === 'direita' ? '➡️ Direita' : '↔️ Mista'}
                      </span>
                    )}

                    {crisis.medicationsTaken && crisis.medicationsTaken.length > 0 && (
                      <span className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                        <Pill className="w-3 h-3 text-[var(--text-secondary)]" />
                        <span className="truncate max-w-[140px]">
                          {crisis.medicationsTaken.map(m => m.name).join(', ')}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-1.5 rounded-[4px] border border-transparent group-hover:border-[var(--card-border)] group-hover:bg-[var(--bg-secondary)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-all shrink-0">
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-[var(--text-primary)]' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--card-border)] space-y-3 animate-in">
                  {crisis.medicationsTaken && crisis.medicationsTaken.length > 0 && (
                    <div className="space-y-1.5 p-2.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                        <Pill className="w-3 h-3" />
                        Medicamentos Tomados
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {crisis.medicationsTaken.map((m, idx) => {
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
                              className="px-2 py-0.5 rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-xs text-[var(--text-primary)]"
                            >
                              💊 {qty}<strong>{m.name}</strong> {m.dosage ? `(${m.dosage})` : ''}
                              <span className="text-[10px] text-[var(--text-muted)]">{reliefText}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {((crisis.symptoms && crisis.symptoms.length > 0) || (crisis.triggers && crisis.triggers.length > 0)) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {crisis.symptoms && crisis.symptoms.length > 0 && (
                        <div className="p-2.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Sintomas
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {crisis.symptoms.map((s, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded-[3px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-xs text-[var(--text-secondary)]">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {crisis.triggers && crisis.triggers.length > 0 && (
                        <div className="p-2.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" /> Gatilhos
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {crisis.triggers.map((t, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded-[3px] bg-[var(--bg-secondary)] border border-[var(--card-border)] text-xs text-amber-700 dark:text-amber-300">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {crisis.notes && (
                    <div className="p-2.5 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1">
                        <FileText className="w-3 h-3 text-[var(--text-muted)]" /> Observações
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap">
                        {crisis.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--card-border)]">
                    {onEditEpisode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEpisode(crisis.date);
                        }}
                        className="btn btn-secondary text-xs py-1 px-2.5"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Editar no Formulário</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, crisis)}
                      className="btn btn-danger p-1.5"
                      title="Excluir registro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allSortedCrises.length > 5 && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="btn btn-secondary w-full text-xs py-2"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Mostrar menos (5 mais recentes)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Ver todos os {allSortedCrises.length} episódios (+{allSortedCrises.length - 5})</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
