import type { ReactNode } from 'react';

type Props = {
  options: string[];
  extraOption?: string;
  selected: string;
  habitualOption?: string;
  onSelect: (option: string) => void;
};

function shortLabel(value: string): string {
  return value
    .replace(' do habitual', '')
    .replace(' que o habitual', '')
    .replace(' que o habitual', '')
    .replace(' ou difícil', '')
    .replace(' ou fluida', '')
    .replace(' ou intensa', '');
}

export function PointScale({ options, extraOption, selected, habitualOption, onSelect }: Props) {
  const middle = options[2] || 'Ponto central';
  const centerLabel = middle.toLowerCase().includes('habitual') ? 'Habitual' : middle;
  return (
    <div className="point-scale-field">
      <div className="quick-scale" role="group" aria-label="Escala de resposta">
        <div className="quick-track" aria-hidden="true" />
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            aria-label={option}
            aria-pressed={selected === option}
            title={option}
            className={'quick-step' + (selected === option ? ' selected' : '') + (habitualOption === option ? ' habitual' : '')}
            onClick={() => onSelect(option)}
          >
            <span className="quick-marker" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="quick-scale-ends" aria-hidden="true">
        <span>{shortLabel(options[0] || '')}</span>
        <span>{centerLabel}</span>
        <span>{shortLabel(options[4] || '')}</span>
      </div>
      <div className="quick-selection" aria-live="polite">
        {selected && options.includes(selected)
          ? <span>{selected}</span>
          : <span className="quick-selection-hint">Toque em um ponto para registrar</span>}
      </div>
      {extraOption && (
        <button
          type="button"
          aria-pressed={selected === extraOption}
          className={'quick-extra' + (selected === extraOption ? ' selected' : '')}
          onClick={() => onSelect(extraOption)}
        >
          {extraOption}
        </button>
      )}
    </div>
  );
}
