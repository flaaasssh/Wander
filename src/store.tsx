import React,{createContext,useContext,useState,useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {places as initial,seed,Place,Recommendation} from './data';
import {InboxItem,WanderCollection,defaultCollections,makeInboxItem} from './discovery';
type State={places:Place[];recs:Recommendation[];saved:string[];history:string[];following:string[];inbox:InboxItem[];collections:WanderCollection[]};
const defaults:State={places:initial,recs:seed,saved:[],history:[],following:[],inbox:[],collections:defaultCollections};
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
   collections:Array.isArray(valid.collections)&&valid.collections.length?valid.collections:defaultCollections};
}
function useModel(){
 const [state,setState]=useState<State>(defaults);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{AsyncStorage.getItem(KEY).then(v=>{if(v)setState(upgrade(JSON.parse(v)))}).catch(()=>setError('Could not read saved discoveries')).finally(()=>setReady(true));},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(KEY,JSON.stringify(state)).catch(()=>setError('Could not persist discoveries'))},[state,ready]);
 const toggle=(key:'saved'|'following',id:string)=>setState(s=>({...s,[key]:s[key].includes(id)?s[key].filter(x=>x!==id):[...s[key],id]}));
 const importShare=(raw:string,title='')=>{
   const item=makeInboxItem(raw,state.places,title);if(!item)return 'invalid' as const;
   if(state.inbox.some(x=>x.canonicalKey===item.canonicalKey))return 'duplicate' as const;
   setState(s=>s.inbox.some(x=>x.canonicalKey===item.canonicalKey)?s:{...s,inbox:[item,...s.inbox]});
   return 'added' as const;
 };
 const updateInbox=(id:string,patch:Partial<Pick<InboxItem,'placeId'|'status'|'collectionIds'|'title'>>)=>setState(s=>({...s,inbox:s.inbox.map(item=>item.id===id?{...item,...patch}:item)}));
 const saveInbox=(id:string,placeId:string,collectionId:string)=>{
   setState(s=>{
     const item=s.inbox.find(i=>i.id===id);if(!item||!s.places.some(p=>p.id===placeId))return s;
     return {...s,saved:s.saved.includes(placeId)?s.saved:[...s.saved,placeId],
       inbox:s.inbox.map(i=>i.id===id?{...i,placeId,status:'saved' as const,collectionIds:[...new Set([...i.collectionIds,...(collectionId?[collectionId]:[])])]}:i)};
   });
 };
 const addCollection=(name:string)=>{const clean=name.trim().slice(0,60);if(!clean)return;setState(s=>s.collections.some(x=>x.name.toLowerCase()===clean.toLowerCase())?s:{...s,collections:[...s.collections,{id:'collection-'+Date.now().toString(36),name:clean,createdAt:new Date().toISOString()}]});};
 return {...state,ready,error,toggle,importShare,updateInbox,saveInbox,addCollection,
   removeInbox:(id:string)=>setState(s=>({...s,inbox:s.inbox.filter(x=>x.id!==id)})),
   visit:(id:string)=>setState(s=>({...s,history:[id,...s.history.filter(x=>x!==id)]})),
   clear:()=>setState(s=>({...s,history:[]})),
   submit:(r:Recommendation)=>setState(s=>({...s,recs:[...s.recs.filter(x=>!(x.placeId===r.placeId&&x.personId===r.personId)),r]})),
   count:(id:string)=>new Set(state.recs.filter(r=>r.placeId===id&&!r.sponsored).map(r=>r.personId)).size
 };
}
const Context=createContext<ReturnType<typeof useModel>|null>(null);
export function Provider({children}:{children:React.ReactNode}){const model=useModel();return <Context.Provider value={model}>{children}</Context.Provider>}
export function useWander(){const c=useContext(Context);if(!c)throw Error('Missing provider');return c;}
