import React,{useState,useEffect} from 'react';
import {Text,View,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {router,useLocalSearchParams} from 'expo-router';
import {Screen,styles,BrandHeader,Input,Photo,SectionTitle,PlaceCard,Tag,CollectionBanner,Button,c,FilterRail,TextAction} from '../src/ui';
import {useWander} from '../src/store';
import {categories} from '../src/data';
import {isPrivatePlace} from '../src/discovery';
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
 const catalogue=s.places.filter(p=>!isPrivatePlace(p));
 const places=catalogue.filter(p=>(dest==='All'||p.destination===dest)&&(cat==='All'||p.category===cat)&&(p.name+' '+p.description+' '+p.destination).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>s.count(b.id)-s.count(a.id));
 const go=(destination:string)=>router.push({pathname:'/map',params:{destination}});
 const filtered=Boolean(q.trim()||dest!=='All'||cat!=='All');
 const results=<>
  <SectionTitle label="Places worth finding" sub="A few handpicked directions for your next adventure. Locations are real; recommendations remain illustrative." action="Explore all on the map" onAction={()=>router.push('/map')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:mobile?12:20}}>{places.map(p=><View key={p.id} style={{width:mobile?'100%':undefined,flexBasis:mobile?undefined:'45%',flexGrow:1,maxWidth:mobile?undefined:590,minWidth:0}}><PlaceCard p={p}/></View>)}</View>
  {!places.length?<View style={{padding:24,borderRadius:12,backgroundColor:'transparent',gap:12}}><Text style={styles.heading}>No matches this time.</Text><Text style={styles.body}>Try another category or explore both destinations.</Text><Button label="Clear filters" onPress={()=>{Q('');C('All');D('All')}}/></View>:null}
 </>;
 return <Screen>
  <BrandHeader/>
  <View style={{gap:10}}>
    <Text style={[styles.title,{fontSize:mobile?38:56,lineHeight:mobile?43:62}]}>Find your next place.</Text>
    <Input search value={q} onChangeText={Q} placeholder="Search places or islands…"/>
    <FilterRail items={['All',...new Set(catalogue.map(p=>p.destination))]} value={dest} onChange={D} label="Destinations"/>
    <FilterRail items={categories} value={cat} onChange={C} label="Categories" wrap={width<450}/>
    <View style={{flexDirection:'row',flexWrap:'wrap',columnGap:20,rowGap:0}}>
     <TextAction label="Save a social find" icon="bookmark-outline" onPress={()=>router.push('/inbox')}/>
     <TextAction label="Find travel creators" icon="people-outline" onPress={()=>router.push('/creators')}/>
    </View>
  </View>
  {filtered?results:null}
  <View style={{gap:19,marginTop:mobile?3:15}}>
    <View style={{gap:8,maxWidth:780}}>
      
      <Text style={{fontFamily:'serif',fontSize:mobile?38:58,lineHeight:mobile?45:65,letterSpacing:-1.8,color:c.dark}}>Collect moments, not just miles.</Text>
      <Text style={[styles.body,{fontSize:15,maxWidth:560}]}>A little like opening a suitcase full of postcards: destinations, hidden corners and local stories you can turn into your own journey.</Text>
    </View>
    <View style={{flexDirection:mobile?'column':'row',gap:11,alignItems:'stretch'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui" onPress={()=>go('Koh Samui')} style={{flex:mobile?undefined:1.3,borderRadius:6,overflow:'hidden',minWidth:0}}>
        <Photo source={images.suitcase} height={mobile?305:450}>
          <View style={{flex:1,justifyContent:'flex-end',padding:24,backgroundColor:c.scrim}}>
            <Text style={{color:c.lime,fontSize:12,letterSpacing:2,fontWeight:'700'}}>THE TRAVEL NOTES</Text>
            <Text style={{fontSize:mobile?32:42,fontFamily:'serif',lineHeight:mobile?38:46,color:'white'}}>Pack light.\nFeel more.</Text>
            <Text style={{fontSize:14,color:'white',marginTop:8}}>Open the island edit ↗</Text>
          </View>
        </Photo>
      </Pressable>
      <View style={{flex:1,gap:11,minWidth:0}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Explore Phuket" onPress={()=>go('Phuket')} style={{borderRadius:6,overflow:'hidden'}}>
          <Photo source={images.Phuket} height={mobile?225:220}>
            <View style={{flex:1,justifyContent:'flex-end',padding:20,backgroundColor:c.scrim}}>
              <Text style={{color:c.lime,fontSize:12,letterSpacing:2,fontWeight:'700'}}>DESTINATION JOURNAL / 02</Text>
              <Text style={{fontSize:mobile?28:31,color:'white',fontFamily:'serif'}}>The Phuket edit</Text>
              <Text style={{fontSize:14,color:'white',marginTop:5}}>Streets, sun and something unexpected ↗</Text>
            </View>
          </Photo>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui beach" onPress={()=>{C('Beaches');D('Koh Samui');Q('')}} style={{borderRadius:6,overflow:'hidden'}}>
          <Photo source={images['Koh Samui']} height={mobile?225:219}>
            <View style={{flex:1,justifyContent:'flex-end',padding:20,backgroundColor:c.scrim}}>
              <Text style={{color:c.lime,fontSize:12,letterSpacing:2,fontWeight:'700'}}>SLOW TRAVEL / 01</Text>
              <Text style={{fontSize:mobile?28:31,color:'white',fontFamily:'serif'}}>A different kind of escape</Text>
              <Text style={{fontSize:14,color:'white',marginTop:5}}>Find beautiful beaches ↗</Text>
            </View>
          </Photo>
        </Pressable>
      </View>
    </View>
  </View>
  <View style={{gap:15}}>
    <View style={{gap:7}}><Text style={styles.eyebrow}>DISCOVER YOUR WAY</Text><Text style={{fontFamily:'serif',fontSize:mobile?32:43,color:c.dark,letterSpacing:-.8}}>Follow the feeling.</Text></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:9,paddingVertical:5}}>
      {moods.map(m=><Pressable key={m.title} accessibilityRole="button" accessibilityLabel={'Explore '+m.category} onPress={()=>chooseMood(m.category)} style={{width:mobile?205:245,padding:17,borderBottomColor:cat===m.category?c.coral:c.line,borderBottomWidth:1,backgroundColor:'transparent',gap:9}}>
        <Ionicons name={m.icon} size={23} color={c.green}/>
        <Text style={{color:c.dark,fontSize:15,fontWeight:'700'}}>{m.title}</Text>
        <Text style={{fontSize:14,color:c.muted}}>{m.subtitle}</Text>
      </Pressable>)}
    </ScrollView>
  </View>
  {!filtered?results:null}
  <View style={{borderTopWidth:1,borderTopColor:c.line,paddingTop:26,gap:12}}>
    <Text style={styles.heading}>Keep the places you discover on social.</Text>
    <Text style={[styles.body,{maxWidth:600}]}>Save a link, match it to a real location, and keep it for your next trip.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}><Button label="Open my Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/><Button label="Meet the people behind the places" active={false} onPress={()=>router.push('/creators')}/></View>
  </View>
  <SectionTitle label="Stories worth following" sub="A little inspiration for the next place you save — find it on the map, then make it yours." action="Meet our contributors" onAction={()=>router.push('/creators')}/>
  <View style={{flexDirection:mobile?'column':'row',flexWrap:'wrap',gap:15}}>
   {[
    {title:'The art of doing less',category:'WATER & COAST',description:'Your next favourite beach might be hiding in plain sight.',img:images.hidden,id:'silver'},
    {title:'Into the green',category:'JUNGLE & VIEWPOINTS',description:'Leave the familiar and find a view worth slowing down for.',img:images.canopy,id:'jungle'},
    {title:'A table at golden hour',category:'FOOD & DRINK',description:'The kind of evening you wish would last longer.',img:images.sunset,id:'coco'}
   ].map(story=><Pressable key={story.id} accessibilityRole="button" accessibilityLabel={'Explore story '+story.title} onPress={()=>{s.visit(story.id);router.push({pathname:'/place/[id]',params:{id:story.id}})}} style={[styles.column,{flexGrow:mobile?undefined:1,flexBasis:mobile?undefined:'30%',gap:10}]}>
     <View style={{borderRadius:4,overflow:'hidden'}}><Photo source={story.img} height={mobile?210:260}/></View>
     <Text style={styles.eyebrow}>{story.category}</Text>
     <Text style={styles.heading}>{story.title}</Text>
     <Text style={styles.body}>{story.description}</Text>
    </Pressable>)}
  </View>
  <Text style={[styles.body,{fontSize:13}]}>Editorial images are illustrative, not venue-verified. Suitcase photo: Marissa Grootes / Unsplash. Globe: NASA Blue Marble.</Text>
 </Screen>;
}
