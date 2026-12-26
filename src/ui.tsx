import React from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet,TextInput,ImageBackground,Image,useWindowDimensions} from 'react-native';
import {router,usePathname} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useWander} from './store';
import {Place} from './data';
import {images} from './media';
import {isPrivatePlace} from './discovery';

// Shared studio palette, with warm highlights against neutral charcoal surfaces.
export const c={
 green:'#F4C7A8',dark:'#F8F3EC',cream:'#17191A',muted:'#D7D1C9',
 white:'#FFFFFF',surface:'#242626',line:'#494744',lime:'#FBE1CB',sage:'#30302F',
 gold:'#E9B894',deep:'#1E2021',coral:'#E9A47D',sky:'#2B3032',sand:'#42332F',
 ink:'#231B17',scrim:'#191817D9',
};
export const styles=StyleSheet.create({
 screen:{flex:1,backgroundColor:c.cream},
 content:{paddingHorizontal:18,paddingTop:12,paddingBottom:100,gap:30,maxWidth:1240,width:'100%',alignSelf:'center'},
 title:{fontFamily:'serif',fontSize:44,fontWeight:'400',color:c.dark,letterSpacing:-1.8,lineHeight:50},
 heading:{fontFamily:'serif',fontSize:28,fontWeight:'400',color:c.dark,letterSpacing:-0.65,lineHeight:34},
 body:{fontSize:16,color:c.muted,lineHeight:25},
 column:{minWidth:0,flexShrink:1},
 card:{backgroundColor:'transparent',borderRadius:0,overflow:'hidden'},
 section:{borderTopWidth:1,borderTopColor:c.line,paddingTop:22,gap:14},
 rule:{height:1,backgroundColor:c.line},
 row:{flexDirection:'row',flexWrap:'wrap',gap:9,alignItems:'center'},
 input:{backgroundColor:'transparent',borderBottomWidth:1,borderBottomColor:c.line,paddingVertical:14,paddingHorizontal:3,fontSize:16,color:c.dark,minWidth:0,minHeight:48},
 button:{paddingVertical:13,paddingHorizontal:20,borderRadius:24,backgroundColor:c.green,alignItems:'center',justifyContent:'center',minHeight:48,maxWidth:'100%',alignSelf:'flex-start'},
 buttonText:{color:c.ink,fontWeight:'700',fontSize:15,lineHeight:21,textAlign:'center'},
 eyebrow:{fontSize:12,fontWeight:'700',letterSpacing:1.4,color:c.gold,textTransform:'uppercase'},
});
export function Screen({children}:{children:React.ReactNode}){const {ready,error}=useWander();const {width}=useWindowDimensions();return <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content,{paddingHorizontal:width<390?14:width<700?18:32,gap:width<700?25:36}]}>{error?<Text style={styles.body}>{error}</Text>:null}{ready?children:<Text style={styles.body}>Loading your discoveries…</Text>}</ScrollView>;}
export function Button({label,onPress,active=true,disabled=false}:{label:string;onPress:()=>void;active?:boolean;disabled?:boolean}){return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,!active&&{backgroundColor:'transparent',paddingHorizontal:10},disabled&&{opacity:.43},pressed&&{opacity:.78}]}><Text style={[styles.buttonText,!active&&{color:c.green,textDecorationLine:'underline',textDecorationColor:c.line}]}>{label}</Text></Pressable>;}
export function Input({value,onChangeText,placeholder,search=false}:{value:string;onChangeText:(v:string)=>void;placeholder:string;search?:boolean}){return <View style={search?{flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:c.green,paddingHorizontal:3}:undefined}>{search?<Ionicons name="search-outline" size={23} color={c.green}/>:null}<TextInput accessibilityLabel={placeholder} style={[styles.input,search&&{flex:1,borderBottomWidth:0}]} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted}/></View>;}
export function TextAction({label,onPress,icon='arrow-forward-outline',disabled=false}:{label:string;onPress:()=>void;icon?:React.ComponentProps<typeof Ionicons>['name'];disabled?:boolean}){return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:7,minHeight:44,alignSelf:'flex-start',opacity:disabled?.4:pressed?.65:1,maxWidth:'100%'})}><Text style={{fontSize:15,lineHeight:21,color:c.green,fontWeight:'700',flexShrink:1}}>{label}</Text><Ionicons name={icon} size={17} color={c.green}/></Pressable>}
export function FilterRail({items,value,onChange,label,wrap=false}:{items:string[];value:string;onChange:(value:string)=>void;label?:string;wrap?:boolean}){
 const buttons=items.map(x=><Pressable key={x} accessibilityRole="button" accessibilityLabel={x} accessibilityState={{selected:x===value}} onPress={()=>onChange(x)} style={{borderBottomWidth:2,borderBottomColor:x===value?c.green:'transparent',paddingVertical:13,minHeight:48}}><Text style={{fontSize:15,fontWeight:x===value?'700':'500',color:x===value?c.dark:c.muted}}>{x}</Text></Pressable>);
 return wrap?<View accessibilityLabel={label} style={{flexDirection:'row',flexWrap:'wrap',columnGap:18,rowGap:0,borderBottomWidth:1,borderBottomColor:c.line}}>{buttons}</View>:<ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} contentContainerStyle={{gap:22,alignItems:'center',paddingRight:6}} style={{borderBottomWidth:1,borderBottomColor:c.line}}>{buttons}</ScrollView>;
}

