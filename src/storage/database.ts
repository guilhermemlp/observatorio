import type { Store } from '../domain/types';
import { validateStore } from '../domain/validation';

export const KEY = 'observatorio.v1';
export const emptyStore: Store = {daily:[],entries:[],events:[],medications:[],medicationLogs:[],cycleEntries:[]};
export function readStore(): Store {
 const raw = localStorage.getItem(KEY);
 if (!raw) return emptyStore;
 return validateStore(JSON.parse(raw));
}
const DB_NAME = 'observatorio-local';
const DB_VERSION = 1;
export function openDatabase(): Promise<IDBDatabase> {
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,DB_VERSION);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('state'))db.createObjectStore('state');};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error('Falha ao abrir banco local'));
 });
}
export async function loadDatabase(): Promise<Store|null> {
 const db=await openDatabase();
 try { return await new Promise((resolve,reject)=>{const tx=db.transaction('state','readonly');const req=tx.objectStore('state').get('current');req.onsuccess=()=>{try{resolve(req.result===undefined?null:validateStore(req.result));}catch(e){reject(e);}};req.onerror=()=>reject(req.error);}); }
 finally { db.close(); }
}
export async function saveDatabase(value: Store): Promise<void> {
 const db=await openDatabase();
 try { await new Promise<void>((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,'current');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Falha ao salvar'));tx.onabort=()=>reject(tx.error||new Error('Gravação cancelada'));}); }
 finally { db.close(); }
}
