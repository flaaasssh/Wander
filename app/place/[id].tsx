import React,{useState} from 'react';
import {View,Text,Pressable,Linking,ScrollView,useWindowDimensions} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {people} from '../../src/data';
import {useWander} from '../../src/store';
import {isPrivatePlace} from '../../src/discovery';
import {Screen,styles,Button,PlaceCard,Photo,Tag,BrandHeader,SectionTitle,c,TextAction} from '../../src/ui';
import {images} from '../../src/media';

const gallery:Record<string,string[]>={
 fisher:[images.fisher,images.coco,images['Koh Samui']],
 silver:[images.silver,images.coast,images.forest],
 coco:[images.coco,images['Koh Samui'],images.sanctuary],
 jungle:[images.jungle,images.forest,images['Koh Samui']],
 stay:[images.stay,images.sanctuary,images.coast],
 old:[images.old,images.Phuket,images.thailand]
};
const notes:Record<string,{eyebrow:string;line:string;details:string}>={
 fisher:{eyebrow:'THE ISLAND EDIT',line:'A little more soul, a little less ordinary.',details:'A lively coastal neighbourhood to wander, linger and discover at your own pace.'},
 silver:{eyebrow:'THE COASTAL EDIT',line:'The kind of coastline you remember.',details:'Find a quiet stretch of sand, slow down and explore the island’s natural beauty.'},
 coco:{eyebrow:'THE SUNSET EDIT',line:'Make room for golden-hour moments.',details:'A beachfront favourite for laid-back evenings and a vibrant island atmosphere.'},
 jungle:{eyebrow:'THE VIEWPOINT EDIT',line:'Above the everyday.',details:'Climb into the hills and take in panoramic views across the island.'},
 stay:{eyebrow:'THE STAY EDIT',line:'A stay to savour.',details:'Thoughtful design, coastal scenery and the pleasures of slowing down.'},
 old:{eyebrow:'THE CITY EDIT',line:'Colourful streets, unexpected discoveries.',details:'Explore historic architecture, cafés and local culture one street at a time.'}
};

