import { useRef, useState } from 'react';
import { reflectionCount } from '../content/reflections';
import {
  eraseEverything,
  exportPayload,
  mergeBackup,
  parseBackup,
  useAppState,
  type ImportSummary,
} from '../lib/store';
import { shortDateBR } from '../lib/date';
import { Button, Card, Eyebrow, Title } from '../components/ui';

export function SettingsPage() {
  const state = useAppState();
  const [confirmErase, setConfirmErase] = useState(false);
  const [pendingImport, setPendingImport] = useState<ImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const download = () => {
    const blob = new Blob([exportPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `amparo-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const readFile = async (file: File) => {
    setError(null);
    setNotice(null);
    setPendingImport(null);
    try {
      setPendingImport(parseBackup(await file.text()));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível ler o arquivo.');
    }
  };

  const merge = () => {
    if (!pendingImport) return;
    const { added, total } = mergeBackup(pendingImport);
    setPendingImport(null);
    setNotice(
      added === 0
        ? 'Tudo o que estava no arquivo já existia aqui — nada foi duplicado.'
        : `${added} registro(s) importado(s). Agora são ${total} no total.`,
    );
  };

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Ajustes</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl text-ink-900">Seus dados</h1>
      </header>

      <Card>
        <Title>Onde tudo fica</Title>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Tudo o que você registra fica neste aparelho, no armazenamento local do navegador. Não há
          conta, envio automático nem análise do seu conteúdo. Sem conexão, o app continua funcionando.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          {state.entries.length} registro(s), {state.readings.length} dia(s) com a mensagem lida e
          uma jornada{state.journey.startedAt ? ' em andamento' : ' ainda não iniciada'}.
        </p>
      </Card>

      <Card>
        <Title>Levar comigo</Title>
        <p className="mt-2 text-sm text-ink-500">
          Exporte um arquivo JSON com todos os registros, as leituras e o histórico da jornada.
          Serve como cópia de segurança ou para levar a uma conversa clínica, se você quiser.
        </p>
        <div className="mt-4">
          <Button
            onClick={download}
            disabled={
              state.entries.length === 0 &&
              !state.journey.startedAt &&
              state.readings.length === 0
            }
          >
            Exportar meus dados
          </Button>
        </div>
      </Card>

      <Card>
        <Title>Trazer um backup de volta</Title>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Importe um arquivo exportado por este app. Nada é duplicado e sua jornada atual é
          preservada — os registros do arquivo só se somam aos que já existem.
        </p>

        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void readFile(file);
          }}
        />

        <div className="mt-4">
          <Button variant="secondary" onClick={() => fileInput.current?.click()}>
            Escolher arquivo
          </Button>
        </div>

        {error ? (
          <p className="mt-3 text-sm text-clay-500" role="alert">
            {error}
          </p>
        ) : null}

        {pendingImport ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-sand-200 bg-white/50 p-4">
            <p className="text-sm text-ink-700">
              Arquivo com {pendingImport.entries.length} registro(s)
              {pendingImport.readings.length > 0
                ? `, ${pendingImport.readings.length} dia(s) de leitura`
                : ''}
              {pendingImport.journey.startedAt
                ? ` e uma jornada iniciada em ${shortDateBR(pendingImport.journey.startedAt)}`
                : ''}
              .
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={merge}>Mesclar aos meus dados</Button>
              <Button variant="ghost" onClick={() => setPendingImport(null)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : null}

        {notice ? (
          <p className="mt-3 text-sm text-sage-700" role="status">
            {notice}
          </p>
        ) : null}
      </Card>

      <Card>
        <Title>Apagar tudo</Title>
        <p className="mt-2 text-sm text-ink-500">
          Remove registros, leituras e jornada deste aparelho. Não há como desfazer — exporte
          antes, se fizer sentido para você.
        </p>
        <div className="mt-4">
          {confirmErase ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  eraseEverything();
                  setConfirmErase(false);
                  setNotice(null);
                  setPendingImport(null);
                }}
              >
                Confirmar: apagar tudo
              </Button>
              <Button variant="ghost" onClick={() => setConfirmErase(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setConfirmErase(true)}>
              Apagar meus dados
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <Eyebrow>Sobre</Eyebrow>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Amparo 0.3 — diário pessoal local para humor, energia, sono e impulsos.{' '}
          {reflectionCount} leituras diárias disponíveis offline.
        </p>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-300">
          Ferramenta de autorregistro. Não substitui avaliação, diagnóstico ou tratamento
          profissional. Em situação de risco, procure ajuda imediata (no Brasil: CVV 188, disponível
          24h).
        </p>
      </Card>
    </div>
  );
}
