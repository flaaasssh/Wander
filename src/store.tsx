import React,{createContext,useContext,useState,useEffect,useRef,useMemo,useCallback} from 'react';
import {cloud,useCloud,check} from './cloud';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {places as initial,seed,Place,Recommendation} from './data';
import {Memory,Trip,tripStorageKey} from './journey';
import {Workspace,snapshot,equal,mergeWorkspace,validWorkspace} from './workspace';
import {InboxItem,WanderCollection,defaultCollections,makeInboxItem,enrichInbox,ImportResult,isPrivatePlace,normalizePlaceText,canonicalUrl} from './discovery';
type State=Workspace&{baseline?:Workspace;customPlaces:Place[];recs:Recommendation[];saved:string[];history:string[];following:string[];inbox:InboxItem[];collections:WanderCollection[];dreams:string[];memories:Memory[]};
const defaults:State={customPlaces:[],recs:seed,saved:[],history:[],following:[],inbox:[],collections:defaultCollections,dreams:[],memories:[],trips:[]};
const KEY='wander-v02'; // Preserve all existing local storage from v0.3.
function upgrade(raw:any,legacyTrips:Trip[]=[]):State {
 const valid=raw&&typeof raw==='object'?raw:{};
 return {...defaults,...valid,
   customPlaces:Array.isArray(valid.customPlaces)?valid.customPlaces.filter((p:Place)=>p&&typeof p.id==='string'&&isPrivatePlace(p)&&typeof p.name==='string'&&typeof p.destination==='string'&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=85&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180):[],
   recs:Array.isArray(valid.recs)?valid.recs:seed,
   saved:Array.isArray(valid.saved)?valid.saved:[],
   history:Array.isArray(valid.history)?valid.history:[],
   following:Array.isArray(valid.following)?valid.following:[],
   inbox:Array.isArray(valid.inbox)?valid.inbox:[],
   collections:(Array.isArray(valid.collections)?valid.collections:defaultCollections).map((col:any)=>({...col,placeIds:Array.isArray(col.placeIds)?col.placeIds:[...new Set((Array.isArray(valid.inbox)?valid.inbox:[]).filter((i:InboxItem)=>i.status==='saved'&&i.placeId&&i.collectionIds.includes(col.id)).map((i:InboxItem)=>i.placeId))]})),
   trips:Array.isArray(valid.trips)?valid.trips:legacyTrips,
   baseline:validWorkspace(valid.baseline)?snapshot(valid.baseline):undefined,
   dreams:Array.isArray(valid.dreams)?valid.dreams:[],
   memories:Array.isArray(valid.memories)?valid.memories:[]};
}
function useModel(user?:string){
 const key=KEY+(user?":"+user:"");
 const pending=useRef(Promise.resolve());
 const [state,setState]=useState<State>(defaults);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState('');
 const ref=useRef(state);ref.current=state;
 const places=useMemo(()=>[...initial,...state.customPlaces],[state.customPlaces]);
 const persisted=useRef(false),syncLock=useRef(false);
 const storageQueue=useRef(Promise.resolve());
 const [syncBusy,setSyncBusy]=useState(false),[syncMessage,setSyncMessage]=useState('');
 useEffect(()=>{let live=true;(async()=>{
  try{const [raw,tripRaw]=await Promise.all([AsyncStorage.getItem(key),AsyncStorage.getItem(tripStorageKey(user))]);const legacy=tripRaw?JSON.parse(tripRaw):[];if(!Array.isArray(legacy))throw Error('Invalid trips');const local=upgrade(raw?JSON.parse(raw):{},legacy);if(!live)return;persisted.current=true;setState(local);
   if(user){const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));if(live)setState(s=>({...s,saved:rows.map(r=>r.place_id)}))}
  }catch{if(live)setError('Could not fully load your travel space. Reload to retry.')}
  finally{if(live)setReady(true)}
 })();return()=>{live=false}},[]);
 const persistNow=useCallback(()=>{
  if(!persisted.current)return Promise.resolve(false);
  const current=ref.current;
  const write=storageQueue.current.then(async()=>{await Promise.all([AsyncStorage.setItem(key,JSON.stringify(current)),AsyncStorage.setItem(tripStorageKey(user),JSON.stringify(current.trips))])});
  storageQueue.current=write.catch(()=>{});
  return write.then(()=>true).catch(()=>{setError('Could not persist your travel space. Please retry before closing.');return false});
 },[key,user]);
 useEffect(()=>{if(ready&&persisted.current)void persistNow()},[state,ready,persistNow]);
 const syncWorkspace=async()=>{
  if(!user||!ready||!persisted.current||syncLock.current)return;
  syncLock.current=true;setSyncBusy(true);setSyncMessage('Checking your private cloud workspace…');
  try{
   const local=snapshot(ref.current),base=ref.current.baseline??snapshot(defaults);
   const row=check(await cloud.from('personal_workspace').select('revision,payload').eq('user_id',user).maybeSingle());
   if(row&&!validWorkspace(row.payload))throw Error('Cloud data could not be validated. No changes were made.');
   const merged=row?mergeWorkspace(base,local,snapshot(row.payload)):local;
   if(!equal(local,snapshot(ref.current)))throw Error('Your workspace changed while syncing. Please try again.');
   if(row){if(!equal(merged,snapshot(row.payload))){
    const result=check(await cloud.from('personal_workspace').update({payload:merged,revision:row.revision+1,updated_at:new Date().toISOString()}).eq('user_id',user).eq('revision',row.revision).select('revision').maybeSingle());
    if(!result)throw Error('Another device synced first. Please try again.');
   }}else check(await cloud.from('personal_workspace').insert({user_id:user,payload:merged}));
   if(!equal(local,snapshot(ref.current)))throw Error('Your local changes were preserved. Please sync again.');
   setState(s=>equal(snapshot(s),local)?{...s,...merged,customPlaces:merged.customPlaces??[],baseline:merged}:s);
   setSyncMessage('Private travel space synced.');
  }catch(e){setSyncMessage(e instanceof Error?e.message:'Sync unavailable. Your local data is safe.')}
  finally{syncLock.current=false;setSyncBusy(false)}
 };
 const importGuestWorkspace=async()=>{
  if(!user||!ready||syncLock.current)return;
  syncLock.current=true;setSyncBusy(true);
  try{const [raw,trips]=await Promise.all([AsyncStorage.getItem(KEY),AsyncStorage.getItem(tripStorageKey())]);const guest=upgrade(raw?JSON.parse(raw):{},trips?JSON.parse(trips):[]);const current=snapshot(ref.current);const merged=mergeWorkspace(snapshot(defaults),current,snapshot(guest));if(!equal(current,snapshot(ref.current)))throw Error('Your workspace changed. Try again.');setState(s=>({...s,...merged,customPlaces:merged.customPlaces??[]}));setSyncMessage('Guest trips and lists copied. Sync now to save them to your account.')}
  catch(e){setSyncMessage(e instanceof Error?e.message:'Could not import guest data.')}
  finally{syncLock.current=false;setSyncBusy(false)}
 };
 const changeSave=(id:string,force?:boolean)=>{if(!user)return;pending.current=pending.current.then(async()=>{const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user).eq('place_id',id));const add=force??!rows.length;if(add)check(await cloud.from('personal_saves').upsert({user_id:user,place_id:id},{onConflict:'user_id,place_id',ignoreDuplicates:true}));else check(await cloud.from('personal_saves').delete().eq('user_id',user).eq('place_id',id));const all=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));setState(s=>({...s,saved:all.map(r=>r.place_id)}))}).catch(e=>setError(e.message||'Could not sync saved place'));};
 const toggle=(key:'saved'|'following',id:string)=>{if(key==='saved'&&user){changeSave(id);return}setState(s=>({...s,[key]:s[key].includes(id)?s[key].filter(x=>x!==id):[...s[key],id]}))};
 useEffect(()=>{if(!user||!ready)return;let live=true;const timer=setInterval(()=>{pending.current=pending.current.then(async()=>{const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));if(live)setState(s=>({...s,saved:rows.map(r=>r.place_id)}))}).catch(()=>{})},15000);return()=>{live=false;clearInterval(timer)}},[ready,user]);
 const importShare=(raw:string,title=''):ImportResult=>{
   if(!ready||!persisted.current)return {status:'invalid'};
   const item=makeInboxItem(raw,places,title);if(!item)return {status:'invalid'};
   // Canonicalise previously stored keys too (e.g. older /reels/ links).
   const existing=ref.current.inbox.find(x=>x.canonicalKey===item.canonicalKey||(x.sourceUrl&&canonicalUrl(x.sourceUrl)===item.canonicalKey));
   if(existing){setState(s=>({...s,inbox:s.inbox.map(x=>x.id===existing.id?enrichInbox(x,item,places):x)}));return {status:'duplicate',id:existing.id};}
   setState(s=>s.inbox.some(x=>x.canonicalKey===item.canonicalKey)?s:{...s,inbox:[item,...s.inbox]});
   return {status:'added',id:item.id};
 };
 const addInboxClue=(id:string,clue:string)=>setState(s=>({...s,inbox:s.inbox.map(i=>{
   if(i.id!==id||!clue.trim())return i;
   const incoming=makeInboxItem(i.sourceText+'\n'+clue,places,i.title);
   return incoming?enrichInbox(i,incoming,places):i;
 })}));
 const updateInbox=(id:string,patch:Partial<Pick<InboxItem,'placeId'|'status'|'collectionIds'|'title'>>)=>setState(s=>({...s,inbox:s.inbox.map(item=>item.id===id?{...item,...patch}:item)}));
 const saveInbox=(id:string,placeId:string,collectionId:string)=>{
   if(user&&places.some(p=>p.id===placeId)&&state.inbox.some(i=>i.id===id))changeSave(placeId,true);
   setState(s=>{
     const item=s.inbox.find(i=>i.id===id);if(!item||![...initial,...s.customPlaces].some(p=>p.id===placeId))return s;
     return {...s,saved:user||s.saved.includes(placeId)?s.saved:[...s.saved,placeId],
       collections:s.collections.map(col=>col.id===collectionId?{...col,placeIds:[...new Set([...col.placeIds,placeId])]}:col),
       inbox:s.inbox.map(i=>i.id===id?{...i,placeId,status:'saved' as const,collectionIds:[...new Set([...i.collectionIds,...(collectionId?[collectionId]:[])])]}:i)};
   });
 };
 const createPrivatePin=(inboxId:string,fields:Omit<Place,'id'|'description'>,collectionId:string):{id:string}|{error:string}=>{
   const name=fields.name.trim().slice(0,120),destination=fields.destination.trim().slice(0,100);
   if(!name||!destination||!['Hotels','Beaches','Food & Drink','Experiences'].includes(fields.category)||!Number.isFinite(fields.lat)||Math.abs(fields.lat)>85||!Number.isFinite(fields.lon)||Math.abs(fields.lon)>180)return {error:'Enter a name, destination and valid pin coordinates.'};
   if(!ref.current.inbox.some(i=>i.id===inboxId))return {error:'This discovery is no longer in your inbox.'};
   const existing=places.find(p=>normalizePlaceText(p.name)===normalizePlaceText(name)&&normalizePlaceText(p.destination)===normalizePlaceText(destination));
   if(existing)return {error:'This name already exists in that destination. Select it from the existing places instead.'};
   const id='personal-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
   const pin:Place={...fields,id,name,destination,description:'A private pin confirmed by you.'};
   setState(s=>({...s,customPlaces:[...s.customPlaces,pin],saved:[...new Set([...s.saved,id])],
     collections:s.collections.map(col=>col.id===collectionId?{...col,placeIds:[...new Set([...col.placeIds,id])]}:col),
     inbox:s.inbox.map(i=>i.id===inboxId?{...i,title:name,placeId:id,status:'saved',collectionIds:[...new Set([...i.collectionIds,...(collectionId?[collectionId]:[])])]}:i)}));
   if(user)changeSave(id,true);
   return {id};
 };
 const addCollection=(name:string)=>{const clean=name.trim().slice(0,60);if(!clean)return;setState(s=>s.collections.some(x=>x.name.toLowerCase()===clean.toLowerCase())?s:{...s,collections:[...s.collections,{id:'collection-'+Date.now().toString(36),name:clean,createdAt:new Date().toISOString(),placeIds:[]}]});};
 const importGuestSaves=async()=>{if(!user)return 0;const raw=await AsyncStorage.getItem(KEY);const guest=raw?upgrade(JSON.parse(raw)):defaults;const ids=guest.saved.filter(id=>places.some(p=>p.id===id));if(ids.length)check(await cloud.from('personal_saves').upsert(ids.map(place_id=>({user_id:user,place_id})),{onConflict:'user_id,place_id',ignoreDuplicates:true}));const all=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));setState(s=>({...s,saved:all.map(r=>r.place_id)}));return ids.length;};
 return {...state,places,ready,error,persistNow,createPrivatePin,syncBusy,syncMessage,syncWorkspace,importGuestWorkspace,updateTrips:(fn:(old:Trip[])=>Trip[])=>setState(s=>({...s,trips:fn(s.trips)})),
   setCollectionPlace:(id:string,placeId:string,add:boolean)=>setState(s=>({...s,collections:s.collections.map(col=>col.id===id?{...col,placeIds:add?[...new Set([...col.placeIds,placeId])]:col.placeIds.filter(p=>p!==placeId)}:col),inbox:add?s.inbox:s.inbox.map(i=>i.placeId===placeId?{...i,collectionIds:i.collectionIds.filter(c=>c!==id)}:i)})),
   renameCollection:(id:string,name:string)=>setState(s=>({...s,collections:s.collections.map(col=>col.id===id&&name.trim()&&!s.collections.some(other=>other.id!==id&&other.name.toLowerCase()===name.trim().toLowerCase())?{...col,name:name.trim().slice(0,60)}:col)})),
   toggle,importGuestSaves,importShare,addInboxClue,updateInbox,saveInbox,addCollection,
   toggleDream:(name:string)=>setState(s=>({...s,dreams:s.dreams.includes(name)?s.dreams.filter(x=>x!==name):[...s.dreams,name]})),
   saveMemory:(memory:Memory)=>setState(s=>({...s,memories:[...s.memories.filter(m=>m.placeId!==memory.placeId||m.day!==memory.day),memory]})),
   removeMemory:(placeId:string,day:string)=>setState(s=>({...s,memories:s.memories.filter(m=>m.placeId!==placeId||m.day!==day)})),
   removeInbox:(id:string)=>setState(s=>({...s,inbox:s.inbox.filter(x=>x.id!==id)})),
   visit:(id:string)=>setState(s=>({...s,history:[id,...s.history.filter(x=>x!==id)]})),
   clear:()=>setState(s=>({...s,history:[]})),
   submit:(r:Recommendation)=>setState(s=>({...s,recs:[...s.recs.filter(x=>!(x.placeId===r.placeId&&x.personId===r.personId)),r]})),
   count:(id:string)=>new Set(state.recs.filter(r=>r.placeId===id&&!r.sponsored).map(r=>r.personId)).size
 };
}
const Context=createContext<ReturnType<typeof useModel>|null>(null);
export function Provider({children}:{children:React.ReactNode}){const {session,ready}=useCloud();if(!ready)return null;return <ScopedProvider key={session?.user.id??'guest'} user={session?.user.id}>{children}</ScopedProvider>}
function ScopedProvider({children,user}:{children:React.ReactNode;user?:string}){const model=useModel(user);return <Context.Provider value={model}>{children}</Context.Provider>}
export function useWander(){const c=useContext(Context);if(!c)throw Error('Missing provider');return c;}
