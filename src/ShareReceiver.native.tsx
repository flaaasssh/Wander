import React,{useEffect,useRef} from 'react';
import {router,useRootNavigationState} from 'expo-router';
import {useShareIntentContext} from 'expo-share-intent';
import {useWander} from './store';
import {extractUrl} from './discovery';
export default function ShareReceiver(){
 const s=useWander();
 const navigationReady=Boolean(useRootNavigationState()?.key);
 const {hasShareIntent,shareIntent,resetShareIntent}=useShareIntentContext();
 const seen=useRef('');
 useEffect(()=>{
   if(!hasShareIntent){seen.current='';return;}
   if(!s.ready||!navigationReady||!shareIntent)return;
   const url=shareIntent.webUrl||'';
   const text=shareIntent.text||'';
   const title=shareIntent.meta?.title||'';
   const fileCount=shareIntent.files?.length||0;
   const raw=(url&&extractUrl(text)!==url?[url,text].filter(Boolean).join('\n'):text||url)|| (fileCount?('Shared media ('+fileCount+' file'+(fileCount===1?'':'s')+'). Location needs manual confirmation.'):'');
   if(!raw){resetShareIntent();return}
   const key=raw+'|'+title;
   if(seen.current===key)return;
   seen.current=key;
   s.importShare(raw,title);
   resetShareIntent();
   router.navigate('/inbox');
 },[s.ready,navigationReady,hasShareIntent,shareIntent,resetShareIntent,s.importShare]);
 return null;
}
