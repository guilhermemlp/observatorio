export type CycleFieldGroup = { title: string; fields: [string, string][] };

export const cycleFieldGroups: CycleFieldGroup[] = [
  {
    title: 'Fase do ciclo',
    fields: [['cycle_phase', 'Fase percebida (opcional)']],
  },
  {
    title: 'Sangramento',
    fields: [
      ['bleeding_end_date', 'Data de término do sangramento'],
      ['bleeding_intensity', 'Intensidade do sangramento'],
      ['flow_pattern', 'Como o fluxo variou'],
      ['bleeding_color', 'Cor'],
      ['bleeding_odor', 'Odor'],
      ['spotting', 'Houve escape fora da menstruação?'],
      ['clots', 'Presença de coágulos'],
    ],
  },
  {
    title: 'Dor e sintomas',
    fields: [
      ['pain_types', 'Dores ou desconfortos (cólicas, pélvica, lombar, cabeça, mamas etc.)'],
      ['pain_intensity', 'Intensidade da dor'],
      ['symptom_intensity', 'Intensidade geral dos sintomas'],
      ['symptom_impact', 'Impacto nas atividades, sono ou rotina'],
      ['symptoms_before', 'Sintomas pré-menstruais'],
      ['symptoms_during', 'Sintomas durante a menstruação'],
      ['symptoms_after', 'Sintomas após a menstruação'],
    ],
  },
  {
    title: 'Corpo e bem-estar',
    fields: [
      ['cycle_mood', 'Humor'],
      ['cycle_sleep', 'Sono'],
      ['cycle_weight', 'Peso / variação percebida'],
      ['cycle_bowel', 'Hábito intestinal'],
      ['cycle_gi', 'Sintomas gastrointestinais'],
      ['cycle_skin', 'Pele'],
      ['cycle_hair', 'Cabelo'],
    ],
  },
  {
    title: 'Atividade física',
    fields: [
      ['activity_type', 'Tipo de atividade física'],
      ['activity_duration', 'Duração da atividade'],
      ['activity_intensity', 'Intensidade do treino'],
      ['activity_performance', 'Desempenho e esforço percebido em relação ao habitual'],
      ['activity_recovery', 'Recuperação após a atividade'],
    ],
  },
  {
    title: 'Sexualidade, hormônios e contexto',
    fields: [
      ['cycle_libido', 'Libido'],
      ['cycle_sexual_activity', 'Atividade sexual (opcional)'],
      ['cycle_medication', 'Contraceptivos, hormônios, medicações e observações'],
      ['reproductive_context', 'Contexto reprodutivo relevante (opcional)'],
    ],
  },
  {
    title: 'Outras observações',
    fields: [['cycle_notes', 'Observações livres']],
  },
];
