import { useState } from 'react';
import { reflectionForDate } from '../content/reflections';
import { friendlySpan, isoDate, shortDateBR } from '../lib/date';
import {
  DEFAULT_JOURNEY_LABEL,
  JOURNEY_KINDS,
  MILESTONES,
  isJourneyEmpty,
  isPledgeActive,
  journeyElapsed,
  journeyKindLabel,
  nextMilestone,
  totalDays,
} from '../lib/journey';
import {
  restartJourneyNow,
  setPledgeNow,
  startJourneyNow,
  togglePledgeNow,
  updateJourneyNow,
  useAppState,
} from '../lib/store';
import type { JourneyKind } from '../lib/types';
import { navigate } from '../lib/router';
import { Button, Card, Chip, Eyebrow, Empty, Title } from '../components/ui';

export function JourneyPage() {
  const { journey, readings } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [label, setLabel] = useState(journey.label);
  const [kind, setKind] = useState<JourneyKind | null>(journey.kind);
  const [startDate, setStartDate] = useState(isoDate());

  const today = isoDate();
  const elapsed = journeyElapsed(journey);
  const next = nextMilestone(elapsed);
  const pledgeToday = journey.pledge?.date === today;
  const kindLabel = journeyKindLabel(journey.kind);
  const readToday = readings.includes(today);
  const reflection = reflectionForDate();

  const toggleKind = (value: JourneyKind) => {
    setKind((current) => (current === value ? null : value));
  };

  if (isJourneyEmpty(journey)) {
    return (
      <div className="space-y-5">
        <header className="pt-2">
          <Eyebrow>Jornada</Eyebrow>
          <h1 className="mt-1 font-serif text-3xl text-ink-900">Sem contagem, sem cobrança</h1>
        </header>

        <Card>
          <p className="text-sm leading-relaxed text-ink-500">
            Aqui o tempo serve para acolher, não para provar nada. Não existem sequências obrigatórias
            nem perdas por falhar: se um dia não der, a jornada continua de onde você estiver.
          </p>
        </Card>

        <Card className="space-y-4">
          <div>
            <Title>Como você quer chamar esta jornada?</Title>
            <p className="mt-1 text-sm text-ink-500">
              Um nome seu, não um rótulo de diagnóstico.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="journey-label" className="text-sm font-medium text-ink-700">
              Nome
            </label>
            <input
              id="journey-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder={`ex.: ${DEFAULT_JOURNEY_LABEL}, Serenidade, Sem álcool…`}
              className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700 placeholder:text-ink-300"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-ink-700">Caminho que acompanha (opcional)</p>
            <div className="flex flex-wrap gap-1.5">
              {JOURNEY_KINDS.map((item) => (
                <Chip key={item.value} active={kind === item.value} onClick={() => toggleKind(item.value)}>
                  {item.label}
                </Chip>
              ))}
            </div>
            <p className="text-[11px] text-ink-300">
              {kind
                ? JOURNEY_KINDS.find((item) => item.value === kind)?.hint
                : 'Nenhum modelo é exigido. NA e AA são opções, não requisitos.'}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="journey-start" className="text-sm font-medium text-ink-700">
              Começou em
            </label>
            <input
              id="journey-start"
              type="date"
              value={startDate}
              max={today}
              onChange={(event) => setStartDate(event.target.value || today)}
              className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700"
            />
            <p className="text-[11px] text-ink-300">
              Pode ser uma data passada, se você já vinha se cuidando.
            </p>
          </div>

          <Button onClick={() => startJourneyNow({ label, kind, startedAt: startDate })}>
            Começar minha jornada
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>{journey.label}</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl text-ink-900">{friendlySpan(elapsed)}</h1>
        <p className="mt-1 text-sm text-ink-500">
          Desde {shortDateBR(journey.startedAt ?? today)}
          {kindLabel ? ` · ${kindLabel}` : ''}. Sem pressa, sem nota.
        </p>
      </header>

      <Card className="bg-sage-50 border-sage-200">
        <Eyebrow>Compromisso de hoje</Eyebrow>
        <p className="mt-2 font-serif text-lg text-ink-900">Só por hoje, eu me cuido.</p>
        <p className="mt-1 text-sm text-ink-500">
          Se o dia não render, tudo bem. O compromisso é uma escolha, não uma dívida.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {!pledgeToday ? (
            <Button onClick={togglePledgeNow}>Assumir só por hoje</Button>
          ) : journey.pledge?.kept ? (
            <>
              <span className="inline-flex min-h-11 items-center rounded-2xl bg-sage-600 px-4 text-sm text-sand-50">
                Cumprido com carinho ✓
              </span>
              <Button variant="secondary" onClick={() => setPledgeNow(false)}>
                Desfazer
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setPledgeNow(true)}>Cumpri hoje</Button>
              <Button variant="ghost" onClick={togglePledgeNow}>
                Remover compromisso
              </Button>
            </>
          )}
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <Title>Mensagem de hoje</Title>
          <span className="text-[11px] text-ink-300">
            {readToday ? 'lida hoje ✓' : 'ainda não lida'}
          </span>
        </div>
        <p className="font-serif text-lg leading-snug text-ink-900">{reflection.title}</p>
        <p className="text-sm leading-relaxed text-ink-500">{reflection.text}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => navigate('/mensagem')}>
            Abrir a mensagem do dia
          </Button>
          {!readToday ? (
            <Button variant="ghost" onClick={() => navigate('/mensagem')}>
              Quero marcar que li
            </Button>
          ) : null}
        </div>
      </Card>

      <Card>
        <div className="flex items-baseline justify-between gap-3">
          <Title>Marcos</Title>
          <span className="text-[11px] text-ink-300">{totalDays(journey)} dias somados no total</span>
        </div>
        <ul className="mt-3 space-y-2">
          {MILESTONES.map((milestone) => {
            const reached = elapsed >= milestone.days;
            return (
              <li
                key={milestone.days}
                className={`flex items-center gap-3 rounded-2xl border px-3 py-2 text-sm ${
                  reached
                    ? 'border-sage-200 bg-sage-50 text-sage-700'
                    : 'border-sand-200 bg-white/40 text-ink-300'
                }`}
              >
                <span className="w-12 shrink-0 text-xs tabular-nums">{milestone.days}d</span>
                <span className="flex-1">{milestone.label}</span>
                {reached ? <span aria-label="alcançado">✓</span> : null}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-ink-300">
          Marcos não competem entre si e não geram cobrança.{' '}
          {next ? `O próximo é ${next.label.toLowerCase()}.` : ''}
        </p>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <Title>Esta jornada</Title>
          {!editingIdentity ? (
            <button
              type="button"
              onClick={() => {
                setLabel(journey.label);
                setKind(journey.kind);
                setEditingIdentity(true);
              }}
              className="min-h-9 rounded-xl px-3 text-xs text-ink-300 hover:bg-sand-100"
            >
              Editar
            </button>
          ) : null}
        </div>

        {editingIdentity ? (
          <div className="space-y-3">
            <div className="space-y-2">
              <label htmlFor="edit-label" className="text-sm font-medium text-ink-700">
                Nome
              </label>
              <input
                id="edit-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                className="min-h-11 w-full rounded-2xl border border-sand-200 bg-white/60 px-4 text-sm text-ink-700"
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink-700">Caminho</p>
              <div className="flex flex-wrap gap-1.5">
                {JOURNEY_KINDS.map((item) => (
                  <Chip key={item.value} active={kind === item.value} onClick={() => toggleKind(item.value)}>
                    {item.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  updateJourneyNow({ label, kind });
                  setEditingIdentity(false);
                }}
              >
                Salvar
              </Button>
              <Button variant="ghost" onClick={() => setEditingIdentity(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-ink-500">
            {kindLabel
              ? `Acompanhando ${kindLabel.toLowerCase()}. O modelo escolhido é só um apoio — não define o que você é.`
              : 'Sem modelo definido. Você pode escolher um apoio quando quiser, ou seguir sem nenhum.'}
          </p>
        )}
      </Card>

      <Card>
        <Title>Recomeçar</Title>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Recomeçar não apaga nada: o ciclo anterior fica guardado no seu histórico. Um tropeço é
          parte do caminho, não o fim dele.
        </p>
        <div className="mt-4">
          {confirming ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  restartJourneyNow();
                  setConfirming(false);
                }}
              >
                Sim, começar um novo ciclo
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Começar um novo ciclo
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <Title>Histórico de ciclos</Title>
        {journey.previous.length === 0 ? (
          <Empty>Nenhum ciclo anterior. Este é o primeiro.</Empty>
        ) : (
          <ul className="mt-3 space-y-2">
            {[...journey.previous].reverse().map((cycle) => (
              <li
                key={`${cycle.startedAt}-${cycle.endedAt}`}
                className="flex items-center justify-between border-t border-sand-200 pt-2 text-sm first:border-0 first:pt-0"
              >
                <span className="text-ink-500">
                  {shortDateBR(cycle.startedAt)} → {shortDateBR(cycle.endedAt)}
                  {cycle.label ? ` · ${cycle.label}` : ''}
                </span>
                <span className="tabular-nums text-ink-700">{cycle.days} dias</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {isPledgeActive(journey) ? (
        <p className="px-2 text-center text-[11px] text-ink-300">
          Compromisso de hoje registrado.
        </p>
      ) : null}
    </div>
  );
}
