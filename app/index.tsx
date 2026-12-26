import React from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import {router} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {BrandHeader, Photo, Screen, SectionTitle, TextAction, c, styles} from '../src/ui';
import {images} from '../src/media';
import WorldPortal from '../src/WorldPortal';

const secondary=[
 {title:'Explore map',description:'See recommendations by location',route:'/map',icon:'map-outline'},
 {title:'Creators',description:'Find people whose taste you trust',route:'/creators',icon:'people-outline'},
 {title:'My Wander',description:'Saved places and collections',route:'/mine',icon:'bookmark-outline'},
 {title:'Discovery Inbox',description:'Bring in a find from Instagram or TikTok',route:'/inbox',icon:'link-outline'},
 {title:'Collab',description:'Plan with your travel crew',route:'/collab',icon:'person-add-outline'},
 {title:'Contribute',description:'Recommend a place you know',route:'/contribute',icon:'add-circle-outline'},
] as const;
export default function Home(){
 const {width}=useWindowDimensions();const compact=width<630;
 return <Screen>
  <BrandHeader/>
  <WorldPortal/>
  <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:12}}><TextAction label="Save from Instagram or TikTok" icon="logo-instagram" onPress={()=>router.push('/inbox')}/></View>
  <View style={[styles.section,{gap:10,paddingBottom:8}]}>
   <Text style={[styles.title,{fontSize:compact?38:54,lineHeight:compact?43:60}]}>Your Wander journey</Text>
   <Text style={[styles.body,{maxWidth:520,fontSize:16}]}>From the first daydream to the places you bring home.</Text>
   <TextAction label="Open Wander journey" onPress={()=>router.push('/journey')}/>
  </View>
  <View style={{gap:24}}>
   <SectionTitle label="Explore Wander"/>
   <View style={{flexDirection:compact?'column':'row',alignItems:'stretch',gap:compact?28:32}}>
    {[
      {title:'Discover',description:'Find somewhere worth going.',route:'/discover',photo:images.coast},
      {title:'My trips',description:'Make a plan for somewhere new.',route:'/trips',photo:images.suitcase}
    ].map(section=><Pressable key={section.route} accessibilityRole="button" accessibilityLabel={'Open '+section.title} onPress={()=>router.push(section.route as '/discover'|'/trips')} style={({pressed})=>({flex:compact?undefined:1,minWidth:0,gap:12,opacity:pressed?.75:1})}>
     <View style={{borderRadius:4,overflow:'hidden'}}><Photo source={section.photo} height={compact?180:300}/></View>
     <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><View style={{flex:1,gap:3}}><Text style={styles.heading}>{section.title}</Text><Text style={styles.body}>{section.description}</Text></View><Ionicons name="arrow-forward-outline" size={23} color={c.green}/></View>
    </Pressable>)}
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap',columnGap:32}}>
    {secondary.map(s=><Pressable key={s.route} accessibilityRole="button" accessibilityLabel={'Open '+s.title} onPress={()=>router.push(s.route)} style={({pressed})=>({width:compact?'100%':undefined,flexBasis:compact?undefined:'45%',flexGrow:1,borderTopWidth:1,borderTopColor:c.line,paddingVertical:17,gap:14,flexDirection:'row',alignItems:'center',opacity:pressed?.7:1})}><Ionicons name={s.icon} color={c.green} size={23}/><View style={{flex:1,gap:3}}><Text style={{fontSize:17,color:c.dark,fontWeight:'600'}}>{s.title}</Text><Text style={styles.body}>{s.description}</Text></View><Ionicons name="chevron-forward" color={c.muted} size={19}/></Pressable>)}
   </View>
  </View>
 </Screen>;
}
