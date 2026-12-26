import React,{useEffect,useRef,useState} from 'react';
import {router,useRootNavigationState} from 'expo-router';
import {useShareIntentContext} from 'expo-share-intent';
import {useWander} from './store';
import {sharedIntentText} from './discovery';
export default function ShareReceiver(){
 const s=useWander();
 const navigationReady=Boolean(useRootNavigationState()?.key);
 const {hasShareIntent,shareIntent,resetShareIntent}=useShareIntentContext();
 const seen=useRef(''),busy=useRef(false);
 const [pending,P]=useState<string|null>(null);
 useEffect(()=>{
   if(!hasShareIntent){seen.current='';P(null);return;}
   if(!s.ready||!navigationReady||!shareIntent||pending||busy.current)return;
   const {raw,title}=sharedIntentText(shareIntent);
   if(!raw){resetShareIntent();router.navigate('/inbox');return}
   const key=raw+'|'+title;
   if(seen.current===key)return;
   const result=s.importShare(raw,title);
   if(result.status==='invalid')return; // Don't acknowledge data if storage isn't ready.
   seen.current=key;
   P(result.id);
 },[s.ready,navigationReady,hasShareIntent,shareIntent,resetShareIntent,s.importShare,pending]);
 useEffect(()=>{
   if(!pending||busy.current||!s.inbox.some(i=>i.id===pending))return;
   busy.current=true;
   void s.persistNow().then(ok=>{
    busy.current=false;
    if(!ok){router.navigate({pathname:'/inbox',params:{review:pending}});return;}
    resetShareIntent();
    P(null);
    router.navigate({pathname:'/inbox',params:{review:pending}});
   });
 },[pending,s.inbox,s.persistNow,resetShareIntent]);
 return null;
}