export function Photo({source,height=180,children}:{source:string;height?:number;children?:React.ReactNode}){return <ImageBackground source={{uri:source}} resizeMode="cover" style={{height,backgroundColor:c.deep,justifyContent:'flex-end'}}>{children}</ImageBackground>;}
export function BrandHeader({eyebrow='A WORLD WORTH EXPLORING'}:{eyebrow?:string}){
 const pathname=usePathname();const {width}=useWindowDimensions();const compact=width<800;
 const nav:[string,string][]=[['Discover','/discover'],['Explore','/map'],['Creators','/creators'],['Trips','/trips'],['Contribute','/contribute'],['Collab','/collab'],['Journey','/journey']];
 return <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,paddingVertical:compact?10:18,borderBottomWidth:1,borderBottomColor:c.line,minWidth:0}}>
 <Pressable accessibilityRole="button" accessibilityLabel="WANDER home" onPress={()=>router.push('/')} style={{gap:2,flexShrink:1}}><Text style={{fontSize:compact?25:31,fontWeight:'800',letterSpacing:1.2,color:c.dark}}>WANDER<Text style={{color:c.coral}}>.</Text></Text>{!compact?<Text style={[styles.eyebrow,{fontSize:11,letterSpacing:1.4}]}>{eyebrow}</Text>:null}</Pressable>
 {!compact?<View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:4,flexShrink:1}}>{nav.map(([label,path])=><Pressable key={path} accessibilityRole="button" accessibilityLabel={label} onPress={()=>router.push(path as any)} style={{paddingHorizontal:9,paddingVertical:10,borderBottomWidth:2,borderBottomColor:pathname===path?c.coral:'transparent'}}><Text style={{fontSize:13,fontWeight:pathname===path?'700':'500',color:c.dark}}>{label}</Text></Pressable>)}</View>:null}
 <Pressable accessibilityRole="button" accessibilityLabel="My Profile" onPress={()=>router.push('/mine')} style={{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:4,minHeight:44}}><Ionicons name={pathname==='/mine'?'person-circle':'person-circle-outline'} size={22} color={c.green}/><Text style={{fontSize:14,fontWeight:'700',color:c.green}}>My Profile</Text></Pressable>
 </View>;
}
export function Tag({label,dark=false}:{label:string;dark?:boolean}){return <View style={{alignSelf:'flex-start',backgroundColor:dark?c.scrim:'transparent',paddingHorizontal:dark?9:0,paddingVertical:4,borderRadius:dark?2:0}}><Text style={{fontSize:13,fontWeight:'700',color:dark?c.lime:c.green,letterSpacing:1}}>{label}</Text></View>;}
export function SectionTitle({label,sub,action,onAction}:{label:string;sub?:string;action?:string;onAction?:()=>void}){return <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',flexWrap:'wrap',gap:10}}><View style={[styles.column,{gap:5,flexGrow:1,flexBasis:220,maxWidth:'100%'}]}><Text style={styles.heading}>{label}</Text>{sub?<Text style={styles.body}>{sub}</Text>:null}</View>{action&&onAction?<Pressable accessibilityRole="button" onPress={onAction} style={{padding:8,minHeight:44,justifyContent:'center'}}><Text style={{color:c.green,fontWeight:'700',fontSize:15}}>{action}  ↗</Text></Pressable>:null}</View>;}
export function PlaceCard({p,compact=false}:{p:Place;compact?:boolean}){
 const s=useWander();const {width}=useWindowDimensions();const n=s.count(p.id);const saved=s.saved.includes(p.id);
 return <View style={{position:'relative',borderBottomWidth:1,borderBottomColor:c.line,paddingBottom:16}}>
  <Pressable accessibilityRole="button" accessibilityLabel={'Open '+p.name} onPress={()=>{s.visit(p.id);router.push({pathname:'/place/[id]',params:{id:p.id}})}} style={{flexDirection:compact?'row':'column',gap:compact?12:12,alignItems:compact?'center':'stretch',minWidth:0}}>
   <View style={{width:compact?(width<420?86:110):undefined,borderRadius:4,overflow:'hidden',backgroundColor:c.deep}}>{isPrivatePlace(p)?<View style={{height:compact?112:245,backgroundColor:c.surface,alignItems:'center',justifyContent:'center'}}><Ionicons name="location-outline" size={compact?29:45} color={c.green}/></View>:<Photo source={images[p.id]||images.thailand} height={compact?112:245}/>}</View>
   <View style={{flex:compact?1:undefined,minWidth:0,gap:5,paddingRight:0}}>
    <Text style={[styles.eyebrow,{letterSpacing:1.1}]}>{p.destination} · {p.category}</Text>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={[styles.heading,{fontSize:compact?21:25,lineHeight:compact?26:30,flex:1}]}>{p.name}</Text>{!compact?<Ionicons name="arrow-up-outline" size={19} color={c.green} style={{transform:[{rotate:'45deg'}]}}/>:null}</View>
    <Text style={styles.body} numberOfLines={compact?3:2}>{p.description}</Text>
    <Text style={{fontSize:14,color:c.green,fontWeight:'600'}}>{isPrivatePlace(p)?'Private pin':n+(n===1?' recommender':' recommenders')}</Text>
   </View>
  </Pressable>
  <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove saved place':'Save place'} onPress={()=>s.toggle('saved',p.id)} style={{position:'absolute',top:compact?8:12,left:compact?4:undefined,right:compact?undefined:12,width:44,height:44,borderRadius:22,backgroundColor:c.lime,alignItems:'center',justifyContent:'center'}}><Ionicons name={saved?'bookmark':'bookmark-outline'} color={c.ink} size={21}/></Pressable>
 </View>;
}
export function CollectionBanner({title,subtitle,img,onPress}:{title:string;subtitle:string;img:string;onPress:()=>void}){return <Pressable accessibilityRole="button" onPress={onPress} style={{borderRadius:13,overflow:'hidden',backgroundColor:c.green}}><Photo source={img} height={190}><View style={{padding:19,backgroundColor:c.scrim,gap:5}}><Text style={{fontSize:21,color:'white',fontWeight:'800'}}>{title}</Text><Text style={{fontSize:13,color:'#EBF3EB'}}>{subtitle}</Text></View></Photo></Pressable>;}
