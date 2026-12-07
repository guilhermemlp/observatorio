import type { AnswerMap, CycleEntry, Daily, Entry, EventItem, Medication, MedicationChange, MedicationLog, ReferenceSnapshot, Store } from './types';
import { dimensions, detailOptions, eventCategories } from './dimensions';

export const isDate = (v: unknown): v is string => { if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [year,month,day]=v.split('-').map(Number);const parsed=new Date(Date.UTC(year,month-1,day));return parsed.getUTCFullYear()===year&&parsed.getUTCMonth()===month-1&&parsed.getUTCDate()===day; };
export const isTimestamp = (value: unknown): value is string => typeof value==='string' && value.trim().length>0 && Number.isFinite(Date.parse(value));
export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export function validateStore(value: unknown): Store {
 if (!isRecord(value) || !Array.isArray(value.daily) || !Array.isArray(value.entries) || (value.events!==undefined && !Array.isArray(value.events)) || (value.medications!==undefined && !Array.isArray(value.medications)) || (value.medicationLogs!==undefined && !Array.isArray(value.medicationLogs)) || (value.medicationChanges!==undefined && !Array.isArray(value.medicationChanges)) || (value.referenceSnapshots!==undefined && !Array.isArray(value.referenceSnapshots)) || (value.cycleEntries!==undefined && !Array.isArray(value.cycleEntries))) throw new Error('Estrutura inválida');
 const daily = value.daily.map((item): Daily => {
  if (!isRecord(item) || !isDate(item.date) || !isRecord(item.answers) || !isTimestamp(item.updatedAt)) throw new Error('Registro diário inválido');
  const answers: AnswerMap = {};
  for (const [key, answer] of Object.entries(item.answers)) {
   if (!dimensions.some(d => d.id === key) || typeof answer !== 'string' || !dimensions.find(d => d.id === key)?.options.includes(answer)) throw new Error('Resposta inválida');
   answers[key] = answer;
  }
  const details: AnswerMap = {};
  if (item.details !== undefined) {
   if (!isRecord(item.details)) throw new Error('Detalhamento inválido');
   for (const [key, answer] of Object.entries(item.details)) {
    const options=detailOptions.get(key);
    if (!options || typeof answer !== 'string' || !options.includes(answer)) throw new Error('Resposta complementar inválida');
    details[key]=answer;
   }
  }
  return {date:item.date as string, answers, details, updatedAt:item.updatedAt as string};
 });
 if (new Set(daily.map(x=>x.date)).size !== daily.length) throw new Error('Há datas duplicadas nos registros');
 const entries = value.entries.map((item): Entry => {
  if (!isRecord(item) || typeof item.id !== 'string' || !item.id.trim() || !isDate(item.date) || typeof item.text !== 'string' || !isTimestamp(item.createdAt)) throw new Error('Anotação inválida');
  return {id:item.id, date:item.date, text:item.text, createdAt:item.createdAt as string};
 });
 const events = (value.events||[]).map((item):EventItem=>{
  if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||!isDate(item.date)||typeof item.title!=='string'||typeof item.category!=='string'||!eventCategories.includes(item.category)||typeof item.description!=='string'||typeof item.intensity!=='string'||!['Leve','Moderada','Intensa','Não avaliada'].includes(item.intensity)||!isTimestamp(item.createdAt)) throw new Error('Acontecimento inválido');
  return {id:item.id,date:item.date as string,title:item.title as string,category:item.category as string,description:item.description as string,intensity:item.intensity as string,createdAt:item.createdAt as string};
 });
 const medications=(value.medications||[]).map((item):Medication=>{if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||typeof item.name!=='string'||typeof item.dose!=='string'||typeof item.schedule!=='string'||!isDate(item.startDate)||!(item.endDate===''||isDate(item.endDate))||typeof item.notes!=='string'||!isTimestamp(item.createdAt)||(item.archivedAt!==undefined&&typeof item.archivedAt!=='string'))throw new Error('Cadastro de medicação inválido');return {id:item.id,name:item.name,dose:item.dose,schedule:item.schedule,startDate:item.startDate,endDate:item.endDate,notes:item.notes,createdAt:item.createdAt as string,...(typeof item.archivedAt==='string'?{archivedAt:item.archivedAt}:{})};});
 const medicationLogs=(value.medicationLogs||[]).map((item):MedicationLog=>{if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||typeof item.medicationId!=='string'||!item.medicationId.trim()||!isDate(item.date)||typeof item.status!=='string'||!['Conforme prescrito','Atraso','Esquecimento','Não tomei','Não se aplica'].includes(item.status)||typeof item.time!=='string'||typeof item.notes!=='string'||!isTimestamp(item.createdAt)||['medicationName','medicationDose','medicationSchedule'].some(k=>item[k]!==undefined&&typeof item[k]!=='string'))throw new Error('Registro de tomada inválido');return {id:item.id,medicationId:item.medicationId,date:item.date,status:item.status,time:item.time,notes:item.notes,createdAt:item.createdAt as string,...(typeof item.medicationName==='string'?{medicationName:item.medicationName}:{}),...(typeof item.medicationDose==='string'?{medicationDose:item.medicationDose}:{}),...(typeof item.medicationSchedule==='string'?{medicationSchedule:item.medicationSchedule}:{})};});
 const cycleEntries=(value.cycleEntries||[]).map((item):CycleEntry=>{if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||!isDate(item.date)||(item.cycleStartDate!==''&&(!isDate(item.cycleStartDate)||item.cycleStartDate>item.date))||!isRecord(item.fields)||!isTimestamp(item.updatedAt)||Object.values(item.fields).some(v=>typeof v!=='string')||(typeof item.fields.bleeding_end_date==='string'&&(!isDate(item.fields.bleeding_end_date)||(item.cycleStartDate!==''&&item.fields.bleeding_end_date<item.cycleStartDate)||item.fields.bleeding_end_date>item.date)))throw new Error('Registro do ciclo menstrual inválido');return {id:item.id,date:item.date,cycleStartDate:item.cycleStartDate,fields:Object.fromEntries(Object.entries(item.fields).map(([key,value])=>[key,value as string])) as AnswerMap,updatedAt:item.updatedAt};});
  if(new Set(cycleEntries.map(x=>x.id)).size!==cycleEntries.length||new Set(cycleEntries.map(x=>x.date)).size!==cycleEntries.length)throw new Error('Há registros do ciclo duplicados');
 const referenceSnapshots=(value.referenceSnapshots||[]).map((item):ReferenceSnapshot=>{
  if(!isRecord(item))throw new Error('Versão de referência inválida');
  const id=typeof item.id==='string'?item.id:'';
  const dimensionId=typeof item.dimensionId==='string'?item.dimensionId:'';
  const startDate=isDate(item.startDate)?item.startDate:'';
  const endDate=isDate(item.endDate)?item.endDate:'';
  const count=Number(item.count);
  const createdAt=typeof item.createdAt==='string'?item.createdAt:'';
  if(!id.trim()||!dimensions.some(d=>d.id===dimensionId)||!startDate||!endDate||endDate<startDate||!Number.isInteger(count)||count<14||!isTimestamp(createdAt)||!Array.isArray(item.distribution))throw new Error('Versão de referência inválida');
  const dimension=dimensions.find(d=>d.id===dimensionId)!;
  const distribution=item.distribution.map((row)=>{
   if(!isRecord(row)||typeof row.option!=='string'||!dimension.options.includes(row.option)||!Number.isInteger(Number(row.count))||Number(row.count)<0)throw new Error('Distribuição da referência inválida');
   return {option:row.option,count:Number(row.count)};
  });
  if(distribution.reduce((sum,row)=>sum+row.count,0)!==count)throw new Error('Contagem da referência inválida');
  return {id,dimensionId,startDate,endDate,count,distribution,createdAt};
 });
 const medicationChanges=(value.medicationChanges||[]).map((item):MedicationChange=>{
  if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||typeof item.medicationId!=='string'||!item.medicationId.trim()||!isTimestamp(item.recordedAt)||['previousName','previousDose','previousSchedule','newName','newDose','newSchedule'].some(k=>typeof item[k]!=='string'))throw new Error('Histórico de alteração de medicação inválido');
  return {id:item.id,medicationId:item.medicationId,recordedAt:item.recordedAt as string,previousName:item.previousName as string,previousDose:item.previousDose as string,previousSchedule:item.previousSchedule as string,newName:item.newName as string,newDose:item.newDose as string,newSchedule:item.newSchedule as string};
 });
 const assertUniqueIds=(items:{id:string}[],label:string)=>{if(new Set(items.map(item=>item.id)).size!==items.length)throw new Error('Há identificadores duplicados em '+label);};
 assertUniqueIds(entries,'anotações');assertUniqueIds(events,'acontecimentos');assertUniqueIds(medications,'medicações');assertUniqueIds(medicationLogs,'registros de uso');assertUniqueIds(medicationChanges,'alterações de medicação');assertUniqueIds(referenceSnapshots,'versões de referência');assertUniqueIds(cycleEntries,'registros do ciclo menstrual');
 const medicationIds=new Set(medications.map(item=>item.id));
 if(medicationLogs.some(item=>!medicationIds.has(item.medicationId)))throw new Error('Há registros de uso sem cadastro de medicação correspondente');
 if(medicationChanges.some(item=>!medicationIds.has(item.medicationId)))throw new Error('Há alterações sem cadastro de medicação correspondente');
 return {daily, entries, events, medications, medicationLogs, medicationChanges, referenceSnapshots, cycleEntries};
}
