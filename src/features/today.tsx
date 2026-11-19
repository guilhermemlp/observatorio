import { addDaysIso, friendlySpan, isoDate, longDateBR } from '../lib/date';
import { isJourneyEmpty, isPledgeActive, journeyElapsed, nextMilestone } from '../lib/journey';
import { navigate } from '../lib/router';
import { useAppState } from '../lib/store';
import { dayMood, moodBar, summarize } from '../lib/summary';
import { Button, Card, Eyebrow, Empty, Title } from '../components/ui';
import { QuickCheckIn } from './quick-checkin';
import { WelcomeCard } from './welcome';

const MOOD_WORDS: Record<number, string> = {
  [-3]: 'muito difícil',
  [-2]: 'difícil',
  [-1]: 'para baixo',
  0: 'neutro',
  1: 'ok',
  2: 'bem',
  3: 'muito bem',
};

const WEEK_DAYS = 7;

export function TodayPage() {
  const { entries, journey } = useAppState();
  const today = isoDate();
  const todayEntries = entries.filter((entry) => entry.date === today);
  const elapsed = journeyElapsed(journey);
  const next = nextMilestone(elapsed);

  const days = Array.from({ length: WEEK_DAYS }, (_, index) =>
    addDaysIso(today, index - (WEEK_DAYS - 1)),
  );
  const week = summarize(entries, days);

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Amparo</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl leading-tight text-ink-900">{longDateBR()}</h1>
        <p className="mt-1 text-sm text-ink-500">
          Um lugar para checar como você está, no seu tempo.
        </p>
      </header>

      <WelcomeCard />

      <QuickCheckIn />

      <Card>
        <div className="flex items-center justify-between gap-3">
          <Title>Hoje até agora</Title>
          <Button variant="ghost" onClick={() => navigate('/registro')}>
            Detalhes
          </Button>
        </div>
        {todayEntries.length === 0 ? (
          <Empty>Ainda sem registros hoje. Um toque basta quando quiser.</Empty>
        ) : (
          <ul className="mt-3 space-y-3">
            {todayEntries.map((entry) => (
              <li key={entry.id} className="border-t border-sand-200 pt-3 first:border-0 first:pt-0">
                <p className="text-sm text-ink-700">
                  {entry.mood === null
                    ? 'Registro sem humor informado'
                    : `Humor: ${MOOD_WORDS[entry.mood] ?? entry.mood}`}
                  {entry.energy === null ? '' : ` · energia ${entry.energy}/5`}
                  {entry.sleepHours === null ? '' : ` · sono ${entry.sleepHours} h`}
                  {entry.urge === null ? '' : ` · impulso ${entry.urge}/10`}
                </p>
                {entry.note ? <p className="mt-1 text-sm text-ink-500">{entry.note}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <div className="flex items-baseline justify-between gap-3">
          <Title>Minha semana</Title>
          <span className="text-[11px] text-ink-300">
            {week.registeredDays} de {WEEK_DAYS} dias
          </span>
        </div>
        <div className="mt-4 flex h-16 items-end gap-1 border-b border-sand-200">
          {days.map((day) => {
            const bar = moodBar(dayMood(week.byDate.get(day)));
            return (
              <div
                key={day}
                className="flex flex-1 flex-col items-center justify-end"
                title={bar.title}
              >
                {bar.absent ? null : (
                  <div
                    className={`w-full rounded-t-md ${bar.className}`}
                    style={{ height: `${bar.height}px` }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-ink-300">
          <span>há {WEEK_DAYS} dias</span>
          <span>hoje</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          Dias sem barra são dias sem registro — não dias ruins.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink-500">
          Uma página com o que você registrou, pronta para imprimir ou salvar em PDF e levar a uma
          conversa clínica.
        </p>
        <div className="mt-3">
          <Button variant="secondary" onClick={() => navigate('/semana')}>
            Abrir minha semana
          </Button>
        </div>
      </Card>

      {isJourneyEmpty(journey) ? null : (
        <Card className="border-sage-200 bg-sage-50">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <Eyebrow>{journey.label}</Eyebrow>
                <p className="mt-1 font-serif text-2xl text-ink-900">{friendlySpan(elapsed)}</p>
              </div>
              {isPledgeActive(journey) ? (
                <span className="rounded-full bg-sage-600 px-3 py-1 text-[11px] text-sand-50">
                  só por hoje ✓
                </span>
              ) : null}
            </div>
            <p className="text-sm text-ink-500">
              {next
                ? `Próximo marco acolhedor: ${next.label.toLowerCase()}, em ${next.days - elapsed} dia${next.days - elapsed === 1 ? '' : 's'}.`
                : 'Você já passou por todos os marcos. O que importa é seguir no seu ritmo.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/jornada')}
              className="text-sm font-medium text-sage-600 underline underline-offset-4"
            >
              Ver minha jornada
            </button>
          </div>
        </Card>
      )}

      <p className="px-2 pb-2 text-center text-[11px] leading-relaxed text-ink-300">
        O Amparo não diagnostica nem substitui acompanhamento profissional. Tudo o que você escreve
        fica neste aparelho.
      </p>
    </div>
  );
}
