import { useMemo, useState } from 'react';
import { shortDateBR } from '../lib/date';
import { deleteEntry, updateEntry, useAppState } from '../lib/store';
import { Button, Card, Chip, Empty, Eyebrow } from '../components/ui';
import {
  EntryFields,
  draftFromEntry,
  draftHasContent,
  draftToInput,
  type EntryDraft,
} from './entry-form';

const MOOD_FILTERS = [
  { value: null, label: 'Tudo' },
  { value: 1, label: 'Bem' },
  { value: 0, label: 'Neutro' },
  { value: -1, label: 'Difícil' },
] as const;

function moodBucket(mood: number | null): number {
  if (mood === null) return 99;
  if (mood > 0) return 1;
  if (mood < 0) return -1;
  return 0;
}

export function JournalPage() {
  const { entries } = useAppState();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EntryDraft | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== null && moodBucket(entry.mood) !== filter) return false;
      if (!term) return true;
      return (
        entry.note.toLowerCase().includes(term) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        entry.date.includes(term)
      );
    });
  }, [entries, filter, query]);

  const startEdit = (id: string) => {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    setEditId(id);
    setDraft(draftFromEntry(entry));
    setPendingDelete(null);
  };

  const cancelEdit = () => {
    setEditId(null);
    setDraft(null);
  };

  const saveEdit = () => {
    if (!editId || !draft) return;
    updateEntry(editId, draftToInput(draft));
    cancelEdit();
  };

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Diário</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl text-ink-900">Seus registros</h1>
        <p className="mt-1 text-sm text-ink-500">
          {entries.length === 0
            ? 'Nada aqui ainda. O que você registrar fica só neste aparelho.'
            : `${entries.length} registro(s). Você pode reler, corrigir ou apagar o que quiser.`}
        </p>
      </header>

      <Card className="space-y-3">
        <label htmlFor="journal-search" className="sr-only">
          Buscar registros
        </label>
        <input
          id="journal-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por palavra, tag ou data…"
          className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700 placeholder:text-ink-300"
        />
        <div className="flex flex-wrap gap-1.5">
          {MOOD_FILTERS.map((option) => (
            <Chip
              key={String(option.value)}
              active={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <Empty>
            {entries.length === 0 ? 'Nada registrado ainda.' : 'Nenhum registro encontrado.'}
          </Empty>
        </Card>
      ) : (
        <ul className="space-y-3">
          {filtered.map((entry) => {
            const editing = editId === entry.id && draft !== null;

            return (
              <li key={entry.id}>
                <Card>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-lg text-ink-900">{shortDateBR(entry.date)}</span>
                    <span className="text-[11px] text-ink-300">
                      {new Date(entry.createdAt).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {editing ? (
                    <div className="mt-4 space-y-4">
                      <EntryFields draft={draft} onChange={setDraft} details />
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={saveEdit} disabled={!draftHasContent(draft)}>
                          Salvar alterações
                        </Button>
                        <Button variant="ghost" onClick={cancelEdit}>
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        {entry.mood !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Humor</dt>
                            <dd className="tabular-nums text-ink-700">
                              {entry.mood > 0 ? `+${entry.mood}` : entry.mood}
                            </dd>
                          </div>
                        ) : null}
                        {entry.energy !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Energia</dt>
                            <dd className="tabular-nums text-ink-700">{entry.energy}/5</dd>
                          </div>
                        ) : null}
                        {entry.anxiety !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Ansiedade</dt>
                            <dd className="tabular-nums text-ink-700">{entry.anxiety}/10</dd>
                          </div>
                        ) : null}
                        {entry.sleepHours !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Sono</dt>
                            <dd className="tabular-nums text-ink-700">{entry.sleepHours}h</dd>
                          </div>
                        ) : null}
                        {entry.sleepQuality !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Sono (qualidade)</dt>
                            <dd className="tabular-nums text-ink-700">{entry.sleepQuality}/5</dd>
                          </div>
                        ) : null}
                        {entry.urge !== null ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-300">Impulso</dt>
                            <dd className="tabular-nums text-ink-700">{entry.urge}/10</dd>
                          </div>
                        ) : null}
                      </dl>

                      {entry.note ? (
                        <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-ink-700">
                          {entry.note}
                        </p>
                      ) : null}

                      {entry.tags.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] text-ink-500"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3 flex justify-end gap-2">
                        {pendingDelete === entry.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                deleteEntry(entry.id);
                                setPendingDelete(null);
                              }}
                              className="min-h-9 rounded-xl px-3 text-xs font-medium text-clay-500 hover:bg-clay-400/10"
                            >
                              Confirmar exclusão
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(null)}
                              className="min-h-9 rounded-xl px-3 text-xs text-ink-300 hover:bg-sand-100"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(entry.id)}
                              className="min-h-9 rounded-xl px-3 text-xs text-ink-500 hover:bg-sand-100"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingDelete(entry.id);
                                setEditId(null);
                              }}
                              className="min-h-9 rounded-xl px-3 text-xs text-ink-300 hover:bg-sand-100"
                            >
                              Apagar
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
