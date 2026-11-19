import { useRef, useState } from 'react';
import { isoDate } from '../lib/date';
import { addEntry, updateEntry } from '../lib/store';
import type { NewEntry } from '../lib/types';
import { Button, Card, Scale, Title } from '../components/ui';
import { parseSleepHours } from './entry-form';

const FACES = [
  { mood: -2, face: '😖', label: 'difícil' },
  { mood: -1, face: '😕', label: 'para baixo' },
  { mood: 0, face: '😐', label: 'neutro' },
  { mood: 1, face: '🙂', label: 'ok' },
  { mood: 2, face: '😊', label: 'bem' },
];

const ENERGY_LABELS = ['1', '2', '3', '4', '5'];
const TEN = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

type Extras = { energy: number | null; sleep: string; urge: number | null; note: string };

type Session = { id: string | null; mood: number | null; extras: Extras; open: boolean };

const EMPTY_EXTRAS: Extras = { energy: null, sleep: '', urge: null, note: '' };

const INITIAL: Session = { id: null, mood: null, extras: EMPTY_EXTRAS, open: false };

/**
 * Registro de um toque. O detalhamento é opcional e sempre pode ser feito depois:
 * o app nunca pede mais do que a pessoa tem para dar naquele momento.
 *
 * O estado vive também em uma ref para que toques em sequência (rosto, energia,
 * sono) não se sobrescrevam com valores defasados do render anterior.
 */
export function QuickCheckIn() {
  const [session, setSession] = useState<Session>(INITIAL);
  const latest = useRef<Session>(INITIAL);

  const input = (mood: number, extras: Extras): NewEntry => ({
    date: isoDate(),
    mood,
    energy: extras.energy,
    anxiety: null,
    sleepHours: parseSleepHours(extras.sleep),
    sleepQuality: null,
    urge: extras.urge,
    note: extras.note,
    tags: [],
  });

  const apply = (next: Session) => {
    latest.current = next;
    setSession(next);
  };

  const persist = (next: Session) => {
    if (next.id === null || next.mood === null) return;
    updateEntry(next.id, input(next.mood, next.extras));
  };

  const tap = (mood: number) => {
    const current = latest.current;
    const next = { ...current, mood };
    if (current.id === null) {
      const entry = addEntry(input(mood, current.extras));
      apply({ ...next, id: entry.id });
      return;
    }
    apply(next);
    persist(next);
  };

  const patch = (values: Partial<Extras>) => {
    const current = latest.current;
    const next = { ...current, extras: { ...current.extras, ...values } };
    apply(next);
    persist(next);
  };

  const { mood, extras, open } = session;
  const saved = session.id !== null && mood !== null;

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <Title>Como você está agora?</Title>
        <span className="text-[11px] tracking-wide text-ink-300 uppercase">1 toque</span>
      </div>

      <div role="group" aria-label="Registrar humor agora" className="mt-4 grid grid-cols-5 gap-1.5">
        {FACES.map((option) => {
          const active = mood === option.mood;
          return (
            <button
              key={option.mood}
              type="button"
              aria-pressed={active}
              aria-label={`Humor ${option.label}`}
              onClick={() => tap(option.mood)}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border transition ${
                active
                  ? 'border-sage-500 bg-sage-100'
                  : 'border-sand-200 bg-white/60 hover:border-sand-300 hover:bg-white'
              }`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {option.face}
              </span>
              <span className={`text-[10px] ${active ? 'text-sage-700' : 'text-ink-300'}`}>
                {option.label}
              </span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-3 text-sm leading-relaxed text-ink-500">
        {saved
          ? 'Guardado. Toque em outro rosto se quiser corrigir — não há nada a perder.'
          : 'Sem cobrança: um toque já vale como registro do dia.'}
      </p>

      {saved ? (
        <div className="mt-3">
          <Button variant="secondary" onClick={() => apply({ ...latest.current, open: !open })}>
            {open ? 'Fechar detalhes' : 'Detalhar (opcional)'}
          </Button>
        </div>
      ) : null}

      {saved && open ? (
        <div className="mt-5 space-y-5 border-t border-sand-200 pt-5">
          <Scale
            legend="Energia"
            help="opcional"
            labels={ENERGY_LABELS}
            offset={1}
            value={extras.energy}
            onChange={(energy) => patch({ energy })}
          />

          <div className="space-y-2">
            <label htmlFor="quick-sleep" className="text-sm font-medium text-ink-700">
              Horas de sono <span className="font-normal text-ink-300">(opcional)</span>
            </label>
            <input
              id="quick-sleep"
              inputMode="decimal"
              value={extras.sleep}
              onChange={(event) => patch({ sleep: event.target.value })}
              placeholder="ex.: 7,5 — deixe vazio se não souber"
              className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700 placeholder:text-ink-300"
            />
            {extras.sleep.trim() !== '' && parseSleepHours(extras.sleep) === null ? (
              <p className="text-[11px] text-clay-500">Use um número entre 0 e 24, ou deixe vazio.</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <Scale
              legend="Impulso / desejo"
              help="intensidade, nunca o que você fez"
              labels={TEN}
              value={extras.urge}
              onChange={(urge) => patch({ urge })}
            />
            <p className="text-[11px] text-ink-300">Impulso não é comportamento. Sentir não é agir.</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="quick-note" className="text-sm font-medium text-ink-700">
              Nota <span className="font-normal text-ink-300">(opcional)</span>
            </label>
            <textarea
              id="quick-note"
              value={extras.note}
              onChange={(event) => patch({ note: event.target.value })}
              rows={3}
              placeholder="O que pesou, o que ajudou…"
              className="w-full rounded-2xl border border-sand-200 bg-white/60 p-3 text-sm leading-relaxed text-ink-700 placeholder:text-ink-300"
            />
          </div>
        </div>
      ) : null}
    </Card>
  );
}
