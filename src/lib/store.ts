import { useSyncExternalStore } from 'react';
import {
  createJourney,
  restartJourney,
  setPledge,
  startJourney,
  togglePledge,
  updateJourneyIdentity,
} from './journey';
import { sanitizeEntries, sanitizeEntry, sanitizeJourney, sanitizeState, sanitizeMonitoringReference } from './sanitize';
import type { AppState, Entry, Journey, JourneyKind, NewEntry } from './types';
import { createEntry } from './types';
import type { BehaviorEvent, MedicationRecord, MedicationLog, MonitoringReference } from './monitoring';
import { sanitizeBehaviorEvents, sanitizeMedicationRecords, sanitizeMedicationLogs } from './monitoring';

const STORAGE_KEY = 'amparo.state.v1';

function emptyState(): AppState {
  return { version: 1, entries: [], journey: createJourney(), readings: [], events: [], medications: [], medicationLogs: [], monitoringReference: null };
}

function readState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

let state: AppState = typeof localStorage === 'undefined' ? emptyState() : readState();
const listeners = new Set<() => void>();

function persist(next: AppState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Armazenamento cheio ou indisponível: mantém a sessão em memória.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AppState {
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function addEntry(input: NewEntry): Entry {
  const entry = sanitizeEntry(createEntry(input));
  persist({ ...state, entries: [entry, ...state.entries] });
  return entry;
}

export function updateEntry(id: string, input: NewEntry): void {
  persist({
    ...state,
    entries: state.entries.map((entry) =>
      entry.id === id ? sanitizeEntry({ ...entry, ...input, id: entry.id }) : entry,
    ),
  });
}

export function deleteEntry(id: string): void {
  persist({ ...state, entries: state.entries.filter((entry) => entry.id !== id) });
}


export function setMonitoringReference(reference: MonitoringReference | null): void {
  persist({ ...state, monitoringReference: sanitizeMonitoringReference(reference) });
}

export function addBehaviorEvent(event: Omit<BehaviorEvent, 'id' | 'createdAt'>): BehaviorEvent {
  const created = { ...event, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  persist({ ...state, events: sanitizeBehaviorEvents([created, ...state.events]) });
  return created;
}
export function deleteBehaviorEvent(id: string): void {
  persist({ ...state, events: state.events.filter(item => item.id !== id) });
}
export function saveMedication(record: Omit<MedicationRecord, 'id' | 'createdAt'>): MedicationRecord {
  const created = { ...record, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  persist({ ...state, medications: sanitizeMedicationRecords([created, ...state.medications]) });
  return created;
}
export function updateMedication(id: string, patch: Partial<Omit<MedicationRecord, 'id' | 'createdAt'>>): void {
  persist({ ...state, medications: sanitizeMedicationRecords(state.medications.map(item => item.id === id ? { ...item, ...patch } : item)) });
}
export function deleteMedication(id: string): void {
  persist({ ...state, medications: state.medications.filter(item => item.id !== id), medicationLogs: state.medicationLogs.filter(log => log.medicationId !== id) });
}
export function addMedicationLog(log: Omit<MedicationLog, 'id' | 'createdAt'>): MedicationLog {
  const created = { ...log, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  persist({ ...state, medicationLogs: sanitizeMedicationLogs([created, ...state.medicationLogs]) });
  return created;
}

export function startJourneyNow(
  options: { label?: string; kind?: JourneyKind | null; startedAt?: string } = {},
): void {
  persist({ ...state, journey: startJourney(state.journey, options.startedAt, options) });
}

export function restartJourneyNow(): void {
  persist({ ...state, journey: restartJourney(state.journey) });
}

export function updateJourneyNow(patch: { label?: string; kind?: JourneyKind | null }): void {
  persist({ ...state, journey: updateJourneyIdentity(state.journey, patch) });
}

export function togglePledgeNow(): void {
  persist({ ...state, journey: togglePledge(state.journey) });
}

export function setPledgeNow(kept: boolean): void {
  persist({ ...state, journey: setPledge(state.journey, kept) });
}

/** Marca/desmarca que a mensagem do dia foi lida. Não há sequência a perder. */
export function toggleReadingNow(date: string): void {
  const has = state.readings.includes(date);
  const readings = has
    ? state.readings.filter((day) => day !== date)
    : [...state.readings, date].sort((a, b) => b.localeCompare(a));
  persist({ ...state, readings });
}

export function replaceState(next: AppState): void {
  persist(sanitizeState(next));
}

export function eraseEverything(): void {
  persist(emptyState());
}

export function exportPayload(): string {
  return JSON.stringify(
    {
      app: 'amparo',
      version: 1,
      exportedAt: new Date().toISOString(),
      entries: state.entries,
      journey: state.journey,
      readings: state.readings,
      events: state.events,
      medications: state.medications,
      medicationLogs: state.medicationLogs,
      monitoringReference: state.monitoringReference,
    },
    null,
    2,
  );
}

export type ImportSummary = {
  entries: Entry[];
  journey: Journey;
  readings: string[];
  events: BehaviorEvent[];
  medications: MedicationRecord[];
  medicationLogs: MedicationLog[];
  monitoringReference: MonitoringReference | null;
};

/** Lê um backup exportado pelo próprio app, sem confiar no conteúdo. */
export function parseBackup(raw: string): ImportSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('O arquivo não parece um backup do Amparo.');
  }

  const source = parsed as Record<string, unknown>;
  const hasEntries = Array.isArray(source.entries);
  const hasJourney = typeof source.journey === 'object' && source.journey !== null;
  if (!hasEntries && !hasJourney) {
    throw new Error('O arquivo não parece um backup do Amparo.');
  }
  if (source.app !== undefined && source.app !== 'amparo') {
    throw new Error('Este backup veio de outro aplicativo.');
  }

  const entries = sanitizeEntries(source.entries);
  const journey = sanitizeJourney(source.journey);
  // Aceita também backups antigos, que guardavam as leituras em `meditations`.
  const readings = sanitizeState({ readings: source.readings ?? source.meditations }).readings;
  return { entries, journey, readings, events: sanitizeBehaviorEvents(source.events), medications: sanitizeMedicationRecords(source.medications), medicationLogs: sanitizeMedicationLogs(source.medicationLogs), monitoringReference: sanitizeMonitoringReference(source.monitoringReference) };
}

/** Mescla um backup: nunca duplica registro e preserva a jornada atual. */
export function mergeBackup(backup: ImportSummary): { added: number; total: number } {
  const byId = new Map(state.entries.map((entry) => [entry.id, entry]));
  let added = 0;
  for (const entry of backup.entries) {
    if (byId.has(entry.id)) continue;
    byId.set(entry.id, entry);
    added += 1;
  }

  const entries = [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const journey =
    state.journey.startedAt || state.journey.previous.length > 0 ? state.journey : backup.journey;
  const readings = [...new Set([...state.readings, ...backup.readings])].sort((a, b) =>
    b.localeCompare(a),
  );

  const eventsById = new Map(state.events.map(item => [item.id, item]));
  for (const item of backup.events) if (!eventsById.has(item.id)) eventsById.set(item.id, item);
  const medsById = new Map(state.medications.map(item => [item.id, item]));
  for (const item of backup.medications) if (!medsById.has(item.id)) medsById.set(item.id, item);
  const logsById = new Map(state.medicationLogs.map(item => [item.id, item]));
  for (const item of backup.medicationLogs) if (!logsById.has(item.id)) logsById.set(item.id, item);
  persist({ version: 1, entries, journey, readings, events: [...eventsById.values()], medications: [...medsById.values()], medicationLogs: [...logsById.values()], monitoringReference: state.monitoringReference ?? backup.monitoringReference });
  return { added, total: entries.length };
}
