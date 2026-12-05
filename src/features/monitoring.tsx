import { useState } from 'react';
import { isoDate } from '../lib/date';
import { addBehaviorEvent, addEntry, addMedicationLog, deleteBehaviorEvent, saveMedication, setMonitoringReference, useAppState } from '../lib/store';
import { Button, Card, Eyebrow, Scale, Title } from '../components/ui';
import { EMPTY_DAILY_SIGNALS, compareNumericTrend, compareWithReference, type DailySignals, type MoodState } from '../lib/monitoring';

const TEN = Array.from({ length: 11 }, (_, i) => String(i));
const MOODS: { value: MoodState; label: string }[] = [
  { value: 'deprimido', label: 'Deprimido / para baixo' },
  { value: 'estavel', label: 'Estável / habitual' },
  { value: 'elevado', label: 'Elevado / eufórico' },
  { value: 'irritado', label: 'Irritado / impaciente' },
  { value: 'ansioso', label: 'Ansioso / angustiado' },
  { value: 'oscilante', label: 'Oscilante / variável' },
];

function hoursBetween(start: string, end: string): number | null {
  if (!start || !end) return null;
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const difference = (minutes(end) - minutes(start) + 1440) % 1440;
  return Math.round((difference / 60) * 10) / 10;
}

function YesNo({ label, value, onChange }: { label: string; value: boolean | null; onChange: (value: boolean | null) => void }) {
  return <fieldset className="space-y-2">
    <legend className="text-sm text-ink-700">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {([{ value: true, label: 'Sim' }, { value: false, label: 'Não' }, { value: null, label: 'Não sei / não observei' }] as const).map(option =>
        <button key={String(option.value)} type="button" aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-10 rounded-xl border px-3 text-xs ${value === option.value ? 'border-sage-500 bg-sage-100 text-sage-700' : 'border-sand-200 text-ink-500'}`}>
          {option.label}
        </button>)}
    </div>
  </fieldset>;
}

export function MonitoringPage() {
  const { medications, entries, events, medicationLogs, monitoringReference } = useAppState();
  const trendItems = [
    { key: 'sleep', label: 'Horas de sono', values: entries.map(e => ({ date: e.date, value: e.sleepHours })) },
    { key: 'impulsivity', label: 'Impulsividade', values: entries.map(e => ({ date: e.date, value: e.signals?.impulsivity ?? null })) },
    { key: 'compulsivity', label: 'Compulsividade', values: entries.map(e => ({ date: e.date, value: e.signals?.compulsivity ?? null })) },
    { key: 'reward', label: 'Busca por recompensa', values: entries.map(e => ({ date: e.date, value: e.signals?.rewardSeeking ?? null })) },
    { key: 'substance', label: 'Vontade de usar substâncias', values: entries.map(e => ({ date: e.date, value: e.signals?.substanceUrge ?? null })) },
  ].map(item => ({ ...item, trend: compareNumericTrend(item.values, isoDate()) }));
  const trendText = (direction: string) => direction === 'increase' ? 'média maior' : direction === 'decrease' ? 'média menor' : direction === 'stable' ? 'sem variação relevante na média' : 'dados insuficientes';
  const [referenceStart, setReferenceStart] = useState(monitoringReference?.startDate ?? '');
  const [referenceEnd, setReferenceEnd] = useState(monitoringReference?.endDate ?? '');
  const referenceEntries = monitoringReference ? entries.filter(entry => entry.date >= monitoringReference.startDate && entry.date <= monitoringReference.endDate) : [];
  const referenceDays = new Set(referenceEntries.map(entry => entry.date)).size;
  const referenceComparison = compareWithReference(entries, monitoringReference, isoDate());
  const [tab, setTab] = useState<'diario' | 'evento' | 'medicacao'>('diario');
  const [date, setDate] = useState(isoDate());
  const [signals, setSignals] = useState<DailySignals>({ ...EMPTY_DAILY_SIGNALS });
  const [saved, setSaved] = useState(false);
  const [eventKind, setEventKind] = useState<'impulso' | 'compulsao' | 'risco_recuperacao' | 'outro'>('impulso');
  const [category, setCategory] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [medTime, setMedTime] = useState('');
  const [urge, setUrge] = useState<number | null>(null);
  const [occurred, setOccurred] = useState<boolean | null>(null);
  const [control, setControl] = useState<number | null>(null);
  const [before, setBefore] = useState('');
  const [during, setDuring] = useState('');
  const [after, setAfter] = useState('');
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medSchedule, setMedSchedule] = useState('');
  const [medStart, setMedStart] = useState(isoDate());
  const [logMed, setLogMed] = useState('');
  const [logStatus, setLogStatus] = useState<'taken' | 'missed' | 'changed' | 'unknown'>('taken');
  const [logDose, setLogDose] = useState('');
  const [message, setMessage] = useState('');

  const patch = (values: Partial<DailySignals>) => setSignals(current => ({ ...current, ...values }));
  const saveReferencePeriod = () => {
    if (!referenceStart || !referenceEnd || referenceStart > referenceEnd) return;
    const recentStart = new Date(isoDate() + 'T00:00:00');
    recentStart.setDate(recentStart.getDate() - 6);
    const recentStartIso = recentStart.toISOString().slice(0, 10);
    if (referenceEnd >= recentStartIso) {
      setMessage('A referência precisa terminar antes dos últimos 7 dias, para não comparar um período consigo mesmo.');
      return;
    }
    const selected = entries.filter(entry => entry.date >= referenceStart && entry.date <= referenceEnd);
    const distinctDays = new Set(selected.map(entry => entry.date)).size;
    const daysWithSignals = new Set(selected.filter(entry =>
      entry.sleepHours !== null || entry.signals.energyLevel !== null ||
      entry.signals.impulsivity !== null || entry.signals.compulsivity !== null
    ).map(entry => entry.date));
    if (distinctDays < 7 || daysWithSignals.size < 5) {
      setMessage('Escolha um período de pelo menos 7 dias, com dados de acompanhamento em 5 dias diferentes.');
      return;
    }
    setMonitoringReference({ startDate: referenceStart, endDate: referenceEnd, confirmedByUser: true });
    setMessage('Período de referência salvo. Ele representa o período que você identificou como habitual.');
  };
  const saveDaily = () => {
    addEntry({ date, mood: null, energy: signals.energyLevel, anxiety: null, sleepHours: hoursBetween(signals.sleepStart, signals.wakeTime), sleepQuality: signals.sleepQuality, urge: null, note: '', tags: [], signals });
    setSaved(true);
    setMessage('Sinais do dia salvos neste aparelho.');
  };
  const saveEvent = () => {
    addBehaviorEvent({ date, time: eventTime, kind: eventKind, category, urgeIntensity: urge, behaviorOccurred: occurred, controlDifficulty: control, before, during, after, note: '' });
    setMessage('Evento registrado.');
    setCategory(''); setEventTime(''); setUrge(null); setOccurred(null); setControl(null); setBefore(''); setDuring(''); setAfter('');
  };
  const saveMed = () => {
    if (!medName.trim()) return;
    const med = saveMedication({ name: medName, dose: medDose, schedule: medSchedule, startDate: medStart, endDate: null, prescriber: '', notes: '' });
    setLogMed(med.id);
    setMedName(''); setMedDose(''); setMedSchedule('');
    setMessage('Medicamento adicionado ao histórico. Registre tomadas e alterações abaixo.');
  };
  const saveLog = () => {
    if (!logMed) return;
    addMedicationLog({ medicationId: logMed, date, time: medTime, status: logStatus, actualDose: logDose, note: '' });
    setMessage('Registro de medicação salvo.');
    setLogDose(''); setMedTime('');
  };

  return <div className="space-y-5">
    <header className="pt-2">
      <Eyebrow>Acompanhamento longitudinal</Eyebrow>
      <h1 className="mt-1 font-serif text-3xl text-ink-900">Observar mudanças</h1>
      <p className="mt-1 text-sm text-ink-500">Registre sinais e acontecimentos. O aplicativo descreve tendências; não faz diagnósticos nem determina estados clínicos.</p>
    </header>
    <div className="grid grid-cols-3 gap-2">
      {([{id:'diario',label:'Sinais do dia'},{id:'evento',label:'Evento'},{id:'medicacao',label:'Medicação'}] as const).map(item =>
        <button key={item.id} type="button" onClick={() => {setTab(item.id);setMessage('');}}
          className={`min-h-11 rounded-xl border px-2 text-xs ${tab===item.id?'border-sage-500 bg-sage-100 text-sage-700':'border-sand-200 text-ink-500'}`}>
          {item.label}
        </button>)}
    </div>
    <label className="block space-y-1 text-sm text-ink-600">Data do registro
      <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 bg-white/70 px-3"/>
    </label>

    <Card>
      <Title>Seu período de referência</Title>
      <p className="mt-1 text-xs text-ink-400">Escolha um intervalo que você reconheça como próximo do seu funcionamento habitual. O aplicativo não decide se um período foi estável; essa identificação é sua.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="space-y-1 text-xs text-ink-500">Início<input type="date" value={referenceStart} onChange={e=>setReferenceStart(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 px-2"/></label>
        <label className="space-y-1 text-xs text-ink-500">Fim<input type="date" value={referenceEnd} onChange={e=>setReferenceEnd(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 px-2"/></label>
      </div>
      <Button className="mt-3 w-full" onClick={saveReferencePeriod} disabled={!referenceStart || !referenceEnd || referenceStart > referenceEnd}>Definir como meu período habitual</Button>
      {monitoringReference && <div className="mt-3 rounded-xl bg-sand-100 p-3 text-xs text-ink-600">
        <p><strong>Referência definida:</strong> {monitoringReference.startDate} a {monitoringReference.endDate}</p>
        <p>{referenceDays} dia(s) com registro no período. Esta escolha pode ser revista a qualquer momento.</p>
        <button type="button" className="mt-2 min-h-9 text-xs text-ink-500 underline" onClick={() => {setMonitoringReference(null);setReferenceStart('');setReferenceEnd('');setMessage('Período de referência removido.');}}>Remover referência</button>
      </div>}
      {message && <p role="status" className="mt-2 text-xs text-sage-700">{message}</p>}
    </Card>

    <Card>
      <Title>Comparação com seu padrão habitual</Title>
      <p className="mt-1 text-xs text-ink-400">Médias dos últimos 7 dias comparadas ao período escolhido por você. Diferenças descritivas, não alertas clínicos ou previsões.</p>
      {!monitoringReference ? <p className="mt-3 text-sm text-ink-500">Defina um período de referência para começar a comparação individual.</p> : <div className="mt-3 divide-y divide-sand-100">
        {referenceComparison.map(item => <div key={item.key} className="flex items-center justify-between gap-3 py-2">
          <div><p className="text-sm text-ink-700">{item.label}</p><p className="text-[11px] text-ink-400">{item.nRecent} registro(s) recentes · {item.nReference} na referência</p></div>
          <span className="text-right text-xs text-ink-500">{item.difference === null ? 'dados insuficientes' : 'referência ' + item.reference?.toFixed(1) + ' · agora ' + item.recent?.toFixed(1) + ' · diferença ' + (item.difference > 0 ? '+' : '') + item.difference.toFixed(1)}</span>
        </div>)}
      </div>}
    </Card>

    <Card>
      <Title>Comparação das últimas semanas</Title>
      <p className="mt-1 text-xs text-ink-400">Médias dos últimos 7 dias comparadas aos 7 dias anteriores. Descrição matemática, não alerta clínico nem inferência de causa.</p>
      <div className="mt-3 divide-y divide-sand-100">
        {trendItems.map(item => <div key={item.key} className="flex items-center justify-between gap-3 py-2">
          <div><p className="text-sm text-ink-700">{item.label}</p><p className="text-[11px] text-ink-400">{item.trend.nRecent} registro(s) recentes · {item.trend.nPrevious} anteriores</p></div>
          <span className="text-right text-xs text-ink-500">{trendText(item.trend.direction)}</span>
        </div>)}
      </div>
    </Card>

    {tab === 'diario' && <>
      <Card>
        <Title>Humor</Title>
        <p className="mt-1 text-xs text-ink-400">Como foi o humor predominante, não apenas um momento isolado?</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {MOODS.map(item=><button key={item.value} type="button" aria-pressed={signals.moodState===item.value} onClick={()=>patch({moodState:item.value})}
            className={`min-h-11 rounded-xl border px-3 text-left text-xs ${signals.moodState===item.value?'border-sage-500 bg-sage-100 text-sage-700':'border-sand-200 text-ink-600'}`}>{item.label}</button>)}
        </div>
        <div className="mt-5"><Scale legend="Intensidade do humor" labels={['1','2','3','4','5']} offset={1} value={signals.moodIntensity} onChange={v=>patch({moodIntensity:v})}/></div>
      </Card>
      <Card>
        <Title>Sono</Title>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs text-ink-500">Foi dormir<input type="time" value={signals.sleepStart} onChange={e=>patch({sleepStart:e.target.value})} className="min-h-11 w-full rounded-xl border border-sand-200 px-2"/></label>
          <label className="space-y-1 text-xs text-ink-500">Acordou<input type="time" value={signals.wakeTime} onChange={e=>patch({wakeTime:e.target.value})} className="min-h-11 w-full rounded-xl border border-sand-200 px-2"/></label>
        </div>
        <div className="mt-4 space-y-4">
          <Scale legend="Qualidade do sono" labels={['1','2','3','4','5']} offset={1} value={signals.sleepQuality} onChange={v=>patch({sleepQuality:v})}/>
          <YesNo label="Acordou descansado?" value={signals.wokeRested} onChange={v=>patch({wokeRested:v})}/>
          <YesNo label="Sentiu que precisava dormir menos que o habitual?" value={signals.reducedSleepNeed} onChange={v=>patch({reducedSleepNeed:v})}/>
          <YesNo label="Teve dificuldade para dormir?" value={signals.difficultySleeping} onChange={v=>patch({difficultySleeping:v})}/>
        </div>
      </Card>
      <Card>
        <Title>Energia, pensamento e atividade</Title>
        <div className="mt-4 space-y-4">
          <Scale legend="Nível de energia" labels={['1','2','3','4','5']} offset={1} value={signals.energyLevel} onChange={v=>patch({energyLevel:v})}/>
          <YesNo label="Pensamentos mais rápidos que o habitual?" value={signals.thoughtsAccelerated} onChange={v=>patch({thoughtsAccelerated:v})}/>
          <YesNo label="Muitas ideias ou planos simultâneos?" value={signals.manyIdeas} onChange={v=>patch({manyIdeas:v})}/>
          <YesNo label="Falou mais ou mais rapidamente?" value={signals.speechIncreased} onChange={v=>patch({speechIncreased:v})}/>
          <YesNo label="Ficou mais sociável que o habitual?" value={signals.sociabilityIncreased} onChange={v=>patch({sociabilityIncreased:v})}/>
          <YesNo label="Maior distração por excesso de estímulos?" value={signals.distractibilityIncreased} onChange={v=>patch({distractibilityIncreased:v})}/>
          <YesNo label="Aumentou atividades, projetos ou compromissos?" value={signals.activityIncreased} onChange={v=>patch({activityIncreased:v})}/>
        </div>
      </Card>
      <Card>
        <Title>Impulsividade e compulsividade</Title>
        <p className="mt-1 text-xs text-ink-400">0 = nenhuma · 10 = muito intensa. Registre a experiência, não um julgamento.</p>
        <div className="mt-4 space-y-5">
          <Scale legend="Impulsividade" labels={TEN} value={signals.impulsivity} onChange={v=>patch({impulsivity:v})}/>
          <Scale legend="Compulsividade" labels={TEN} value={signals.compulsivity} onChange={v=>patch({compulsivity:v})}/>
          <Scale legend="Busca por recompensa, novidade ou validação" labels={TEN} value={signals.rewardSeeking} onChange={v=>patch({rewardSeeking:v})}/>
          <Scale legend="Desinibição / menor preocupação com consequências" labels={TEN} value={signals.disinhibition} onChange={v=>patch({disinhibition:v})}/>
          <Scale legend="Capacidade de adiar ou interromper impulsos" labels={TEN} value={signals.controlAbility} onChange={v=>patch({controlAbility:v})}/>
        </div>
      </Card>
      <Card>
        <Title>Recuperação e proteção</Title>
        <div className="mt-4 space-y-4">
          <Scale legend="Vontade de usar substâncias" labels={TEN} value={signals.substanceUrge} onChange={v=>patch({substanceUrge:v})}/>
          <YesNo label="Ficou exposto a pessoas, lugares ou situações associados ao uso?" value={signals.recoveryExposure} onChange={v=>patch({recoveryExposure:v})}/>
          <YesNo label="Conseguiu procurar apoio ou usar suas ferramentas de recuperação?" value={signals.soughtSupport} onChange={v=>patch({soughtSupport:v})}/>
        </div>
      </Card>
      <Button className="w-full" onClick={saveDaily}>Salvar sinais do dia</Button>
      {saved && <p role="status" className="text-sm text-sage-700">{message}</p>}
    </>}

    {tab === 'evento' && <>
    <Card>
      <Title>Antes · durante · depois</Title>
      <p className="mt-1 text-xs text-ink-400">Registre uma vontade, resposta parcial ou comportamento realizado. Sentir impulso não significa agir.</p>
      <div className="mt-4 space-y-4">
        <label className="block space-y-1 text-sm">Tipo
          <select value={eventKind} onChange={e=>setEventKind(e.target.value as typeof eventKind)} className="min-h-11 w-full rounded-xl border border-sand-200 bg-white px-3">
            <option value="impulso">Impulso / vontade</option><option value="compulsao">Compulsão</option><option value="risco_recuperacao">Risco para recuperação</option><option value="outro">Outro</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm">Categoria / comportamento
          <input value={category} onChange={e=>setCategory(e.target.value)} placeholder="Ex.: aplicativos, compras, substâncias…" className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
        </label>
        <label className="block space-y-1 text-sm">Horário (opcional)
          <input type="time" value={eventTime} onChange={e=>setEventTime(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
        </label>
        <Scale legend="Intensidade da vontade" labels={TEN} value={urge} onChange={setUrge}/>
        <YesNo label="O comportamento chegou a acontecer?" value={occurred} onChange={setOccurred}/>
        <Scale legend="Dificuldade de controlar ou interromper" labels={TEN} value={control} onChange={setControl}/>
        <label className="block space-y-1 text-sm">Antes — humor, energia, pensamentos e contexto<textarea value={before} onChange={e=>setBefore(e.target.value)} rows={3} className="w-full rounded-xl border border-sand-200 p-3"/></label>
        <label className="block space-y-1 text-sm">Durante — vontade, ação e controle<textarea value={during} onChange={e=>setDuring(e.target.value)} rows={3} className="w-full rounded-xl border border-sand-200 p-3"/></label>
        <label className="block space-y-1 text-sm">Depois — alívio, consequência, arrependimento ou continuidade<textarea value={after} onChange={e=>setAfter(e.target.value)} rows={3} className="w-full rounded-xl border border-sand-200 p-3"/></label>
        <Button className="w-full" onClick={saveEvent} disabled={!category.trim() && !before.trim() && !during.trim() && !after.trim()}>Salvar evento</Button>
        {message && <p role="status" className="text-sm text-sage-700">{message}</p>}
      </div>
    </Card>
    <Card>
      <Title>Eventos registrados</Title>
      {events.length === 0 ? <p className="mt-2 text-sm text-ink-400">Nenhum evento registrado ainda.</p> : <ul className="mt-3 space-y-3">{events.map(event => <li key={event.id} className="border-b border-sand-100 pb-3 last:border-0">
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-ink-700">{event.category || 'Evento sem categoria'}</p><p className="text-xs text-ink-400">{event.date} · {event.kind.replace('_', ' ')}</p></div><button type="button" onClick={() => deleteBehaviorEvent(event.id)} className="min-h-9 px-2 text-xs text-ink-400">Apagar</button></div>
        {event.before && <p className="mt-2 text-xs text-ink-500"><strong>Antes:</strong> {event.before}</p>}
        {event.during && <p className="mt-1 text-xs text-ink-500"><strong>Durante:</strong> {event.during}</p>}
        {event.after && <p className="mt-1 text-xs text-ink-500"><strong>Depois:</strong> {event.after}</p>}
      </li>)}</ul>}
    </Card>
    </>}

    {tab === 'medicacao' && <>
      <Card>
        <Title>Histórico de medicamentos</Title>
        <p className="mt-1 text-xs text-ink-400">Registre o que foi prescrito. Alterações devem refletir a orientação do profissional, não testes feitos pelo aplicativo.</p>
        <div className="mt-4 space-y-3">
          <input value={medName} onChange={e=>setMedName(e.target.value)} placeholder="Nome do medicamento" className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
          <input value={medDose} onChange={e=>setMedDose(e.target.value)} placeholder="Dose prescrita (ex.: 300 mg)" className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
          <input value={medSchedule} onChange={e=>setMedSchedule(e.target.value)} placeholder="Horário / frequência" className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
          <label className="block space-y-1 text-xs text-ink-500">Início do uso<input type="date" value={medStart} onChange={e=>setMedStart(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/></label>
          <Button className="w-full" onClick={saveMed} disabled={!medName.trim()}>Adicionar ao histórico</Button>
        </div>
      </Card>
      <Card>
        <Title>Registrar tomada ou alteração</Title>
        {medications.length === 0 ? <p className="mt-2 text-sm text-ink-400">Adicione primeiro um medicamento ao histórico.</p> : <div className="mt-3 space-y-3">
          <select value={logMed} onChange={e=>setLogMed(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 bg-white px-3"><option value="">Selecione o medicamento</option>{medications.map(m=><option key={m.id} value={m.id}>{m.name} · {m.dose}</option>)}</select>
          <select value={logStatus} onChange={e=>setLogStatus(e.target.value as typeof logStatus)} className="min-h-11 w-full rounded-xl border border-sand-200 bg-white px-3"><option value="taken">Tomado conforme prescrição</option><option value="missed">Dose esquecida / não tomada</option><option value="changed">Alteração orientada pelo profissional</option><option value="unknown">Não sei / não registrei</option></select>
          <label className="block space-y-1 text-xs text-ink-500">Horário (opcional)<input type="time" value={medTime} onChange={e=>setMedTime(e.target.value)} className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/></label>
          <input value={logDose} onChange={e=>setLogDose(e.target.value)} placeholder="Dose efetivamente tomada (opcional)" className="min-h-11 w-full rounded-xl border border-sand-200 px-3"/>
          <Button className="w-full" onClick={saveLog} disabled={!logMed}>Salvar registro</Button>
        </div>}
        {message && <p role="status" className="mt-3 text-sm text-sage-700">{message}</p>}
      </Card>
      {medications.length > 0 && <Card><Title>Medicamentos cadastrados</Title><ul className="mt-3 space-y-2">{medications.map(m=><li key={m.id} className="border-b border-sand-100 pb-2 text-sm"><strong>{m.name}</strong><p className="text-xs text-ink-400">{m.dose} · {m.schedule || 'horário não informado'} · desde {m.startDate}</p></li>)}</ul></Card>}
      <Card><Title>Histórico de tomadas e alterações</Title>{medicationLogs.length === 0 ? <p className="mt-2 text-sm text-ink-400">Nenhum registro de tomada ou alteração.</p> : <ul className="mt-3 space-y-2">{medicationLogs.map(log => <li key={log.id} className="border-b border-sand-100 pb-2 text-xs text-ink-600">{log.date} · {medications.find(m=>m.id===log.medicationId)?.name || 'Medicamento'} · {log.status} {log.actualDose && '· '+log.actualDose}</li>)}</ul>}</Card>
    </>}
    <p className="pb-4 text-center text-xs text-ink-400">Dados ficam neste aparelho. Os registros não classificam mania, hipomania, depressão ou recaída.</p>
  </div>;
}
