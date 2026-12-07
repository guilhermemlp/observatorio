type Props = {
  dimensionLabel: string;
  options: string[];
  extraOption?: string;
  selected: string;
  referenceOption?: string;
  onSelect: (option: string) => void;
};

function shortLabel(value: string): string {
  return value
    .replace(' do habitual', '')
    .replace(' que o habitual', '')
    .replace(' ou difícil', '')
    .replace(' ou fluida', '')
    .replace(' ou intensa', '');
}

export function PointScale({
  dimensionLabel,
  options,
  extraOption,
  selected,
  referenceOption,
  onSelect,
}: Props) {
  const middle = options[2] || 'Ponto central';
  const centerLabel = middle.toLowerCase().includes('habitual') ? 'Habitual' : middle;
  const hasReference = !!referenceOption && options.includes(referenceOption);

  return (
    <div className="point-scale-field">
      <div className="point-scale-options" role="group" aria-label={`Escala de resposta para ${dimensionLabel}`}>
        <div className="point-scale-track" aria-hidden="true" />
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`${dimensionLabel}: ${option}`}
            aria-pressed={selected === option}
            title={option}
            className={
              'point-scale-option' +
              (selected === option ? ' selected' : '') +
              (referenceOption === option ? ' reference' : '')
            }
            onClick={() => onSelect(option)}
          >
            <span className="point-scale-marker" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="point-scale-endpoints" aria-hidden="true">
        <span>{shortLabel(options[0] || '')}</span>
        <span>{centerLabel}</span>
        <span>{shortLabel(options[4] || '')}</span>
      </div>

      {hasReference && (
        <div className="point-scale-reference">
          <span className="point-scale-reference-marker" aria-hidden="true" />
          Resposta mais frequente na referência individual
        </div>
      )}

      <div className="point-scale-selection" aria-live="polite">
        {selected && (options.includes(selected) || selected === extraOption)
          ? <span>{selected}</span>
          : <span className="point-scale-selection-hint">Toque em um ponto para registrar</span>}
      </div>

      {extraOption && (
        <button
          type="button"
          aria-label={`${dimensionLabel}: ${extraOption}`}
          aria-pressed={selected === extraOption}
          className={'point-scale-extra' + (selected === extraOption ? ' selected' : '')}
          onClick={() => onSelect(extraOption)}
        >
          {extraOption}
        </button>
      )}
    </div>
  );
}
