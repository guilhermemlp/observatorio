import type { Daily, ReferenceSnapshot } from './types';
import { dimensions } from './dimensions';

export function getDimensionReference(daily:Daily[], dimension:typeof dimensions[number]) {
 const observations=daily.filter(item=>!!item.answers[dimension.id]).sort((a,b)=>a.date.localeCompare(b.date));
 if(observations.length===0)return {dimension,firstDate:null as string|null,endDate:null as string|null,count:0,ready:false,distribution:[] as {option:string,count:number}[]};
 let firstDate=observations[0].date;
 let end=new Date(firstDate+'T12:00:00');end.setDate(end.getDate()+27);
 let endDate=end.toISOString().slice(0,10);
 let rows=observations.filter(item=>item.date>=firstDate&&item.date<=endDate);
 let ready=rows.length>=14;
 if(!ready){
  for(const candidate of observations){
   const candidateEnd=new Date(candidate.date+'T12:00:00');candidateEnd.setDate(candidateEnd.getDate()+27);
   const candidateEndDate=candidateEnd.toISOString().slice(0,10);
   const candidateRows=observations.filter(item=>item.date>=candidate.date&&item.date<=candidateEndDate);
   if(candidateRows.length>=14){firstDate=candidate.date;endDate=candidateEndDate;rows=candidateRows;ready=true;break;}
  }
 }
 const distribution=dimension.options.map(option=>({option,count:rows.filter(item=>item.answers[dimension.id]===option).length})).filter(item=>item.count>0).sort((a,b)=>b.count-a.count);
 return {dimension,firstDate,endDate,count:rows.length,ready,distribution};
}
export function getActiveReference(daily:Daily[],dimension:typeof dimensions[number],snapshots:ReferenceSnapshot[]=[]){const versions=snapshots.filter(item=>item.dimensionId===dimension.id).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));const active=versions[versions.length-1];if(active)return {dimension,firstDate:active.startDate,endDate:active.endDate,count:active.count,ready:true,distribution:active.distribution,versionId:active.id,createdAt:active.createdAt,versionCount:versions.length};return {...getDimensionReference(daily,dimension),versionId:null as string|null,createdAt:null as string|null,versionCount:0};}
export function assessReferenceDrift(daily:Daily[],dimension:typeof dimensions[number],reference=getDimensionReference(daily,dimension)){
 if(!reference.ready||!reference.endDate)return {status:'building' as const,windows:0,baselineMode:null as string|null,latestMode:null as string|null};
 const sortedBaseline=[...reference.distribution].sort((a,b)=>b.count-a.count);
 const baselineMode=sortedBaseline.length>1&&sortedBaseline[0].count===sortedBaseline[1].count?null:sortedBaseline[0]?.option||null;
 if(!baselineMode)return {status:'insufficient' as const,windows:0,baselineMode:null,latestMode:null as string|null,latestCount:0,previousMode:null as string|null,previousCount:0};
 const rows=daily.filter(item=>!!item.answers[dimension.id]&&item.date>reference.endDate!).sort((a,b)=>a.date.localeCompare(b.date));
 const windows:{start:string;end:string;count:number;mode:string|null;distance:number|null}[]=[];
 let cursor=new Date(reference.endDate+'T12:00:00');cursor.setDate(cursor.getDate()+1);
 const latestDate=rows[rows.length-1]?.date;
 while(latestDate){
  const start=cursor.toISOString().slice(0,10);
  const endDate=new Date(cursor);endDate.setDate(endDate.getDate()+27);
  const end=endDate.toISOString().slice(0,10);if(end>latestDate)break;
  const sample=rows.filter(item=>item.date>=start&&item.date<=end);
  let mode:string|null=null;let distance:number|null=null;
  if(sample.length>=8){
   const distribution=dimension.options.map(option=>({option,count:sample.filter(item=>item.answers[dimension.id]===option).length})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count);
   if(distribution.length===1||distribution[0].count!==distribution[1].count)mode=distribution[0]?.option||null;
   distance=0.5*dimension.options.reduce((sum,option)=>sum+Math.abs((reference.distribution.find(x=>x.option===option)?.count||0)/reference.count-sample.filter(x=>x.answers[dimension.id]===option).length/sample.length),0);
  }
  windows.push({start,end,count:sample.length,mode,distance});
  cursor.setDate(cursor.getDate()+28);
 }
 const last=windows[windows.length-1],previous=windows[windows.length-2];
 const lastValid=!!(last&&last.count>=8&&last.mode&&last.distance!==null);
 const previousValid=!!(previous&&previous.count>=8&&previous.mode&&previous.distance!==null);
 const consecutive=!!(lastValid&&previousValid);
 const sustained=!!(consecutive&&last!.mode!==baselineMode&&previous!.mode!==baselineMode&&last!.distance!>=0.35&&previous!.distance!>=0.35);
 return {status:sustained?'review' as const:consecutive?'observing' as const:'insufficient' as const,windows:windows.length,baselineMode,latestMode:last?.mode||null,latestCount:last?.count||0,previousMode:previous?.mode||null,previousCount:previous?.count||0};
}
export function getObservationRuns(observations:Daily[],dimensionId:string){
 const ordered=[...observations].filter(item=>!!item.answers[dimensionId]).sort((a,b)=>a.date.localeCompare(b.date));
 const runs:{answer:string;firstDate:string;lastDate:string;count:number;maxGapDays:number;dates:string[]}[]=[];
 for(const item of ordered){
  const answer=item.answers[dimensionId];
  const current=runs[runs.length-1];
  if(current&&current.answer===answer){
   const previous=current.dates[current.dates.length-1];
   const gap=Math.round((new Date(item.date+'T12:00:00').getTime()-new Date(previous+'T12:00:00').getTime())/86400000);
   current.lastDate=item.date;current.count+=1;current.maxGapDays=Math.max(current.maxGapDays,gap);current.dates.push(item.date);
  }else runs.push({answer,firstDate:item.date,lastDate:item.date,count:1,maxGapDays:0,dates:[item.date]});
 }
 return runs;
}
