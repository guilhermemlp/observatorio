import { daysBetween, isoDate } from './date';
import type { Journey, JourneyCycle, JourneyKind, Milestone } from './types';

export const MILESTONES: Milestone[] = [
  { days: 1, label: '24 horas de presença' },
  { days: 7, label: 'Uma semana de presença' },
  { days: 30, label: 'Um mês de cuidado' },
  { days: 60, label: 'Dois meses de travessia' },
  { days: 90, label: 'Três meses de constância' },
  { days: 180, label: 'Seis meses de travessia' },
  { days: 365, label: 'Um ano inteiro' },
];

/** Modelos possíveis. A lista não hierarquiza nem sugere qual funciona melhor. */
export const JOURNEY_KINDS: { value: JourneyKind; label: string; hint: string }[] = [
  { value: 'abstinencia', label: 'Abstinência', hint: 'de uma substância ou comportamento' },
  { value: 'na', label: 'NA', hint: 'Narcóticos Anônimos' },
  { value: 'aa', label: 'AA', hint: 'Alcoólicos Anônimos' },
  { value: 'terapia', label: 'Acompanhamento', hint: 'terapia ou tratamento' },
  { value: 'reducao_de_danos', label: 'Redução de danos', hint: 'sem exigir abstinência' },
  { value: 'pessoal', label: 'Jornada pessoal', hint: 'do meu jeito' },
];

export const DEFAULT_JOURNEY_LABEL = 'Só por hoje';

export function journeyKindLabel(kind: JourneyKind | null): string | null {
  return JOURNEY_KINDS.find((item) => item.value === kind)?.label ?? null;
}

export function createJourney(): Journey {
  return {
    startedAt: null,
    pledge: null,
    previous: [],
    label: DEFAULT_JOURNEY_LABEL,
    kind: null,
  };
}

export function startJourney(
  journey: Journey,
  today: string = isoDate(),
  options: { label?: string; kind?: JourneyKind | null } = {},
): Journey {
  if (journey.startedAt) return journey;
  return {
    ...journey,
    startedAt: today,
    pledge: null,
    label: options.label?.trim() || journey.label || DEFAULT_JOURNEY_LABEL,
    kind: options.kind ?? journey.kind,
  };
}

export function updateJourneyIdentity(
  journey: Journey,
  patch: { label?: string; kind?: JourneyKind | null },
): Journey {
  return {
    ...journey,
    label: patch.label === undefined ? journey.label : patch.label.trim() || DEFAULT_JOURNEY_LABEL,
    kind: patch.kind === undefined ? journey.kind : patch.kind,
  };
}

/** Encerra o ciclo atual e começa outro, mantendo o anterior no histórico. */
export function restartJourney(journey: Journey, today: string = isoDate()): Journey {
  if (!journey.startedAt) return startJourney(journey, today);

  const cycle: JourneyCycle = {
    startedAt: journey.startedAt,
    endedAt: today,
    days: daysBetween(journey.startedAt, today) + 1,
    label: journey.label,
  };

  return {
    ...journey,
    startedAt: today,
    pledge: null,
    previous: [...journey.previous, cycle],
  };
}

export function togglePledge(journey: Journey, today: string = isoDate()): Journey {
  if (!journey.startedAt) return journey;
  if (journey.pledge?.date === today) return { ...journey, pledge: null };
  return { ...journey, pledge: { date: today, kept: false } };
}

export function setPledge(journey: Journey, kept: boolean, today: string = isoDate()): Journey {
  return { ...journey, pledge: { date: today, kept } };
}

export function journeyElapsed(journey: Journey, today: string = isoDate()): number {
  if (!journey.startedAt) return 0;
  // O primeiro dia já conta como "1 dia".
  return daysBetween(journey.startedAt, today) + 1;
}

export function nextMilestone(elapsed: number): Milestone | null {
  return MILESTONES.find((milestone) => milestone.days > elapsed) ?? null;
}

export function reachedMilestones(elapsed: number): Milestone[] {
  return MILESTONES.filter((milestone) => milestone.days <= elapsed);
}

export function journeyMilestones(journey: Journey, today: string = isoDate()): Milestone[] {
  return reachedMilestones(journeyElapsed(journey, today));
}

export function isJourneyEmpty(journey: Journey): boolean {
  return journey.startedAt === null && journey.previous.length === 0;
}

export function totalDays(journey: Journey, today: string = isoDate()): number {
  const current = journey.startedAt ? daysBetween(journey.startedAt, today) + 1 : 0;
  return journey.previous.reduce((sum, cycle) => sum + cycle.days, current);
}

export function isPledgeActive(journey: Journey, today: string = isoDate()): boolean {
  return journey.pledge?.date === today && journey.pledge.kept;
}