export default function PlaceDetail(){
 const {id}=useLocalSearchParams<{id:string}>();
 const s=useWander();const {width}=useWindowDimensions();const mobile=width<740;
 const p=s.places.find(x=>x.id===id);
 const [showAll,ShowAll]=useState(false);
 if(!p)return <Screen><BrandHeader/><Text style={styles.title}>Place not found</Text><Button label="Back to Discover" onPress={()=>router.push('/discover')}/></Screen>;
 if(isPrivatePlace(p)){
  const imports=s.inbox.filter(i=>i.placeId===p.id&&i.sourceUrl);
  return <Screen><BrandHeader/><Tag label="YOUR PRIVATE PIN"/><Text style={styles.title}>{p.name}</Text><Text style={styles.body}>{p.destination} · {p.category}</Text><View style={[styles.section,{gap:12}]}><Text style={styles.heading}>Your confirmed location</Text><Text style={styles.body}>{p.lat.toFixed(5)}, {p.lon.toFixed(5)}</Text><Button label="View on my map" onPress={()=>router.push({pathname:'/map',params:{destination:p.destination,place:p.id,source:'My Wander'}})}/><Button label="Get directions ↗" active={false} onPress={()=>Linking.openURL('https://www.google.com/maps/search/?api=1&query='+p.lat+','+p.lon).catch(()=>{})}/><Button label="Add to trip" onPress={()=>router.push({pathname:'/trips',params:{place:p.id}})}/><TextAction label="Add to collection" onPress={()=>router.push({pathname:'/mine',params:{tab:'Collections',place:p.id}})}/><Button label={s.saved.includes(p.id)?'Remove saved place':'Save this place'} active={false} onPress={()=>s.toggle('saved',p.id)}/></View>
  {imports.length?<View style={styles.section}><SectionTitle label="Original discoveries" sub="The source stays attached to this private location." />{imports.map(i=><TextAction key={i.id} label={'Original '+i.platform+' post ↗'} icon="open-outline" onPress={()=>Linking.openURL(i.sourceUrl).catch(()=>{})}/>)}</View>:null}<Button label="Back to Discovery Inbox" active={false} onPress={()=>router.push('/inbox')}/></Screen>;
 }
 const r=s.recs.filter(x=>x.placeId===p.id);
 const near=s.places.filter(x=>x.id!==p.id&&x.destination===p.destination);
 const story=notes[p.id]||{eyebrow:'THE WANDER EDIT',line:'Go beyond the familiar.',details:p.description};
 const photos=gallery[p.id]||[images[p.id]||images.thailand,images.coast,images.wander];
 const saved=s.saved.includes(p.id);
 const goMap=()=>router.push({pathname:'/map',params:{destination:p.destination,place:p.id}});
 const directions=()=>Linking.openURL('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+' '+p.destination+', Thailand')).catch(()=>{});
 return <Screen>
  <BrandHeader eyebrow="A PLACE WORTH FINDING"/>
  <View style={{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:10}}>
   <Button label="← Back to Discover" active={false} onPress={()=>router.push('/discover')}/>
   <Pressable accessibilityRole="button" accessibilityLabel="Explore this destination on the map" onPress={goMap} style={{padding:10}}><Text style={{color:c.green,fontWeight:'800'}}>Thailand / {p.destination} / {p.category}  ↗</Text></Pressable>
  </View>
  <View style={{gap:12}}>
   <View style={{borderRadius:4,overflow:'hidden'}}><Photo source={photos[0]} height={mobile?240:430}/></View>
   <Text style={styles.eyebrow}>{p.destination} · {p.category}</Text>
   <Text style={[styles.title,{fontSize:mobile?42:60,lineHeight:mobile?48:66}]}>{p.name}</Text>
   <Text style={{fontSize:mobile?19:23,color:c.muted,fontFamily:'serif',lineHeight:28}}>{story.line}</Text>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:12,alignItems:'center'}}>
    <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove saved place':'Save this place'} onPress={()=>s.toggle('saved',p.id)} style={{backgroundColor:c.green,paddingVertical:14,paddingHorizontal:19,borderRadius:24,flexDirection:'row',alignItems:'center',gap:8}}><Ionicons name={saved?'bookmark':'bookmark-outline'} size={18} color={c.ink}/><Text style={{color:c.ink,fontWeight:'700'}}>{saved?'Saved to My Wander ✓':'Save to My Wander'}</Text></Pressable>
    <TextAction label="Add to collection" icon="bookmark-outline" onPress={()=>router.push({pathname:"/mine",params:{tab:"Collections",place:p.id}})}/>
    <Pressable accessibilityRole="button" accessibilityLabel="Find this place on the map" onPress={goMap} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.green,fontWeight:'700'}}>View on map ↗</Text></Pressable>
   </View>
  </View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:18,alignItems:'flex-start'}}>
   <View style={[styles.column,{flexGrow:2,flexBasis:420,gap:18}]}>
    <Text style={styles.eyebrow}>THE WANDER PERSPECTIVE</Text>
    <Text style={{fontSize:28,fontWeight:'800',color:c.dark,lineHeight:36,letterSpacing:-.8}}>{story.details}</Text>
    <Text style={styles.body}>{p.description} Discover more by exploring the location and the people who have recommended it.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}>
     <Tag label={p.category.toUpperCase()}/>
     <Tag label={p.destination.toUpperCase()}/>
     <Tag label="THAILAND"/>
    </View>
   </View>
   <View style={[styles.card,styles.column,{flexGrow:1,flexBasis:230,paddingTop:15,borderTopWidth:1,borderTopColor:c.line,gap:11}]}>
    
    <Text style={{fontSize:44,fontFamily:'serif',fontWeight:'400',color:'white',letterSpacing:-2}}>{s.count(p.id)}</Text>
    <Text style={{fontSize:14,color:c.muted,lineHeight:23}}>independent {s.count(p.id)===1?'person recommends':'people recommend'} this location</Text>
    
    <Button label="Get directions ↗" onPress={directions}/>
    <Button label="Add to trip" active={false} onPress={()=>router.push({pathname:"/trips",params:{place:p.id}})}/>
    <Button label="Record a visit" active={false} onPress={()=>router.push({pathname:"/journey",params:{stage:"Remember",place:p.id}})}/>
   </View>
  </View>
  <View style={{flexDirection:'row',gap:13,flexWrap:'wrap'}}>
   {photos.slice(1).map((img,i)=><View key={i} style={[styles.column,{flexGrow:1,flexBasis:260,borderRadius:4,overflow:'hidden'}]}><Photo source={img} height={250}/></View>)}
  </View>
  <Text style={[styles.body,{fontSize:13}]}>Editorial mood photography is illustrative and may not depict the exact property or location.</Text>
  <SectionTitle label="The people behind this place" sub="Explore individual voices rather than anonymous star ratings."/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
   {(showAll?r:r.slice(0,3)).map(rec=>{
    const person=people.find(x=>x.id===rec.personId);
    return <View key={rec.id} style={[styles.card,styles.column,{flexGrow:1,flexBasis:265,paddingTop:16,borderTopWidth:1,borderTopColor:c.line,gap:11}]}>
     <Tag label={rec.sponsored?'SPONSORED':person?.role.toUpperCase()||'CONTRIBUTOR'}/>
     <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{height:44,width:44,borderRadius:22,backgroundColor:c.sage,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:c.green}}>{(person?.name||'?').slice(0,1)}</Text></View>
      <View style={{flex:1}}><Text style={{fontWeight:'900',fontSize:16,color:c.dark}}>{person?.name||'Contributor'}</Text><Text style={styles.body}>{rec.visited?'Self-declared visit':'Visit not verified'}</Text></View>
     </View>
     <Text style={{fontSize:14,color:c.dark,lineHeight:23,flex:1}}>{rec.note}</Text>
     {rec.personId==='me'?<Text style={styles.body}>Your recommendation</Text>:<Button label="View contributor ↗" active={false} onPress={()=>router.push({pathname:'/creator/[id]',params:{id:rec.personId}})}/>}
     {rec.source?<Button label="Original content ↗" onPress={()=>Linking.openURL(rec.source).catch(()=>{})}/>:null}
    </View>
   })}
  </View>
  {r.length>3?<Button label={showAll?'Show fewer voices':'Show all recommendations'} active={false} onPress={()=>ShowAll(!showAll)}/>:null}
  <SectionTitle label={'Keep exploring '+p.destination} sub="Other nearby discoveries to add to your map." action="See destination map" onAction={goMap}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:16}}>{near.slice(0,3).map(x=><View key={x.id} style={[styles.column,{flexGrow:1,flexBasis:270}]}><PlaceCard p={x} compact/></View>)}</View>
  <View style={styles.section}>
   <Text style={styles.heading}>Found somewhere special?</Text>
   <Text style={styles.body}>Keep it close. Save links you see on Instagram, TikTok and across the web into your own travel collection.</Text>
   <Button label="Open Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/>
  </View>
 </Screen>;
}
