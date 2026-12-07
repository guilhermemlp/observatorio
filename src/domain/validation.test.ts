import { describe, expect, it } from 'vitest';
import { validateStore } from './validation';

const validStore = {
  daily: [
    { date: '2026-12-01', answers: { mood: 'Dentro do habitual' }, updatedAt: '2026-12-01T12:00:00.000Z' },
  ],
  entries: [{ id: 'e1', date: '2026-12-01', text: 'Nota', createdAt: '2026-12-01T12:00:00.000Z' }],
};

describe('validateStore', () => {
  it('aceita um estado válido e preserva os campos opcionais ausentes', () => {
    const store = validateStore(validStore);
    expect(store.daily).toHaveLength(1);
    expect(store.events).toEqual([]);
    expect(store.cycleEntries).toEqual([]);
  });

  it('rejeita uma resposta que não existe nas opções da dimensão', () => {
    const invalid = structuredClone(validStore);
    invalid.daily[0].answers = { mood: 'Opção inexistente' };
    expect(() => validateStore(invalid)).toThrow('Resposta inválida');
  });

  it('rejeita datas duplicadas no diário', () => {
    const duplicated = structuredClone(validStore);
    duplicated.daily.push(structuredClone(duplicated.daily[0]));
    expect(() => validateStore(duplicated)).toThrow('datas duplicadas');
  });

  it('rejeita uma data que não existe no calendário', () => {
    const invalid = structuredClone(validStore);
    invalid.daily[0].date = '2026-02-30';
    expect(() => validateStore(invalid)).toThrow();
  });

  it('rejeita registro de uso sem medicação correspondente', () => {
    const invalid = {
      ...structuredClone(validStore),
      medications: [],
      medicationLogs: [
        { id: 'l1', medicationId: 'inexistente', date: '2026-12-01', status: 'Conforme prescrito', time: '', notes: '', createdAt: '2026-12-01T12:00:00.000Z' },
      ],
    };
    expect(() => validateStore(invalid)).toThrow('sem cadastro de medicação');
  });

  it('rejeita estrutura que não é um objeto', () => {
    expect(() => validateStore(null)).toThrow('Estrutura inválida');
  });
});
