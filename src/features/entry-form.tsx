import { isoDate } from '../lib/date';
import type { Entry, NewEntry } from '../lib/types';
import { Button, Chip, Scale } from '../components/ui';

export const MOOD_LABELS = ['muito difícil', 'difícil', 'para baixo', 'neutro', 'ok', 'bem', 'muito bem'];
const LEVELS = ['1', '2', '3', '4', '5'];
const TEN = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

export const CONTEXT_TAGS = [
  'trabalho',
  'estudo',
  'família',
  'amigos',
  'relação',
  'sozinho',
  'descanso',
  'exercício',
  'saúde',
  'dinheiro',
  'casa',
  'cansaço',
];

export type EntryDraft = {
  date: string;
  mood: number | null;
  energy: number | null;
  anxiety: number | null;
  /** Texto cru do campo: vazio significa ausência, não zero. */
  sleepHours: string;
  sleepQuality: number | null;
  urge: number | null;
  note: string;
  tags: string[];
};

export function emptyDraft(date: string = isoDate()): EntryDraft {
  return {
    date,
    mood: null,
    energy: null,
    anxiety: null,
    sleepHours: '',
    sleepQuality: null,
    urge: null,
    note: '',
    tags: [],
  };
}

export function draftFromEntry(entry: Entry): EntryDraft {
  return {
    date: entry.date,
    mood: entry.mood,
    energy: entry.energy,
    anxiety: entry.anxiety,
    sleepHours: entry.sleepHours === null ? '' : String(entry.sleepHours).replace('.', ','),
    sleepQuality: entry.sleepQuality,
    urge: entry.urge,
    note: entry.note,
    tags: [...entry.tags],
  };
}

/** Horas inválidas (texto, negativas, mais de 24) viram ausência. */
export function parseSleepHours(raw: string): number | null {
  const normalized = raw.replace(',', '.').trim();
  if (!normalized) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0 || value > 24) return null;
  return Math.round(value * 10) / 10;
}

export function draftHasContent(draft: EntryDraft): boolean {
  return (
    draft.mood !== null ||
    draft.energy !== null ||
    draft.anxiety !== null ||
    draft.sleepQuality !== null ||
    draft.urge !== null ||
    parseSleepHours(draft.sleepHours) !== null ||
    draft.note.trim() !== '' ||
    draft.tags.length > 0
  );
}

export function draftToInput(draft: EntryDraft): NewEntry {
  return {
    date: draft.date || isoDate(),
    mood: draft.mood,
    energy: draft.energy,
    anxiety: draft.anxiety,
    sleepHours: parseSleepHours(draft.sleepHours),
    sleepQuality: draft.sleepQuality,
    urge: draft.urge,
    note: draft.note,
    tags: draft.tags,
  };
}

type EntryFieldsProps = {
  draft: EntryDraft;
  onChange: (draft: EntryDraft) => void;
  /** Quando informado, os detalhes podem ser abertos/fechados pelo botão. */
  onRequestDetails?: () => void;
  details: boolean;
};

export function EntryFields({ draft, onChange, onRequestDetails, details }: EntryFieldsProps) {
  const patch = (values: Partial<EntryDraft>) => onChange({ ...draft, ...values });

  const toggleTag = (tag: string) => {
    const tags = draft.tags.includes(tag)
      ? draft.tags.filter((item) => item !== tag)
      : [...draft.tags, tag];
    patch({ tags });
  };

  return (
    <div className="space-y-5">
      <Scale
        legend="Humor agora"
        help="toque de novo para limpar"
        labels={MOOD_LABELS}
        offset={-3}
        value={draft.mood}
        onChange={(mood) => patch({ mood })}
      />

      {!details ? (
        onRequestDetails ? (
          <Button variant="secondary" onClick={onRequestDetails}>
            Quero detalhar mais
          </Button>
        ) : null
      ) : (
        <div className="space-y-5">
          <Scale
            legend="Energia"
            labels={LEVELS}
            value={draft.energy}
            onChange={(energy) => patch({ energy })}
            offset={1}
          />
          <Scale
            legend="Ansiedade / tensão"
            help="0 a 10"
            labels={TEN}
            value={draft.anxiety}
            onChange={(anxiety) => patch({ anxiety })}
          />

          <div className="space-y-2">
            <label htmlFor="sleep-hours" className="text-sm font-medium text-ink-700">
              Horas de sono
            </label>
            <input
              id="sleep-hours"
              inputMode="decimal"
              value={draft.sleepHours}
              onChange={(event) => patch({ sleepHours: event.target.value })}
              placeholder="ex.: 7,5 — deixe vazio se não souber"
              className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700 placeholder:text-ink-300"
            />
            {draft.sleepHours.trim() !== '' && parseSleepHours(draft.sleepHours) === null ? (
              <p className="text-[11px] text-clay-500">
                Use um número entre 0 e 24, ou deixe vazio.
              </p>
            ) : null}
          </div>

          <Scale
            legend="Qualidade do sono"
            labels={LEVELS}
            value={draft.sleepQuality}
            onChange={(sleepQuality) => patch({ sleepQuality })}
            offset={1}
          />

          <div className="space-y-1">
            <Scale
              legend="Impulso / desejo"
              help="intensidade, nunca o que você fez"
              labels={TEN}
              value={draft.urge}
              onChange={(urge) => patch({ urge })}
            />
            <p className="text-[11px] text-ink-300">
              Impulso não é comportamento. Sentir não é agir.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="note" className="text-sm font-medium text-ink-700">
              Nota livre
            </label>
            <textarea
              id="note"
              value={draft.note}
              onChange={(event) => patch({ note: event.target.value })}
              rows={4}
              placeholder="O que aconteceu, o que pesou, o que ajudou…"
              className="w-full rounded-2xl border border-sand-200 bg-white/60 p-3 text-sm leading-relaxed text-ink-700 placeholder:text-ink-300"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-ink-700">Contexto</p>
            <div className="flex flex-wrap gap-1.5">
              {CONTEXT_TAGS.map((tag) => (
                <Chip key={tag} active={draft.tags.includes(tag)} onClick={() => toggleTag(tag)}>
                  {tag}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
