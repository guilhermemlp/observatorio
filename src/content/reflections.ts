import raw from './reflections.pt-BR.json';
import { monthDay } from '../lib/date';

export type Reflection = {
  date: string;
  language: string;
  title: string;
  quote: string;
  text: string;
  content: string;
};

const reflections = raw as Reflection[];

const byMonthDay = new Map<string, Reflection>();
for (const reflection of reflections) {
  byMonthDay.set(reflection.date.slice(5), reflection);
}

const FALLBACK: Reflection = {
  date: '',
  language: 'pt-BR',
  title: 'UM DIA DE CADA VEZ',
  quote: 'Não preciso resolver tudo hoje.',
  text: 'Hoje basta o próximo passo possível. O resto pode esperar, e esperar também é cuidado.',
  content: 'Amparo',
};

/** Reflexão do dia: mesma leitura em qualquer aparelho, sem rede. */
export function reflectionForDate(date: Date = new Date()): Reflection {
  const direct = byMonthDay.get(monthDay(date));
  if (direct) return direct;

  // Anos sem 29/02 (ou datas fora do ciclo) caem numa leitura estável por dia do ano.
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start) / 86_400_000);
  const index = ((dayOfYear % reflections.length) + reflections.length) % reflections.length;
  return reflections[index] ?? FALLBACK;
}

export const reflectionCount = reflections.length;
