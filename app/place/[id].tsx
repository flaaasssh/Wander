import React,{useState} from 'react';
import {View,Text,Pressable,Linking,ScrollView} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {people} from '../../src/data';
import {useWander} from '../../src/store';
import {Screen,styles,Button,PlaceCard,Photo,Tag,BrandHeader,SectionTitle,c,PhotoCredit} from '../../src/ui';
import {images,creditFor} from '../../src/media';

const galleryKeys:Record<string,string[]>={
 fisher:['fisher','Koh Samui','silver'],
 silver:['silver','silverDetail','Koh Samui'],
 coco:['coco','Koh Samui','fisher'],
 jungle:['jungle','Koh Samui','silver'],
 stay:['stay','Koh Samui','silver'],
 old:['old','oldDetail','oldAlt']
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
 const s=useWander();
 const p=s.places.find(x=>x.id===id);
 const [showAll,ShowAll]=useState(false);
 if(!p)return <Screen><BrandHeader/><Text style={styles.title}>Place not found</Text><Button label="Back to Discover" onPress={()=>router.push('/')}/></Screen>;
 const r=s.recs.filter(x=>x.placeId===p.id);
 const near=s.places.filter(x=>x.id!==p.id&&x.destination===p.destination);
 const story=notes[p.id]||{eyebrow:'THE WANDER EDIT',line:'Go beyond the familiar.',details:p.description};
 const photoKeys=galleryKeys[p.id]||[p.id,'Koh Samui','old'];
 const photos=photoKeys.map(key=>images[key]||images.thailand);
 const saved=s.saved.includes(p.id);
 const goMap=()=>router.push({pathname:'/map',params:{destination:p.destination,place:p.id}});
 const directions=()=>Linking.openURL('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+' '+p.destination+', Thailand')).catch(()=>{});
 return <Screen>
  <BrandHeader eyebrow="A PLACE WORTH FINDING"/>
  <View style={{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:10}}>
   <Button label="← Back to Discover" active={false} onPress={()=>router.push('/')}/>
   <Pressable accessibilityRole="button" accessibilityLabel="Explore this destination on the map" onPress={goMap} style={{padding:10}}><Text style={{color:c.green,fontWeight:'800'}}>Thailand / {p.destination} / {p.category}  ↗</Text></Pressable>
  </View>
  <View style={{borderRadius:28,overflow:'hidden',backgroundColor:c.deep}}>
   <Photo source={photos[0]} height={520}>
    <View style={{flex:1,justifyContent:'flex-end',padding:26,backgroundColor:'#071B1899',gap:12}}>
     <Tag label={story.eyebrow} dark/>
     <Text style={{fontSize:44,fontWeight:'900',color:'white',letterSpacing:-1.6,lineHeight:49,maxWidth:700}}>{p.name}</Text>
     <Text style={{fontSize:19,color:'#F1F8EC',lineHeight:27,maxWidth:620}}>{story.line}</Text>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:9}}>
      <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove saved place':'Save this place'} onPress={()=>s.toggle('saved',p.id)} style={{backgroundColor:c.lime,paddingVertical:14,paddingHorizontal:19,borderRadius:13,flexDirection:'row',alignItems:'center',gap:8}}>
       <Ionicons name={saved?'bookmark':'bookmark-outline'} size={18} color={c.dark}/>
       <Text style={{color:c.deep,fontWeight:'900'}}>{saved?'Saved to My Wander ✓':'Save to My Wander'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Find this place on the map" onPress={goMap} style={{paddingVertical:14,paddingHorizontal:18,borderRadius:13,backgroundColor:'#FFFFFF22',borderWidth:1,borderColor:'#FFFFFF7A'}}><Text style={{color:'white',fontWeight:'800'}}>View on map  ↗</Text></Pressable>
     </View>
    </View>
   </Photo>
  </View>
  <PhotoCredit photoKey={photoKeys[0]}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:18,alignItems:'flex-start'}}>
   <View style={{flex:2,flexBasis:420,gap:18}}>
    <Text style={styles.eyebrow}>THE WANDER PERSPECTIVE</Text>
    <Text style={{fontSize:28,fontWeight:'800',color:c.dark,lineHeight:36,letterSpacing:-.8}}>{story.details}</Text>
    <Text style={styles.body}>{p.description} Discover more by exploring the location and the people who have recommended it.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}>
     <Tag label={p.category.toUpperCase()}/>
     <Tag label={p.destination.toUpperCase()}/>
     <Tag label="THAILAND"/>
    </View>
   </View>
   <View style={[styles.card,{flex:1,flexBasis:230,padding:23,gap:11,backgroundColor:c.deep}]}>
    <Text style={{fontSize:11,color:c.lime,fontWeight:'800',letterSpacing:1.5}}>THE COLLECTIVE VIEW</Text>
    <Text style={{fontSize:54,fontWeight:'900',color:'white',letterSpacing:-2}}>{s.count(p.id)}</Text>
    <Text style={{fontSize:14,color:'#DCECE2',lineHeight:23}}>independent {s.count(p.id)===1?'person recommends':'people recommend'} this location</Text>
    <View style={{height:1,backgroundColor:'#486359',marginVertical:6}}/>
    <Button label="Get directions ↗" onPress={directions}/>
   </View>
  </View>
  <View style={{flexDirection:'row',gap:13,flexWrap:'wrap'}}>
   {photos.slice(1).map((img,i)=><View key={i} style={{flex:1,flexBasis:260,minWidth:180,borderRadius:22,overflow:'hidden',backgroundColor:c.white}}><Photo source={img} height={250}><View style={{backgroundColor:'#0B22195C',padding:15}}><Text style={{fontSize:11,color:'white',fontWeight:'800',letterSpacing:1.1}}>{creditFor(photoKeys[i+1])?.scope==='exact'?'THE PLACE · DOCUMENTED':'FROM THE DESTINATION'} / {i+1}</Text></View></Photo><View style={{padding:10}}><PhotoCredit photoKey={photoKeys[i+1]} compact/></View></View>)}
  </View>
  <Text style={[styles.body,{fontSize:11}]}>WANDER shows photographed locations when documented. Surrounding-area photography is labelled clearly and does not claim to show the business itself. Tap photo credits for licensing.</Text>
  <SectionTitle label="The people behind this place" sub="Explore individual voices rather than anonymous star ratings."/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
   {(showAll?r:r.slice(0,3)).map(rec=>{
    const person=people.find(x=>x.id===rec.personId);
    return <View key={rec.id} style={[styles.card,{flex:1,flexBasis:265,minWidth:245,padding:21,gap:11}]}>
     <Tag label={rec.sponsored?'SPONSORED':person?.role.toUpperCase()||'CONTRIBUTOR'}/>
     <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{height:44,width:44,borderRadius:22,backgroundColor:c.sage,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:c.green}}>{(person?.name||'?').slice(0,1)}</Text></View>
      <View style={{flex:1}}><Text style={{fontWeight:'900',fontSize:16,color:c.deep}}>{person?.name||'Contributor'}</Text><Text style={styles.body}>{rec.visited?'Self-declared visit':'Visit not verified'}</Text></View>
     </View>
     <Text style={{fontSize:14,color:c.dark,lineHeight:23,flex:1}}>{rec.note}</Text>
     {rec.personId==='me'?<Text style={styles.body}>Your recommendation</Text>:<Button label="View contributor ↗" active={false} onPress={()=>router.push({pathname:'/creator/[id]',params:{id:rec.personId}})}/>}
     {rec.source?<Button label="Original content ↗" onPress={()=>Linking.openURL(rec.source).catch(()=>{})}/>:null}
    </View>
   })}
  </View>
  {r.length>3?<Button label={showAll?'Show fewer voices':'Show all recommendations'} active={false} onPress={()=>ShowAll(!showAll)}/>:null}
  <SectionTitle label={'Keep exploring '+p.destination} sub="Other nearby discoveries to add to your map." action="See destination map" onAction={goMap}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:16}}>{near.slice(0,3).map(x=><View key={x.id} style={{flex:1,flexBasis:270,minWidth:245}}><PlaceCard p={x} compact/></View>)}</View>
  <View style={{backgroundColor:c.sage,padding:24,borderRadius:23,gap:10}}>
   <Text style={styles.heading}>Found somewhere special?</Text>
   <Text style={styles.body}>Keep it close. Save links you see on Instagram, TikTok and across the web into your own travel collection.</Text>
   <Button label="Open Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/>
  </View>
 </Screen>;
}
