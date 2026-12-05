/**
 * Sinais observáveis do dia. São descrições autorreferidas, não critérios
 * diagnósticos. null significa que a pessoa não informou.
 */
export type MoodState =
  | 'deprimido'
  | 'estavel'
  | 'elevado'
  | 'irritado'
  | 'ansioso'
  | 'oscilante';

export type DailySignals = {
  moodState: MoodState | null;
  moodIntensity: number | null;
  sleepStart: string;
  wakeTime: string;
  wokeRested: boolean | null;
  reducedSleepNeed: boolean | null;
  difficultySleeping: boolean | null;
  thoughtsAccelerated: boolean | null;
  manyIdeas: boolean | null;
  speechIncreased: boolean | null;
  sociabilityIncreased: boolean | null;
  distractibilityIncreased: boolean | null;
  activityIncreased: boolean | null;
  impulsivity: number | null;
  compulsivity: number | null;
  rewardSeeking: number | null;
  disinhibition: number | null;
  controlAbility: number | null;
  substanceUrge: number | null;
  recoveryExposure: boolean | null;
  soughtSupport: boolean | null;
};

export const EMPTY_DAILY_SIGNALS: DailySignals = {
  moodState: null,
  moodIntensity: null,
  sleepStart: '',
  wakeTime: '',
  wokeRested: null,
  reducedSleepNeed: null,
  difficultySleeping: null,
  thoughtsAccelerated: null,
  manyIdeas: null,
  speechIncreased: null,
  sociabilityIncreased: null,
  distractibilityIncreased: null,
  activityIncreased: null,
  impulsivity: null,
  compulsivity: null,
  rewardSeeking: null,
  disinhibition: null,
  controlAbility: null,
  substanceUrge: null,
  recoveryExposure: null,
  soughtSupport: null,
};

export type EventKind = 'impulso' | 'compulsao' | 'risco_recuperacao' | 'outro';

export type BehaviorEvent = {
  id: string;
  date: string;
  time: string;
  kind: EventKind;
  category: string;
  urgeIntensity: number | null;
  behaviorOccurred: boolean | null;
  controlDifficulty: number | null;
  before: string;
  during: string;
  after: string;
  note: string;
  createdAt: string;
};

export type MedicationRecord = {
  id: string;
  name: string;
  dose: string;
  schedule: string;
  startDate: string;
  endDate: string | null;
  prescriber: string;
  notes: string;
  createdAt: string;
};

