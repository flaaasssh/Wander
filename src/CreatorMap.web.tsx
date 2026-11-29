import React,{useEffect,useRef,useState} from 'react';
import {View,Text} from 'react-native';
import type * as ML from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {Place} from './data';
import {PlaceCard,styles,Button} from './ui';
export default function CreatorMap({places}:{places:Place[]}){
 const el=useRef<HTMLDivElement>(null);const [selected,S]=useState<string|null>(null);const [error,E]=useState(false);
 const points=places.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180);
 const signature=JSON.stringify(points.map(p=>[p.id,p.name,p.lon,p.lat]));
 useEffect(()=>{let dead=false;let map:ML.Map|undefined;let markers:ML.Marker[]=[];let loaded=false;E(false);if(!points.length)return;
 (async()=>{try{const M=await import('maplibre-gl');if(dead||!el.current)return;
 const first=points[0];map=new M.Map({container:el.current,style:'https://tiles.openfreemap.org/styles/bright',center:[first.lon,first.lat],zoom:11});const m=map;
 m.addControl(new M.NavigationControl(),'bottom-right');m.on('error',()=>{if(!dead&&!loaded)E(true)});
 m.on('load',()=>{if(dead)return;loaded=true;E(false);for(const layer of m.getStyle().layers||[]){if(layer.type==='symbol'&&JSON.stringify(m.getLayoutProperty(layer.id,'text-field')||'').includes('name')){try{m.setLayoutProperty(layer.id,'text-field',['coalesce',['get','name:en'],['get','name:latin'],['get','name']])}catch{}}}
 const bounds=new M.LngLatBounds();points.forEach(p=>{bounds.extend([p.lon,p.lat]);const button=document.createElement('button');button.type='button';button.textContent='●';button.title=p.name;button.setAttribute('aria-label',p.name);Object.assign(button.style,{background:'#14392F',color:'#DDF2A7',border:'3px solid #DDF2A7',borderRadius:'50%',width:'34px',height:'34px',cursor:'pointer'});button.onclick=()=>S(p.id);markers.push(new M.Marker({element:button}).setLngLat([p.lon,p.lat]).addTo(m))});if(points.length>1)m.fitBounds(bounds,{padding:45,maxZoom:12,duration:0});
 });}catch{if(!dead)E(true)}})();return()=>{dead=true;markers.forEach(m=>m.remove());map?.remove()};},[signature]);
 const chosen=points.find(p=>p.id===selected);
 return <View style={{gap:12}}>{points.length?<View style={{borderRadius:20,overflow:'hidden'}}><div ref={el} style={{height:420,width:'100%'}} aria-label="Interactive creator recommendations map"/></View>:<Text style={styles.body}>No mapped places yet.</Text>}{error?<Text style={styles.body}>Map unavailable. Browse the places below.</Text>:null}<Text style={styles.body}>Map © OpenStreetMap contributors · Select a pin or place below.</Text><View style={styles.row}>{points.map(p=><Button key={p.id} label={p.name} active={selected===p.id} onPress={()=>S(p.id)}/>)}</View>{chosen?<PlaceCard p={chosen}/>:null}</View>;
}