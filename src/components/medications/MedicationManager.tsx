import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Medication, MedicationCategory } from '../../types';
import { Pill, Plus, Star, Edit2, Trash2, X, Sparkles } from 'lucide-react';

export const MedicationManager: React.FC = () => {
  const {
    medications,
    addMedication,
    updateMedication,
    deleteMedication,
    toggleMedicationFavorite
  } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [category, setCategory] = useState<MedicationCategory>('abortive');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(true);

  const openNewModal = () => {
    setEditingMed(null);
    setName('');
    setDosage('');
    setCategory('abortive');
    setNotes('');
    setIsFavorite(true);
    setIsModalOpen(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setName(med.name);
    setDosage(med.dosage);
    setCategory(med.category);
    setNotes(med.notes || '');
    setIsFavorite(Boolean(med.isFavorite));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingMed) {
      await updateMedication({
        ...editingMed,
        name: name.trim(),
        dosage: dosage.trim(),
        category,
        notes: notes.trim(),
        isFavorite
      });
    } else {
      await addMedication({
        name: name.trim(),
        dosage: dosage.trim(),
        category,
        notes: notes.trim(),
        isFavorite
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Excluir este medicamento do catálogo?')) {
      deleteMedication(id);
    }
  };

  const getCategoryLabel = (cat: MedicationCategory) => {
    switch (cat) {
      case 'abortive':
        return { label: 'Abortivo / SOS', color: 'text-violet-700 dark:text-violet-300 bg-violet-500/10 border-violet-500/25' };
      case 'painkiller':
        return { label: 'Analgésico / Anti-inflamatório', color: 'text-sky-700 dark:text-sky-300 bg-sky-500/10 border-sky-500/25' };
      case 'preventive':
        return { label: 'Uso Contínuo / Preventivo', color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25' };
      case 'other':
        return { label: 'Outro', color: 'text-[var(--text-secondary)] bg-[var(--bg-secondary)] border-[var(--card-border)]' };
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Action Bar Card */}
      <div className="glass p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Cadastre seus medicamentos habituais para selecioná-los com 1 clique no formulário diário.
        </p>

        <button
          onClick={openNewModal}
          className="btn btn-primary text-xs self-start sm:self-auto py-2 px-4 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Medicamento</span>
        </button>
      </div>

      {/* Grid of Medications */}
      {medications.length === 0 ? (
        <div className="glass p-12 text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full border border-dashed border-[var(--card-border)] flex items-center justify-center">
            <Pill className="w-7 h-7 text-[var(--text-muted)]" />
          </div>
          <div>
            <p className="text-[var(--text-primary)] font-bold text-base">Nenhum medicamento cadastrado</p>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              Adicione seus medicamentos para agilizar o registro diário.
            </p>
          </div>
          <button
            onClick={openNewModal}
            className="btn btn-primary text-xs mt-1"
          >
            <Plus className="w-4 h-4" /> Cadastrar Primeiro Medicamento
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {medications.map(med => {
            const catInfo = getCategoryLabel(med.category);
            return (
              <div
                key={med.id}
                className="glass glass-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div>
                      <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight">{med.name}</h3>
                      <span className="text-xs font-mono text-[var(--text-secondary)]">{med.dosage || 'Dose não especificada'}</span>
                    </div>

                    <button
                      onClick={() => toggleMedicationFavorite(med.id)}
                      className={`p-1.5 rounded-[4px] border transition-colors cursor-pointer ${
                        med.isFavorite
                          ? 'text-amber-500 bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20'
                          : 'text-[var(--text-muted)] bg-[var(--bg-secondary)] border-[var(--card-border)] hover:text-[var(--text-primary)]'
                      }`}
                      title={med.isFavorite ? 'Remover dos favoritos' : 'Favoritar para acesso rápido'}
                    >
                      <Star className={`w-4 h-4 ${med.isFavorite ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>

                  <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] border mb-2 ${catInfo.color}`}>
                    {catInfo.label}
                  </span>

                  {med.notes && (
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1">
                      {med.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 mt-4 border-t border-[var(--card-border)] text-xs">
                  {med.isFavorite ? (
                    <span className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1 font-semibold">
                      <Sparkles className="w-3 h-3" /> Favorito Rápido
                    </span>
                  ) : <span />}

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(med)}
                      className="btn btn-secondary p-1.5"
                      title="Editar"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(med.id)}
                      className="btn btn-danger p-1.5"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add / Edit (Budgeter Modal Style) */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="modal-content text-[var(--text-primary)]">
            <div className="px-5 py-4 bg-[var(--bg-secondary)] border-b border-[var(--card-border)] flex items-center justify-between">
              <h3 className="font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
                <Pill className="w-4 h-4 text-[var(--color-primary)]" />
                {editingMed ? 'Editar Medicamento' : 'Novo Medicamento'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="btn btn-secondary p-1.5"
                title="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="form-label">Nome do Medicamento *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sumatriptana, Naratriptana, Dipirona"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <div>
                <label className="form-label">Dosagem Padrão</label>
                <input
                  type="text"
                  placeholder="Ex: 50mg, 1g, 2.5mg"
                  value={dosage}
                  onChange={e => setDosage(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <div>
                <label className="form-label">Categoria</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as MedicationCategory)}
                  className="input-field text-xs"
                >
                  <option value="abortive">Abortivo / SOS (Crise)</option>
                  <option value="painkiller">Analgésico / Anti-inflamatório</option>
                  <option value="preventive">Uso Contínuo / Preventivo</option>
                  <option value="other">Outro</option>
                </select>
              </div>

              <div>
                <label className="form-label">Observações</label>
                <textarea
                  rows={2}
                  placeholder="Posologia ou orientações médicas..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="input-field text-xs resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-[4px] bg-[var(--bg-secondary)] border border-[var(--card-border)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFavorite}
                  onChange={e => setIsFavorite(e.target.checked)}
                  className="rounded border-[var(--card-border)] accent-[var(--color-primary)]"
                />
                <div className="text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">Adicionar aos Favoritos</p>
                  <p className="text-[var(--text-muted)]">Exibir como atalho rápido no formulário</p>
                </div>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary text-xs"
                >
                  {editingMed ? 'Atualizar Medicamento' : 'Salvar Medicamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
