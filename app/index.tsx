import React,{useState} from 'react';
import {Text,View,Pressable,ScrollView} from 'react-native';
import {router} from 'expo-router';
import {Screen,styles,BrandHeader,Input,Photo,SectionTitle,PlaceCard,Tag,CollectionBanner,Button,c} from '../src/ui';
import {useWander} from '../src/store';
import {categories} from '../src/data';
import {images} from '../src/media';

export default function Discover(){
 const s=useWander();
 const [q,Q]=useState('');
 const [cat,C]=useState('All');
 const [dest,D]=useState('All');
 const places=s.places.filter(p=>(dest==='All'||p.destination===dest)&&(cat==='All'||p.category===cat)&&(p.name+' '+p.description+' '+p.destination).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>s.count(b.id)-s.count(a.id));
 const go=(destination:string)=>router.push({pathname:'/map',params:{destination}});
 return <Screen>
  <BrandHeader/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:13,alignItems:'stretch'}}>
    <View style={{flexBasis:570,flexGrow:2,minWidth:275,borderRadius:27,overflow:'hidden',backgroundColor:c.green}}>
      <Photo source={images.hero} height={475}>
        <View style={{flex:1,justifyContent:'flex-end',padding:28,backgroundColor:'#102C2980',gap:15}}>
          <Tag label="CURATED DISCOVERY · THAILAND" dark/>
          <Text style={{fontSize:45,lineHeight:49,fontWeight:'900',letterSpacing:-1.7,color:'white',maxWidth:560}}>Go somewhere. Find your next escape.</Text>
          <Text style={{fontSize:15,lineHeight:24,color:'#F3F7EF',maxWidth:420}}>A world of beautiful places, shared by people who know them. Collect discoveries, find your next escape and make it your own.</Text>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:5}}>
            <Pressable accessibilityRole="button" accessibilityLabel="Explore the interactive map" onPress={()=>router.push('/map')} style={{backgroundColor:c.lime,borderRadius:13,paddingVertical:14,paddingHorizontal:20}}><Text style={{fontWeight:'900',color:c.green,fontSize:13}}>Explore the map  ↗</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Save a travel discovery" onPress={()=>router.push('/inbox')} style={{backgroundColor:'#FFFFFF22',borderWidth:1,borderColor:'#FFFFFF66',borderRadius:13,paddingVertical:14,paddingHorizontal:19}}><Text style={{fontWeight:'800',color:'white',fontSize:13}}>Save a discovery  +</Text></Pressable>
          </View>
        </View>
      </Photo>
    </View>
    <View style={{flexBasis:265,flexGrow:1,gap:13,minWidth:220}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Koh Samui" onPress={()=>go('Koh Samui')} style={{borderRadius:24,overflow:'hidden',backgroundColor:c.green}}>
        <Photo source={images['Koh Samui']} height={231}><View style={{padding:19,backgroundColor:'#12352C77',gap:5}}><Text style={{color:'#DAEDC8',fontSize:10,letterSpacing:2,fontWeight:'800'}}>ISLAND EDITION</Text><Text style={{color:'white',fontSize:24,fontWeight:'900'}}>Koh Samui</Text><Text style={{color:'white',fontWeight:'700',fontSize:12}}>Explore island favourites  ↗</Text></View></Photo>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Explore Phuket" onPress={()=>go('Phuket')} style={{borderRadius:24,overflow:'hidden',backgroundColor:c.green}}>
        <Photo source={images.Phuket} height={231}><View style={{padding:19,backgroundColor:'#12352C77',gap:5}}><Text style={{color:'#DAEDC8',fontSize:10,letterSpacing:2,fontWeight:'800'}}>COASTAL JOURNALS</Text><Text style={{color:'white',fontSize:24,fontWeight:'900'}}>Phuket</Text><Text style={{color:'white',fontWeight:'700',fontSize:12}}>Follow the coast  ↗</Text></View></Photo>
      </Pressable>
    </View>
  </View>
  <View style={{flexDirection:'row',gap:15,flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',paddingVertical:7}}>
    {[
      ['01','Discover real places'],['02','Save from anywhere'],['03','Follow people you trust']
    ].map(([n,t])=><View key={n} style={{flexDirection:'row',gap:10,alignItems:'center',paddingRight:15}}><Text style={{color:c.gold,fontWeight:'900',fontSize:20}}>{n}</Text><Text style={{fontSize:12,color:c.green,fontWeight:'800'}}>{t}</Text></View>)}
  </View>
  <View style={{gap:12,padding:20,borderRadius:24,backgroundColor:'#EAF0E6'}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{width:7,height:7,borderRadius:7,backgroundColor:'#8AAE64'}}/><Text style={styles.eyebrow}>FIND SOMETHING SPECIAL</Text></View>
    <Text style={{fontSize:25,fontWeight:'900',color:c.dark,letterSpacing:-.8}}>Where will curiosity take you?</Text>
    <Input value={q} onChangeText={Q} placeholder="Search an island, beach, restaurant or stay…"/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['All','Koh Samui','Phuket'].map(d=><Button key={d} label={d} active={d===dest} onPress={()=>D(d)}/>)}</ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.map(x=><Button key={x} label={x} active={cat===x} onPress={()=>C(x)}/>)}</ScrollView>
  </View>
  <SectionTitle label="Places worth finding" sub="A few handpicked directions for your next adventure. Locations are real; recommendations remain illustrative." action="Explore all on the map" onAction={()=>router.push('/map')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:18}}>{places.map(p=><View key={p.id} style={{flexBasis:295,flexGrow:1,maxWidth:565,minWidth:265}}><PlaceCard p={p}/></View>)}</View>
  {!places.length?<View style={{padding:22,borderRadius:17,backgroundColor:'white',gap:12}}><Text style={styles.heading}>No matches this time.</Text><Text style={styles.body}>Try another category or explore both destinations.</Text><Button label="Clear filters" onPress={()=>{Q('');C('All');D('All')}}/></View>:null}
  <SectionTitle label="The destinations calling" sub="Travel further with place-based recommendations and collections."/>
  <View style={{flexDirection:'row',gap:15,flexWrap:'wrap'}}><View style={{flexBasis:320,flexGrow:1}}><CollectionBanner title="Koh Samui, beyond the beach" subtitle="Sea-view stays, secret coves and vibrant evenings" img={images['Koh Samui']} onPress={()=>go('Koh Samui')}/></View><View style={{flexBasis:320,flexGrow:1}}><CollectionBanner title="The Phuket edit" subtitle="Old town stories and turquoise-water days" img={images.Phuket} onPress={()=>go('Phuket')}/></View></View>
  <View style={{borderRadius:25,backgroundColor:c.deep,padding:26,gap:13,overflow:'hidden'}}>
    <Tag label="COLLECT YOUR WORLD" dark/>
    <Text style={{color:'white',fontSize:29,letterSpacing:-.9,fontWeight:'900'}}>That place you saw on Instagram? {'\n'}Don't lose it.</Text>
    <Text style={{color:'#CEDFD7',fontSize:14,lineHeight:23,maxWidth:600}}>Bring discoveries from social links into WANDER, connect them to real locations, and build collections that are actually useful when you travel.</Text>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}><Button label="Open my Discovery Inbox ↗" onPress={()=>router.push('/inbox')}/><Button label="Meet the people behind the places" active={false} onPress={()=>router.push('/creators')}/></View>
  </View>
  <SectionTitle label="Stories worth following" sub="A little inspiration for the next place you save — find it on the map, then make it yours." action="Meet our contributors" onAction={()=>router.push('/creators')}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:15}}>
   {[
    {title:'The art of doing less',category:'WATER & COAST',description:'Your next favourite beach might be hiding in plain sight.',img:images.hidden,id:'silver'},
    {title:'Into the green',category:'JUNGLE & VIEWPOINTS',description:'Leave the familiar and find a view worth slowing down for.',img:images.canopy,id:'jungle'},
    {title:'A table at golden hour',category:'FOOD & DRINK',description:'The kind of evening you wish would last longer.',img:images.sunset,id:'coco'}
   ].map(story=><Pressable key={story.id} accessibilityRole="button" accessibilityLabel={'Explore story '+story.title} onPress={()=>{s.visit(story.id);router.push({pathname:'/place/[id]',params:{id:story.id}})}} style={{flex:1,flexBasis:260,minWidth:250,borderRadius:24,overflow:'hidden',backgroundColor:c.deep}}>
     <Photo source={story.img} height={350}>
      <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#081E1773',padding:21,gap:8}}>
       <Text style={{color:c.lime,fontSize:10,letterSpacing:2,fontWeight:'900'}}>{story.category}</Text>
       <Text style={{color:'white',fontSize:25,fontWeight:'900',letterSpacing:-.7,lineHeight:30}}>{story.title}</Text>
       <Text style={{color:'#E0EDE2',fontSize:13,lineHeight:20}}>{story.description}</Text>
       <Text style={{color:'white',fontSize:12,fontWeight:'900',marginTop:6}}>Explore story  ↗</Text>
      </View>
     </Photo>
    </Pressable>)}
  </View>
  <Button label="View photographers & image licences ↗" active={false} onPress={()=>router.push('/credits')}/>
  <Text style={[styles.body,{textAlign:'center',fontSize:11}]}>WANDER concept preview · Photos are sourced and credited; venue photographs are labelled separately.</Text>
 </Screen>;
}
