import { isoDate, addDaysIso, shortDateBR } from '../lib/date';
import { useAppState } from '../lib/store';
import { dayMood, formatAverage, moodBar, summarize } from '../lib/summary';
import { Card, Empty, Eyebrow } from '../components/ui';

const WINDOW_DAYS = 14;

type Stat = { label: string; value: string; hint: string };

export function PatternsPage() {
  const { entries, readings } = useAppState();
  const today = isoDate();
  const days = Array.from({ length: WINDOW_DAYS }, (_, index) =>
    addDaysIso(today, index - (WINDOW_DAYS - 1)),
  );

  const summary = summarize(entries, days);
  const { mood, energy, anxiety, sleepHours, sleepQuality, urge, byDate, inWindow } = summary;

  const stats: Stat[] = [
    { label: 'Humor', value: formatAverage(mood.avg), hint: `${mood.n} registro(s)` },
    {
      label: 'Energia',
      value: energy.avg === null ? '—' : `${formatAverage(energy.avg)}/5`,
      hint: `${energy.n} registro(s)`,
    },
    {
      label: 'Ansiedade',
      value: anxiety.avg === null ? '—' : `${formatAverage(anxiety.avg)}/10`,
      hint: `${anxiety.n} registro(s)`,
    },
    {
      label: 'Sono',
      value: sleepHours.avg === null ? '—' : `${formatAverage(sleepHours.avg)} h`,
      hint:
        sleepQuality.avg === null
          ? `${sleepHours.n} noite(s)`
          : `qualidade ${formatAverage(sleepQuality.avg)}/5`,
    },
    {
      label: 'Impulso',
      value: urge.avg === null ? '—' : `${formatAverage(urge.avg)}/10`,
      hint: `${urge.n} registro(s)`,
    },
  ];

  const tagCounts = new Map<string, number>();
  for (const entry of inWindow) {
    for (const tag of entry.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  const readingDays = readings.filter((day) => days.includes(day)).length;

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Padrões</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl text-ink-900">Últimos {WINDOW_DAYS} dias</h1>
        <p className="mt-1 text-sm text-ink-500">
          Descrição do que foi registrado, não diagnóstico. Dias sem registro ficam em branco.
        </p>
      </header>

      {inWindow.length === 0 ? (
        <Card>
          <Empty>Sem registros nesse período. Nada é contado como zero.</Empty>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex items-baseline justify-between gap-3">
              <Eyebrow>Humor por dia</Eyebrow>
              <span className="text-[11px] text-ink-300">
                {summary.registeredDays} de {WINDOW_DAYS} dias com registro
              </span>
            </div>
            <div className="mt-4 flex h-20 items-end gap-1 border-b border-sand-200">
              {days.map((day) => {
                const bar = moodBar(dayMood(byDate.get(day)));
                return (
                  <div key={day} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${shortDateBR(day)} — ${bar.title}`}>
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
              <span>{shortDateBR(days[0] ?? today)}</span>
              <span>hoje</span>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <Card key={stat.label} className="p-4">
                <p className="text-[11px] tracking-wide text-ink-300 uppercase">{stat.label}</p>
                <p className="mt-1 font-serif text-2xl text-ink-900 tabular-nums">{stat.value}</p>
                <p className="mt-0.5 text-[11px] text-ink-300">{stat.hint}</p>
              </Card>
            ))}
          </div>

          <Card>
            <div className="flex items-baseline justify-between gap-3">
              <Eyebrow>Só por hoje</Eyebrow>
              <span className="text-[11px] text-ink-300">
                {readingDays} de {WINDOW_DAYS} dias
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              {readingDays === 0
                ? 'Nenhuma leitura marcada neste período. Isso não é falta: é o que foi registrado.'
                : `Você marcou a mensagem do dia em ${readingDays} dia(s) destes ${WINDOW_DAYS}. Não há sequência a manter.`}
            </p>
          </Card>

          {topTags.length > 0 ? (
            <Card>
              <Eyebrow>Contextos mais citados</Eyebrow>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {topTags.map(([tag, count]) => (
                  <span
                    key={tag}
                    className="rounded-full border border-sand-200 bg-white/60 px-3 py-1 text-xs text-ink-500"
                  >
                    {tag} <span className="tabular-nums text-ink-300">· {count}</span>
                  </span>
                ))}
              </div>
            </Card>
          ) : null}

          <p className="px-2 pb-2 text-center text-[11px] leading-relaxed text-ink-300">
            Médias descrevem apenas os registros feitos. Elas não indicam causa, gravidade ou
            diagnóstico — e podem mudar bastante com poucos dias de dados.
          </p>
        </>
      )}
    </div>
  );
}
