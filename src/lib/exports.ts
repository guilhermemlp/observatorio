import type { Store } from '../domain/types';
import { cycleFieldGroups } from '../domain/cycle';
import { dimensions, detailFields } from '../domain/dimensions';

export type ExportFile = { filename: string; content: string; type: string };

const CSV_TYPE = 'text/csv;charset=utf-8';

/** Escapa uma célula: aspas duplicadas e prefixo contra injeção de fórmulas. */
function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function csvFile(filename: string, header: string[], rows: string[][]): ExportFile {
  const lines = [header.map(csvCell).join(';'), ...rows.map((row) => row.map(csvCell).join(';'))];
  return { filename, content: '\uFEFF' + lines.join('\r\n'), type: CSV_TYPE };
}

export function dailyCsv(store: Store): ExportFile {
  const ordered = [...store.daily].sort((a, b) => a.date.localeCompare(b.date));
  const columns = [
    { key: 'date', label: 'Data' },
    ...dimensions.map((d) => ({ key: d.id, label: d.title })),
    ...detailFields.map((f) => ({ key: f.id, label: f.label })),
  ];
  const rows = ordered.map((item) =>
    columns.map((column) =>
      column.key === 'date'
        ? item.date
        : String(item.answers[column.key] ?? item.details?.[column.key] ?? ''),
    ),
  );
  return csvFile('observatorio-registros-diarios.csv', columns.map((c) => c.label), rows);
}

/** Retorna `null` quando não há registros do ciclo para exportar. */
export function cycleCsv(store: Store): ExportFile | null {
  const items = [...(store.cycleEntries ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  if (items.length === 0) return null;

  const labels = new Map(cycleFieldGroups.flatMap((group) => group.fields));
  const keys = [...new Set(items.flatMap((item) => Object.keys(item.fields)))];
  const columns: [string, string][] = [
    ['date', 'Data do registro'],
    ['cycleStartDate', 'Início do ciclo'],
    ...keys.map((key): [string, string] => [key, labels.get(key) ?? key]),
  ];
  const rows = items.map((item) =>
    columns.map(([key]) => {
      if (key === 'date') return item.date;
      if (key === 'cycleStartDate') return item.cycleStartDate;
      return item.fields[key] || '';
    }),
  );
  return csvFile('observatorio-ciclo-menstrual.csv', columns.map((c) => c[1]), rows);
}

export function backupJson(store: Store): ExportFile {
  const content = JSON.stringify(
    { format: 'observatorio-backup', version: 1, exportedAt: new Date().toISOString(), ...store },
    null,
    2,
  );
  return { filename: 'observatorio-backup.json', content, type: 'application/json' };
}

export function downloadFile({ filename, content, type }: ExportFile): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
