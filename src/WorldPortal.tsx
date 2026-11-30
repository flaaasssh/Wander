import React,{useEffect,useRef,useState} from 'react';
import {Animated,AccessibilityInfo,Image,Pressable,Text,View,useWindowDimensions} from 'react-native';
import {router} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {c} from './ui';

// Native equivalent of the web world portal. A physical iOS/Android build
// should be tested before shipping; native globe uses an illustrated Earth disc.
const earth='https://solarsystem.nasa.gov/system/downloadable_items/1101_1-bluemarble_west.jpg';
const links=[
 {title:'Explore map',sub:'Find your next somewhere',icon:'map-outline' as const,route:'/map'},
 {title:'Creators',sub:'Follow a local point of view',icon:'people-outline' as const,route:'/creators'},
 {title:'Save a find',sub:'Keep everything inspiring',icon:'bookmark-outline' as const,route:'/inbox'},
 {title:'My trips',sub:'Turn discoveries into plans',icon:'airplane-outline' as const,route:'/trips'},
];
export default function WorldPortal(){
 const {width}=useWindowDimensions();const [reduced,setReduced]=useState(false);
 const spin=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  let mounted=true;
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(mounted)setReduced(v)}).catch(()=>{});
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);
  return()=>{mounted=false;sub.remove();};
 },[]);
 useEffect(()=>{
  spin.stopAnimation();spin.setValue(0);
  if(reduced)return;
  const loop=Animated.loop(Animated.timing(spin,{toValue:1,duration:30000,useNativeDriver:true}));
  loop.start();return()=>loop.stop();
 },[reduced,spin]);
 const size=Math.min(width-95,310);
 return <View style={{backgroundColor:'#0B1E2C',paddingHorizontal:22,paddingTop:42,paddingBottom:28,borderRadius:12,gap:17,overflow:'hidden'}}>
  <Text style={{fontSize:10,color:'#E7BA99',fontWeight:'700',letterSpacing:2.1}}>THE WORLD IS WAITING · WANDER</Text>
  <Text style={{fontSize:width<390?42:50,lineHeight:width<390?48:56,letterSpacing:-1.7,fontFamily:'serif',color:'#F7F5EF'}}>Go somewhere.\n<Text style={{color:'#EDB799',fontStyle:'italic'}}>Feel everything.</Text></Text>
  <Text style={{fontSize:14,lineHeight:23,color:'#C9D9DD'}}>The places you dream about. The people who know them. Your next unforgettable journey starts here.</Text>
  <Pressable accessibilityRole="button" accessibilityLabel="Explore the interactive map" onPress={()=>router.push('/map')} style={{backgroundColor:'#F1D9BF',paddingVertical:15,paddingHorizontal:22,alignSelf:'flex-start',borderRadius:5,minHeight:48}}><Text style={{color:'#142B35',fontSize:13,fontWeight:'700'}}>Explore the world  ↗</Text></Pressable>
  <View style={{height:size+28,alignItems:'center',justifyContent:'center',alignSelf:'center',width:'100%'}}>
   <View style={{width:size+22,height:size+22,borderWidth:1,borderColor:'#9CCBD333',borderRadius:(size+22)/2,alignItems:'center',justifyContent:'center'}}>
    <Animated.View style={{width:size,height:size,borderRadius:size/2,overflow:'hidden',shadowColor:'#74B8CF',shadowOpacity:.45,shadowRadius:25,transform:[{perspective:900},{rotateY:spin.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})}]}}>
     <Image source={{uri:earth}} resizeMode="cover" style={{height:size,width:size,borderRadius:size/2}}/>
     <View pointerEvents="none" style={{position:'absolute',top:0,right:0,bottom:0,width:size*.3,backgroundColor:'#081A2C55',borderTopRightRadius:size/2,borderBottomRightRadius:size/2}}/>
    </Animated.View>
   </View>
  </View>
  <Text style={{fontSize:10,letterSpacing:1.5,color:'#94ADB8',textAlign:'center'}}>EARTH · NASA BLUE MARBLE</Text>
  <View style={{gap:9}}>
  {links.map((s,i)=><Pressable key={s.title} accessibilityRole="button" accessibilityLabel={s.title} onPress={()=>router.push(s.route as any)} style={{borderColor:'#FFFFFF35',borderWidth:1,borderRadius:7,paddingVertical:14,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#FFFFFF0A'}}>
    <Text style={{fontSize:11,color:'#E6BB9B'}}>{String(i+1).padStart(2,'0')}</Text><Ionicons name={s.icon} size={21} color="#F1D9BF"/><View style={{flex:1,gap:3}}><Text style={{color:'white',fontSize:15,fontWeight:'600'}}>{s.title}</Text><Text style={{color:'#A8BDC5',fontSize:11}}>{s.sub}</Text></View><Ionicons name="arrow-forward" color="#F1D9BF" size={18}/>
   </Pressable>)}
  </View>
  <Pressable accessibilityRole="button" onPress={()=>router.push('/discover')} style={{alignSelf:'flex-start',paddingVertical:12}}>
   <Text style={{color:'#F1D9BF',fontWeight:'700'}}>Continue to Discover ↗</Text>
  </Pressable>
 </View>;
}
