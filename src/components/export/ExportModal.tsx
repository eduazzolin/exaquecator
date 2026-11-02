import React, { useState } from 'react';
import { CrisisRecord } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { generateMedicalReportPDF } from '../../services/pdfExportService';
import { exportToCSV, exportToJSON } from '../../services/exportService';
import {
  FileText,
  FileSpreadsheet,
  FileCode,
  X,
  Download,
  Calendar
} from 'lucide-react';
import { subMonths, format, parseISO } from 'date-fns';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  crises: CrisisRecord[];
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  crises
}) => {
  const { user } = useAuth();
  const [patientName, setPatientName] = useState(user?.displayName || 'Eduardo');
  const [dateRangeOption, setDateRangeOption] = useState<'all' | '30days' | '90days' | 'year'>('all');
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  if (!isOpen) return null;

  const getFilteredCrises = () => {
    if (dateRangeOption === 'all') return crises;

    const now = new Date();
    let minDate: Date;
    if (dateRangeOption === '30days') minDate = subMonths(now, 1);
    else if (dateRangeOption === '90days') minDate = subMonths(now, 3);
    else minDate = subMonths(now, 12);

    return crises.filter(c => {
      try {
        const d = parseISO(c.date);
        return d >= minDate;
      } catch {
        return true;
      }
    });
  };

  const filtered = getFilteredCrises();

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      await generateMedicalReportPDF({
        patientName: patientName.trim() || 'Paciente',
        startDate: dateRangeOption !== 'all' ? format(subMonths(new Date(), dateRangeOption === '30days' ? 1 : dateRangeOption === '90days' ? 3 : 12), 'dd/MM/yyyy') : undefined,
        endDate: format(new Date(), 'dd/MM/yyyy'),
        crises: filtered
      });
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content text-[var(--text-primary)]" style={{ maxWidth: '520px' }}>
        
        {/* Header */}
        <div className="px-5 py-4 bg-[var(--bg-secondary)] border-b border-[var(--card-border)] flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Download className="w-4 h-4 text-[var(--color-primary)]" />
            Exportar & Relatórios
          </h2>
          <button
            onClick={onClose}
            className="btn btn-secondary p-1.5"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="space-y-3.5 p-4 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--card-border)]">
            <div>
              <label className="form-label">Nome do Paciente no Laudo</label>
              <input
                type="text"
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                placeholder="Nome para o cabeçalho do PDF"
                className="input-field text-xs"
              />
            </div>

            <div>
              <label className="form-label flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-[var(--text-secondary)]" />
                Período Selecionado ({filtered.length} {filtered.length === 1 ? 'registro' : 'registros'})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  { id: 'all', label: 'Todo Histórico' },
                  { id: '30days', label: '30 dias' },
                  { id: '90days', label: '3 meses' },
                  { id: 'year', label: '1 ano' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDateRangeOption(opt.id as any)}
                    className={`py-1.5 px-2 rounded-[4px] text-xs font-semibold border transition-all cursor-pointer ${
                      dateRangeOption === opt.id
                        ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] border-[var(--color-primary)] shadow-sm'
                        : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* PDF */}
            <div className="p-3.5 rounded-[6px] bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-primary)]">Relatório Médico (PDF)</h4>
                  <p className="text-[11px] text-[var(--text-muted)]">Documento formatado para consultas médicas</p>
                </div>
              </div>
              <button
                onClick={handleExportPDF}
                disabled={isExportingPDF || filtered.length === 0}
                className="btn btn-primary text-xs py-1.5 px-3.5 disabled:opacity-40 shrink-0"
              >
                {isExportingPDF ? 'Gerando...' : 'Baixar PDF'}
              </button>
            </div>

            {/* CSV */}
            <div className="p-3.5 rounded-[6px] bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-[var(--color-above)] shrink-0" />
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-primary)]">Planilha (CSV)</h4>
                  <p className="text-[11px] text-[var(--text-muted)]">Compatível com Excel e Google Sheets</p>
                </div>
              </div>
              <button
                onClick={() => exportToCSV(filtered)}
                disabled={filtered.length === 0}
                className="btn btn-secondary text-xs py-1.5 px-3.5 disabled:opacity-40 shrink-0"
              >
                Baixar CSV
              </button>
            </div>

            {/* JSON */}
            <div className="p-3.5 rounded-[6px] bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileCode className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-primary)]">Backup (JSON)</h4>
                  <p className="text-[11px] text-[var(--text-muted)]">Dados estruturados para cópia de segurança</p>
                </div>
              </div>
              <button
                onClick={() => exportToJSON(filtered)}
                disabled={filtered.length === 0}
                className="btn btn-secondary text-xs py-1.5 px-3.5 disabled:opacity-40 shrink-0"
              >
                Baixar JSON
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
