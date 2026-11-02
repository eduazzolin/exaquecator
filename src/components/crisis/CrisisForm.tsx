import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { MedicationTaken, ReliefLevel, CrisisType, PainLocation } from '../../types';
import { getIntensityColor, PERIOD_OPTIONS } from '../../utils/constants';
import { formatDateFull } from '../../utils/dateUtils';
import { TagPicker } from '../common/TagPicker';
import { MiniDatePicker } from '../common/MiniDatePicker';
import {
  Plus,
  Minus,
  Pill,
  Save,
  Check,
  X,
  Trash2,
  CheckCircle2,
  ChevronUp,
  SlidersHorizontal,
  Pencil,
  ClipboardList
} from 'lucide-react';

interface CrisisFormProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  isExpanded?: boolean;
  onToggleExpand?: (expanded: boolean) => void;
}

export const CrisisForm: React.FC<CrisisFormProps> = ({
  selectedDate,
  onDateChange,
  isExpanded: isExpandedProp,
  onToggleExpand
}) => {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isFormExpanded = isExpandedProp !== undefined ? isExpandedProp : internalExpanded;

  const setExpanded = (expanded: boolean) => {
    if (onToggleExpand) {
      onToggleExpand(expanded);
    } else {
      setInternalExpanded(expanded);
    }
  };

  const {
    crises,
    addCrisis,
    updateCrisis,
    deleteCrisis,
    medications,
    symptomSuggestions,
    triggerSuggestions,
    addCustomSymptom,
    addCustomTrigger
  } = useData();

  const existingCrisis = crises.find(c => c.date === selectedDate);

  const [startTime, setStartTime] = useState<string>('');
  const [type, setType] = useState<CrisisType | null>('presenca');
  const [intensity, setIntensity] = useState<number | null>(null);
  const [painLocation, setPainLocation] = useState<PainLocation | null>(null);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [medicationsTaken, setMedicationsTaken] = useState<MedicationTaken[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isAddingCustomMed, setIsAddingCustomMed] = useState(false);
  const [customMedName, setCustomMedName] = useState('');
  const [customMedDosage, setCustomMedDosage] = useState('');

  useEffect(() => {
    if (existingCrisis) {
      setStartTime(existingCrisis.startTime || '');
      setType(existingCrisis.type ?? 'presenca');
      setIntensity(existingCrisis.intensity ?? null);
      setPainLocation(existingCrisis.painLocation ?? null);
      setSymptoms(existingCrisis.symptoms || []);
      setTriggers(existingCrisis.triggers || []);
      setMedicationsTaken(existingCrisis.medicationsTaken || []);
      setNotes(existingCrisis.notes || '');
    } else {
      setStartTime('');
      setType('presenca');
      setIntensity(null);
      setPainLocation(null);
      setSymptoms([]);
      setTriggers([]);
      setMedicationsTaken([]);
      setNotes('');
    }
  }, [selectedDate, existingCrisis]);

  const handleTypeClick = (selectedType: CrisisType) => {
    setType(type === selectedType ? null : selectedType);
  };

  const handleIntensityClick = (num: number) => {
    setIntensity(intensity === num ? null : num);
  };

  const toggleMedication = (name: string, defaultDosage: string, medId?: string) => {
    const existingIndex = medicationsTaken.findIndex(m => m.name.toLowerCase() === name.toLowerCase());
    if (existingIndex >= 0) {
      setMedicationsTaken(medicationsTaken.filter((_, i) => i !== existingIndex));
    } else {
      setMedicationsTaken([
        ...medicationsTaken,
        {
          medicationId: medId,
          name,
          dosage: defaultDosage,
          quantity: 1,
          relief: 'total'
        }
      ]);
    }
  };

  const handleUpdateMedRelief = (index: number, relief: ReliefLevel) => {
    const updated = [...medicationsTaken];
    updated[index] = { ...updated[index], relief };
    setMedicationsTaken(updated);
  };

  const handleUpdateMedQuantity = (index: number, delta: number) => {
    const updated = [...medicationsTaken];
    const currentQty = updated[index].quantity || 1;
    const newQty = Math.max(1, currentQty + delta);
    updated[index] = { ...updated[index], quantity: newQty };
    setMedicationsTaken(updated);
  };

  const handleRemoveMed = (index: number) => {
    setMedicationsTaken(medicationsTaken.filter((_, i) => i !== index));
  };

  const handleAddCustomMed = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (customMedName.trim()) {
      setMedicationsTaken([
        ...medicationsTaken,
        {
          name: customMedName.trim(),
          dosage: customMedDosage.trim(),
          quantity: 1,
          relief: 'total'
        }
      ]);
      setCustomMedName('');
      setCustomMedDosage('');
      setIsAddingCustomMed(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const isMilagre = type === 'milagre';
      const recordData = {
        date: selectedDate,
        startTime: startTime.trim() || undefined,
        type,
        intensity: isMilagre ? null : intensity,
        painLocation: isMilagre ? null : (painLocation || null),
        symptoms: isMilagre ? [] : symptoms,
        triggers,
        medicationsTaken: isMilagre ? [] : medicationsTaken,
        notes: notes.trim()
      };

      if (existingCrisis) {
        await updateCrisis({
          ...recordData,
          id: existingCrisis.id,
          userId: existingCrisis.userId,
          createdAt: existingCrisis.createdAt,
          updatedAt: new Date().toISOString()
        });
      } else {
        await addCrisis(recordData);
      }
      setExpanded(false);
    } catch (err) {
      console.error('Error saving crisis:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existingCrisis) return;
    if (window.confirm(`Deseja excluir o registro do dia ${formatDateFull(selectedDate)}?`)) {
      await deleteCrisis(existingCrisis.id);
      setExpanded(false);
    }
  };

  const handleMarkPainFree = async () => {
    if (existingCrisis) {
      if (window.confirm('Marcar este dia como "Sem Dor" (remover registro)?')) {
        await deleteCrisis(existingCrisis.id);
        setExpanded(false);
      }
    }
  };

  const currentColor = intensity !== null ? getIntensityColor(intensity) : null;

  // Compact Quick-Action Bar (Budgeter Formal Card Style)
  if (!isFormExpanded) {
    return (
      <div
        className={`p-4 sm:p-5 rounded-[8px] transition-all duration-200 border flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
          existingCrisis
            ? 'bg-amber-50/90 dark:bg-amber-500/[0.08] border-amber-500/50 ring-1 ring-amber-500/20 shadow-sm'
            : 'glass'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mr-1">
            <ClipboardList className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
            <span>Registro Diário</span>
          </div>

          <MiniDatePicker
            value={selectedDate}
            onChange={onDateChange}
          />

          {existingCrisis ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35">
                <span>
                  {existingCrisis.type === 'presenca' ? '🌀' : existingCrisis.type === 'dor' ? '💥' : existingCrisis.type === 'aura' ? '✨' : '🍀'}
                </span>
                <span className="capitalize">{existingCrisis.type || 'Episódio'}</span>
                {existingCrisis.intensity !== null && existingCrisis.intensity !== undefined && (
                  <span className="opacity-80">({existingCrisis.intensity}/10)</span>
                )}
              </span>

              {existingCrisis.medicationsTaken && existingCrisis.medicationsTaken.length > 0 && (
                <span className="badge badge-neutral normal-case font-semibold text-[var(--text-secondary)]">
                  💊 {existingCrisis.medicationsTaken.length} {existingCrisis.medicationsTaken.length === 1 ? 'remédio' : 'remédios'}
                </span>
              )}
            </div>
          ) : (
            <span className="badge badge-above normal-case font-medium">
              ✓ Sem registro nesta data
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {existingCrisis ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="btn w-full sm:w-auto px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-sm cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Editar Registro</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="btn btn-primary w-full sm:w-auto px-4 py-2 text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Registrar Episódio</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-5 sm:p-6 space-y-6 rounded-[8px] transition-all duration-200 border ${
        existingCrisis
          ? 'bg-amber-50/90 dark:bg-amber-500/[0.08] border-amber-500/50 ring-1 ring-amber-500/25 shadow-md'
          : 'glass'
      }`}
    >
      {/* Banner Exclusivo do Modo de Edição */}
      {existingCrisis && (
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[4px] bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-300 text-xs font-medium animate-in">
          <div className="flex items-center gap-2">
            <Pencil className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
            <span><strong>Modo de Edição:</strong> Alterando registro salvo desta data.</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-[4px] border border-amber-500/35 shrink-0">
            Editando
          </span>
        </div>
      )}

      {/* 1. Barra Superior: Título, Data, Período e Recolher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-[var(--card-border)]">
        <div className="flex flex-wrap items-center gap-3">
          <MiniDatePicker
            value={selectedDate}
            onChange={onDateChange}
          />

          <div className="flex items-center p-0.5 bg-[var(--bg-secondary)] border border-[var(--card-border)] rounded-[6px] text-xs">
            {PERIOD_OPTIONS.map(opt => {
              const isSelected = startTime === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStartTime(isSelected ? '' : opt.id)}
                  className={`px-2.5 py-1 rounded-[4px] text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-sm font-semibold border border-[var(--card-border)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {!existingCrisis && (
            <button
              type="button"
              onClick={handleMarkPainFree}
              className="badge badge-above cursor-pointer hover:opacity-85 transition-opacity py-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Dia Livre de Dor
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="btn btn-secondary py-1.5 px-2.5 text-xs"
            title="Recolher formulário"
          >
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Recolher</span>
          </button>
        </div>
      </div>

      {/* Formulário Completo e Direto na Tela */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 2. TIPO DO EPISÓDIO */}
        <div>
          <label className="form-label">Tipo do Episódio</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              {
                id: 'presenca' as CrisisType,
                label: 'Presença',
                emoji: '🌀',
                desc: 'Sensação ou pródromo',
                selectedClasses: 'border-sky-500/60 bg-sky-500/10 text-sky-800 dark:text-sky-200 ring-1 ring-sky-500/30',
                badgeClasses: 'bg-sky-600 text-white',
                descClasses: 'text-sky-700/80 dark:text-sky-300/80'
              },
              {
                id: 'dor' as CrisisType,
                label: 'Dor',
                emoji: '💥',
                desc: 'Cefaleia ou enxaqueca',
                selectedClasses: 'border-rose-500/60 bg-rose-500/10 text-rose-800 dark:text-rose-200 ring-1 ring-rose-500/30',
                badgeClasses: 'bg-rose-600 text-white',
                descClasses: 'text-rose-700/80 dark:text-rose-300/80'
              },
              {
                id: 'aura' as CrisisType,
                label: 'Aura',
                emoji: '✨',
                desc: 'Visual ou sensorial',
                selectedClasses: 'border-violet-500/60 bg-violet-500/10 text-violet-800 dark:text-violet-200 ring-1 ring-violet-500/30',
                badgeClasses: 'bg-violet-600 text-white',
                descClasses: 'text-violet-700/80 dark:text-violet-300/80'
              },
              {
                id: 'milagre' as CrisisType,
                label: 'Milagre',
                emoji: '🍀',
                desc: 'Gatilho sem crise',
                selectedClasses: 'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500/30',
                badgeClasses: 'bg-emerald-600 text-white',
                descClasses: 'text-emerald-700/80 dark:text-emerald-300/80'
              }
            ].map(opt => {
              const isSelected = type === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleTypeClick(opt.id)}
                  className={`p-3 rounded-[6px] border text-left transition-all cursor-pointer ${
                    isSelected
                      ? `${opt.selectedClasses} shadow-sm`
                      : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{opt.emoji}</span>
                      <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">{opt.label}</span>
                    </div>
                    {isSelected ? (
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${opt.badgeClasses}`}>
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-[var(--card-border)]" />
                    )}
                  </div>
                  <p className={`text-[11px] pl-6 ${isSelected ? opt.descClasses : 'text-[var(--text-muted)]'}`}>
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. REMÉDIOS RÁPIDOS / TOMADOS */}
        {type !== 'milagre' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="form-label mb-0 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                Remédios Rápidos
              </label>
              {medicationsTaken.length > 0 && (
                <span className="badge badge-neutral normal-case text-[var(--text-primary)]">
                  {medicationsTaken.length} {medicationsTaken.length === 1 ? 'selecionado' : 'selecionados'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {medications.map(med => {
                const isSelected = medicationsTaken.some(m => m.name.toLowerCase() === med.name.toLowerCase());
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => toggleMedication(med.name, med.dosage, med.id)}
                    className={`text-xs px-3 py-1.5 rounded-[4px] border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-[var(--bg-primary)] font-semibold shadow-sm'
                        : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)]'
                    }`}
                  >
                    <span>💊 {med.name}</span>
                    {med.dosage && (
                      <span className={`text-[10px] ${isSelected ? 'opacity-80' : 'text-[var(--text-muted)]'}`}>
                        ({med.dosage})
                      </span>
                    )}
                    {isSelected && <Check className="w-3 h-3" />}
                  </button>
                );
              })}

              {!isAddingCustomMed ? (
                <button
                  type="button"
                  onClick={() => setIsAddingCustomMed(true)}
                  className="text-xs px-2.5 py-1.5 rounded-[4px] border border-dashed border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)] transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Outro remédio</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 p-1.5 bg-[var(--bg-secondary)] rounded-[6px] border border-[var(--card-border)] flex-wrap">
                  <input
                    type="text"
                    placeholder="Nome"
                    value={customMedName}
                    onChange={e => setCustomMedName(e.target.value)}
                    autoFocus
                    className="input-field text-xs py-1 px-2.5 w-32 h-[30px]"
                  />
                  <input
                    type="text"
                    placeholder="Dose"
                    value={customMedDosage}
                    onChange={e => setCustomMedDosage(e.target.value)}
                    className="input-field text-xs py-1 px-2 w-20 h-[30px]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCustomMed()}
                    className="btn btn-primary text-xs py-1 px-2.5 h-[30px]"
                  >
                    Adicionar
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingCustomMed(false)}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {medicationsTaken.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {medicationsTaken.map((m, idx) => (
                  <div key={idx} className="p-2.5 rounded-[6px] bg-[var(--bg-secondary)] border border-[var(--card-border)] flex items-center justify-between gap-2.5">
                    <div className="truncate">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate flex items-center gap-1">
                        <span>💊</span> {m.name}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">{m.dosage || 'Sem dosagem'}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex items-center gap-1 bg-[var(--card-bg)] border border-[var(--card-border)] px-1 py-0.5 rounded-[4px]">
                        <button
                          type="button"
                          onClick={() => handleUpdateMedQuantity(idx, -1)}
                          className="w-5 h-5 rounded-[3px] text-xs flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                          title="Diminuir"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center text-[var(--text-primary)]">{m.quantity || 1}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMedQuantity(idx, 1)}
                          className="w-5 h-5 rounded-[3px] text-xs flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                          title="Aumentar"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <select
                        value={m.relief || 'total'}
                        onChange={e => handleUpdateMedRelief(idx, e.target.value as ReliefLevel)}
                        className="text-xs py-1 px-2 rounded-[4px] bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text-primary)] outline-none cursor-pointer"
                      >
                        <option value="total">🌟 Total</option>
                        <option value="partial">⚖️ Parcial</option>
                        <option value="none">❌ Sem alívio</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleRemoveMed(idx)}
                        className="p-1 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--color-below)] hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remover"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. GATILHOS ACIONADOS (MODO MILAGRE) */}
        {type === 'milagre' && (
          <div className="p-4 rounded-[6px] bg-emerald-500/5 border border-emerald-500/25 space-y-3 animate-in">
            <label className="form-label mb-0 text-emerald-800 dark:text-emerald-300">
              🎯 Gatilhos Acionados
            </label>
            <TagPicker
              label=""
              options={triggerSuggestions}
              selected={triggers}
              onChange={setTriggers}
              placeholderCustom="Outro gatilho..."
              onAddCustom={addCustomTrigger}
            />
          </div>
        )}

        {/* 5. DESCRIÇÃO / OBSERVAÇÕES */}
        <div>
          <label className="form-label">Descrição / Observações</label>
          <textarea
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Anotações clínicas ou contexto do dia..."
            className="input-field text-xs min-h-[88px] resize-y leading-relaxed"
          />
        </div>

        {/* 6. DETALHAMENTOS OPCIONAIS (SEMPRE VISÍVEL NO CORPO DO FORMULÁRIO) */}
        {type !== 'milagre' && (
          <div className="border border-[var(--card-border)] rounded-[6px] bg-[var(--bg-secondary)]/50 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--card-border)] bg-[var(--bg-secondary)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Detalhamento Clínico
                </span>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">Opcional</span>
            </div>

            <div className="p-4 space-y-4">
              {/* Intensidade + Local side by side on desktop */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                {/* Intensidade da Dor */}
                <div className="lg:col-span-7 space-y-2 p-3.5 rounded-[6px] bg-[var(--card-bg)] border border-[var(--card-border)]">
                  <div className="flex items-center justify-between">
                    <label className="form-label mb-0">Intensidade da Dor (1 a 10)</label>
                    {intensity !== null ? (
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${currentColor?.bg} ${currentColor?.text} ${currentColor?.border}`}>
                        {intensity}/10 • {currentColor?.label}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--text-muted)]">Não informada</span>
                    )}
                  </div>

                  <div className="grid grid-cols-10 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => {
                      const isSelected = intensity === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleIntensityClick(num)}
                          className={`h-9 rounded-[4px] text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] border border-[var(--color-primary)] shadow-sm'
                              : 'bg-[var(--bg-secondary)] border border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)]'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Local da Dor */}
                <div className="lg:col-span-5 space-y-2 p-3.5 rounded-[6px] bg-[var(--card-bg)] border border-[var(--card-border)]">
                  <div className="flex items-center justify-between">
                    <label className="form-label mb-0">Local da Dor</label>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {painLocation === 'mista' ? 'Bilateral' : painLocation === 'esquerda' ? 'Esquerdo' : painLocation === 'direita' ? 'Direito' : 'Não informado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'esquerda' as PainLocation, label: 'Esquerda', icon: '⬅️' },
                      { id: 'direita' as PainLocation, label: 'Direita', icon: '➡️' },
                      { id: 'mista' as PainLocation, label: 'Mista', icon: '↔️' }
                    ].map(opt => {
                      const isSelected = painLocation === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPainLocation(isSelected ? null : opt.id)}
                          className={`h-9 rounded-[4px] text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] border border-[var(--color-primary)] shadow-sm'
                              : 'bg-[var(--bg-secondary)] border border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)]'
                          }`}
                        >
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <TagPicker
                label="Sintomas"
                options={symptomSuggestions}
                selected={symptoms}
                onChange={setSymptoms}
                placeholderCustom="Outro sintoma..."
                onAddCustom={addCustomSymptom}
              />

              <TagPicker
                label="Gatilhos"
                options={triggerSuggestions}
                selected={triggers}
                onChange={setTriggers}
                placeholderCustom="Outro gatilho..."
                onAddCustom={addCustomTrigger}
              />
            </div>
          </div>
        )}

        {/* 7. BARRA DE AÇÕES */}
        <div className="pt-4 border-t border-[var(--card-border)] flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            {existingCrisis && (
              <span className="text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1.5">
                <Pencil className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>Alterando registro de <strong>{formatDateFull(selectedDate)}</strong></span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="btn btn-secondary text-xs py-2 px-3.5"
            >
              Cancelar
            </button>

            {existingCrisis && (
              <button
                type="button"
                onClick={handleDelete}
                className="btn btn-danger text-xs py-2 px-3"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`btn text-xs py-2 px-5 cursor-pointer ${
                existingCrisis
                  ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold shadow-sm'
                  : 'btn-primary'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Salvando...' : (existingCrisis ? 'Atualizar Registro' : 'Salvar Registro')}</span>
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
