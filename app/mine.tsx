import React,{useState} from 'react';
import {Text,View,ScrollView,Pressable} from 'react-native';
import {Redirect,router,useLocalSearchParams} from 'expo-router';
import {Screen,styles,Button,PlaceCard,BrandHeader,Tag,SectionTitle,c,Input,FilterRail,TextAction} from '../src/ui';
import {useWander} from '../src/store';
import {people} from '../src/data';
import {Ionicons} from '@expo/vector-icons';
import {useCloud} from '../src/cloud';
export default function Mine(){
 const s=useWander();const {session}=useCloud();const {tab:legacyTab}=useLocalSearchParams<{tab?:string}>();const [tab,T]=useState('Saved');const [name,N]=useState('');
 const [collection,C]=useState('');const [destination,D]=useState('All');
 const items=tab==='History'?s.history:s.saved;
 const saved=s.places.filter(p=>s.saved.includes(p.id));
 const pending=s.inbox.filter(i=>i.status!=='saved').length;
 const destinations=['All',...new Set(saved.map(p=>p.destination))];
 const collectionPlaces=s.inbox.filter(i=>i.status==='saved'&&i.collectionIds.includes(collection)).map(i=>i.placeId);
 if(legacyTab==='Trips')return <Redirect href='/trips'/>;
 return <Screen><BrandHeader eyebrow="YOUR WORLD, YOUR WAY"/>
 <View style={{flexDirection:'row',alignItems:'center',gap:17}}>
  <View style={{width:74,height:74,borderRadius:37,backgroundColor:c.sage,alignItems:'center',justifyContent:'center'}}><Ionicons name="person-outline" size={34} color={c.green}/></View>
  <View style={{flex:1,gap:4}}><Text style={styles.title}>My Wander.</Text><Text style={styles.body}>{session?'Your private travel space':'Guest profile'}</Text><TextAction label={session?'Account':'Sign in'} onPress={()=>T('Settings')} icon="chevron-forward"/></View>
 </View>
 <View style={{flexDirection:'row',justifyContent:'space-between',gap:12,paddingBottom:18,borderBottomWidth:1,borderBottomColor:c.line}}>{[{label:'Saved places',n:s.saved.length,t:'Saved'},{label:'Collections',n:s.collections.length,t:'Collections'},{label:'Following',n:s.following.length,t:'Following'}].map(x=><Pressable key={x.t} accessibilityRole="button" accessibilityLabel={x.label} accessibilityState={{selected:tab===x.t}} onPress={()=>T(x.t)} style={{flex:1,minWidth:0,gap:3,minHeight:48}}><Text style={{fontFamily:'serif',fontSize:33,color:c.dark}}>{x.n}</Text><Text style={{fontSize:12,color:c.muted}}>{x.label}</Text></Pressable>)}</View>
 <FilterRail items={['Saved','Collections','History','Following','Settings']} value={tab} onChange={T} label="Profile sections"/>
 <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10}}><View style={{flex:1}}><Text style={{fontSize:16,fontWeight:'600',color:c.dark}}>Discovery Inbox</Text><Text style={styles.body}>{pending?pending+' links to review':'All your social finds'}</Text></View><TextAction label="Open Discovery Inbox" icon="bookmark-outline" onPress={()=>router.push('/inbox')}/></View>
 {tab==='Saved'||tab==='History'?<><SectionTitle label={tab==='Saved'?'Your saved discoveries':'Recently explored'} sub={tab==='History'?'Viewing history, not verified visits.':'Your personal travel shortlist.'}/>{tab==='Saved'?<FilterRail items={destinations} value={destination} onChange={D} label="Saved destinations"/>:null}{items.map(id=>{const p=s.places.find(x=>x.id===id);return p&&(tab==='History'||destination==='All'||p.destination===destination)?<PlaceCard key={id} p={p} compact/>:null})}{!items.length?<Text style={styles.body}>Nothing here yet. Discover somewhere new.</Text>:null}{tab==='History'?<Button label="Clear viewing history" active={false} onPress={s.clear}/>:<Button label="Explore map" active={false} onPress={()=>router.push('/map')}/>}</>:null}
 {tab==='Collections'?<><SectionTitle label="Your collections" sub="Organise imported discoveries into personal lists."/><Input value={name} onChangeText={N} placeholder="New collection name"/><Button label="Create collection" onPress={()=>{s.addCollection(name);N('')}}/><View style={styles.row}>{s.collections.map(x=><Button key={x.id} label={x.name} active={collection===x.id} onPress={()=>C(x.id)}/>)}</View>{collection?s.places.filter(p=>collectionPlaces.includes(p.id)&&s.saved.includes(p.id)).map(p=><PlaceCard key={p.id} p={p} compact/>):null}<Button label="Organise imports in inbox" active={false} onPress={()=>router.push('/inbox')}/></>:null}
 {tab==='Following'?<><SectionTitle label="Your people"/>{people.filter(p=>s.following.includes(p.id)).map(p=><View key={p.id} style={styles.section}><Tag label={p.role}/><Text style={styles.heading}>{p.name}</Text><Text style={styles.body}>{p.bio}</Text><Button label="View profile" onPress={()=>router.push({pathname:'/creator/[id]',params:{id:p.id}})}/><Button label="Unfollow" active={false} onPress={()=>s.toggle('following',p.id)}/></View>)}<Button label="Discover creators" onPress={()=>router.push('/creators')}/></>:null}
 {tab==='Settings'?<View style={styles.section}><SectionTitle label="Privacy & storage"/><Tag label={session?"SIGNED IN":"GUEST MODE"}/><Text style={styles.body}>{session?"Saved places sync with your account. Collections, browsing history and personal trips stay on this device.":"Your guest discoveries are stored on this device."}</Text><Button label={session?"Manage my account":"Create or sign into account"} onPress={()=>router.push("/collab")}/><Button label="Open Collab" active={false} onPress={()=>router.push("/collab")}/><Button label="Clear browsing history" active={false} onPress={s.clear}/></View>:null}
 <SectionTitle label="Your travel space"/>
 <View style={{gap:0}}>
 {[
 {name:'Open your Wander journey',icon:'compass-outline',label:'Your Journey',sub:'Plan, travel and remember',go:()=>router.push('/journey')},
 {name:'Travel journal',icon:'book-outline',label:'Travel journal',sub:'Places you actually visited',go:()=>router.push({pathname:'/journey',params:{stage:'Remember'}})},
 {name:'My trips',icon:'airplane-outline',label:'Trips',sub:'Your plans and bookings',go:()=>router.push('/trips')},
 {name:'Open Collab',icon:'people-outline',label:'Collab',sub:'Plan together',go:()=>router.push('/collab')},
 {name:'Contribute a place',icon:'add-circle-outline',label:'Contribute',sub:'Recommend a place',go:()=>router.push('/contribute')},
 ].map(x=><Pressable key={x.name} accessibilityRole="button" accessibilityLabel={x.name} onPress={x.go} style={{flexDirection:'row',alignItems:'center',minHeight:52,paddingVertical:8,gap:12,borderBottomWidth:1,borderBottomColor:c.line}}><Ionicons name={x.icon as React.ComponentProps<typeof Ionicons>['name']} color={c.green} size={21}/><View style={{flex:1,minWidth:0}}><Text style={{color:c.dark,fontWeight:'600',fontSize:14}}>{x.label}</Text><Text style={{color:c.muted,fontSize:12,lineHeight:18}}>{x.sub}</Text></View><Ionicons name="chevron-forward" size={17} color={c.muted}/></Pressable>)}
 </View>
 </Screen>;
}
