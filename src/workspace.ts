import type {Place} from './data';
import type {Trip,Memory} from './journey';
import type {InboxItem,WanderCollection} from './discovery';
export type Workspace={customPlaces?:Place[];trips:Trip[];collections:WanderCollection[];inbox:InboxItem[];dreams:string[];memories:Memory[];following:string[];history:string[]};
export function snapshot(s:Workspace):Workspace {return {customPlaces:s.customPlaces??[],trips:s.trips,collections:s.collections,inbox:s.inbox,dreams:s.dreams,memories:s.memories,following:s.following,history:s.history}}
const ordered=(v:any):any=>Array.isArray(v)?v.map(ordered):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordered(v[k])])):v;
export const equal=(a:unknown,b:unknown)=>JSON.stringify(ordered(a))===JSON.stringify(ordered(b));
function merge<T>(base:T[],local:T[],remote:T[],key:(x:T)=>string,label:string):T[]{
 const index=(items:T[])=>new Map(items.map(x=>[key(x),x]));
 const b=index(base),l=index(local),r=index(remote);
 const result:T[]=[];
 for(const id of new Set([...l.keys(),...r.keys(),...b.keys()])){
  const old=b.get(id),here=l.get(id),there=r.get(id);
  const chosen=equal(here,there)?here:equal(here,old)?there:equal(there,old)?here:undefined;
  if(!equal(here,there)&&!equal(here,old)&&!equal(there,old))throw Error('Conflicting '+label+' changes on two devices. Nothing was overwritten.');
  if(chosen!==undefined)result.push(chosen);
 }
 return result;
}
export function mergeWorkspace(b:Workspace,l:Workspace,r:Workspace):Workspace{
 const id=(x:{id:string})=>x.id, value=(x:string)=>x;
 return {...(b.customPlaces||l.customPlaces||r.customPlaces?{customPlaces:merge(b.customPlaces??[],l.customPlaces??[],r.customPlaces??[],id,'personal pin')}:{}),trips:merge(b.trips,l.trips,r.trips,id,'trip'),collections:merge(b.collections,l.collections,r.collections,id,'collection'),inbox:merge(b.inbox,l.inbox,r.inbox,id,'inbox'),dreams:merge(b.dreams,l.dreams,r.dreams,value,'dream list'),memories:merge(b.memories,l.memories,r.memories,x=>x.placeId+'|'+x.day,'journal'),following:merge(b.following,l.following,r.following,value,'following'),history:merge(b.history,l.history,r.history,value,'history')};
}
export function validWorkspace(v:any):v is Workspace{
 const str=(x:any)=>typeof x==='string';
 const strings=(x:any)=>Array.isArray(x)&&x.every(str);
 const records=(x:any,fn:(x:any)=>boolean)=>Array.isArray(x)&&x.every(y=>y&&typeof y==='object'&&fn(y));
 const fields=(x:any,...keys:string[])=>keys.every(k=>str(x[k]));
 return !!v&&(v.customPlaces===undefined||records(v.customPlaces,p=>fields(p,'id','name','destination','category','description')&&p.id.startsWith('personal-')&&p.name.length>0&&p.name.length<=120&&p.destination.length>0&&p.destination.length<=100&&['Hotels','Beaches','Food & Drink','Experiences'].includes(p.category)&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=85&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180))&&records(v.trips,t=>fields(t,'id','name','start','end')&&records(t.bookings,b=>fields(b,'id','name','start','end','cost','deadline')&&typeof b.confirmed==='boolean')&&(t.ideas===undefined||records(t.ideas,i=>fields(i,'placeId','name','sourceUrl')&&(i.day===undefined||str(i.day)))))&&records(v.collections,c=>fields(c,'id','name','createdAt')&&strings(c.placeIds))&&records(v.inbox,i=>fields(i,'id','canonicalKey','sourceUrl','sourceText','platform','title','createdAt','status')&&(i.placeId===null||str(i.placeId))&&strings(i.collectionIds))&&records(v.memories,m=>fields(m,'placeId','day','note'))&&strings(v.dreams)&&strings(v.history)&&strings(v.following);
}
