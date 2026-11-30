import React,{useState} from 'react';
import {Text,View,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {router} from 'expo-router';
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
 const moods=[{title:'The coast is calling',subtitle:'Slow mornings, blue water',category:'Beaches',icon:'water-outline' as const},{title:'A room with a view',subtitle:'Stays worth escaping for',category:'Hotels',icon:'bed-outline' as const},{title:'After the golden hour',subtitle:'Tables, drinks and flavours',category:'Food & Drink',icon:'wine-outline' as const},{title:'Get a little lost',subtitle:'Streets and local experiences',category:'Experiences',icon:'trail-sign-outline' as const}];
 const chooseMood=(category:string)=>{C(category);D('All');Q('');};
 const places=s.places.filter(p=>(dest==='All'||p.destination===dest)&&(cat==='All'||p.category===cat)&&(p.name+' '+p.description+' '+p.destination).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>s.count(b.id)-s.count(a.id));
 const go=(destination:string)=>router.push({pathname:'/map',params:{destination}});
 return <Screen>
  <BrandHeader/>
  <View style={{gap:10}}><Text style={[styles.eyebrow,{fontSize:11}]}>THE JOURNEY STARTS HERE</Text><Text style={{fontSize:mobile?19:23,lineHeight:mobile?28:32,color:c.muted,letterSpacing:-.35}}>Places that stay with you, long after you leave.</Text></View>
  <View style={{flexDirection:mobile?'column':'row',gap:mobile?11:16,alignItems:'stretch'}}>
    <View style={{flex:mobile?undefined:2,borderRadius:mobile?13:17,overflow:'hidden',backgroundColor:c.deep,minWidth:0}}>
      <Photo source={images.hero} height={mobile?495:540}>
        <View style={{flex:1,justifyContent:'flex-end',padding:mobile?22:42,backgroundColor:'#0C2C3D85',gap:15}}>
          <Text style={{color:'#F5E6D4',fontSize:11,letterSpacing:2.2,fontWeight:'700'}}>CURATED DISCOVERY · THAILAND</Text>
          <Text style={{fontSize:mobile?43:60,lineHeight:mobile?48:65,fontWeight:'600',letterSpacing:-2.3,color:'white',maxWidth:620}}>Go somewhere. Feel everything.</Text>
          <Text style={{fontSize:15,lineHeight:24,color:'#F3F7EF',maxWidth:420}}>A world of beautiful places, shared by people who know them. Collect discoveries, find your next escape and make it your own.</Text>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:5}}>
            <Pressable accessibilityRole="button" accessibilityLabel="Explore the interactive map" onPress={()=>router.push('/map')} style={{backgroundColor:c.lime,borderRadius:7,paddingVertical:15,paddingHorizontal:20}}><Text style={{fontWeight:'700',color:c.dark,fontSize:13}}>Explore the map  ↗</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Save a travel discovery" onPress={()=>router.push('/inbox')} style={{backgroundColor:'#FFFFFF12',borderWidth:1,borderColor:'#FFFFFF99',borderRadius:7,paddingVertical:14,paddingHorizontal:19}}><Text style={{fontWeight:'700',color:'white',fontSize:13}}>Save a discovery  +</Text></Pressable>
          </View>
        </View>
      </Photo>
    </View>
    <View style={{flex:mobile?undefined:1,flexDirection:mobile?'row':'column',gap:mobile?10:16,minWidth:0}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui" onPress={()=>go('Koh Samui')} style={{borderRadius:12,overflow:'hidden',backgroundColor:c.deep,flex:1,minWidth:0}}>
        <Photo source={images['Koh Samui']} height={mobile?190:262}><View style={{flex:1,justifyContent:'flex-end',padding:mobile?12:20,backgroundColor:'#123A4D66',gap:5}}><Text style={{color:'#F4D4BA',fontSize:9,letterSpacing:1.6,fontWeight:'700'}}>ISLAND EDITION</Text><Text style={{color:'white',fontSize:mobile?19:28,fontWeight:'700'}}>Koh Samui</Text><Text style={{color:'white',fontWeight:'600',fontSize:11}}>Explore island favourites  ↗</Text></View></Photo>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Phuket" onPress={()=>go('Phuket')} style={{borderRadius:12,overflow:'hidden',backgroundColor:c.deep,flex:1,minWidth:0}}>
        <Photo source={images.Phuket} height={mobile?190:262}><View style={{flex:1,justifyContent:'flex-end',padding:mobile?12:20,backgroundColor:'#123A4D66',gap:5}}><Text style={{color:'#F4D4BA',fontSize:9,letterSpacing:1.6,fontWeight:'700'}}>COASTAL JOURNALS</Text><Text style={{color:'white',fontSize:mobile?19:28,fontWeight:'700'}}>Phuket</Text><Text style={{color:'white',fontWeight:'600',fontSize:11}}>Follow the coast  ↗</Text></View></Photo>
      </Pressable>
    </View>
  </View>
  <View style={{flexDirection:mobile?'column':'row',gap:mobile?12:20,alignItems:mobile?'stretch':'center',justifyContent:'space-between',paddingVertical:mobile?9:17,borderBottomWidth:1,borderBottomColor:c.line}}>
    <View style={{flex:1,gap:5}}>
      <Text style={{fontSize:mobile?20:23,color:c.dark,fontWeight:'600',letterSpacing:-.6}}>Your world is taking shape.</Text>
      <Text style={[styles.body,{maxWidth:520}]}>{s.saved.length?s.saved.length+' '+(s.saved.length===1?'place':'places')+' saved so far. Pick up where you left off.':'See a place you love? Save it here, then build a trip around it.'}</Text>
    </View>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="View my saved places" onPress={()=>router.push('/mine')} style={{backgroundColor:c.white,borderWidth:1,borderColor:c.line,borderRadius:8,paddingVertical:13,paddingHorizontal:17,minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}>
        <Ionicons name="bookmark-outline" size={17} color={c.green}/><Text style={{color:c.dark,fontWeight:'700',fontSize:12}}>My saved places{mobile?'':' · '+s.saved.length}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Open my trips" onPress={()=>router.push({pathname:'/mine',params:{tab:'Trips'}})} style={{backgroundColor:c.green,borderRadius:8,paddingVertical:13,paddingHorizontal:17,minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}>
        <Ionicons name="airplane-outline" size={17} color="white"/><Text style={{color:'white',fontWeight:'700',fontSize:12}}>Plan a trip</Text>
      </Pressable>
    </View>
  </View>
  <View style={{gap:15}}>
    <View style={{gap:5}}><Text style={styles.eyebrow}>FOLLOW YOUR CURIOSITY</Text><Text style={{fontSize:mobile?27:34,fontWeight:'600',color:c.dark,letterSpacing:-1.1}}>What kind of escape feels like you?</Text></View>
    <View style={{flexDirection:mobile?'column':'row',flexWrap:'wrap',gap:11}}>
      {moods.map(m=><Pressable key={m.title} accessibilityRole="button" accessibilityLabel={'Explore '+m.category} onPress={()=>chooseMood(m.category)} style={{flex:mobile?undefined:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:13,paddingVertical:mobile?15:20,paddingHorizontal:mobile?15:16,backgroundColor:cat===m.category?c.sky:c.white,borderWidth:1,borderColor:cat===m.category?'#A9C7CE':c.line,borderRadius:10}}>
        <View style={{width:42,height:42,borderRadius:21,backgroundColor:c.sand,alignItems:'center',justifyContent:'center'}}><Ionicons name={m.icon} size={21} color={c.deep}/></View>
        <View style={{flex:1,minWidth:0,gap:3}}><Text style={{fontSize:14,fontWeight:'700',color:c.dark}}>{m.title}</Text><Text style={{fontSize:11,color:c.muted}}>{m.subtitle}</Text></View>
        <Ionicons name="arrow-forward-outline" size={17} color={c.coral}/>
      </Pressable>)}
    </View>
    {cat!=='All'?<Text style={{fontSize:12,color:c.muted}}>Showing {cat.toLowerCase()} below · <Text onPress={()=>C('All')} style={{color:c.green,fontWeight:'700',textDecorationLine:'underline'}}>Clear mood</Text></Text>:null}
  </View>
  <View style={{flexDirection:'row',gap:mobile?12:20,flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',paddingVertical:mobile?2:12,borderBottomWidth:1,borderBottomColor:c.line}}>
    {[
      ['01','Discover real places'],['02','Save from anywhere'],['03','Follow people you trust']
    ].map(([n,t])=><View key={n} style={{flexDirection:'row',gap:10,alignItems:'center',paddingRight:15}}><Text style={{color:c.coral,fontWeight:'600',fontSize:18}}>{n}</Text><Text style={{fontSize:12,color:c.dark,fontWeight:'600'}}>{t}</Text></View>)}
  </View>
  <View style={{gap:15,padding:mobile?19:28,borderRadius:12,backgroundColor:c.sky}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{width:7,height:7,borderRadius:7,backgroundColor:c.coral}}/><Text style={styles.eyebrow}>FIND SOMETHING SPECIAL</Text></View>
    <Text style={{fontSize:mobile?25:31,fontWeight:'600',color:c.dark,letterSpacing:-1.1}}>Where will curiosity take you?</Text>
    <Input value={q} onChangeText={Q} placeholder="Search an island, beach, restaurant or stay…"/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['All','Koh Samui','Phuket'].map(d=><Button key={d} label={d} active={d===dest} onPress={()=>D(d)}/>)}</ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.map(x=><Button key={x} label={x} active={cat===x} onPress={()=>C(x)}/>)}</ScrollView>
  </View>
  <SectionTitle label="Places worth finding" sub="A few handpicked directions for your next adventure. Locations are real; recommendations remain illustrative." action="Explore all on the map" onAction={()=>router.push('/map')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:mobile?12:20}}>{places.map(p=><View key={p.id} style={{width:mobile?'100%':undefined,flexBasis:mobile?undefined:'45%',flexGrow:1,maxWidth:mobile?undefined:590,minWidth:0}}><PlaceCard p={p}/></View>)}</View>
  {!places.length?<View style={{padding:24,borderRadius:12,backgroundColor:'white',gap:12}}><Text style={styles.heading}>No matches this time.</Text><Text style={styles.body}>Try another category or explore both destinations.</Text><Button label="Clear filters" onPress={()=>{Q('');C('All');D('All')}}/></View>:null}
  <SectionTitle label="The destinations calling" sub="Travel further with place-based recommendations and collections."/>
  <View style={{flexDirection:mobile?'column':'row',gap:16}}><View style={{flex:1,minWidth:0}}><CollectionBanner title="Koh Samui, beyond the beach" subtitle="Sea-view stays, secret coves and vibrant evenings" img={images['Koh Samui']} onPress={()=>go('Koh Samui')}/></View><View style={{flex:1,minWidth:0}}><CollectionBanner title="The Phuket edit" subtitle="Old town stories and turquoise-water days" img={images.Phuket} onPress={()=>go('Phuket')}/></View></View>
  <View style={{borderRadius:12,backgroundColor:c.deep,padding:mobile?24:40,gap:18,overflow:'hidden'}}>
    <Tag label="COLLECT YOUR WORLD" dark/>
    <Text style={{color:'white',fontSize:mobile?29:39,letterSpacing:-1.3,fontWeight:'600'}}>That place you saw on Instagram? {'\n'}Don't lose it.</Text>
    <Text style={{color:'#CEDFD7',fontSize:14,lineHeight:23,maxWidth:600}}>Bring discoveries from social links into WANDER, connect them to real locations, and build collections that are actually useful when you travel.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}><Button label="Open my Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/><Button label="Meet the people behind the places" active={false} onPress={()=>router.push('/creators')}/></View>
  </View>
  <SectionTitle label="Stories worth following" sub="A little inspiration for the next place you save — find it on the map, then make it yours." action="Meet our contributors" onAction={()=>router.push('/creators')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:15}}>
   {[
    {title:'The art of doing less',category:'WATER & COAST',description:'Your next favourite beach might be hiding in plain sight.',img:images.hidden,id:'silver'},
    {title:'Into the green',category:'JUNGLE & VIEWPOINTS',description:'Leave the familiar and find a view worth slowing down for.',img:images.canopy,id:'jungle'},
    {title:'A table at golden hour',category:'FOOD & DRINK',description:'The kind of evening you wish would last longer.',img:images.sunset,id:'coco'}
   ].map(story=><Pressable key={story.id} accessibilityRole="button" accessibilityLabel={'Explore story '+story.title} onPress={()=>{s.visit(story.id);router.push({pathname:'/place/[id]',params:{id:story.id}})}} style={{flex:1,flexBasis:mobile?undefined:'30%',minWidth:0,width:mobile?'100%':undefined,borderRadius:12,overflow:'hidden',backgroundColor:c.deep}}>
     <Photo source={story.img} height={350}>
      <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#102C3C88',padding:21,gap:8}}>
       <Text style={{color:'#F5D1BA',fontSize:10,letterSpacing:2,fontWeight:'700'}}>{story.category}</Text>
       <Text style={{color:'white',fontSize:27,fontWeight:'600',letterSpacing:-.9,lineHeight:30}}>{story.title}</Text>
       <Text style={{color:'#E0EDE2',fontSize:13,lineHeight:20}}>{story.description}</Text>
       <Text style={{color:'white',fontSize:12,fontWeight:'700',marginTop:6}}>Explore story  ↗</Text>
      </View>
     </Photo>
    </Pressable>)}
  </View>
  <Text style={[styles.body,{textAlign:'center',fontSize:11}]}>WANDER concept preview · Sample imagery is editorial, not verified photographs of individual venues.</Text>
 </Screen>;
}
