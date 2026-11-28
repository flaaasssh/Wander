import React,{useEffect,useRef} from 'react';
import {router} from 'expo-router';
import {useShareIntentContext} from 'expo-share-intent';
import {useWander} from './store';
export default function ShareReceiver(){
 const s=useWander();
 const {hasShareIntent,shareIntent,resetShareIntent}=useShareIntentContext();
 const seen=useRef('');
 useEffect(()=>{
   if(!s.ready||!hasShareIntent||!shareIntent)return;
   const url=shareIntent.webUrl||'';
   const text=shareIntent.text||'';
   const title=shareIntent.meta?.title||'';
   const fileCount=shareIntent.files?.length||0;
   const raw=url||text|| (fileCount?('Shared media ('+fileCount+' file'+(fileCount===1?'':'s')+'). Location needs manual confirmation.'):'');
   if(!raw){resetShareIntent();return}
   const key=raw+'|'+title;
   if(seen.current===key)return;
   seen.current=key;
   s.importShare(raw,title);
   resetShareIntent();
   router.navigate('/inbox');
 },[s.ready,hasShareIntent,shareIntent,resetShareIntent,s.importShare]);
 return null;
}
