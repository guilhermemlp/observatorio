import { addDaysIso, dayMonthBR, isoDate, weekdayShort } from '../lib/date';
import { navigate } from '../lib/router';
import { daySummary, formatAverage, summarize } from '../lib/summary';
import { useAppState } from '../lib/store';
import { Button, Card, Eyebrow, Title } from '../components/ui';

const WINDOW_DAYS = 7;

function value(text: string) {
  return <span className="tabular-nums">{text}</span>;
}

/**
 * Uma página para levar a uma conversa clínica. Só descreve o que foi registrado:
 * não interpreta, não classifica e não completa o que está ausente.
 */
export function WeekPage() {
  const { entries } = useAppState();
  const today = isoDate();
  const days = Array.from({ length: WINDOW_DAYS }, (_, index) =>
    addDaysIso(today, index - (WINDOW_DAYS - 1)),
  );
  const summary = summarize(entries, days);
  const generatedAt = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="hidden text-[11px] font-semibold tracking-[0.18em] uppercase print:block">
          Amparo · registro pessoal
        </p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <Eyebrow>Minha semana</Eyebrow>
            <h1 className="mt-1 font-serif text-3xl text-ink-900">
              {dayMonthBR(days[0] ?? today)} a {dayMonthBR(today)}
            </h1>
          </div>
          <Button variant="ghost" className="no-print" onClick={() => navigate('/hoje')}>
            Voltar
          </Button>
        </div>
        <p className="mt-1 text-sm text-ink-500">
          O que você registrou, do jeito que você registrou. Sem interpretação e sem nota.
        </p>
      </header>

      <Card className="print-plain">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Title>
            {summary.registeredDays} de {WINDOW_DAYS} dias com registro
          </Title>
          <span className="text-[11px] text-ink-300">gerado em {generatedAt}</span>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-300">
          Registro pessoal feito por mim. Não é laudo, diagnóstico nem prescrição. Dias em branco
          significam apenas que eu não registrei — não significam ausência de sintoma.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-sand-300 text-left text-[11px] tracking-wide text-ink-500 uppercase">
                <th className="py-2 pr-2 font-medium">Dia</th>
                <th className="py-2 pr-2 font-medium">Humor</th>
                <th className="py-2 pr-2 font-medium">Energia</th>
                <th className="py-2 pr-2 font-medium">Ansiedade</th>
                <th className="py-2 pr-2 font-medium">Sono</th>
                <th className="py-2 font-medium">Impulso</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const dayData = daySummary(summary.byDate.get(day));
                return (
                  <tr key={day} className="border-b border-sand-200 last:border-0">
                    <th scope="row" className="py-2 pr-2 text-left font-normal text-ink-700">
                      <span>{weekdayShort(day)}</span> <span className="text-ink-300">{dayMonthBR(day)}</span>
                    </th>
                    <td className="py-2 pr-2 text-ink-700">{value(formatAverage(dayData.mood))}</td>
                    <td className="py-2 pr-2 text-ink-700">
                      {value(dayData.energy === null ? '—' : `${formatAverage(dayData.energy)}/5`)}
                    </td>
                    <td className="py-2 pr-2 text-ink-700">
                      {value(dayData.anxiety === null ? '—' : `${formatAverage(dayData.anxiety)}/10`)}
                    </td>
                    <td className="py-2 pr-2 text-ink-700">
                      {value(dayData.sleepHours === null ? '—' : `${formatAverage(dayData.sleepHours)} h`)}
                      {dayData.sleepQuality === null ? null : (
                        <span className="text-ink-300"> · q{formatAverage(dayData.sleepQuality)}</span>
                      )}
                    </td>
                    <td className="py-2 text-ink-700">
                      {value(dayData.urgePeak === null ? '—' : `${formatAverage(dayData.urgePeak)}/10`)}
                      <span className="text-ink-300">{dayData.count > 1 ? ` · ${dayData.count}` : ''}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-[11px] text-ink-300">
          Humor de −3 a +3 · energia e qualidade do sono de 1 a 5 · ansiedade e impulso de 0 a 10 ·
          impulso mostra o pico do dia · o número ao lado do impulso é a quantidade de registros.
        </p>
      </Card>

      <Card className="print-plain">
        <Title>Médias do período</Title>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {[
            { label: 'Humor', text: formatAverage(summary.mood.avg), extra: `${summary.mood.n} registro(s)` },
            {
              label: 'Energia',
              text: summary.energy.avg === null ? '—' : `${formatAverage(summary.energy.avg)}/5`,
              extra: `${summary.energy.n} registro(s)`,
            },
            {
              label: 'Ansiedade',
              text: summary.anxiety.avg === null ? '—' : `${formatAverage(summary.anxiety.avg)}/10`,
              extra: `${summary.anxiety.n} registro(s)`,
            },
            {
              label: 'Sono',
              text: summary.sleepHours.avg === null ? '—' : `${formatAverage(summary.sleepHours.avg)} h`,
              extra:
                summary.sleepQuality.avg === null
                  ? `${summary.sleepHours.n} noite(s)`
                  : `qualidade ${formatAverage(summary.sleepQuality.avg)}/5`,
            },
            {
              label: 'Impulso (pico)',
              text: summary.urge.max === null ? '—' : `${formatAverage(summary.urge.max)}/10`,
              extra: `${summary.urge.n} registro(s)`,
            },
            {
              label: 'Dias com registro',
              text: `${summary.registeredDays}/${WINDOW_DAYS}`,
              extra: 'dias em branco ficam em branco',
            },
          ].map((item) => (
            <div key={item.label}>
              <dt className="text-[11px] tracking-wide text-ink-300 uppercase">{item.label}</dt>
              <dd className="mt-0.5 font-serif text-xl text-ink-900 tabular-nums">{item.text}</dd>
              <dd className="text-[11px] text-ink-300">{item.extra}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="print-plain">
        <Title>O que eu escrevi</Title>
        {summary.inWindow.every((entry) => entry.note.trim() === '') ? (
          <p className="mt-2 text-sm text-ink-500">
            Nenhuma nota escrita neste período. Isso também é um dado — não uma falta.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {days.map((day) => {
              const dayData = daySummary(summary.byDate.get(day));
              if (dayData.notes.length === 0) return null;
              return (
                <div key={day} className="break-inside-avoid border-t border-sand-200 pt-3 first:border-0 first:pt-0">
                  <p className="text-[11px] tracking-wide text-ink-300 uppercase">
                    <span>{weekdayShort(day)}</span> {dayMonthBR(day)}
                  </p>
                  {dayData.notes.map((note, index) => (
                    <p key={index} className="mt-1 text-sm leading-relaxed text-ink-700">
                      {note}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="no-print flex flex-wrap items-center gap-2">
        <Button onClick={() => window.print()}>Imprimir ou salvar em PDF</Button>
        <Button variant="ghost" onClick={() => navigate('/padroes')}>
          Ver 14 dias
        </Button>
      </div>

      <p className="no-print px-2 pb-2 text-center text-[11px] leading-relaxed text-ink-300">
        No diálogo de impressão, escolha “Salvar como PDF” para guardar ou enviar ao profissional.
      </p>
    </div>
  );
}
