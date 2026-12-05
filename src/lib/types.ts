import { isoDate } from './date';
import { EMPTY_DAILY_SIGNALS, type DailySignals, type BehaviorEvent, type MedicationRecord, type MedicationLog, type MonitoringReference } from './monitoring';

/** Uma entrada de check-in. Ausente é `null`, nunca zero. */
export type Entry = {
  id: string;
  /** Dia do registro (YYYY-MM-DD). */
  date: string;
  createdAt: string;
  /** Valência de -3 a +3. */
  mood: number | null;
  /** 1 a 5. */
  energy: number | null;
  /** 0 a 10. */
  anxiety: number | null;
  /** Horas dormidas. */
  sleepHours: number | null;
  /** Qualidade do sono de 1 a 5. */
  sleepQuality: number | null;
  /** Intensidade do impulso de 0 a 10 (impulso nunca é comportamento). */
  urge: number | null;
  note: string;
  tags: string[];
  /** Sinais adicionais opcionais para acompanhamento longitudinal. */
  signals: DailySignals;
};

export type Milestone = {
  days: number;
  label: string;
};

/** Um ciclo encerrado. O recomeço preserva o histórico, nunca o apaga. */
export type JourneyCycle = {
  startedAt: string;
  endedAt: string;
  days: number;
  /** Rótulo do ciclo, para o histórico continuar legível. */
  label?: string;
};

/**
 * Modelo de recuperação acompanhado. Nenhum é exigido: o app não presume
 * que a pessoa siga NA, AA ou qualquer método específico.
 */
export type JourneyKind =
  | 'abstinencia'
  | 'na'
  | 'aa'
  | 'terapia'
  | 'reducao_de_danos'
  | 'pessoal';

export type Journey = {
  /** Primeiro dia da jornada atual; `null` quando nunca iniciada. */
  startedAt: string | null;
  /** Compromisso "só por hoje". */
  pledge: { date: string; kept: boolean } | null;
  previous: JourneyCycle[];
  /** Rótulo afetivo escolhido pela pessoa ("Sem álcool", "Serenidade"…). */
  label: string;
  /** Modelo de recuperação, se a pessoa quiser declarar. */
  kind: JourneyKind | null;
};

export type AppState = {
  version: 1;
  entries: Entry[];
  journey: Journey;
  /**
   * Dias (YYYY-MM-DD) em que a mensagem diária do "Só por hoje" foi lida.
   * Ler não é meditar: é a leitura do dia, como no site da NA.
   */
  readings: string[];
  events: BehaviorEvent[];
  medications: MedicationRecord[];
  medicationLogs: MedicationLog[];
  monitoringReference: MonitoringReference | null;
};

export type NewEntry = {
  date: string;
  mood: number | null;
  energy: number | null;
  anxiety: number | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  urge: number | null;
  note: string;
  tags: string[];
  signals?: DailySignals;
};

export function createEntry(input: NewEntry): Entry {
  return {
    id: crypto.randomUUID(),
    date: input.date || isoDate(),
    createdAt: new Date().toISOString(),
    mood: input.mood,
    energy: input.energy,
    anxiety: input.anxiety,
    sleepHours: input.sleepHours,
    sleepQuality: input.sleepQuality,
    urge: input.urge,
    note: input.note.trim(),
    tags: input.tags,
    signals: input.signals ?? { ...EMPTY_DAILY_SIGNALS },
  };
}
