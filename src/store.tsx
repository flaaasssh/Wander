import React,{createContext,useContext,useState,useEffect,useRef} from 'react';
import {cloud,useCloud,check} from './cloud';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {places as initial,seed,Place,Recommendation} from './data';
import {Memory} from './journey';
import {InboxItem,WanderCollection,defaultCollections,makeInboxItem} from './discovery';
type State={places:Place[];recs:Recommendation[];saved:string[];history:string[];following:string[];inbox:InboxItem[];collections:WanderCollection[];dreams:string[];memories:Memory[]};
const defaults:State={places:initial,recs:seed,saved:[],history:[],following:[],inbox:[],collections:defaultCollections,dreams:[],memories:[]};
const KEY='wander-v02'; // Preserve all existing local storage from v0.3.
function upgrade(raw:any):State {
 const valid=raw&&typeof raw==='object'?raw:{};
 return {...defaults,...valid,
   places:Array.isArray(valid.places)?valid.places:initial,
   recs:Array.isArray(valid.recs)?valid.recs:seed,
   saved:Array.isArray(valid.saved)?valid.saved:[],
   history:Array.isArray(valid.history)?valid.history:[],
   following:Array.isArray(valid.following)?valid.following:[],
   inbox:Array.isArray(valid.inbox)?valid.inbox:[],
   collections:Array.isArray(valid.collections)&&valid.collections.length?valid.collections:defaultCollections,
   dreams:Array.isArray(valid.dreams)?valid.dreams:[],
   memories:Array.isArray(valid.memories)?valid.memories:[]};
}
function useModel(user?:string){
 const key=KEY+(user?":"+user:"");
 const pending=useRef(Promise.resolve());
 const [state,setState]=useState<State>(defaults);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{let live=true;AsyncStorage.getItem(key).then(async v=>{const local=v?upgrade(JSON.parse(v)):{...defaults};if(live)setState({...local});if(user){const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));local.saved=rows.map(r=>r.place_id)}if(live)setState({...local})}).catch(()=>{if(live)setError('Could not load your discoveries. Reload to retry.')}).finally(()=>{if(live)setReady(true)});return()=>{live=false};},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(key,JSON.stringify(state)).catch(()=>setError('Could not persist discoveries'))},[state,ready]);
 const changeSave=(id:string,force?:boolean)=>{if(!user)return;pending.current=pending.current.then(async()=>{const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user).eq('place_id',id));const add=force??!rows.length;if(add)check(await cloud.from('personal_saves').upsert({user_id:user,place_id:id},{onConflict:'user_id,place_id',ignoreDuplicates:true}));else check(await cloud.from('personal_saves').delete().eq('user_id',user).eq('place_id',id));const all=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));setState(s=>({...s,saved:all.map(r=>r.place_id)}))}).catch(e=>setError(e.message||'Could not sync saved place'));};
 const toggle=(key:'saved'|'following',id:string)=>{if(key==='saved'&&user){changeSave(id);return}setState(s=>({...s,[key]:s[key].includes(id)?s[key].filter(x=>x!==id):[...s[key],id]}))};
 useEffect(()=>{if(!user||!ready)return;let live=true;const timer=setInterval(()=>{pending.current=pending.current.then(async()=>{const rows=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));if(live)setState(s=>({...s,saved:rows.map(r=>r.place_id)}))}).catch(()=>{})},15000);return()=>{live=false;clearInterval(timer)}},[ready,user]);
 const importShare=(raw:string,title='')=>{
   const item=makeInboxItem(raw,state.places,title);if(!item)return 'invalid' as const;
   if(state.inbox.some(x=>x.canonicalKey===item.canonicalKey))return 'duplicate' as const;
   setState(s=>s.inbox.some(x=>x.canonicalKey===item.canonicalKey)?s:{...s,inbox:[item,...s.inbox]});
   return 'added' as const;
 };
 const updateInbox=(id:string,patch:Partial<Pick<InboxItem,'placeId'|'status'|'collectionIds'|'title'>>)=>setState(s=>({...s,inbox:s.inbox.map(item=>item.id===id?{...item,...patch}:item)}));
 const saveInbox=(id:string,placeId:string,collectionId:string)=>{
   if(user&&state.places.some(p=>p.id===placeId)&&state.inbox.some(i=>i.id===id))changeSave(placeId,true);
   setState(s=>{
     const item=s.inbox.find(i=>i.id===id);if(!item||!s.places.some(p=>p.id===placeId))return s;
     return {...s,saved:user||s.saved.includes(placeId)?s.saved:[...s.saved,placeId],
       inbox:s.inbox.map(i=>i.id===id?{...i,placeId,status:'saved' as const,collectionIds:[...new Set([...i.collectionIds,...(collectionId?[collectionId]:[])])]}:i)};
   });
 };
 const addCollection=(name:string)=>{const clean=name.trim().slice(0,60);if(!clean)return;setState(s=>s.collections.some(x=>x.name.toLowerCase()===clean.toLowerCase())?s:{...s,collections:[...s.collections,{id:'collection-'+Date.now().toString(36),name:clean,createdAt:new Date().toISOString()}]});};
 const importGuestSaves=async()=>{if(!user)return 0;const raw=await AsyncStorage.getItem(KEY);const guest=raw?upgrade(JSON.parse(raw)):defaults;const ids=guest.saved.filter(id=>state.places.some(p=>p.id===id));if(ids.length)check(await cloud.from('personal_saves').upsert(ids.map(place_id=>({user_id:user,place_id})),{onConflict:'user_id,place_id',ignoreDuplicates:true}));const all=check(await cloud.from('personal_saves').select('place_id').eq('user_id',user));setState(s=>({...s,saved:all.map(r=>r.place_id)}));return ids.length;};
 return {...state,ready,error,toggle,importGuestSaves,importShare,updateInbox,saveInbox,addCollection,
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
