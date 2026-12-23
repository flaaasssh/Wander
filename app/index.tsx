import React from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import {router} from 'expo-router';
import {BrandHeader, Photo, Screen, SectionTitle, c, styles} from '../src/ui';
import {images} from '../src/media';
import WorldPortal from '../src/WorldPortal';

const sections = [
 {title:'Discover', description:'Find places worth saving', route:'/discover', photo:images.coast},
 {title:'Explore map', description:'See recommendations by location', route:'/map', photo:images.thailand},
 {title:'Creators', description:'Find people whose taste you trust', route:'/creators', photo:images.creator},
 {title:'My trips', description:'Turn saved places into an itinerary', route:'/trips', photo:images.suitcase},
 {title:'My Wander', description:'Revisit your saved places and collections', route:'/mine', photo:images.wander},
 {title:'Discovery Inbox', description:'Bring in a find from Instagram or TikTok', route:'/inbox', photo:images.sunset},
 {title:'Collab', description:'Plan a trip with your travel crew', route:'/collab', photo:images.forest},
 {title:'Contribute', description:'Recommend a place you know', route:'/contribute', photo:images.canopy},
] as const;

export default function Home(){
 const {width}=useWindowDimensions();
 const compact=width<630;
 return <Screen>
  <BrandHeader/>
  <WorldPortal/>
  <View style={[styles.card,{padding:20,gap:10}]}><SectionTitle label="Your Wander journey" sub="Discover, save, plan, travel and remember — all in one place."/><Pressable accessibilityRole="button" accessibilityLabel="Open Wander journey" onPress={()=>router.push("/journey")} style={styles.button}><Text style={styles.buttonText}>Continue your journey</Text></Pressable></View>
  <View style={{gap:16}}>
   <SectionTitle label="Explore Wander"/>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
    {sections.map(section=><Pressable key={section.route} accessibilityRole="button"
     accessibilityLabel={`Open ${section.title}`} onPress={()=>router.push(section.route)}
     style={({pressed})=>({flexBasis:compact?'100%':width<960?'45%':'30%',flexGrow:1,minWidth:0,borderRadius:12,overflow:'hidden',opacity:pressed?.82:1})}>
     <Photo source={section.photo} height={compact?145:180}>
      <View style={{flex:1,justifyContent:'flex-end',gap:4,padding:18,backgroundColor:c.scrim}}>
       <Text style={[styles.heading,{color:c.white}]}>{section.title}</Text>
       <Text style={{color:'#f1f6f8',fontSize:13,lineHeight:18}}>{section.description}</Text>
      </View>
     </Photo>
    </Pressable>)}
   </View>
  </View>
 </Screen>;
}
