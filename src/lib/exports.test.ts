import { describe, expect, it } from 'vitest';
import { backupJson, cycleCsv, dailyCsv } from './exports';
import type { Store } from '../domain/types';

const base: Store = { daily: [], entries: [], events: [], medications: [], medicationLogs: [], cycleEntries: [] };

describe('dailyCsv', () => {
  it('usa BOM UTF-8, separador ponto e vírgula e quebra CRLF', () => {
    const store = {
      ...base,
      daily: [{ date: '2026-12-01', answers: { mood: 'Dentro do habitual' }, updatedAt: '2026-12-01T12:00:00.000Z' }],
    };
    const file = dailyCsv(store);
    expect(file.content.startsWith('\uFEFF')).toBe(true);
    expect(file.content).toContain('\r\n');
    expect(file.content).toContain('"2026-12-01";"Dentro do habitual"');
    expect(file.type).toBe('text/csv;charset=utf-8');
  });

  it('neutraliza células que começam com caracteres de fórmula', () => {
    const store = {
      ...base,
      daily: [{ date: '2026-12-01', answers: {}, details: { mood_emotion: '=HYPERLINK("x")' }, updatedAt: '2026-12-01T12:00:00.000Z' }],
    };
    expect(dailyCsv(store).content).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

describe('cycleCsv', () => {
  it('não gera arquivo quando não há registros do ciclo', () => {
    expect(cycleCsv(base)).toBeNull();
  });

  it('traduz os campos do ciclo para os rótulos em português', () => {
    const store = {
      ...base,
      cycleEntries: [
        { id: 'c1', date: '2026-12-01', cycleStartDate: '2026-11-28', fields: { spotting: 'Não' }, updatedAt: '2026-12-01T12:00:00.000Z' },
      ],
    };
    const file = cycleCsv(store);
    expect(file?.filename).toBe('observatorio-ciclo-menstrual.csv');
    expect(file?.content).toContain('"Houve escape fora da menstruação?"');
    expect(file?.content).toContain('"2026-11-28"');
  });
});

describe('backupJson', () => {
  it('inclui o formato e a versão que a restauração exige', () => {
    const parsed = JSON.parse(backupJson(base).content);
    expect(parsed.format).toBe('observatorio-backup');
    expect(parsed.version).toBe(1);
    expect(parsed.daily).toEqual([]);
  });
});
