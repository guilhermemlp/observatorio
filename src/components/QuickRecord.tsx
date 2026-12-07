import type { Dispatch, SetStateAction } from 'react';
import type { AnswerMap, Daily, ReferenceSnapshot } from '../domain/types';
import { detailFields, dimensions } from '../domain/dimensions';
import { getActiveReference } from '../domain/reference';

type QuickConfig = {
  id: string;
  title: string;
  question: string;
  labels: [string, string, string, string, string];
  extraLabel: string;
};

/** Os cinco blocos principais, em um toque cada. Os opcionais ficam em "Todos os blocos". */
const QUICK: QuickConfig[] = [
  {
    id: 'mood',
    title: 'Humor',
    question: 'Como esteve seu humor?',
    labels: ['Muito abaixo', 'Um pouco abaixo', 'Habitual', 'Um pouco acima', 'Muito acima'],
    extraLabel: 'Variou bastante',
  },
  {
    id: 'energy',
    title: 'Energia',
    question: 'Como esteve sua energia?',
    labels: ['Muito abaixo', 'Um pouco abaixo', 'Habitual', 'Um pouco acima', 'Muito acima'],
    extraLabel: 'Variou bastante',
  },
  {
    id: 'sleep',
    title: 'Sono',
    question: 'Como foi seu sono?',
    labels: ['Muito ruim', 'Ruim', 'Regular', 'Bom', 'Muito bom'],
    extraLabel: 'Não consegui avaliar',
  },
  {
    id: 'mind',
    title: 'Pensamentos',
    question: 'Como esteve sua atividade mental e concentração?',
    labels: ['Mais lenta', 'Um pouco abaixo', 'Habitual', 'Mais rápida', 'Muito acelerada'],
    extraLabel: 'Variou bastante',
  },
  {
    id: 'social',
    title: 'Sociabilidade',
    question: 'Como estiveram sua interação e iniciativa?',
    labels: ['Muito menos', 'Um pouco menos', 'Habitual', 'Um pouco mais', 'Muito mais'],
    extraLabel: 'Variou bastante',
  },
];

type Props = {
  answers: AnswerMap;
  setAnswers: Dispatch<SetStateAction<AnswerMap>>;
  details: AnswerMap;
  setDetails: Dispatch<SetStateAction<AnswerMap>>;
  daily: Daily[];
  snapshots: ReferenceSnapshot[];
  detailsOpen: boolean;
  onToggleDetails: () => void;
};

export function QuickRecord({ answers, setAnswers, details, setDetails, daily, snapshots, detailsOpen, onToggleDetails }: Props) {
  const toggle = (id: string, option: string) =>
    setAnswers((current) => {
      const next = { ...current };
      if (next[id] === option) delete next[id];
      else next[id] = option;
      return next;
    });

  return (
    <section className="quick-record" aria-label="Registro rápido">
      <div className="quick-intro">
        <div>
          <span className="kicker">MODO RÁPIDO</span>
          <p>Um toque por bloco. O ponto marca o que é habitual para você.</p>
        </div>
        <button
          type="button"
          className="quick-details-toggle"
          aria-expanded={detailsOpen}
          onClick={onToggleDetails}
        >
          {detailsOpen ? 'Voltar ao registro rápido' : 'Ver todos os blocos'}
        </button>
      </div>

      {!detailsOpen && QUICK.map((item) => {
        const dimension = dimensions.find((d) => d.id === item.id);
        if (!dimension) return null;
        const scale = dimension.options.slice(0, 5);
        const extra = dimension.options[5];
        const reference = getActiveReference(daily, dimension, snapshots);
        const habitualOption = reference.ready ? reference.distribution[0]?.option : undefined;
        const habitualIndex = habitualOption ? scale.indexOf(habitualOption) : -1;
        const selected = answers[item.id];

        return (
          <div className="quick-row" key={item.id}>
            <div className="quick-row-head">
              <b>{item.title}</b>
              <span>{item.question}</span>
            </div>
            <div className="quick-scale-wrap">
              <div className="quick-scale" role="group" aria-label={item.title}>
                <div className="quick-track" aria-hidden="true" />
                {scale.map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected === option}
                    aria-label={item.labels[index]}
                    title={item.labels[index]}
                    className={'quick-step' + (selected === option ? ' selected' : '') + (habitualIndex === index ? ' habitual' : '')}
                    onClick={() => toggle(item.id, option)}
                  >
                    <span className="quick-marker" aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="quick-scale-ends" aria-hidden="true">
                <span>{item.labels[0]}</span>
                <span>Habitual</span>
                <span>{item.labels[4]}</span>
              </div>
              <div className="quick-selection" aria-live="polite">
                {selected && selected !== extra
                  ? <span> {item.labels[scale.indexOf(selected)]}</span>
                  : <span className="quick-selection-hint">Toque em um ponto para registrar</span>}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={selected === extra}
              className={'quick-extra' + (selected === extra ? ' selected' : '')}
              onClick={() => toggle(item.id, extra)}
            >
              {item.extraLabel}
            </button>
            <details className="checkin-details">
              <summary>
                Detalhes adicionais
                <span>
                  {fieldsFor(item.id).filter((f) => details[f.id]).length
                    ? `· ${fieldsFor(item.id).filter((f) => details[f.id]).length} preenchido(s)`
                    : ''}
                </span>
              </summary>
              <div className="detail-fields">
                {fieldsFor(item.id).map((field) => (
                  <label className="detail-field" key={field.id}>
                    {field.label}
                    <select
                      value={details[field.id] || ''}
                      onChange={(e) => setDetails((current) => ({ ...current, [field.id]: e.target.value }))}
                    >
                      <option value="">Não quero detalhar agora</option>
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </details>
          </div>
        );
      })}

      {!detailsOpen && <div className="quick-footer">
        <span>{referenceNote(daily, snapshots)}</span>
      </div>}
    </section>
  );
}

function fieldsFor(dimensionId: string) {
  return detailFields.filter((field) => field.dimension === dimensionId);
}

function referenceNote(daily: Daily[], snapshots: ReferenceSnapshot[]): string {
  const ready = dimensions.slice(0, 5).filter((d) => getActiveReference(daily, d, snapshots).ready).length;
  return ready === 5
    ? 'Referência individual pronta.'
    : `Referência individual: ${ready} de 5 blocos com dados suficientes.`;
}
