import { useEffect, useMemo, useRef, useState } from 'react';

type AnswerMap = Record<string, string>;
type Daily = { date: string; answers: AnswerMap; note?: string; updatedAt: string };
type Entry = { id: string; date: string; text: string; createdAt: string };
type Store = { daily: Daily[]; entries: Entry[] };
const KEY = 'observatorio.v1';
const today = () => { const d = new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const dateText = (value: string) => new Date(value+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'});
const dimensions = [
 {id:'mood',title:'Humor',hint:'Como você descreveria seu humor predominante hoje?',options:['Muito abaixo do habitual','Um pouco abaixo','Dentro do habitual','Um pouco acima','Muito acima','Variou bastante']},
 {id:'energy',title:'Energia e ativação',hint:'Como estiveram sua energia e disposição?',options:['Muito abaixo do habitual','Um pouco abaixo','Dentro do habitual','Um pouco acima','Muito acima','Variou bastante']},
 {id:'sleep',title:'Sono',hint:'Como foi seu sono e como você se sentiu ao acordar?',options:['Muito ruim','Ruim','Regular','Bom','Muito bom','Não consegui avaliar']},
 {id:'mind',title:'Pensamentos e cognição',hint:'Como esteve sua atividade mental e sua capacidade de concentração?',options:['Mais lenta ou difícil','Um pouco abaixo','Dentro do habitual','Mais rápida ou fluida','Muito acelerada ou intensa','Variou bastante']},
 {id:'impulse',title:'Impulsividade e compulsividade',hint:'Como foi lidar com vontades, impulsos e busca por estímulos?',options:['Sem dificuldade relevante','Percebi vontades e consegui administrar','Tive dificuldade para resistir','Agi por impulso em algum momento','Senti perda importante de controle','Não consegui identificar']},
 {id:'social',title:'Comportamento e sociabilidade',hint:'Como estiveram sua interação, iniciativa e vontade de fazer coisas?',options:['Muito menos que o habitual','Um pouco menos','Dentro do habitual','Um pouco mais','Muito mais','Variou bastante']},
 {id:'recovery',title:'Recuperação',hint:'Como esteve sua vontade de consumir substâncias?',options:['Não tive vontade','Pensamentos passageiros','Alguma vontade, consegui administrar','Vontade moderada, usei estratégias','Vontade intensa','Dificuldade para controlar a vontade']}
];
const emptyStore: Store = {daily:[],entries:[]};
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v+'T12:00:00'));
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
function validateStore(value: unknown): Store {
 if (!isRecord(value) || !Array.isArray(value.daily) || !Array.isArray(value.entries)) throw new Error('Estrutura inválida');
 const daily = value.daily.map((item): Daily => {
  if (!isRecord(item) || !isDate(item.date) || !isRecord(item.answers) || typeof item.updatedAt !== 'string') throw new Error('Registro diário inválido');
  const answers: AnswerMap = {};
  for (const [key, answer] of Object.entries(item.answers)) {
   if (!dimensions.some(d => d.id === key) || typeof answer !== 'string' || !dimensions.find(d => d.id === key)?.options.includes(answer)) throw new Error('Resposta inválida');
   answers[key] = answer;
  }
  return {date:item.date, answers, updatedAt:item.updatedAt};
 });
 if (new Set(daily.map(x=>x.date)).size !== daily.length) throw new Error('Há datas duplicadas nos registros');
 const entries = value.entries.map((item): Entry => {
  if (!isRecord(item) || typeof item.id !== 'string' || !isDate(item.date) || typeof item.text !== 'string' || typeof item.createdAt !== 'string') throw new Error('Anotação inválida');
  return {id:item.id, date:item.date, text:item.text, createdAt:item.createdAt};
 });
 return {daily, entries};
}
function readStore(): Store {
 const raw = localStorage.getItem(KEY);
 if (!raw) return emptyStore;
 return validateStore(JSON.parse(raw));
}
const DB_NAME = 'observatorio-local';
const DB_VERSION = 1;
function openDatabase(): Promise<IDBDatabase> {
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,DB_VERSION);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('state'))db.createObjectStore('state');};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error('Falha ao abrir banco local'));
 });
}
async function loadDatabase(): Promise<Store|null> {
 const db=await openDatabase();
 try { return await new Promise((resolve,reject)=>{const tx=db.transaction('state','readonly');const req=tx.objectStore('state').get('current');req.onsuccess=()=>{try{resolve(req.result===undefined?null:validateStore(req.result));}catch(e){reject(e);}};req.onerror=()=>reject(req.error);}); }
 finally { db.close(); }
}
async function saveDatabase(value: Store): Promise<void> {
 const db=await openDatabase();
 try { await new Promise<void>((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,'current');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Falha ao salvar'));tx.onabort=()=>reject(tx.error||new Error('Gravação cancelada'));}); }
 finally { db.close(); }
}
function Icon({name}:{name:string}) { const map:Record<string,string>={today:'◷',record:'＋',history:'⌁',journal:'▤',more:'•••',lock:'◇',check:'✓',back:'←'}; return <span aria-hidden="true" className="glyph">{map[name]||'·'}</span>; }
type Page='today'|'record'|'history'|'journal'|'more';
export function App(){
 const [storageWarning,setStorageWarning]=useState('');
 const [ready,setReady]=useState(false);
 const [store,setStore]=useState<Store>(()=>{try{return readStore()}catch{return emptyStore}});
 const [page,setPage]=useState<Page>('today');
 const [date,setDate]=useState(today());
 const [answers,setAnswers]=useState<AnswerMap>({});
 const [step,setStep]=useState(0);
 const [journalText,setJournalText]=useState('');
 const [journalDate,setJournalDate]=useState(today());
 const [toast,setToast]=useState('');
 const importRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{let active=true;(async()=>{let canSave=false;try{const saved=await loadDatabase();if(!active)return;if(saved){setStore(saved);canSave=true;}else{const legacy=readStore();await saveDatabase(legacy);if(!active)return;setStore(legacy);canSave=true;}setStorageWarning('');}catch{if(active)setStorageWarning('Não foi possível concluir a leitura/migração dos dados locais. Os dados antigos foram preservados; não limpe o armazenamento do navegador e exporte um backup assim que possível.');}finally{if(active&&canSave)setReady(true);}})();return()=>{active=false;}},[]);
 useEffect(()=>{if(!ready)return;let active=true;(async()=>{try{await saveDatabase(store);if(active)setStorageWarning('');}catch{if(active)setStorageWarning('Falha ao salvar no banco local. Exporte um backup assim que possível e não limpe os dados do navegador.');}})();try{localStorage.setItem(KEY,JSON.stringify(store));}catch{/* IndexedDB remains the primary store. */}return()=>{active=false;}},[store,ready]);
 const latest=useMemo(()=>[...store.daily].sort((a,b)=>b.date.localeCompare(a.date))[0],[store.daily]);
 const showToast=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2600)};
 const begin=()=>{const found=store.daily.find(x=>x.date===date);setAnswers(found?.answers||{});setStep(0);setPage('record')};
 const save=()=>{const next:Daily={date,answers,updatedAt:new Date().toISOString()};setStore(s=>({...s,daily:[...s.daily.filter(x=>x.date!==date),next].sort((a,b)=>b.date.localeCompare(a.date))}));showToast('Registro salvo neste dispositivo');};
 const exportBackup=()=>{const blob=new Blob([JSON.stringify({format:'observatorio-backup',version:1,exportedAt:new Date().toISOString(),...store},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='observatorio-backup.json';a.click();URL.revokeObjectURL(url);};
 const importBackup=async(file?:File)=>{if(!file)return;try{const data=JSON.parse(await file.text());if(!isRecord(data)||data.format!=='observatorio-backup'||data.version!==1)throw new Error('Formato não reconhecido');const restored=validateStore(data);if(!window.confirm('A restauração substituirá os dados atuais deste navegador. Antes de continuar, recomendamos exportar o histórico atual. Deseja continuar?'))return;await saveDatabase(restored);setStore(restored);showToast('Backup validado e restaurado');}catch(error){showToast(error instanceof Error?error.message:'Não foi possível ler este backup');}finally{if(importRef.current)importRef.current.value='';}};
 const saveEntry=()=>{if(!journalText.trim())return;setStore(s=>({...s,entries:[{id:crypto.randomUUID(),date:journalDate,text:journalText.trim(),createdAt:new Date().toISOString()},...s.entries]}));setJournalText('');showToast('Anotação salva');};
 const answered=Object.keys(answers).length;
 const nav:[Page,string,string][]=[['today','Início','today'],['record','Registrar','record'],['history','Evolução','history'],['journal','Caderno','journal'],['more','Mais','more']];
 return <div className="app-shell">
  <aside className="side"><div className="wordmark"><span className="brand-symbol">◌</span><div><b>OBSERVATÓRIO</b><small>um espaço de observação</small></div></div><div className="side-label">SEU ESPAÇO</div>{nav.map(([id,label,icon])=><button key={id} className={'side-link '+(page===id?'chosen':'')} onClick={()=>setPage(id)}><Icon name={icon}/>{label}</button>)}<div className="side-note"><Icon name="lock"/> <span>Seus registros ficam neste dispositivo.</span></div></aside>
  <main className="main"><header className="topbar"><span className="mobile-brand">◌ OBSERVATÓRIO</span><span className="crumb">ESPAÇO PESSOAL <i>/</i> {nav.find(x=>x[0]===page)?.[1].toUpperCase()}</span><span className="local-tag">● ARMAZENAMENTO LOCAL</span></header>
  {page==='today'&&<section className="page"><p className="kicker">UM ESPAÇO PARA OBSERVAR, SEM JULGAMENTO</p><h1>Nem todo dia precisa<br/><em>fazer sentido agora.</em></h1><p className="intro">Registre o que percebe. Com o tempo, os detalhes ajudam a enxergar mudanças, continuidades e contextos.</p><div className="section-title"><div><span className="kicker">SEU ACOMPANHAMENTO</span><h2>Visão geral</h2></div><span className="status-pill">Referência em construção</span></div><div className="overview-grid"><article className="panel dark-panel"><span className="panel-label">UM DIA DE CADA VEZ</span><div className="big-number">{store.daily.length.toString().padStart(2,'0')}</div><h3>registros no seu histórico</h3><p>Não estamos procurando um dia perfeito. Estamos construindo uma referência individual, aos poucos.</p><button className="text-action light-action" onClick={()=>setPage('history')}>Ver evolução <span>↗</span></button></article><article className="panel"><span className="panel-label">HOJE · {dateText(today())}</span><h3>{store.daily.some(x=>x.date===today())?'Seu dia já tem um registro.':'Como você está chegando ao fim do dia?'}</h3><p>{store.daily.some(x=>x.date===today())?'Você pode revisar ou complementar o que registrou.':'Um registro breve já é suficiente. Os campos são progressivos e você pode salvar parcialmente.'}</p><button className="button-primary" onClick={()=>{setDate(today());begin()}}>{store.daily.some(x=>x.date===today())?'Revisar registro':'Registrar meu dia'} <span>→</span></button></article></div><div className="section-title lower"><div><span className="kicker">LEITURA DO HISTÓRICO</span><h2>O que os dados podem mostrar</h2></div></div><div className="info-panel"><span className="info-mark">i</span><div><b>{store.daily.length<14?'Ainda estamos conhecendo seu padrão.':'Seu histórico está crescendo.'}</b><p>Comparações com seu padrão habitual só aparecerão quando houver dados suficientes. Um dia sem registro não será interpretado como um dia sem sintomas ou mudanças.</p></div></div>{latest&&<p className="last-record">Último registro <b>{dateText(latest.date)}</b></p>}</section>}
  {page==='record'&&<section className="page"><button className="back-link" onClick={()=>setPage('today')}><Icon name="back"/> Voltar</button><div className="record-heading"><div><span className="kicker">REGISTRO DIÁRIO · ETAPA {step+1} DE {dimensions.length}</span><h1>Como foi seu dia?</h1><p className="intro">Responda apenas o que fizer sentido. Você pode pular, voltar e salvar a qualquer momento.</p></div><label className="date-field">DATA<input type="date" value={date} onChange={e=>{const nextDate=e.target.value;setDate(nextDate);setAnswers(store.daily.find(x=>x.date===nextDate)?.answers||{});}}/></label></div><div className="progress-track"><span style={{width:((step+1)/dimensions.length*100)+'%'}}/></div><div className="step-tabs">{dimensions.map((d,i)=><button key={d.id} className={'step-tab '+(i===step?'active':'')+(answers[d.id]?' filled':'')} onClick={()=>setStep(i)}><span>{answers[d.id]?'✓':String(i+1).padStart(2,'0')}</span><small>{d.title}</small></button>)}</div><article className="question-card"><div className="question-top"><span className="question-number">0{step+1}</span><span className="kicker">DIMENSÃO DE OBSERVAÇÃO</span></div><h2>{dimensions[step].title}</h2><p>{dimensions[step].hint}</p><div className="answer-list">{dimensions[step].options.map(opt=><button key={opt} className={'answer '+(answers[dimensions[step].id]===opt?'selected':'')} onClick={()=>setAnswers(a=>({...a,[dimensions[step].id]:opt}))}><span>{opt}</span>{answers[dimensions[step].id]===opt&&<span className="answer-check">✓</span>}</button>)}</div><div className="question-footer"><span>{answered} de {dimensions.length} dimensões respondidas</span><button className="button-quiet" onClick={save}>Salvar parcial</button>{step<dimensions.length-1?<button className="button-primary" onClick={()=>setStep(s=>s+1)}>Continuar <span>→</span></button>:<button className="button-primary" onClick={save}>Salvar registro <span>✓</span></button>}</div></article></section>}
  {page==='history'&&<section className="page"><p className="kicker">HISTÓRICO E CONTEXTO</p><h1>Uma trajetória,<br/><em>não um retrato isolado.</em></h1><p className="intro">Acompanhe seus registros e, gradualmente, observe o que se repete ou se transforma.</p><div className="info-panel"><span className="info-mark">i</span><div><b>Referência individual em construção</b><p>A análise longitudinal ainda não está ativada. O próximo passo será construir o baseline por indicador, sem somar dimensões em uma pontuação clínica.</p></div></div><div className="section-title lower"><div><span className="kicker">SEUS REGISTROS</span><h2>Linha do tempo</h2></div><span className="count">{store.daily.length} registros</span></div>{store.daily.length===0?<div className="empty-state"><span>◷</span><b>Seu histórico começa com um registro.</b><p>Não é preciso preencher tudo. Um registro simples já ajuda a construir contexto.</p><button className="button-primary" onClick={()=>{setDate(today());begin()}}>Fazer primeiro registro →</button></div>:<div className="timeline">{[...store.daily].sort((a,b)=>b.date.localeCompare(a.date)).map(r=><button className="timeline-item" key={r.date} onClick={()=>{setDate(r.date);setAnswers(r.answers);setStep(0);setPage('record')}}><span className="timeline-dot"/><span className="timeline-date">{dateText(r.date)}</span><span className="timeline-meta">{Object.keys(r.answers).length} de 7 dimensões</span><span className="timeline-open">Abrir →</span></button>)}</div>}</section>}
  {page==='journal'&&<section className="page"><p className="kicker">ESPAÇO DE ESCRITA</p><h1>O que merece<br/><em>ser colocado em palavras?</em></h1><p className="intro">O caderno é livre. Escreva sem precisar preencher um questionário ou encontrar uma conclusão.</p><article className="journal-card"><label className="field-label">DATA DA ANOTAÇÃO<input type="date" value={journalDate} onChange={e=>setJournalDate(e.target.value)}/></label><label className="field-label">SUA ANOTAÇÃO<textarea value={journalText} onChange={e=>setJournalText(e.target.value)} placeholder="Pode começar por uma frase, uma lembrança ou algo que ainda não conseguiu organizar..."/></label><div className="journal-bottom"><span>Escrita privada neste dispositivo</span><button className="button-primary" onClick={saveEntry} disabled={!journalText.trim()}>Guardar anotação →</button></div></article><div className="section-title lower"><div><span className="kicker">CADERNO</span><h2>Anotações anteriores</h2></div></div>{store.entries.length===0?<p className="muted">Suas anotações aparecerão aqui.</p>:<div className="entries">{[...store.entries].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(e=><article className="entry" key={e.id}><span>{dateText(e.date)}</span><p>{e.text}</p><button onClick={()=>{if(window.confirm('Excluir esta anotação?'))setStore(s=>({...s,entries:s.entries.filter(x=>x.id!==e.id)}))}}>Excluir</button></article>)}</div>}</section>}
  {page==='more'&&<section className="page"><p className="kicker">PRIVACIDADE E CONTROLE</p><h1>Seus dados.<br/><em>Suas escolhas.</em></h1><p className="intro">O aplicativo não exige conta. Os registros desta versão ficam no armazenamento local do navegador.</p><article className="settings-card"><div className="setting-icon">◇</div><div><b>Armazenamento local</b><p>Os dados não são enviados para um servidor. Limpar os dados do navegador pode apagá-los; faça backups regularmente.</p></div></article><article className="settings-card"><div className="setting-icon">↓</div><div><b>Exportar backup</b><p>Salve uma cópia JSON com seus registros e anotações.</p><button className="text-action" onClick={exportBackup}>Exportar meus dados →</button></div></article><article className="settings-card"><div className="setting-icon">↑</div><div><b>Restaurar backup</b><p>A restauração substitui os dados atuais deste navegador.</p><button className="text-action" onClick={()=>importRef.current?.click()}>Escolher arquivo JSON →</button><input ref={importRef} type="file" accept="application/json,.json" hidden onChange={e=>importBackup(e.target.files?.[0])}/></div></article><article className="settings-card"><div className="setting-icon">＋</div><div><b>Próximas etapas</b><p>Diário ampliado, acontecimentos, medicações, baseline automático, tendências e relatórios serão desenvolvidos em etapas. Nenhum recurso fará diagnóstico ou recomendará mudanças de tratamento.</p></div></article></section>}
  {storageWarning&&<div className="storage-warning" role="alert">{storageWarning}</div>}<footer><span>OBSERVATÓRIO · ACOMPANHAMENTO PESSOAL</span><span>LOCAL FIRST · SEM CONTA</span></footer></main>
  <nav className="bottom-nav" aria-label="Navegação principal">{nav.map(([id,label,icon])=><button key={id} className={page===id?'active':''} onClick={()=>setPage(id)}><Icon name={icon}/><span>{label}</span></button>)}</nav>{toast&&<div className="toast" role="status">{toast}</div>}
 </div>;
}
