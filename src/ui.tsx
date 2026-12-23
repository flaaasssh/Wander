import React from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet,TextInput,ImageBackground,Image,useWindowDimensions} from 'react-native';
import {router,usePathname} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useWander} from './store';
import {Place} from './data';
import {images} from './media';

// Shared studio palette, with warm highlights against neutral charcoal surfaces.
export const c={
 green:'#F4C7A8',dark:'#F8F3EC',cream:'#17191A',muted:'#BCB8B2',
 white:'#FFFFFF',surface:'#242626',line:'#494744',lime:'#FBE1CB',sage:'#30302F',
 gold:'#E9B894',deep:'#1E2021',coral:'#E9A47D',sky:'#2B3032',sand:'#42332F',
 ink:'#231B17',scrim:'#191817A8',
};
export const styles=StyleSheet.create({
 screen:{flex:1,backgroundColor:c.cream},
 content:{paddingHorizontal:18,paddingTop:12,paddingBottom:100,gap:30,maxWidth:1240,width:'100%',alignSelf:'center'},
 title:{fontFamily:'serif',fontSize:42,fontWeight:'400',color:c.dark,letterSpacing:-1.4,lineHeight:48},
 heading:{fontFamily:'serif',fontSize:27,fontWeight:'400',color:c.dark,letterSpacing:-0.55},
 body:{fontSize:14,color:c.muted,lineHeight:23},
 column:{minWidth:0,flexShrink:1},
 card:{backgroundColor:c.surface,borderRadius:16,overflow:'hidden',borderWidth:1,borderColor:c.line},
 row:{flexDirection:'row',flexWrap:'wrap',gap:9,alignItems:'center'},
 input:{backgroundColor:c.deep,borderWidth:1,borderColor:c.line,borderRadius:10,padding:15,fontSize:15,color:c.dark,minWidth:0},
 button:{paddingVertical:12,paddingHorizontal:17,borderRadius:9,backgroundColor:c.green,alignItems:'center',justifyContent:'center',minHeight:44,maxWidth:'100%'},
 buttonText:{color:c.ink,fontWeight:'700',fontSize:13,textAlign:'center'},
 eyebrow:{fontSize:10,fontWeight:'700',letterSpacing:2,color:c.gold,textTransform:'uppercase'},
});
export function Screen({children}:{children:React.ReactNode}){const {ready,error}=useWander();const {width}=useWindowDimensions();return <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content,{paddingHorizontal:width<390?14:width<700?18:32,gap:width<700?25:36}]}>{error?<Text style={styles.body}>{error}</Text>:null}{ready?children:<Text style={styles.body}>Loading your discoveries…</Text>}</ScrollView>;}
export function Button({label,onPress,active=true,disabled=false}:{label:string;onPress:()=>void;active?:boolean;disabled?:boolean}){return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,!active&&{backgroundColor:c.sage,borderWidth:1,borderColor:c.line},disabled&&{opacity:.43},pressed&&{opacity:.78}]}><Text style={[styles.buttonText,!active&&{color:c.green}]}>{label}</Text></Pressable>;}
export function Input({value,onChangeText,placeholder}:{value:string;onChangeText:(v:string)=>void;placeholder:string}){return <TextInput accessibilityLabel={placeholder} style={styles.input} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted}/>;}
export function Photo({source,height=180,children}:{source:string;height?:number;children?:React.ReactNode}){return <ImageBackground source={{uri:source}} resizeMode="cover" style={{height,backgroundColor:c.deep,justifyContent:'flex-end'}}>{children}</ImageBackground>;}
export function BrandHeader({eyebrow='A WORLD WORTH EXPLORING'}:{eyebrow?:string}){
 const pathname=usePathname();const {width}=useWindowDimensions();const compact=width<800;
 const nav:[string,string][]=[['Discover','/discover'],['Explore','/map'],['Creators','/creators'],['Trips','/trips'],['Contribute','/contribute'],['Collab','/collab'],['Journey','/journey']];
 return <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,paddingVertical:compact?10:18,borderBottomWidth:1,borderBottomColor:c.line,minWidth:0}}>
 <Pressable accessibilityRole="button" accessibilityLabel="WANDER home" onPress={()=>router.push('/')} style={{gap:2,flexShrink:1}}><Text style={{fontSize:compact?25:31,fontWeight:'800',letterSpacing:1.2,color:c.dark}}>WANDER<Text style={{color:c.coral}}>.</Text></Text>{!compact?<Text style={[styles.eyebrow,{fontSize:9,letterSpacing:1.4}]}>{eyebrow}</Text>:null}</Pressable>
 {!compact?<View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:4,flexShrink:1}}>{nav.map(([label,path])=><Pressable key={path} accessibilityRole="button" accessibilityLabel={label} onPress={()=>router.push(path as any)} style={{paddingHorizontal:9,paddingVertical:10,borderBottomWidth:2,borderBottomColor:pathname===path?c.coral:'transparent'}}><Text style={{fontSize:13,fontWeight:pathname===path?'700':'500',color:c.dark}}>{label}</Text></Pressable>)}</View>:null}
 <Pressable accessibilityRole="button" accessibilityLabel="My Profile" onPress={()=>router.push('/mine')} style={{flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderColor:pathname==='/mine'?c.green:c.line,backgroundColor:c.surface,paddingHorizontal:12,minHeight:44,borderRadius:28}}><Ionicons name={pathname==='/mine'?'person-circle':'person-circle-outline'} size={22} color={c.green}/><Text style={{fontSize:12,fontWeight:'700',color:c.green}}>My Profile</Text></Pressable>
 </View>;
}
export function Tag({label,dark=false}:{label:string;dark?:boolean}){return <View style={{alignSelf:'flex-start',backgroundColor:dark?c.scrim:c.sage,paddingHorizontal:11,paddingVertical:6,borderRadius:6}}><Text style={{fontSize:10,fontWeight:'700',color:dark?c.lime:c.green,letterSpacing:1}}>{label}</Text></View>;}
export function SectionTitle({label,sub,action,onAction}:{label:string;sub?:string;action?:string;onAction?:()=>void}){return <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',flexWrap:'wrap',gap:10}}><View style={[styles.column,{gap:5,flexGrow:1,flexBasis:220,maxWidth:'100%'}]}><Text style={styles.heading}>{label}</Text>{sub?<Text style={styles.body}>{sub}</Text>:null}</View>{action&&onAction?<Pressable accessibilityRole="button" onPress={onAction} style={{padding:8}}><Text style={{color:c.green,fontWeight:'700',fontSize:12}}>{action}  ↗</Text></Pressable>:null}</View>;}
export function PlaceCard({p,compact=false}:{p:Place;compact?:boolean}){const s=useWander();const n=s.count(p.id);return <View style={styles.card}><Pressable accessibilityRole="button" accessibilityLabel={'Open '+p.name} onPress={()=>{s.visit(p.id);router.push({pathname:'/place/[id]',params:{id:p.id}})}}><Photo source={images[p.id]||images.thailand} height={compact?190:270}><View style={{flex:1,justifyContent:'space-between',padding:15,backgroundColor:'#19181720'}}><Tag label={p.category.toUpperCase()} dark/><View style={{alignSelf:'flex-start',backgroundColor:c.scrim,borderRadius:5,paddingHorizontal:11,paddingVertical:7}}><Text style={{color:'white',fontWeight:'800',fontSize:11}}>THAILAND · {p.destination}</Text></View></View></Photo><View style={{padding:17,gap:9}}><View style={{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8}}><Text style={[styles.heading,{fontSize:20,flex:1}]}>{p.name}</Text><Ionicons name="arrow-up-outline" size={20} color={c.green} style={{transform:[{rotate:'45deg'}]}}/></View><Text style={styles.body} numberOfLines={2}>{p.description}</Text><View style={[styles.row,{paddingTop:4,justifyContent:'space-between'}]}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Ionicons name="people-outline" color={c.green} size={16}/><Text style={{fontSize:12,color:c.green,fontWeight:'800'}}>{n} {n===1?'recommender':'recommenders'}</Text></View><Text style={{fontWeight:'700',fontSize:12,color:c.green}}>Explore place  ↗</Text></View></View></Pressable><Pressable accessibilityRole="button" accessibilityLabel={s.saved.includes(p.id)?'Remove saved place':'Save place'} onPress={()=>s.toggle('saved',p.id)} style={{position:'absolute',top:14,right:14,width:44,height:44,borderRadius:22,backgroundColor:c.lime,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:c.green}}><Ionicons name={s.saved.includes(p.id)?'bookmark':'bookmark-outline'} color={c.ink} size={21}/></Pressable></View>;}
export function CollectionBanner({title,subtitle,img,onPress}:{title:string;subtitle:string;img:string;onPress:()=>void}){return <Pressable accessibilityRole="button" onPress={onPress} style={{borderRadius:13,overflow:'hidden',backgroundColor:c.green}}><Photo source={img} height={190}><View style={{padding:19,backgroundColor:c.scrim,gap:5}}><Text style={{fontSize:21,color:'white',fontWeight:'800'}}>{title}</Text><Text style={{fontSize:13,color:'#EBF3EB'}}>{subtitle}</Text></View></Photo></Pressable>;}
