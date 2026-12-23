import React,{useState} from 'react';
import {Text,View,ScrollView,Pressable} from 'react-native';
import {Redirect,router,useLocalSearchParams} from 'expo-router';
import {Screen,styles,Button,PlaceCard,BrandHeader,Tag,SectionTitle,c,Input} from '../src/ui';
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
 <Text style={styles.title}>My Wander.</Text>
 <View style={[styles.card,{padding:16,gap:14}]}>
 <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}><View style={{flex:1,gap:3}}><Text style={styles.heading}>{session?'Your travel space':'Make it yours'}</Text><Text style={styles.body}>{session?'Your saved places, plans and people.':'Explore as a guest or create an account.'}</Text></View><Button label={session?'Account':'Sign in'} active={false} onPress={()=>T('Settings')}/></View>
 <View style={{flexDirection:'row',gap:8}}>{[{label:'Saved places',n:s.saved.length,t:'Saved'},{label:'Collections',n:s.collections.length,t:'Collections'},{label:'Following',n:s.following.length,t:'Following'}].map(x=><Pressable key={x.t} accessibilityRole="button" accessibilityLabel={x.label} accessibilityState={{selected:tab===x.t}} onPress={()=>T(x.t)} style={{flex:1,minWidth:0,padding:10,gap:4,borderRadius:8,backgroundColor:c.deep}}><Text style={{fontSize:25,color:c.green,fontWeight:'700'}}>{x.n}</Text><Text style={{fontSize:12,color:c.dark}}>{x.label}</Text></Pressable>)}</View>
 </View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['Saved','Collections','History','Following','Settings'].map(t=><Button key={t} label={t} active={tab===t} onPress={()=>T(t)}/>)}</ScrollView>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{[
 {name:'Open your Wander journey',icon:'compass-outline',label:'Journey',go:()=>router.push('/journey')},
 {name:'Travel journal',icon:'book-outline',label:'Journal',go:()=>router.push({pathname:'/journey',params:{stage:'Remember'}})},
 {name:'Open Discovery Inbox',icon:'bookmark-outline',label:'Inbox'+(pending?' · '+pending:''),go:()=>router.push('/inbox')},
 {name:'My trips',icon:'airplane-outline',label:'Trips',go:()=>router.push('/trips')},
 {name:'Open Collab',icon:'people-outline',label:'Collab',go:()=>router.push('/collab')},
 {name:'Contribute a place',icon:'add-circle-outline',label:'Contribute',go:()=>router.push('/contribute')},
 ].map(x=><Pressable key={x.name} accessibilityRole="button" accessibilityLabel={x.name} onPress={x.go} style={{flexBasis:'30%',flexGrow:1,minWidth:0,backgroundColor:c.surface,borderColor:c.line,borderWidth:1,borderRadius:10,padding:12,gap:6,alignItems:'center',justifyContent:'center',minHeight:68}}><Ionicons name={x.icon as React.ComponentProps<typeof Ionicons>['name']} color={c.green} size={22}/><Text style={{color:c.dark,fontWeight:'600',fontSize:12,textAlign:'center'}}>{x.label}</Text></Pressable>)}</View>
 {tab==='Saved'||tab==='History'?<><SectionTitle label={tab==='Saved'?'Your saved discoveries':'Recently explored'} sub={tab==='History'?'Viewing history, not verified visits.':'Your personal travel shortlist.'}/>{tab==='Saved'?<View style={styles.row}>{destinations.map(d=><Button key={d} label={d} active={destination===d} onPress={()=>D(d)}/>)}</View>:null}{items.map(id=>{const p=s.places.find(x=>x.id===id);return p&&(tab==='History'||destination==='All'||p.destination===destination)?<PlaceCard key={id} p={p}/>:null})}{!items.length?<Text style={styles.body}>Nothing here yet. Discover somewhere new.</Text>:null}{tab==='History'?<Button label="Clear viewing history" active={false} onPress={s.clear}/>:<Button label="Explore map" active={false} onPress={()=>router.push('/map')}/>}</>:null}
 {tab==='Collections'?<><SectionTitle label="Your collections" sub="Organise imported discoveries into personal lists."/><Input value={name} onChangeText={N} placeholder="New collection name"/><Button label="Create collection" onPress={()=>{s.addCollection(name);N('')}}/><View style={styles.row}>{s.collections.map(x=><Button key={x.id} label={x.name} active={collection===x.id} onPress={()=>C(x.id)}/>)}</View>{collection?s.places.filter(p=>collectionPlaces.includes(p.id)&&s.saved.includes(p.id)).map(p=><PlaceCard key={p.id} p={p}/>):null}<Button label="Organise imports in inbox" active={false} onPress={()=>router.push('/inbox')}/></>:null}
 {tab==='Following'?<><SectionTitle label="Your people"/>{people.filter(p=>s.following.includes(p.id)).map(p=><View key={p.id} style={[styles.card,{padding:18,gap:8}]}><Tag label={p.role}/><Text style={styles.heading}>{p.name}</Text><Text style={styles.body}>{p.bio}</Text><Button label="View profile" onPress={()=>router.push({pathname:'/creator/[id]',params:{id:p.id}})}/><Button label="Unfollow" active={false} onPress={()=>s.toggle('following',p.id)}/></View>)}<Button label="Discover creators" onPress={()=>router.push('/creators')}/></>:null}
 {tab==='Settings'?<View style={[styles.card,{padding:20,gap:12}]}><SectionTitle label="Privacy & storage"/><Tag label={session?"SIGNED IN":"GUEST MODE"}/><Text style={styles.body}>{session?"Saved places sync with your account. Collections, browsing history and personal trips stay on this device.":"Your guest discoveries are stored on this device."}</Text><Button label={session?"Manage my account":"Create or sign into account"} onPress={()=>router.push("/collab")}/><Button label="Open Collab" active={false} onPress={()=>router.push("/collab")}/><Button label="Clear browsing history" active={false} onPress={s.clear}/></View>:null}
 </Screen>;
}
