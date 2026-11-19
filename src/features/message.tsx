import { useMemo } from 'react';
import { reflectionForDate } from '../content/reflections';
import { addDaysIso, isoDate, longDateBR } from '../lib/date';
import { setNotePrefill } from '../lib/prefill';
import { navigate } from '../lib/router';
import { toggleReadingNow, useAppState } from '../lib/store';
import { Button, Card, Eyebrow, Title } from '../components/ui';

export function MessagePage() {
  const { readings } = useAppState();
  const today = isoDate();
  const reflection = reflectionForDate();

  const readToday = readings.includes(today);
  const last30 = useMemo(() => {
    const floor = addDaysIso(today, -29);
    return readings.filter((day) => day >= floor && day <= today).length;
  }, [readings, today]);

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <Eyebrow>Só por hoje</Eyebrow>
        <h1 className="mt-1 font-serif text-3xl leading-tight text-ink-900">{longDateBR()}</h1>
        <p className="mt-1 text-sm text-ink-500">
          A mensagem do dia. Ler não é tarefa nem obrigação — é uma pausa.
        </p>
      </header>

      <Card>
        <div className="flex items-baseline justify-between gap-3">
          <Title>{reflection.title}</Title>
          <span className="text-[11px] tracking-wide text-ink-300 uppercase">mensagem</span>
        </div>
        <blockquote className="mt-3 border-l-2 border-sage-300 pl-4 font-serif text-lg leading-snug text-ink-700 italic">
          “{reflection.quote}”
        </blockquote>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">{reflection.text}</p>
        <p className="mt-3 text-[11px] text-ink-300">{reflection.content}</p>
      </Card>

      <Card className="space-y-3">
        <Title>Leitura de hoje</Title>
        <p className="text-sm leading-relaxed text-ink-500">
          {readToday
            ? 'Você marcou que leu a mensagem de hoje. Isso não cria sequência nem dívida.'
            : 'Se fizer sentido, guarde que você passou por esta leitura hoje.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant={readToday ? 'secondary' : 'primary'} onClick={() => toggleReadingNow(today)}>
            {readToday ? 'Desmarcar hoje' : 'Guardar que li hoje'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setNotePrefill(`Sobre a mensagem de hoje — ${reflection.title}\n“${reflection.quote}”\n\n`);
              navigate('/registro');
            }}
          >
            Refletir no diário
          </Button>
        </div>
        <p className="text-[11px] text-ink-300">
          {last30 === 0
            ? 'Nos últimos 30 dias ainda não há leituras marcadas.'
            : `${last30} de 30 dias com a leitura marcada.`}{' '}
          {readings.length > 0 ? `No total, ${readings.length} dia(s).` : ''}
        </p>
      </Card>

      <Card>
        <Title>De onde vem este texto</Title>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          “Só por hoje” é a mensagem diária de Narcóticos Anônimos: um texto curto para ler no dia,
          não um exercício de meditação. Este app guarda uma leitura por dia, em português, para
          funcionar offline — não é a versão oficial publicada pela NA Brasil.
        </p>
        <div className="mt-3">
          <a
            href="https://www.na.org.br/meditacao/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-sage-600 underline underline-offset-4"
          >
            Ler a mensagem de hoje no site da NA
          </a>
        </div>
      </Card>
    </div>
  );
}
