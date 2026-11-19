import { useState } from 'react';
import { addEntry } from '../lib/store';
import { takeNotePrefill } from '../lib/prefill';
import { navigate } from '../lib/router';
import { Button, Card, Eyebrow } from '../components/ui';
import { EntryFields, draftHasContent, draftToInput, emptyDraft, type EntryDraft } from './entry-form';

export function CheckInPage() {
  const [draft, setDraft] = useState<EntryDraft>(() => {
    const prefill = takeNotePrefill();
    const base = emptyDraft();
    return prefill ? { ...base, note: prefill } : base;
  });
  const [details, setDetails] = useState(() => draft.note.trim() !== '');
  const [saved, setSaved] = useState(false);

  const hasContent = draftHasContent(draft);

  const save = () => {
    addEntry(draftToInput(draft));
    setSaved(true);
  };

  if (saved) {
    return (
      <div className="space-y-5">
        <header className="pt-2">
          <Eyebrow>Registro</Eyebrow>
          <h1 className="mt-1 font-serif text-3xl text-ink-900">Guardado com cuidado</h1>
        </header>
        <Card>
          <p className="text-sm leading-relaxed text-ink-500">
            Seu registro ficou salvo neste aparelho. Nada aqui vira nota, sequência ou julgamento.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => navigate('/hoje')}>Voltar para hoje</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setSaved(false);
                setDraft(emptyDraft());
                setDetails(false);
              }}
            >
              Registrar outro momento
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Registro de agora</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl text-ink-900">Como você está?</h1>
        <p className="mt-1 text-sm text-ink-500">
          Um campo já basta. Dá para pular o que não quiser responder.
        </p>
      </header>

      <Card>
        <EntryFields
          draft={draft}
          onChange={setDraft}
          details={details}
          onRequestDetails={() => setDetails(true)}
        />
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={save} disabled={!hasContent}>
          Salvar registro
        </Button>
        <Button variant="ghost" onClick={() => navigate('/hoje')}>
          Agora não
        </Button>
      </div>
      {!hasContent ? (
        <p className="text-xs text-ink-300">Escolha pelo menos um campo para salvar.</p>
      ) : null}
    </div>
  );
}
