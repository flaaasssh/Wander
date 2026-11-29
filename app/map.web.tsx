import React,{useEffect,useMemo,useRef,useState} from 'react';
import {View,Text,Pressable,ScrollView} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import type * as Maplibre from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {useWander} from '../src/store';
import {images} from '../src/media';
import {Place,categories,people} from '../src/data';
import {Screen,styles,c,BrandHeader,Tag,SectionTitle,Button,PlaceCard,Photo} from '../src/ui';

const center:Record<string,{coords:[number,number];zoom:number}>={'Koh Samui':{coords:[9.515,100.048],zoom:11},Phuket:{coords:[7.928,98.366],zoom:11}};
function RealMap({destination,places,selected,mode,onSelect,count,tint}:{destination:string;places:Place[];selected:string|null;mode:'Glow'|'Pins';onSelect:(id:string)=>void;count:(id:string)=>number;tint:string}){
 const el=useRef<HTMLDivElement|null>(null);
 const map=useRef<Maplibre.Map|null>(null);
 const lib=useRef<typeof Maplibre|null>(null);
 const markers=useRef<Maplibre.Marker[]>([]);
 const [ready,R]=useState(false);const [err,E]=useState(false);
 const placesRef=useRef(places);const selectRef=useRef(onSelect);
 placesRef.current=places;selectRef.current=onSelect;
 useEffect(()=>{let dead=false;let instance:Maplibre.Map|null=null;(async()=>{try{
   const M=await import('maplibre-gl');if(dead||!el.current)return;
   const m=new M.Map({container:el.current,style:'https://tiles.openfreemap.org/styles/bright',center:[center[destination].coords[1],center[destination].coords[0]],zoom:center[destination].zoom});
   instance=m;lib.current=M;map.current=m;
   m.addControl(new M.NavigationControl({showCompass:true}),'bottom-right');
   m.on('load',()=>{if(dead)return;
     for(const layer of m.getStyle().layers||[]){
       if(layer.type!=='symbol')continue;
       const layout=m.getLayoutProperty(layer.id,'text-field');
       if(layout&&JSON.stringify(layout).includes('name')) {
         try {m.setLayoutProperty(layer.id,'text-field',['coalesce',['get','name:en'],['get','name:latin'],['get','name']]);} catch {}
       }
     }
     m.addSource('wander-hotspots',{type:'geojson',data:{type:'FeatureCollection',features:[]},cluster:true,clusterRadius:45,clusterMaxZoom:14,clusterProperties:{total:['+',['get','count']]}});
     m.addLayer({id:'wander-glow',type:'circle',source:'wander-hotspots',paint:{'circle-radius':['interpolate',['linear'],['coalesce',['get','total'],['get','count'],0],0,12,1,25,5,43,15,65,30,90],'circle-color':'#B9F26E','circle-blur':0.9,'circle-opacity':['interpolate',['linear'],['coalesce',['get','total'],['get','count'],0],0,0.15,1,0.45,5,0.65,30,0.9]}});
     m.addLayer({id:'wander-clusters',type:'circle',source:'wander-hotspots',filter:['has','point_count'],paint:{'circle-radius':17,'circle-color':'#15392F','circle-stroke-color':'#DDF2A7','circle-stroke-width':2}});
     m.addLayer({id:'wander-cluster-label',type:'symbol',source:'wander-hotspots',filter:['has','point_count'],layout:{'text-field':['to-string',['get','point_count']],'text-size':12},paint:{'text-color':'#ffffff'}});
     m.addLayer({id:'wander-points',type:'circle',source:'wander-hotspots',filter:['!',['has','point_count']],paint:{'circle-radius':7,'circle-color':'#15392F','circle-stroke-color':'#DDF2A7','circle-stroke-width':2}});
     m.on('click','wander-clusters',async e=>{const feature=e.features?.[0];if(!feature||feature.geometry.type!=='Point')return;const src=m.getSource('wander-hotspots') as Maplibre.GeoJSONSource;try{const zoom=await src.getClusterExpansionZoom(Number(feature.properties.cluster_id));m.easeTo({center:feature.geometry.coordinates as [number,number],zoom});}catch{}});
     m.on('click','wander-points',e=>{const id=e.features?.[0]?.properties.id;if(typeof id==='string')selectRef.current(id)});
     R(true);
   });
 }catch{if(!dead)E(true)}})();
 return()=>{dead=true;markers.current.forEach(m=>m.remove());markers.current=[];if(instance)instance.remove();map.current=null;lib.current=null;R(false)}
 },[]);
 useEffect(()=>{if(ready&&map.current)map.current.flyTo({center:[center[destination].coords[1],center[destination].coords[0]],zoom:center[destination].zoom,duration:500})},[destination,ready]);
 useEffect(()=>{const m=map.current,M=lib.current;if(!ready||!m||!M)return;
  markers.current.forEach(x=>x.remove());markers.current=[];
  const points=places.map(p=>({type:'Feature' as const,properties:{id:p.id,count:count(p.id)},geometry:{type:'Point' as const,coordinates:[p.lon,p.lat]}}));
  const source=m.getSource('wander-hotspots') as Maplibre.GeoJSONSource|undefined;
  source?.setData({type:'FeatureCollection',features:points});
  m.setLayoutProperty('wander-glow','visibility',mode==='Glow'?'visible':'none');
  m.setPaintProperty('wander-glow','circle-color',tint);
  m.setPaintProperty('wander-points','circle-stroke-color',tint);
  m.setPaintProperty('wander-clusters','circle-stroke-color',tint);
  m.setLayoutProperty('wander-points','visibility',mode==='Glow'?'visible':'none');
  for(const layer of ['wander-clusters','wander-cluster-label'])m.setLayoutProperty(layer,'visibility',mode==='Glow'?'visible':'none');
  if(mode==='Pins')places.forEach(p=>{
    const n=count(p.id),chosen=p.id===selected;
    const el=document.createElement('button');
    el.type='button';el.title=p.name+' — '+n+' recommendations';
    el.setAttribute('aria-label',el.title);el.textContent=String(n);const photo=images[p.id];if(photo){el.style.backgroundImage='linear-gradient(#15392F55,#15392F99),url('+JSON.stringify(photo)+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center';}
    Object.assign(el.style,{width:chosen?'47px':'39px',height:chosen?'47px':'39px',borderRadius:'50%',backgroundColor:chosen?'#DDF2A7':'#15392F',border:'3px solid '+(chosen?'#fff':'#DDF2A7'),boxShadow:'0 4px 18px #122A2466',font:'800 14px Arial',color:chosen?'#15392F':'#fff',cursor:'pointer'});
    el.addEventListener('click',()=>selectRef.current(p.id));
    markers.current.push(new M.Marker({element:el,anchor:'center'}).setLngLat([p.lon,p.lat]).addTo(m));
  });
 },[ready,places,selected,mode,count,tint]);
 useEffect(()=>{if(!ready||!selected||!map.current)return;const p=places.find(x=>x.id===selected);if(p)map.current.easeTo({center:[p.lon,p.lat],duration:400})},[selected,ready,places]);
 return <View style={{borderRadius:22,overflow:'hidden',backgroundColor:'#183E34',borderWidth:1,borderColor:'#DBE6DB'}}><div ref={el} style={{height:'min(62vh,580px)',minHeight:390,width:'100%'}} aria-label="English-first interactive map of Wander recommendations"/><View style={{position:'absolute',left:13,top:13,paddingHorizontal:12,paddingVertical:10,borderRadius:12,backgroundColor:'#173C32'}}><Text style={{fontSize:10,color:'#E5F3E2',fontWeight:'800',letterSpacing:1}}>WANDER  /  ENGLISH MAP</Text></View>{err?<Text style={{color:'white',padding:12}}>Unable to load map. Browse places below.</Text>:null}</View>;
}
export default function Map(){
 const s=useWander();
 const {destination:requested,place:requestedPlace}=useLocalSearchParams<{destination?:string;place?:string}>();
 const [destination,D]=useState(requested&&center[requested]?requested:'Koh Samui');
 const [mode,M]=useState<'Glow'|'Pins'>('Glow');
 const [cat,C]=useState('All');
 const [selected,S]=useState<string|null>(requestedPlace||null);
 const [source,F]=useState('Everyone');
 useEffect(()=>{if(requested&&center[requested]){D(requested)}},[requested]);
 useEffect(()=>{if(requestedPlace)S(requestedPlace)},[requestedPlace]);
 const tint=source==='Following'?'#65A8DB':source==='My Wander'?'#D4AF65':source==='Locals'?'#B28CD9':'#A9DF57';
 const count=React.useCallback((id:string)=>new Set(s.recs.filter(r=>r.placeId===id&&!r.sponsored&&(source==='Everyone'||source==='My Wander'||(source==='Following'?s.following.includes(r.personId):people.find(p=>p.id===r.personId)?.role===(source==='Creators'?'Creator':source==='Locals'?'Local':'Traveller')))).map(r=>r.personId)).size,[s.recs,s.following,source]);
 const data=useMemo(()=>s.places.filter(p=>p.destination===destination&&(cat==='All'||p.category===cat)&&(source==='My Wander'?s.saved.includes(p.id):source==='Everyone'||count(p.id)>0)),[s.places,s.saved,destination,cat,source,count]);
 const recommenders=data.reduce((sum,p)=>sum+count(p.id),0);
 const onSelect=React.useCallback((id:string)=>S(id),[]);
 const picked=data.find(p=>p.id===selected);
 const visit=(id:string)=>{s.visit(id);router.push({pathname:'/place/[id]',params:{id}})};
 return <Screen>
  <BrandHeader eyebrow="THE WORLD, RECOMMENDED"/>
  <View style={{borderRadius:27,overflow:'hidden',backgroundColor:c.deep}}>
   <Photo source={images[destination]||images.thailand} height={360}>
    <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#071D1A8A',padding:28,gap:11}}>
     <Tag label="INTERACTIVE DESTINATION ATLAS" dark/>
     <Text style={{color:'white',fontSize:43,lineHeight:48,fontWeight:'900',letterSpacing:-1.4,maxWidth:700}}>The world, recommended.</Text>
     <Text style={{color:'#ECF2E8',fontSize:15,lineHeight:24,maxWidth:610}}>Go beyond traditional reviews. Explore beautiful places through independent contributors, save your favourites and build a map of places worth visiting.</Text>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,alignItems:'center',paddingTop:5}}>
      <View style={{backgroundColor:'#FFFFFF20',padding:12,borderRadius:11}}><Text style={{color:'white',fontWeight:'900'}}>{data.length} places</Text></View>
      <View style={{backgroundColor:'#FFFFFF20',padding:12,borderRadius:11}}><Text style={{color:'white',fontWeight:'900'}}>{recommenders} recommendations</Text></View>
     </View>
    </View>
   </Photo>
  </View>
  <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:14,alignItems:'center'}}>
   <View style={{gap:5}}><Text style={styles.eyebrow}>EXPLORE THE ISLANDS</Text><Text style={styles.heading}>Choose your destination</Text></View>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:9}}>{['Koh Samui','Phuket'].map(d=><Button key={d} label={d} active={destination===d} onPress={()=>{D(d);S(null);C('All')}}/>)}</View>
  </View>
  <View style={{padding:18,backgroundColor:c.white,borderRadius:23,gap:14,borderWidth:1,borderColor:c.line}}>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:10}}>
    <Text style={styles.heading}>Your map, your perspective</Text>
    <View style={{flexDirection:'row',gap:8}}>{(['Glow','Pins'] as const).map(m=><Button key={m} label={m==='Glow'?'✦ Glow view':'◎ Photo pins'} active={m===mode} onPress={()=>M(m)}/>)}</View>
   </View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['Everyone','Following','My Wander','Creators','Locals','Travellers'].map(a=><Button key={a} label={a} active={a===source} onPress={()=>{F(a);S(null)}}/>)}</ScrollView>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.map(x=><Button key={x} label={x} active={cat===x} onPress={()=>{C(x);S(null)}}/>)}</ScrollView>
  </View>
  <RealMap destination={destination} places={data} selected={selected} mode={mode} onSelect={onSelect} count={count} tint={tint}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8,alignItems:'center'}}>
   <View style={{flexDirection:'row',gap:8,alignItems:'center',flexWrap:'wrap'}}><Tag label={mode==='Glow'?'GLOW = RECOMMENDATIONS':'PINS = INDIVIDUAL PLACES'}/><Text style={[styles.body,{fontSize:11}]}>Demo data · Map © OpenStreetMap contributors · Destination photos individually credited</Text></View>
   <Button label="Import a place +" active={false} onPress={()=>router.push('/inbox')}/>
  </View>
  {picked?<View style={[styles.card,{flexDirection:'row',flexWrap:'wrap',alignItems:'stretch',gap:0}]}>
    <View style={{flex:1,flexBasis:250,minWidth:190}}><Photo source={images[picked.id]||images.thailand} height={238}/></View>
    <View style={{flex:2,flexBasis:260,padding:23,gap:11,justifyContent:'center'}}>
     <Tag label={picked.category.toUpperCase()}/>
     <Text style={styles.heading}>{picked.name}</Text>
     <Text style={styles.body}>{picked.description}</Text>
     <Text style={{fontSize:12,fontWeight:'900',color:c.green}}>{count(picked.id)} independent recommenders</Text>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:9}}>
      <Button label="Explore this place ↗" onPress={()=>visit(picked.id)}/>
      <Button label={s.saved.includes(picked.id)?'Saved ✓':'Save place +'} active={false} onPress={()=>s.toggle('saved',picked.id)}/>
      <Button label="Close" active={false} onPress={()=>S(null)}/>
     </View>
    </View>
   </View>:<View style={{padding:18,borderRadius:18,backgroundColor:c.sage,gap:5}}>
    <Text style={{fontWeight:'900',color:c.deep,fontSize:16}}>Tap a pin to reveal a place.</Text>
    <Text style={styles.body}>Switch between glowing recommendation clusters and individual photo pins. Explore a place, save it, or follow the people behind it.</Text>
   </View>}
  <SectionTitle label={'A closer look at '+destination} sub="Tap any destination card to reveal it on the map, then dive into its stories."/>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:15,paddingVertical:4}}>
   {data.map(p=><Pressable key={p.id} accessibilityRole="button" accessibilityLabel={'Select '+p.name+' on map'} onPress={()=>S(p.id)} style={{width:245,borderWidth:selected===p.id?2:1,borderColor:selected===p.id?c.green:c.line,borderRadius:20,overflow:'hidden',backgroundColor:c.white}}>
    <Photo source={images[p.id]||images.thailand} height={157}>
     <View style={{padding:11}}><Tag label={p.category.toUpperCase()} dark/></View>
    </Photo>
    <View style={{padding:15,gap:6}}><Text style={{fontSize:17,fontWeight:'900',color:c.deep}}>{p.name}</Text><Text style={{fontSize:12,color:c.muted}}>{count(p.id)} independent recommendations</Text><Text style={{fontSize:12,fontWeight:'800',color:c.green}}>Reveal on map  ↗</Text></View>
   </Pressable>)}
  </ScrollView>
  {data.length===0?<View style={{padding:20,backgroundColor:c.sage,borderRadius:16,gap:8}}><Text style={styles.heading}>Your map is waiting to be made.</Text><Text style={styles.body}>No places match these filters yet. Explore all contributors or save your first location.</Text><Button label="Show all recommendations" onPress={()=>{C('All');F('Everyone')}}/></View>:null}
  <Button label="Photo credits & licences ↗" active={false} onPress={()=>router.push('/credits')}/>
  <View style={{backgroundColor:c.deep,padding:24,borderRadius:23,gap:12}}>
   <Text style={{color:'white',fontSize:27,fontWeight:'900'}}>The best places are worth sharing.</Text>
   <Text style={{color:'#D9E7DC',lineHeight:23}}>Save something that inspires you, build a collection and rediscover it when you're ready to go.</Text>
   <Button label="Open my Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/>
  </View>
 </Screen>;
}