export type MedicationLog = {
  id: string;
  medicationId: string;
  date: string;
  time: string;
  status: 'taken' | 'missed' | 'changed' | 'unknown';
  actualDose: string;
  note: string;
  createdAt: string;
};

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function nullableNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function nullableBoolean(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function shortText(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function timeText(value: unknown): string {
  return typeof value === 'string' && /^([01]\\d|2[0-3]):[0-5]\\d$/.test(value) ? value : '';
}

export function sanitizeDailySignals(raw: unknown): DailySignals {
  const source = record(raw);
  const moodStates: MoodState[] = ['deprimido', 'estavel', 'elevado', 'irritado', 'ansioso', 'oscilante'];
  return {
    moodState: moodStates.includes(source.moodState as MoodState) ? (source.moodState as MoodState) : null,
    moodIntensity: nullableNumber(source.moodIntensity, 1, 5),
    sleepStart: timeText(source.sleepStart),
    wakeTime: timeText(source.wakeTime),
    wokeRested: nullableBoolean(source.wokeRested),
    reducedSleepNeed: nullableBoolean(source.reducedSleepNeed),
    difficultySleeping: nullableBoolean(source.difficultySleeping),
    thoughtsAccelerated: nullableBoolean(source.thoughtsAccelerated),
    manyIdeas: nullableBoolean(source.manyIdeas),
    speechIncreased: nullableBoolean(source.speechIncreased),
    sociabilityIncreased: nullableBoolean(source.sociabilityIncreased),
    distractibilityIncreased: nullableBoolean(source.distractibilityIncreased),
    activityIncreased: nullableBoolean(source.activityIncreased),
    impulsivity: nullableNumber(source.impulsivity, 0, 10),
    compulsivity: nullableNumber(source.compulsivity, 0, 10),
    rewardSeeking: nullableNumber(source.rewardSeeking, 0, 10),
    disinhibition: nullableNumber(source.disinhibition, 0, 10),
    controlAbility: nullableNumber(source.controlAbility, 0, 10),
    substanceUrge: nullableNumber(source.substanceUrge, 0, 10),
    recoveryExposure: nullableBoolean(source.recoveryExposure),
    soughtSupport: nullableBoolean(source.soughtSupport),
  };
}

export function sanitizeBehaviorEvents(raw: unknown): BehaviorEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): BehaviorEvent[] => {
    const source = record(item);
    if (typeof source.id !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(String(source.date)) || Number.isNaN(Date.parse(String(source.date) + 'T00:00:00'))) return [];
    const kinds: EventKind[] = ['impulso', 'compulsao', 'risco_recuperacao', 'outro'];
    const createdAt = typeof source.createdAt === 'string' && !Number.isNaN(Date.parse(source.createdAt))
      ? source.createdAt : new Date().toISOString();
    return [{
      id: source.id,
      date: source.date,
      time: timeText(source.time),
      kind: kinds.includes(source.kind as EventKind) ? (source.kind as EventKind) : 'outro',
      category: shortText(source.category, 80),
      urgeIntensity: nullableNumber(source.urgeIntensity, 0, 10),
      behaviorOccurred: nullableBoolean(source.behaviorOccurred),
      controlDifficulty: nullableNumber(source.controlDifficulty, 0, 10),
      before: shortText(source.before, 4000),
      during: shortText(source.during, 4000),
      after: shortText(source.after, 4000),
      note: shortText(source.note, 8000),
      createdAt,
    }];
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function sanitizeMedicationRecords(raw: unknown): MedicationRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): MedicationRecord[] => {
    const source = record(item);
    if (typeof source.id !== 'string' || !shortText(source.name, 120) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(String(source.startDate)) || Number.isNaN(Date.parse(String(source.startDate) + 'T00:00:00'))) return [];
    const endDate = source.endDate === null || source.endDate === undefined || source.endDate === ''
      ? null : (/^\\d{4}-\\d{2}-\\d{2}$/.test(String(source.endDate)) && !Number.isNaN(Date.parse(String(source.endDate) + 'T00:00:00'))) ? source.endDate : null;
    const createdAt = typeof source.createdAt === 'string' && !Number.isNaN(Date.parse(source.createdAt))
      ? source.createdAt : new Date().toISOString();
    return [{
      id: source.id,
      name: shortText(source.name, 120),
      dose: shortText(source.dose, 80),
      schedule: shortText(source.schedule, 120),
      startDate: source.startDate,
      endDate,
      prescriber: shortText(source.prescriber, 120),
      notes: shortText(source.notes, 2000),
      createdAt,
    }];
  }).sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export function sanitizeMedicationLogs(raw: unknown): MedicationLog[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): MedicationLog[] => {
    const source = record(item);
    if (typeof source.id !== 'string' || typeof source.medicationId !== 'string' || (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(source.date)) || Number.isNaN(Date.parse(String(source.date) + 'T00:00:00')))) return [];
    const statuses: MedicationLog['status'][] = ['taken', 'missed', 'changed', 'unknown'];
    const createdAt = typeof source.createdAt === 'string' && !Number.isNaN(Date.parse(source.createdAt))
      ? source.createdAt : new Date().toISOString();
    return [{
      id: source.id,
      medicationId: source.medicationId,
      date: source.date,
      time: timeText(source.time),
      status: statuses.includes(source.status as MedicationLog['status']) ? source.status as MedicationLog['status'] : 'unknown',
      actualDose: shortText(source.actualDose, 80),
      note: shortText(source.note, 2000),
      createdAt,
    }];
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type TrendSignal = {
  key: string;
  label: string;
  direction: 'increase' | 'decrease' | 'stable' | 'insufficient';
  recent: number | null;
  previous: number | null;
  nRecent: number;
  nPrevious: number;
};

/**
 * Compara duas janelas consecutivas usando médias descritivas.
 * Não gera diagnóstico, risco clínico nem alerta automático.
 */
export function compareNumericTrend(
  entries: Array<{ date: string; value: number | null }>,
  today: string,
  days = 7,
  key = 'signal',
  label = 'Indicador',
): TrendSignal {
  const cutoff = new Date(`${today}T12:00:00`);
  const startRecent = new Date(cutoff);
  startRecent.setDate(startRecent.getDate() - (days - 1));
  const startPrevious = new Date(startRecent);
  startPrevious.setDate(startPrevious.getDate() - days);
  const recentStart = startRecent.toISOString().slice(0, 10);
  const previousStart = startPrevious.toISOString().slice(0, 10);
  const previousEnd = new Date(startRecent);
  previousEnd.setDate(previousEnd.getDate() - 1);
  const previousEndIso = previousEnd.toISOString().slice(0, 10);
  const recentValues = entries.filter(x => x.date >= recentStart && x.date <= today && x.value !== null).map(x => x.value as number);
  const previousValues = entries.filter(x => x.date >= previousStart && x.date <= previousEndIso && x.value !== null).map(x => x.value as number);
  const avg = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const recent = avg(recentValues);
  const previous = avg(previousValues);
  const direction = recent === null || previous === null
    ? 'insufficient'
    : recent - previous >= 0.8 ? 'increase'
    : recent - previous <= -0.8 ? 'decrease'
    : 'stable';
  return { key, label, direction, recent, previous, nRecent: recentValues.length, nPrevious: previousValues.length };
}
