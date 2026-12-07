import { describe, expect, it } from 'vitest';
import { getDimensionReference, assessReferenceDrift } from './reference';
import { dimensions } from './dimensions';
import type { Daily } from './types';

const mood = dimensions[0];
const STABLE = 'Dentro do habitual';
const OTHER = 'Um pouco acima';

function day(offset: number, answer: string): Daily {
  const base = Date.UTC(2026, 0, 1);
  const date = new Date(base + offset * 86_400_000).toISOString().slice(0, 10);
  return { date, answers: { mood: answer }, updatedAt: `${date}T12:00:00.000Z` };
}

describe('getDimensionReference', () => {
  it('não fica pronta antes de 14 observações', () => {
    const daily = Array.from({ length: 10 }, (_, i) => day(i, STABLE));
    const reference = getDimensionReference(daily, mood);
    expect(reference.ready).toBe(false);
    expect(reference.count).toBe(10);
  });

  it('fica pronta com 14 observações e distribui as respostas', () => {
    const daily = Array.from({ length: 14 }, (_, i) => day(i, i < 10 ? STABLE : OTHER));
    const reference = getDimensionReference(daily, mood);
    expect(reference.ready).toBe(true);
    expect(reference.distribution[0]).toEqual({ option: STABLE, count: 10 });
  });
});

describe('assessReferenceDrift', () => {
  it('ainda está em construção sem referência pronta', () => {
    const drift = assessReferenceDrift([], mood);
    expect(drift.status).toBe('building');
  });

  it('não gera alerta com dados insuficientes após a referência', () => {
    const daily = Array.from({ length: 14 }, (_, i) => day(i, STABLE));
    const drift = assessReferenceDrift(daily, mood);
    expect(drift.status).not.toBe('review');
  });
});
