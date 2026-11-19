import type { Entry } from './types';

export type Measure = { avg: number | null; n: number; max: number | null };

/** Média, contagem e pico. Ausente é `null` — nunca é contado como zero. */
export function measure(values: (number | null)[]): Measure {
  const present = values.filter((value): value is number => value !== null);
  if (present.length === 0) return { avg: null, n: 0, max: null };
  return {
    avg: present.reduce((sum, value) => sum + value, 0) / present.length,
    n: present.length,
    max: Math.max(...present),
  };
}

export function formatAverage(value: number | null): string {
  if (value === null) return '—';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Média do dia: dias com mais de um registro não somem atrás do primeiro. */
export function dayMood(entries: Entry[] | undefined): number | null {
  return measure((entries ?? []).map((entry) => entry.mood)).avg;
}

export function moodBar(mood: number | null): {
  height: number;
  className: string;
  title: string;
  absent: boolean;
} {
  // Ausente não desenha barra: um toco no chão do gráfico é lido como "humor baixo".
  if (mood === null) {
    return { height: 0, className: '', title: 'sem registro neste dia', absent: true };
  }
  const height = 12 + ((mood + 3) / 6) * 52;
  const className =
    mood >= 2 ? 'bg-sage-500' : mood >= 0 ? 'bg-sage-300' : mood >= -2 ? 'bg-clay-400' : 'bg-clay-500';
  const label = mood.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return { height, className, title: `humor ${mood > 0 ? `+${label}` : label}`, absent: false };
}

export function groupByDate(entries: Entry[]): Map<string, Entry[]> {
  const byDate = new Map<string, Entry[]>();
  for (const entry of entries) {
    const list = byDate.get(entry.date);
    if (list) list.push(entry);
    else byDate.set(entry.date, [entry]);
  }
  return byDate;
}

/** Tudo o que as telas de Padrões e Minha semana precisam, calculado uma vez. */
export function summarize(entries: Entry[], days: string[]) {
  const inWindow = entries.filter((entry) => days.includes(entry.date));
  const byDate = groupByDate(inWindow);
  return {
    inWindow,
    byDate,
    registeredDays: byDate.size,
    mood: measure(inWindow.map((entry) => entry.mood)),
    energy: measure(inWindow.map((entry) => entry.energy)),
    anxiety: measure(inWindow.map((entry) => entry.anxiety)),
    sleepHours: measure(inWindow.map((entry) => entry.sleepHours)),
    sleepQuality: measure(inWindow.map((entry) => entry.sleepQuality)),
    urge: measure(inWindow.map((entry) => entry.urge)),
  };
}

/** Resumo de um único dia, para a tabela que vai ao profissional. */
export function daySummary(entries: Entry[] | undefined) {
  const list = entries ?? [];
  return {
    count: list.length,
    mood: measure(list.map((entry) => entry.mood)).avg,
    energy: measure(list.map((entry) => entry.energy)).avg,
    anxiety: measure(list.map((entry) => entry.anxiety)).avg,
    sleepHours: measure(list.map((entry) => entry.sleepHours)).avg,
    sleepQuality: measure(list.map((entry) => entry.sleepQuality)).avg,
    urgePeak: measure(list.map((entry) => entry.urge)).max,
    notes: list.flatMap((entry) => (entry.note.trim() ? [entry.note.trim()] : [])),
    tags: [...new Set(list.flatMap((entry) => entry.tags))],
  };
}
