const WEEKDAYS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/** Data local no formato ISO curto (YYYY-MM-DD), sem depender de fuso em UTC. */
export function isoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Chave MM-DD usada para indexar as reflexões diárias. */
export function monthDay(date: Date = new Date()): string {
  return isoDate(date).slice(5);
}

export function longDateBR(date: Date = new Date()): string {
  const weekday = WEEKDAYS[date.getDay()] ?? '';
  const month = MONTHS[date.getMonth()] ?? '';
  return `${weekday}, ${date.getDate()} de ${month}`;
}

export function shortDateBR(iso: string): string {
  const [, month, day] = iso.split('-');
  const index = Number(month) - 1;
  return `${Number(day)} de ${MONTHS[index] ?? ''}`;
}

/** "19/11" — compacto, para tabelas. */
export function dayMonthBR(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}/${month}`;
}

/** "qui" — abreviação de três letras, para cabeçalhos de tabela. */
export function weekdayShort(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  const name = (WEEKDAYS[date.getDay()] ?? '').replace('-feira', '');
  return name.slice(0, 3);
}

/** Diferença inteira em dias entre duas datas ISO curtas. */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00`);
  const to = Date.parse(`${toIso}T00:00:00`);
  const diff = Math.floor((to - from) / 86_400_000);
  return diff < 0 ? 0 : diff;
}

/** "1 mês e 12 dias" ao lado de "42 dias": o contador duplo calmo. */
export function friendlySpan(days: number): string {
  if (days <= 0) return 'hoje é o começo';
  if (days === 1) return '1 dia';

  if (days < 30) return `${days} dias`;

  const months = Math.floor(days / 30);
  const remainder = days % 30;

  const monthLabel = months === 1 ? '1 mês' : `${months} meses`;
  if (remainder === 0) return monthLabel;
  const dayLabel = remainder === 1 ? '1 dia' : `${remainder} dias`;
  return `${monthLabel} e ${dayLabel}`;
}

export function addDaysIso(iso: string, days: number): string {
  const base = new Date(`${iso}T00:00:00`);
  base.setDate(base.getDate() + days);
  return isoDate(base);
}
