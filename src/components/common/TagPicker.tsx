import React, { useState } from 'react';
import { Plus, Check, X } from 'lucide-react';

interface TagPickerProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholderCustom?: string;
  allowCustom?: boolean;
  onAddCustom?: (tag: string) => void;
}

export const TagPicker: React.FC<TagPickerProps> = ({
  label,
  options,
  selected,
  onChange,
  placeholderCustom = 'Adicionar outro...',
  allowCustom = true,
  onAddCustom
}) => {
  const [customInput, setCustomInput] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const allOptions = Array.from(new Set([...options, ...selected]));

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter(item => item !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  const handleAddCustom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = customInput.trim();
    if (trimmed) {
      if (!selected.includes(trimmed)) {
        onChange([...selected, trimmed]);
      }
      onAddCustom?.(trimmed);
      setCustomInput('');
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-2">
      {(label || selected.length > 0) && (
        <div className="flex items-center justify-between">
          {label ? (
            <label className="form-label mb-0">{label}</label>
          ) : <span />}
          {selected.length > 0 && (
            <span className="text-[11px] text-[var(--text-secondary)] font-semibold">
              {selected.length} selecionado{selected.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {allOptions.map(option => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleOption(option)}
              className={`text-xs px-2.5 py-1.5 rounded-[4px] border transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-[var(--color-primary)] text-[var(--bg-primary)] border-[var(--color-primary)] font-semibold shadow-sm'
                  : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {isSelected && <Check className="w-3 h-3 shrink-0" />}
              <span>{option}</span>
            </button>
          );
        })}

        {allowCustom && (
          <>
            {isAdding ? (
              <form onSubmit={handleAddCustom} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  value={customInput}
                  onChange={e => setCustomInput(e.target.value)}
                  placeholder={placeholderCustom}
                  autoFocus
                  className="input-field text-xs py-1 px-2.5 w-36 sm:w-44 h-[30px]"
                />
                <button
                  type="button"
                  onClick={() => handleAddCustom()}
                  className="btn btn-primary p-1.5 h-[30px]"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setIsAdding(false); setCustomInput(''); }}
                  className="btn btn-secondary p-1.5 h-[30px]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="text-xs px-2.5 py-1.5 rounded-[4px] border border-dashed border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--card-border-hover)] hover:bg-[var(--bg-secondary)] transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Personalizado</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
