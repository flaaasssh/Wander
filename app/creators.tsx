import React from 'react';
import {Text,View,Pressable} from 'react-native';
import {router} from 'expo-router';
import {people} from '../src/data';
import {Screen,styles,BrandHeader,Photo,Tag,SectionTitle,Button,c} from '../src/ui';
import {images} from '../src/media';import {useWander} from '../src/store';
export default function Creators(){const s=useWander();return <Screen><BrandHeader/>
 <View style={{borderRadius:26,overflow:'hidden'}}><Photo source={images.wander} height={290}><View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#122F2770',padding:25,gap:7}}><Tag label="THE PEOPLE BEHIND THE PLACES" dark/><Text style={{fontSize:36,color:'white',fontWeight:'900',letterSpacing:-1.2}}>Good places. Great people.</Text><Text style={{fontSize:14,color:'#E3F0E6'}}>Follow the people whose taste you trust.</Text></View></Photo></View>
 <SectionTitle label="Meet your local insiders" sub="Explore collections, original stories and personal recommendations. All accounts shown are fictional demo profiles, with landscape imagery rather than photographs of the people."/>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:17}}>{people.filter(p=>p.id!=='me').map(p=><Pressable accessibilityRole="button" accessibilityLabel={'View '+p.name} onPress={()=>router.push({pathname:'/creator/[id]',params:{id:p.id}})} key={p.id} style={[styles.card,{flexGrow:1,flexBasis:280,maxWidth:570}]}>
   <Photo source={images[p.id]} height={240}><View style={{flex:1,justifyContent:'space-between',padding:15,backgroundColor:'#122C2422'}}><Tag label={p.role.toUpperCase()} dark/><View style={{alignSelf:'flex-start',padding:10,backgroundColor:'#113A2DC0',borderRadius:10}}><Text style={{color:'white',fontWeight:'800',fontSize:12}}>VIEW PERSONAL MAP ↗</Text></View></View></Photo>
   <View style={{padding:21,gap:9}}><Text style={styles.heading}>{p.name}</Text><Text style={styles.body}>{p.bio}</Text><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingTop:9}}><Text style={{fontWeight:'800',color:c.green,fontSize:12}}>{new Set(s.recs.filter(r=>r.personId===p.id).map(r=>r.placeId)).size} PLACES</Text><Text style={{fontWeight:'800',color:c.green,fontSize:13}}>Explore profile  ↗</Text></View></View>
 </Pressable>)}</View>
 <Button label="Photo credits & licences ↗" active={false} onPress={()=>router.push('/credits')}/>
 <View style={{borderRadius:23,padding:24,backgroundColor:c.sage,gap:9}}><Text style={styles.heading}>Every creator has a world worth exploring.</Text><Text style={styles.body}>Their recommendations become searchable, mappable and saveable — without disappearing inside a social feed.</Text><Button label="See the world map" onPress={()=>router.push('/map')}/></View>
 </Screen>}
