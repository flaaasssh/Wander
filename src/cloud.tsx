import 'react-native-url-polyfill/auto';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {AppState,Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient,Session} from '@supabase/supabase-js';

// Publishable key only: all database access is governed by RLS.
export const cloud=createClient('https://ruhiifpubdbnyevkwklq.supabase.co','sb_publishable_X4mN0k1jDjq8UAIMmTtaeg_m7iYQd_O',{
 auth:{storage:AsyncStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:Platform.OS==='web'}
});
const Context=createContext<{session:Session|null;ready:boolean;recovery:boolean;finishRecovery:()=>void}>({session:null,ready:false,recovery:false,finishRecovery:()=>{}});
export function CloudProvider({children}:{children:React.ReactNode}){
 const [session,S]=useState<Session|null>(null),[ready,R]=useState(false),[recovery,V]=useState(false);
 useEffect(()=>{
  const {data:{subscription}}=cloud.auth.onAuthStateChange((event,s)=>{S(s);R(true);if(event==='PASSWORD_RECOVERY')V(true);if(event==='SIGNED_OUT')V(false)});
  const listener=Platform.OS!=='web'?AppState.addEventListener('change',state=>{if(state==='active')cloud.auth.startAutoRefresh();else cloud.auth.stopAutoRefresh()}):null;
  return ()=>{subscription.unsubscribe();listener?.remove()};
 },[]);
 return <Context.Provider value={{session,ready,recovery,finishRecovery:()=>V(false)}}>{children}</Context.Provider>
}
export const useCloud=()=>useContext(Context);
export const site='https://flaaasssh.github.io/Wander/collab/';
export function check<T extends {error:{message:string}|null;data?:unknown}>(r:T):NonNullable<T["data"]>{if(r.error)throw Error(r.error.message);return r.data as NonNullable<T["data"]>}
