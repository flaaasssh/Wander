import React,{useState} from 'react';
import {Text,View,ScrollView} from 'react-native';
import {Redirect,router,useLocalSearchParams} from 'expo-router';
import {Screen,styles,Button,PlaceCard,BrandHeader,Tag,SectionTitle,c,Photo,Input} from '../src/ui';
import {useWander} from '../src/store';
import {people} from '../src/data';
import {images} from '../src/media';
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
 <Button label="Open your Wander journey" onPress={()=>router.push("/journey")}/>
 <Button label="Travel journal" active={false} onPress={()=>router.push({pathname:"/journey",params:{stage:"Remember"}})}/>
 <View style={styles.card}><Photo source={images.thailand} height={220}><View style={{padding:22,backgroundColor:c.scrim,gap:8}}><Text style={{color:c.lime,fontWeight:'800',letterSpacing:2}}>YOUR NEXT ADVENTURE</Text><Text style={[styles.title,{fontSize:30,lineHeight:36}]}>Make your next escape unforgettable.</Text><Button label="Explore destinations" onPress={()=>router.push('/discover')}/></View></Photo></View>
 <View style={styles.row}>{[{label:'Saved places',n:s.saved.length,t:'Saved'},{label:'Collections',n:s.collections.length,t:'Collections'},{label:'Following',n:s.following.length,t:'Following'}].map(x=><View key={x.t} style={[styles.card,styles.column,{flexGrow:1,flexBasis:95,padding:12,gap:5}]}><Text style={{fontSize:27,fontWeight:'800',color:c.green}}>{x.n}</Text><Button label={x.label} active={false} onPress={()=>T(x.t)}/></View>)}</View>
 <View style={[styles.card,{padding:18,gap:10,backgroundColor:c.deep}]}><Text style={{color:c.white,fontSize:21,fontWeight:'800'}}>Inspiration, all in one place.</Text><Text style={{color:c.lime}}>Import travel links and match them to real destinations.</Text><Button label={'Discovery inbox · '+pending+' to review'} onPress={()=>router.push('/inbox')}/></View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{['Saved','Trips','Collections','History','Following','Settings'].map(t=><Button key={t} label={t} active={tab===t} onPress={()=>t==='Trips'?router.push('/trips'):T(t)}/>)}</ScrollView>
 {tab==='Saved'||tab==='History'?<><SectionTitle label={tab==='Saved'?'Your saved discoveries':'Recently explored'} sub={tab==='History'?'Viewing history, not verified visits.':'Your personal travel shortlist.'}/>{tab==='Saved'?<View style={styles.row}>{destinations.map(d=><Button key={d} label={d} active={destination===d} onPress={()=>D(d)}/>)}</View>:null}{items.map(id=>{const p=s.places.find(x=>x.id===id);return p&&(tab==='History'||destination==='All'||p.destination===destination)?<PlaceCard key={id} p={p}/>:null})}{!items.length?<Text style={styles.body}>Nothing here yet. Discover somewhere new.</Text>:null}{tab==='History'?<Button label="Clear viewing history" active={false} onPress={s.clear}/>:<Button label="Explore map" active={false} onPress={()=>router.push('/map')}/>}</>:null}
 {tab==='Collections'?<><SectionTitle label="Your collections" sub="Organise imported discoveries into personal lists."/><Input value={name} onChangeText={N} placeholder="New collection name"/><Button label="Create collection" onPress={()=>{s.addCollection(name);N('')}}/><View style={styles.row}>{s.collections.map(x=><Button key={x.id} label={x.name} active={collection===x.id} onPress={()=>C(x.id)}/>)}</View>{collection?s.places.filter(p=>collectionPlaces.includes(p.id)&&s.saved.includes(p.id)).map(p=><PlaceCard key={p.id} p={p}/>):null}<Button label="Organise imports in inbox" active={false} onPress={()=>router.push('/inbox')}/></>:null}
 {tab==='Following'?<><SectionTitle label="Your people"/>{people.filter(p=>s.following.includes(p.id)).map(p=><View key={p.id} style={[styles.card,{padding:18,gap:8}]}><Tag label={p.role}/><Text style={styles.heading}>{p.name}</Text><Text style={styles.body}>{p.bio}</Text><Button label="View profile" onPress={()=>router.push({pathname:'/creator/[id]',params:{id:p.id}})}/><Button label="Unfollow" active={false} onPress={()=>s.toggle('following',p.id)}/></View>)}<Button label="Discover creators" onPress={()=>router.push('/creators')}/></>:null}
 {tab==='Settings'?<View style={[styles.card,{padding:20,gap:12}]}><SectionTitle label="Privacy & storage"/><Tag label={session?"SIGNED IN":"GUEST MODE"}/><Text style={styles.body}>{session?"Saved places sync with your account. Collections, browsing history and personal trips stay on this device.":"Your guest discoveries are stored on this device."}</Text><Button label={session?"Manage my account":"Create or sign into account"} onPress={()=>router.push("/collab")}/><Button label="Open Collab" active={false} onPress={()=>router.push("/collab")}/><Button label="Clear browsing history" active={false} onPress={s.clear}/></View>:null}
 </Screen>;
}
