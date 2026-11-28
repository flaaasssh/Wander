import React from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet,TextInput,ImageBackground,Image} from 'react-native';
import {router} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useWander} from './store';
import {Place} from './data';
import {images} from './media';

export const c={green:'#14392F',dark:'#11271F',cream:'#F7F5EF',muted:'#718177',white:'#FFFFFF',line:'#E3E8DE',lime:'#DDF2A7',sage:'#E8EDE3',gold:'#C5A46B'};
export const styles=StyleSheet.create({
 screen:{flex:1,backgroundColor:c.cream},
 content:{padding:20,paddingBottom:42,gap:17,maxWidth:1100,width:'100%',alignSelf:'center'},
 title:{fontSize:32,fontWeight:'800',color:c.dark,letterSpacing:-1.2},
 heading:{fontSize:21,fontWeight:'800',color:c.dark,letterSpacing:-0.5},
 body:{fontSize:14,color:c.muted,lineHeight:21},
 card:{backgroundColor:c.white,borderRadius:20,overflow:'hidden',borderWidth:1,borderColor:c.line},
 row:{flexDirection:'row',flexWrap:'wrap',gap:9,alignItems:'center'},
 input:{backgroundColor:c.white,borderWidth:1,borderColor:c.line,borderRadius:13,padding:15,fontSize:15,color:c.dark},
 button:{paddingVertical:12,paddingHorizontal:16,borderRadius:12,backgroundColor:c.green,alignItems:'center',justifyContent:'center'},
 buttonText:{color:c.white,fontWeight:'700',fontSize:13},
 eyebrow:{fontSize:11,fontWeight:'800',letterSpacing:2,color:c.muted,textTransform:'uppercase'},
});
export function Screen({children}:{children:React.ReactNode}){const {ready,error}=useWander();return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>{error?<Text style={styles.body}>{error}</Text>:null}{ready?children:<Text style={styles.body}>Loading your discoveries…</Text>}</ScrollView>;}
export function Button({label,onPress,active=true}:{label:string;onPress:()=>void;active?:boolean}){return <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button,!active&&{backgroundColor:c.sage}]}><Text style={[styles.buttonText,!active&&{color:c.green}]}>{label}</Text></Pressable>;}
export function Input({value,onChangeText,placeholder}:{value:string;onChangeText:(v:string)=>void;placeholder:string}){return <TextInput accessibilityLabel={placeholder} style={styles.input} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted}/>;}
export function Photo({source,height=180,children}:{source:string;height?:number;children?:React.ReactNode}){return <ImageBackground source={{uri:source}} resizeMode="cover" style={{height,backgroundColor:'#52776D',justifyContent:'flex-end'}}>{children}</ImageBackground>;}
export function BrandHeader({eyebrow='A BETTER WAY TO EXPLORE'}:{eyebrow?:string}){return <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingTop:6,paddingBottom:5}}><View><Text style={{fontSize:25,fontWeight:'900',letterSpacing:1.5,color:c.green}}>WANDER<Text style={{color:'#A5BE74'}}>.</Text></Text><Text style={[styles.eyebrow,{fontSize:9}]}>{eyebrow}</Text></View><View style={{backgroundColor:c.sage,padding:10,borderRadius:30}}><Ionicons name="globe-outline" size={20} color={c.green}/></View></View>;}
export function Tag({label,dark=false}:{label:string;dark?:boolean}){return <View style={{alignSelf:'flex-start',backgroundColor:dark?'#183F31':c.sage,paddingHorizontal:11,paddingVertical:6,borderRadius:30}}><Text style={{fontSize:10,fontWeight:'800',color:dark?c.lime:c.green,letterSpacing:.5}}>{label}</Text></View>;}
export function SectionTitle({label,sub}:{label:string;sub?:string}){return <View style={{gap:4}}><Text style={styles.heading}>{label}</Text>{sub?<Text style={styles.body}>{sub}</Text>:null}</View>;}
export function PlaceCard({p,compact=false}:{p:Place;compact?:boolean}){const s=useWander();const n=s.count(p.id);return <View style={styles.card}><Pressable accessibilityRole="button" accessibilityLabel={'Open '+p.name} onPress={()=>{s.visit(p.id);router.push({pathname:'/place/[id]',params:{id:p.id}})}}><Photo source={images[p.id]||images.thailand} height={compact?130:188}><View style={{padding:12,alignSelf:'flex-start'}}><Tag label={p.category} dark/></View></Photo><View style={{padding:16,gap:7}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={[styles.heading,{fontSize:19,flex:1}]}>{p.name}</Text><Ionicons name="arrow-up-outline" size={18} color={c.green} style={{transform:[{rotate:'45deg'}]}}/></View><Text style={styles.body}>{p.destination} · {p.description}</Text><View style={[styles.row,{paddingTop:4}]}><Ionicons name="people-outline" color={c.green} size={16}/><Text style={{fontSize:12,color:c.green,fontWeight:'800'}}>{n} independent {n===1?'recommendation':'recommendations'}</Text></View></View></Pressable><Pressable accessibilityRole="button" accessibilityLabel={s.saved.includes(p.id)?'Remove saved place':'Save place'} onPress={()=>s.toggle('saved',p.id)} style={{position:'absolute',top:12,right:12,width:37,height:37,borderRadius:22,backgroundColor:'#F7F5EF',alignItems:'center',justifyContent:'center'}}><Ionicons name={s.saved.includes(p.id)?'bookmark':'bookmark-outline'} color={c.green} size={19}/></Pressable></View>;}
export function CollectionBanner({title,subtitle,img,onPress}:{title:string;subtitle:string;img:string;onPress:()=>void}){return <Pressable accessibilityRole="button" onPress={onPress} style={{borderRadius:21,overflow:'hidden',backgroundColor:c.green}}><Photo source={img} height={190}><View style={{padding:19,backgroundColor:'#11271F88',gap:5}}><Text style={{fontSize:21,color:'white',fontWeight:'800'}}>{title}</Text><Text style={{fontSize:13,color:'#EBF3EB'}}>{subtitle}</Text></View></Photo></Pressable>;}
