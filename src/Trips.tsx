import React,{useEffect,useState} from 'react';
import {Linking,Text,View} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {useWander} from './store';
import {useCloud} from './cloud';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Button,Input,SectionTitle,Tag,styles,c} from './ui';
import {Trip,TripIdea,tripStorageKey,validDate as date} from './journey';
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2);
const blank={name:'',start:'',end:'',cost:'',deadline:''};
export function Trips(){const {session}=useCloud();return <PersonalTrips key={session?.user.id??"guest"} storageKey={tripStorageKey(session?.user.id)}/>;}
function PersonalTrips({storageKey:key}:{storageKey:string}){
 const {discovery,place:placeParam,trip:tripParam}=useLocalSearchParams<{discovery?:string;place?:string;trip?:string}>();
 const {inbox,places,saved}=useWander();
 const item=inbox.find(entry=>entry.id===discovery&&entry.status==='saved');
 const place=places.find(entry=>entry.id===(item?.placeId??placeParam));
 const [ideaDay,setIdeaDay]=useState(''),[editingIdea,setEditingIdea]=useState('');
 const [trips,S]=useState<Trip[]>([]),[ready,R]=useState(false),[error,E]=useState(''),[selected,Q]=useState(''),[form,F]=useState(blank),[booking,B]=useState(blank),[confirmed,C]=useState(true),[editing,I]=useState('');
 useEffect(()=>{AsyncStorage.getItem(key).then(v=>{if(v){const data=JSON.parse(v);if(!Array.isArray(data))throw Error('Invalid data');S(data)}R(true)}).catch(()=>E('Unable to load trips. Reopen the app to retry.'))},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(key,JSON.stringify(trips)).catch(()=>E('Unable to save trips on this device.'))},[trips,ready]);
 useEffect(()=>{if(tripParam&&trips.some(t=>t.id===tripParam))Q(tripParam)},[tripParam,ready]);
 const trip=trips.find(t=>t.id===selected);
 const alreadyAdded=trip?.ideas?.some(idea=>idea.placeId===place?.id);
 function addIdea(){
  if(!trip||!place)return;
  const idea={placeId:place.id,name:place.name,sourceUrl:item?.sourceUrl??inbox.find(i=>i.placeId===place.id&&i.status==='saved')?.sourceUrl??''};
  S(old=>old.map(entry=>entry.id===trip.id&&!entry.ideas?.some(saved=>saved.placeId===place.id)
   ?{...entry,ideas:[...(entry.ideas??[]),idea]}:entry));
 }
 function assignDay(idea:TripIdea){
  if(!trip)return;
  if(ideaDay&&(!date(ideaDay)||ideaDay<trip.start||ideaDay>trip.end)){
   E('Choose a date within this trip.');return;
  }
  S(old=>old.map(entry=>entry.id===trip.id
   ?{...entry,ideas:entry.ideas?.map(saved=>saved.placeId===idea.placeId?{...saved,day:ideaDay||undefined}:saved)}:entry));
  setEditingIdea('');E('');
 }
 const addTrip=()=>{if(!form.name.trim()||!date(form.start)||!date(form.end)||form.start>=form.end){E('Enter a trip name and valid dates, with end after start.');return}const t={id:id(),name:form.name.trim(),start:form.start,end:form.end,bookings:[]};S(old=>[...old,t]);Q(t.id);F(blank);E('')};
 const saveBooking=()=>{if(!trip)return;if(!booking.name.trim()||!date(booking.start)||!date(booking.end)||booking.start>=booking.end||booking.start<trip.start||booking.end>trip.end||(booking.cost!==''&&(!/^\d+(\.\d{1,2})?$/.test(booking.cost)||!Number.isFinite(Number(booking.cost))))||(booking.deadline&&!date(booking.deadline))){E('Check hotel name, dates within trip, GBP cost and optional cancellation date.');return}const b={...booking,name:booking.name.trim(),id:editing||id(),confirmed};S(old=>old.map(t=>t.id===trip.id?{...t,bookings:[...t.bookings.filter(x=>x.id!==b.id),b]}:t));B(blank);I('');C(true);E('')};
 const fields=(v:typeof blank,set:(x:typeof blank)=>void,hotel=false)=><>{(hotel?['name','start','end','cost','deadline'] as const:['name','start','end'] as const).map(k=><Input key={k} value={v[k]} onChangeText={x=>set({...v,[k]:x})} placeholder={k==='name'?(hotel?'Hotel name':'Trip name'):k==='start'?(hotel?'Check-in YYYY-MM-DD':'Start YYYY-MM-DD'):k==='end'?(hotel?'Check-out YYYY-MM-DD':'End YYYY-MM-DD'):k==='cost'?'Total cost GBP (optional)':'Free cancellation deadline YYYY-MM-DD (optional)'}/>)}</>;
 const sorted=[...(trip?.bookings||[])].sort((a,b)=>a.start.localeCompare(b.start));
 const booked=sorted.filter(b=>b.confirmed);
 const gaps:{start:string;end:string}[]=[];if(trip){let cursor=trip.start;for(const b of booked){if(b.start>cursor)gaps.push({start:cursor,end:b.start});if(b.end>cursor)cursor=b.end}if(cursor<trip.end)gaps.push({start:cursor,end:trip.end})}
 const overlaps=booked.filter((b,i)=>booked.slice(0,i).some(a=>a.end>b.start));
 if(!ready)return <Text style={styles.body}>{error||'Loading trips…'}</Text>;
 return <View style={{gap:14}}><SectionTitle label="My Trips" sub="Your confirmed stays and plans, together."/><Button label="Plan together in Collab" active={false} onPress={()=>router.push("/collab")}/>
 <View style={[styles.card,{padding:16,gap:10}]}>{fields(form,F)}<Button label="Create trip" onPress={addTrip}/></View>
 <View style={styles.row}>{trips.map(t=><Button key={t.id} label={t.name} active={selected===t.id} onPress={()=>{Q(t.id);setEditingIdea('');B(blank);I('');C(true);E('')}}/>)}</View>
 {place?<View style={[styles.card,{padding:16,gap:8}]}>
  <Text style={styles.heading}>{place.name}</Text>
  {trip?<Button label={alreadyAdded?'✓ Added to '+trip.name:'Add idea to '+trip.name} disabled={alreadyAdded} onPress={addIdea}/>:<Text style={styles.body}>Choose or create a trip to add this discovery.</Text>}
 </View>:null}
 {trip?<><SectionTitle label={trip.name} sub={trip.start+' → '+trip.end}/><View style={[styles.card,{padding:18,gap:8}]}><Tag label="CONFIRMED HOTEL COSTS"/><Text style={[styles.title,{color:c.green}]}>£{booked.reduce((sum,b)=>sum+Number(b.cost||0),0).toFixed(2)}</Text><Text style={styles.body}>{booked.length} confirmed stays · {booked.filter(b=>!b.cost).length} without price</Text>{gaps.map(g=><Text key={g.start} style={styles.body}>Accommodation needed: {g.start} → {g.end}</Text>)}{!gaps.length?<Text style={styles.body}>All nights covered by confirmed stays.</Text>:null}{overlaps.length?<Text style={styles.body}>Check overlapping confirmed bookings.</Text>:null}</View>
 <Button label="Open travel mode" active={false} onPress={()=>router.push({pathname:'/journey',params:{stage:'Travel',trip:trip.id}})}/>
 <SectionTitle label="Ideas & itinerary"/>
 <View style={styles.row}>{places.filter(p=>saved.includes(p.id)&&!trip.ideas?.some(i=>i.placeId===p.id)).map(p=><Button key={p.id} label={'Add '+p.name+' to itinerary'} active={false} onPress={()=>S(old=>old.map(t=>t.id===trip.id?{...t,ideas:[...(t.ideas??[]),{placeId:p.id,name:p.name,sourceUrl:inbox.find(i=>i.placeId===p.id&&i.status==='saved')?.sourceUrl??''}]}:t))}/>)}</View>
 {!(trip.ideas?.length)?<Text style={styles.body}>Add a saved place or import a discovery to start your shortlist.</Text>:null}
 {[...(trip.ideas??[])].sort((a,b)=>(a.day??'9999').localeCompare(b.day??'9999')).map(idea=><View key={idea.placeId} style={[styles.card,{padding:16,gap:8}]}>
  <Tag label={idea.day??'UNSCHEDULED IDEA'}/>
  <Text style={styles.heading}>{idea.name}</Text>
  <View style={styles.row}>
   {idea.sourceUrl?<Button label="Original post ↗" active={false} onPress={()=>Linking.openURL(idea.sourceUrl).catch(()=>{})}/>:null}
   <Button label="Show on map" active={false} onPress={()=>router.push({pathname:'/map',params:{place:idea.placeId,destination:places.find(entry=>entry.id===idea.placeId)?.destination}})}/>
   <Button label="View place ↗" active={false} onPress={()=>router.push({pathname:'/place/[id]',params:{id:idea.placeId}})}/>
   <Button label={idea.day?'Change day':'Put on a day'} active={false} onPress={()=>{setIdeaDay(idea.day??'');setEditingIdea(idea.placeId)}}/>
  </View>
  {editingIdea===idea.placeId?<><Input value={ideaDay} onChangeText={setIdeaDay} placeholder="Date YYYY-MM-DD (blank to unschedule)"/><Button label="Save day" onPress={()=>assignDay(idea)}/></>:null}
 </View>)}
 <SectionTitle label="Booking timeline"/>{sorted.map(b=><View key={b.id} style={[styles.card,{padding:16,gap:8}]}><Tag label={b.confirmed?'CONFIRMED':'TENTATIVE'}/><Text style={styles.heading}>{b.name}</Text><Text style={styles.body}>{b.start} → {b.end} · {b.cost?'£'+b.cost:'Price not entered'}</Text>{b.deadline?<Text style={styles.body}>Free cancellation deadline: {b.deadline}</Text>:null}<View style={styles.row}><Button label="Edit booking" active={false} onPress={()=>{B(b);I(b.id);C(b.confirmed)}}/><Button label={b.confirmed?'Mark tentative':'Confirm booking'} active={false} onPress={()=>S(old=>old.map(t=>t.id===trip.id?{...t,bookings:t.bookings.map(x=>x.id===b.id?{...x,confirmed:!x.confirmed}:x)}:t))}/></View></View>)}
 <View style={[styles.card,{padding:16,gap:10}]}><SectionTitle label={editing?'Edit hotel booking':'Add hotel booking'}/>{fields(booking,B,true)}<View style={styles.row}><Button label="Confirmed" active={confirmed} onPress={()=>C(true)}/><Button label="Tentative" active={!confirmed} onPress={()=>C(false)}/></View><Button label="Save booking" onPress={saveBooking}/>{editing?<Button label="Cancel edit" active={false} onPress={()=>{I('');B(blank);C(true)}}/>:null}</View></>:null}
 {error?<Text accessibilityRole="alert" style={styles.body}>{error}</Text>:null}<Text style={styles.body}>Manual bookings · GBP · stored on this device only. Cancellation dates are informational, not automatic reminders.</Text></View>
}
