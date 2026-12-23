import React,{useState,useEffect} from 'react';
import {Text,View,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {router,useLocalSearchParams} from 'expo-router';
import {Screen,styles,BrandHeader,Input,Photo,SectionTitle,PlaceCard,Tag,CollectionBanner,Button,c} from '../src/ui';
import {useWander} from '../src/store';
import {categories} from '../src/data';
import {images} from '../src/media';

export default function Discover(){
 const s=useWander();
 const {width}=useWindowDimensions();
 const mobile=width<740;
 const [q,Q]=useState('');
 const [cat,C]=useState('All');
 const [dest,D]=useState('All');
 const {destination}=useLocalSearchParams<{destination?:string}>();
 useEffect(()=>{if(destination&&s.places.some(p=>p.destination===destination)){D(destination);C('All');Q('')}},[destination]);
 const moods=[{title:'The coast is calling',subtitle:'Slow mornings, blue water',category:'Beaches',icon:'water-outline' as const},{title:'A room with a view',subtitle:'Stays worth escaping for',category:'Hotels',icon:'bed-outline' as const},{title:'After the golden hour',subtitle:'Tables, drinks and flavours',category:'Food & Drink',icon:'wine-outline' as const},{title:'Get a little lost',subtitle:'Streets and local experiences',category:'Experiences',icon:'trail-sign-outline' as const}];
 const chooseMood=(category:string)=>{C(category);D('All');Q('');};
 const places=s.places.filter(p=>(dest==='All'||p.destination===dest)&&(cat==='All'||p.category===cat)&&(p.name+' '+p.description+' '+p.destination).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>s.count(b.id)-s.count(a.id));
 const go=(destination:string)=>router.push({pathname:'/map',params:{destination}});
 const filtered=Boolean(q.trim()||dest!=='All'||cat!=='All');
 const results=<>
  <SectionTitle label="Places worth finding" sub="A few handpicked directions for your next adventure. Locations are real; recommendations remain illustrative." action="Explore all on the map" onAction={()=>router.push('/map')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:mobile?12:20}}>{places.map(p=><View key={p.id} style={{width:mobile?'100%':undefined,flexBasis:mobile?undefined:'45%',flexGrow:1,maxWidth:mobile?undefined:590,minWidth:0}}><PlaceCard p={p}/></View>)}</View>
  {!places.length?<View style={{padding:24,borderRadius:12,backgroundColor:c.surface,gap:12}}><Text style={styles.heading}>No matches this time.</Text><Text style={styles.body}>Try another category or explore both destinations.</Text><Button label="Clear filters" onPress={()=>{Q('');C('All');D('All')}}/></View>:null}
 </>;
 return <Screen>
  <BrandHeader/>
  <View style={{flexDirection:mobile?'column':'row',gap:mobile?12:20,alignItems:mobile?'stretch':'center',justifyContent:'space-between',paddingVertical:mobile?9:17,borderBottomWidth:1,borderBottomColor:c.line}}>
    <View style={{flex:1,gap:5}}>
      <Text style={{fontSize:mobile?20:23,color:c.dark,fontWeight:'600',letterSpacing:-.6}}>Your world is taking shape.</Text>
      <Text style={[styles.body,{maxWidth:520}]}>{s.saved.length?s.saved.length+' '+(s.saved.length===1?'place':'places')+' saved so far. Pick up where you left off.':'See a place you love? Save it here, then build a trip around it.'}</Text>
    </View>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="View my saved places" onPress={()=>router.push('/mine')} style={{backgroundColor:c.surface,borderWidth:1,borderColor:c.line,borderRadius:8,paddingVertical:13,paddingHorizontal:17,minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}>
        <Ionicons name="bookmark-outline" size={17} color={c.green}/><Text style={{color:c.dark,fontWeight:'700',fontSize:12}}>My saved places{mobile?'':' · '+s.saved.length}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Open my trips" onPress={()=>router.push({pathname:'/mine',params:{tab:'Trips'}})} style={{backgroundColor:c.green,borderRadius:8,paddingVertical:13,paddingHorizontal:17,minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}>
        <Ionicons name="airplane-outline" size={17} color={c.ink}/><Text style={{color:c.ink,fontWeight:'700',fontSize:12}}>Plan a trip</Text>
      </Pressable>
    </View>
  </View>
  <View style={{gap:12,padding:mobile?15:22,borderRadius:12,backgroundColor:c.sky}}>
    <Text style={{fontSize:mobile?25:31,fontWeight:'600',color:c.dark,letterSpacing:-1.1}}>Find your next place</Text>
    <Input value={q} onChangeText={Q} placeholder="Search an island, beach, restaurant or stay…"/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['All',...new Set(s.places.map(p=>p.destination))].map(d=><Button key={d} label={d} active={d===dest} onPress={()=>D(d)}/>)}</ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.map(x=><Button key={x} label={x} active={cat===x} onPress={()=>C(x)}/>)}</ScrollView>
  </View>
  {filtered?results:null}
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}><Button label="Save a social find" active={false} onPress={()=>router.push('/inbox')}/><Button label="Find travel creators" active={false} onPress={()=>router.push('/creators')}/></View>
  <View style={{gap:19,marginTop:mobile?3:15}}>
    <View style={{gap:8,maxWidth:780}}>
      <Text style={styles.eyebrow}>THE WANDER EDIT · NO. 001</Text>
      <Text style={{fontFamily:'serif',fontSize:mobile?38:58,lineHeight:mobile?45:65,letterSpacing:-1.8,color:c.dark}}>Collect moments, not just miles.</Text>
      <Text style={[styles.body,{fontSize:15,maxWidth:560}]}>A little like opening a suitcase full of postcards: destinations, hidden corners and local stories you can turn into your own journey.</Text>
    </View>
    <View style={{flexDirection:mobile?'column':'row',gap:11,alignItems:'stretch'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui" onPress={()=>go('Koh Samui')} style={{flex:mobile?undefined:1.3,borderRadius:6,overflow:'hidden',minWidth:0}}>
        <Photo source={images.suitcase} height={mobile?305:450}>
          <View style={{flex:1,justifyContent:'flex-end',padding:24,backgroundColor:c.scrim}}>
            <Text style={{color:c.lime,fontSize:10,letterSpacing:2,fontWeight:'700'}}>THE TRAVEL NOTES</Text>
            <Text style={{fontSize:mobile?32:42,fontFamily:'serif',lineHeight:mobile?38:46,color:'white'}}>Pack light.\nFeel more.</Text>
            <Text style={{fontSize:12,color:'white',marginTop:8}}>Open the island edit ↗</Text>
          </View>
        </Photo>
      </Pressable>
      <View style={{flex:1,gap:11,minWidth:0}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Explore Phuket" onPress={()=>go('Phuket')} style={{borderRadius:6,overflow:'hidden'}}>
          <Photo source={images.Phuket} height={mobile?225:220}>
            <View style={{flex:1,justifyContent:'flex-end',padding:20,backgroundColor:c.scrim}}>
              <Text style={{color:c.lime,fontSize:10,letterSpacing:2,fontWeight:'700'}}>DESTINATION JOURNAL / 02</Text>
              <Text style={{fontSize:mobile?28:31,color:'white',fontFamily:'serif'}}>The Phuket edit</Text>
              <Text style={{fontSize:12,color:'white',marginTop:5}}>Streets, sun and something unexpected ↗</Text>
            </View>
          </Photo>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui beach" onPress={()=>{C('Beaches');D('Koh Samui');Q('')}} style={{borderRadius:6,overflow:'hidden'}}>
          <Photo source={images['Koh Samui']} height={mobile?225:219}>
            <View style={{flex:1,justifyContent:'flex-end',padding:20,backgroundColor:c.scrim}}>
              <Text style={{color:c.lime,fontSize:10,letterSpacing:2,fontWeight:'700'}}>SLOW TRAVEL / 01</Text>
              <Text style={{fontSize:mobile?28:31,color:'white',fontFamily:'serif'}}>A different kind of escape</Text>
              <Text style={{fontSize:12,color:'white',marginTop:5}}>Find beautiful beaches ↗</Text>
            </View>
          </Photo>
        </Pressable>
      </View>
    </View>
  </View>
  <View style={{gap:15}}>
    <View style={{gap:7}}><Text style={styles.eyebrow}>DISCOVER YOUR WAY</Text><Text style={{fontFamily:'serif',fontSize:mobile?32:43,color:c.dark,letterSpacing:-.8}}>Follow the feeling.</Text></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:9,paddingVertical:5}}>
      {moods.map(m=><Pressable key={m.title} accessibilityRole="button" accessibilityLabel={'Explore '+m.category} onPress={()=>chooseMood(m.category)} style={{width:mobile?205:245,padding:17,borderColor:cat===m.category?c.coral:c.line,borderWidth:1,borderRadius:6,backgroundColor:cat===m.category?c.sand:c.surface,gap:9}}>
        <Ionicons name={m.icon} size={23} color={c.green}/>
        <Text style={{color:c.dark,fontSize:15,fontWeight:'700'}}>{m.title}</Text>
        <Text style={{fontSize:12,color:c.muted}}>{m.subtitle} ↗</Text>
      </Pressable>)}
    </ScrollView>
  </View>
  {!filtered?results:null}
  <View style={{borderRadius:12,backgroundColor:c.deep,padding:mobile?24:40,gap:18,overflow:'hidden'}}>
    <Tag label="COLLECT YOUR WORLD" dark/>
    <Text style={{color:'white',fontSize:mobile?29:39,letterSpacing:-1.3,fontWeight:'600'}}>That place you saw on Instagram? {'\n'}Don't lose it.</Text>
    <Text style={{color:c.muted,fontSize:14,lineHeight:23,maxWidth:600}}>Bring discoveries from social links into WANDER, connect them to real locations, and build collections that are actually useful when you travel.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}><Button label="Open my Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/><Button label="Meet the people behind the places" active={false} onPress={()=>router.push('/creators')}/></View>
  </View>
  <SectionTitle label="Stories worth following" sub="A little inspiration for the next place you save — find it on the map, then make it yours." action="Meet our contributors" onAction={()=>router.push('/creators')}/>
  <View style={{flexDirection:mobile?'column':'row',flexWrap:'wrap',gap:15}}>
   {[
    {title:'The art of doing less',category:'WATER & COAST',description:'Your next favourite beach might be hiding in plain sight.',img:images.hidden,id:'silver'},
    {title:'Into the green',category:'JUNGLE & VIEWPOINTS',description:'Leave the familiar and find a view worth slowing down for.',img:images.canopy,id:'jungle'},
    {title:'A table at golden hour',category:'FOOD & DRINK',description:'The kind of evening you wish would last longer.',img:images.sunset,id:'coco'}
   ].map(story=><Pressable key={story.id} accessibilityRole="button" accessibilityLabel={'Explore story '+story.title} onPress={()=>{s.visit(story.id);router.push({pathname:'/place/[id]',params:{id:story.id}})}} style={[styles.column,{flexGrow:mobile?undefined:1,flexBasis:mobile?undefined:'30%',borderRadius:12,overflow:'hidden',backgroundColor:c.deep}]}>
     <Photo source={story.img} height={350}>
      <View style={{flex:1,justifyContent:'flex-end',backgroundColor:c.scrim,padding:21,gap:8}}>
       <Text style={{color:'#F5D1BA',fontSize:10,letterSpacing:2,fontWeight:'700'}}>{story.category}</Text>
       <Text style={{color:'white',fontSize:27,fontWeight:'600',letterSpacing:-.9,lineHeight:30}}>{story.title}</Text>
       <Text style={{color:'#E0EDE2',fontSize:13,lineHeight:20}}>{story.description}</Text>
       <Text style={{color:'white',fontSize:12,fontWeight:'700',marginTop:6}}>Explore story  ↗</Text>
      </View>
     </Photo>
    </Pressable>)}
  </View>
  <Text style={[styles.body,{textAlign:'center',fontSize:11}]}>WANDER concept preview · Editorial images are illustrative, not venue-verified. Suitcase photo: Marissa Grootes / Unsplash. Globe: NASA Blue Marble.</Text>
 </Screen>;
}
