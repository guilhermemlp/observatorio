import { daysBetween, isoDate } from './date';
import { newId } from './id';
import { DEFAULT_JOURNEY_LABEL, createJourney } from './journey';
import type { AppState, Entry, Journey, JourneyCycle, JourneyKind } from './types';
import { EMPTY_DAILY_SIGNALS, sanitizeDailySignals, sanitizeBehaviorEvents, sanitizeMedicationRecords, sanitizeMedicationLogs, type MonitoringReference } from './monitoring';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const KINDS: JourneyKind[] = ['abstinencia', 'na', 'aa', 'terapia', 'reducao_de_danos', 'pessoal'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && ISO_DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00`));
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

/** Converte para número dentro da faixa, ou `null` (ausente nunca vira zero). */
function numberIn(value: unknown, min: number, max: number, decimals = 0): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const clamped = Math.min(max, Math.max(min, value));
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

function text(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function dedupeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const tag = item.trim().slice(0, 40);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    if (seen.size === 12) break;
  }
  return [...seen];
}

export function sanitizeEntry(raw: unknown, fallbackDate: string = isoDate()): Entry {
  const source = isRecord(raw) ? raw : {};
  const date = isIsoDate(source.date) ? source.date : fallbackDate;

  return {
    id: typeof source.id === 'string' && source.id.length > 0 ? source.id : newId(),
    date,
    createdAt: isTimestamp(source.createdAt) ? source.createdAt : `${date}T12:00:00.000Z`,
    mood: numberIn(source.mood, -3, 3),
    energy: numberIn(source.energy, 1, 5),
    anxiety: numberIn(source.anxiety, 0, 10),
    sleepHours: numberIn(source.sleepHours, 0, 24, 1),
    sleepQuality: numberIn(source.sleepQuality, 1, 5),
    urge: numberIn(source.urge, 0, 10),
    note: text(source.note, 20_000),
    tags: dedupeTags(source.tags),
    signals: sanitizeDailySignals(source.signals ?? EMPTY_DAILY_SIGNALS),
  };
}

export function sortEntries(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Remove duplicatas por id e ordena do mais recente para o mais antigo. */
export function sanitizeEntries(raw: unknown, fallbackDate?: string): Entry[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, Entry>();
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const entry = sanitizeEntry(item, fallbackDate);
    if (!byId.has(entry.id)) byId.set(entry.id, entry);
  }
  return sortEntries([...byId.values()]);
}

function sanitizeCycle(raw: unknown): JourneyCycle | null {
  if (!isRecord(raw) || !isIsoDate(raw.startedAt) || !isIsoDate(raw.endedAt)) return null;
  return {
    startedAt: raw.startedAt,
    endedAt: raw.endedAt,
    days: daysBetween(raw.startedAt, raw.endedAt) + 1,
    label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim().slice(0, 60) : undefined,
  };
}

export function sanitizeJourney(raw: unknown): Journey {
  const base = createJourney();
  if (!isRecord(raw)) return base;

  const startedAt = isIsoDate(raw.startedAt) ? raw.startedAt : null;
  const label = typeof raw.label === 'string' && raw.label.trim()
    ? raw.label.trim().slice(0, 60)
    : DEFAULT_JOURNEY_LABEL;
  const kind = KINDS.includes(raw.kind as JourneyKind) ? (raw.kind as JourneyKind) : null;

  const pledge = isRecord(raw.pledge) && isIsoDate(raw.pledge.date)
    ? { date: raw.pledge.date, kept: raw.pledge.kept === true }
    : null;

  const previous = Array.isArray(raw.previous)
    ? raw.previous.map(sanitizeCycle).filter((cycle): cycle is JourneyCycle => cycle !== null)
    : [];

  return { startedAt, pledge, previous, label, kind };
}

export function sanitizeReadings(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const days = new Set<string>();
  for (const item of raw) {
    if (isIsoDate(item)) days.add(item);
  }
  return [...days].sort((a, b) => b.localeCompare(a));
}

export function sanitizeMonitoringReference(raw: unknown): MonitoringReference | null {
  if (!isRecord(raw) || raw.confirmedByUser !== true) return null;
  if (!isIsoDate(raw.startDate) || !isIsoDate(raw.endDate) || raw.startDate > raw.endDate) return null;
  return { startDate: raw.startDate, endDate: raw.endDate, confirmedByUser: true };
}

export function sanitizeState(raw: unknown): AppState {
  if (!isRecord(raw)) {
    return { version: 1, entries: [], journey: createJourney(), readings: [], events: [], medications: [], medicationLogs: [], monitoringReference: null };
  }

  // `meditations` era o nome antigo do campo: aceito para não perder histórico.
  return {
    version: 1,
    entries: sanitizeEntries(raw.entries),
    journey: sanitizeJourney(raw.journey),
    readings: sanitizeReadings(raw.readings ?? raw.meditations),
    events: sanitizeBehaviorEvents(raw.events),
    medications: sanitizeMedicationRecords(raw.medications),
    medicationLogs: sanitizeMedicationLogs(raw.medicationLogs),
    monitoringReference: sanitizeMonitoringReference(raw.monitoringReference),
  };
}
