import React,{useEffect,useState} from 'react';
import {Linking,Text,View,Pressable,useWindowDimensions} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useWander} from './store';
import {useCloud} from './cloud';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Button,Input,SectionTitle,Tag,TextAction,Photo,styles,c} from './ui';
import {images} from './media';
import {Trip,TripIdea,tripStorageKey,validDate as date,preferredTrip,localDay,tripPhase,daysBetween} from './journey';
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2);
const blank={name:'',start:'',end:'',cost:'',deadline:''};
const nice=(v:string)=>date(v)?new Date(v+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):v;
const range=(a:string,b:string)=>nice(a)+' – '+nice(b);
const line={borderTopWidth:1,borderTopColor:c.line,paddingTop:18,gap:14} as const;
const marker={width:28,alignItems:'center',paddingTop:5} as const;
const dot={height:10,width:10,borderRadius:5,backgroundColor:c.green} as const;
export function Trips(){const {session}=useCloud();return <PersonalTrips key={session?.user.id??"guest"} storageKey={tripStorageKey(session?.user.id)}/>;}
function PersonalTrips({storageKey:key}:{storageKey:string}){
 const {width}=useWindowDimensions();const wide=width>=900;
 const {discovery,place:placeParam,trip:tripParam}=useLocalSearchParams<{discovery?:string;place?:string;trip?:string}>();
 const {inbox,places,saved}=useWander();
 const item=inbox.find(entry=>entry.id===discovery&&entry.status==='saved');
 const place=places.find(entry=>entry.id===(item?.placeId??placeParam));
 const [ideaDay,setIdeaDay]=useState(''),[editingIdea,setEditingIdea]=useState('');
 const [trips,S]=useState<Trip[]>([]),[ready,R]=useState(false),[error,E]=useState(''),[selected,Q]=useState(''),[form,F]=useState(blank),[booking,B]=useState(blank),[confirmed,C]=useState(true),[editing,I]=useState('');
 const [creating,Create]=useState(false),[bookingOpen,BookingOpen]=useState(false);
 const [errorArea,ErrorArea]=useState<'trip'|'booking'|'idea'|'storage'>('storage');
 const fail=(area:typeof errorArea,msg:string)=>{ErrorArea(area);E(msg)};
 useEffect(()=>{let live=true;AsyncStorage.getItem(key).then(v=>{if(!live)return;const data:Trip[]=v?JSON.parse(v):[];if(!Array.isArray(data))throw Error('Invalid data');S(data);Q(preferredTrip(data,localDay())?.id??'');Create(data.length===0);R(true)}).catch(()=>{if(live)fail('storage','Unable to load trips. Reopen the app to retry.')});return()=>{live=false}},[key]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(key,JSON.stringify(trips)).catch(()=>fail('storage','Unable to save trips on this device.'))},[trips,ready,key]);
 useEffect(()=>{if(tripParam&&trips.some(t=>t.id===tripParam)){Q(tripParam);Create(false)}},[tripParam,ready]);
 const trip=trips.find(t=>t.id===selected);
 const alreadyAdded=trip?.ideas?.some(idea=>idea.placeId===place?.id);
 const selectTrip=(t:Trip)=>{Q(t.id);Create(false);setEditingIdea('');B(blank);I('');C(true);BookingOpen(false);E('')};
 function addIdea(p=place){
  if(!trip||!p)return;
  const idea={placeId:p.id,name:p.name,sourceUrl:item?.placeId===p.id?item.sourceUrl:inbox.find(i=>i.placeId===p.id&&i.status==='saved')?.sourceUrl??''};
  S(old=>old.map(entry=>entry.id===trip.id&&!entry.ideas?.some(saved=>saved.placeId===p.id)?{...entry,ideas:[...(entry.ideas??[]),idea]}:entry));
 }
 function assignDay(idea:TripIdea){
  if(!trip)return;
  if(ideaDay&&(!date(ideaDay)||ideaDay<trip.start||ideaDay>trip.end)){fail('idea','Choose a date within this trip.');return}
  S(old=>old.map(entry=>entry.id===trip.id?{...entry,ideas:entry.ideas?.map(saved=>saved.placeId===idea.placeId?{...saved,day:ideaDay||undefined}:saved)}:entry));setEditingIdea('');E('');
 }
 const addTrip=()=>{if(!form.name.trim()||!date(form.start)||!date(form.end)||form.start>=form.end){fail('trip','Enter a trip name and valid dates, with end after start.');return}const t={id:id(),name:form.name.trim(),start:form.start,end:form.end,bookings:[]};S(old=>[...old,t]);selectTrip(t);F(blank)};
 const saveBooking=()=>{if(!trip)return;if(!booking.name.trim()||!date(booking.start)||!date(booking.end)||booking.start>=booking.end||booking.start<trip.start||booking.end>trip.end||(booking.cost!==''&&(!/^\d+(\.\d{1,2})?$/.test(booking.cost)||!Number.isFinite(Number(booking.cost))))||(booking.deadline&&!date(booking.deadline))){fail('booking','Check hotel name, dates within trip, GBP cost and optional cancellation date.');return}const b={...booking,name:booking.name.trim(),id:editing||id(),confirmed};S(old=>old.map(t=>t.id===trip.id?{...t,bookings:[...t.bookings.filter(x=>x.id!==b.id),b]}:t));B(blank);I('');C(true);BookingOpen(false);E('')};
 const fields=(v:typeof blank,set:(x:typeof blank)=>void,hotel=false)=>{
  const entry=(k:keyof typeof blank,caption:string,placeholder:string)=><View key={k} style={{flex:1,minWidth:0,gap:0}}><Text style={{fontSize:12,fontWeight:'600',color:c.muted}}>{caption}</Text><Input value={v[k]} onChangeText={x=>set({...v,[k]:x})} placeholder={placeholder}/></View>;
  return <View style={{gap:18}}>{entry('name',hotel?'Accommodation':'Trip name',hotel?'Hotel name':'Trip name')}<View style={{flexDirection:wide?'row':'column',gap:18}}>{entry('start',hotel?'Check-in':'Departure',hotel?'Check-in YYYY-MM-DD':'Start YYYY-MM-DD')}{entry('end',hotel?'Check-out':'Return',hotel?'Check-out YYYY-MM-DD':'End YYYY-MM-DD')}</View>{hotel?<>{entry('cost','Cost (GBP)','Total cost GBP (optional)')}{entry('deadline','Cancellation deadline','Free cancellation deadline YYYY-MM-DD (optional)')}</>:null}</View>;
 };
 const err=(area:typeof errorArea)=>error&&errorArea===area?<Text accessibilityRole="alert" style={{color:c.coral,fontSize:14,lineHeight:21}}>{error}</Text>:null;
 const sorted=[...(trip?.bookings||[])].sort((a,b)=>a.start.localeCompare(b.start));
 const booked=sorted.filter(b=>b.confirmed);
 const gaps:{start:string;end:string}[]=[];if(trip){let cursor=trip.start;for(const b of booked){if(b.start>cursor)gaps.push({start:cursor,end:b.start});if(b.end>cursor)cursor=b.end}if(cursor<trip.end)gaps.push({start:cursor,end:trip.end})}
 const overlaps=booked.filter((b,i)=>booked.slice(0,i).some(a=>a.end>b.start));
 const ideas=[...(trip?.ideas??[])].sort((a,b)=>(a.day??'9999').localeCompare(b.day??'9999'));
 const shortlist=places.filter(p=>saved.includes(p.id)&&!ideas.some(i=>i.placeId===p.id));
 if(!ready)return <Text style={styles.body}>{error||'Loading trips…'}</Text>;
 return <View style={{gap:30}}>
  <View style={{flexDirection:'row',gap:wide?56:16,alignItems:wide&&!trips.length?'stretch':'center'}}>
   <View style={{flex:wide&&!trips.length?1.15:1,minWidth:0,gap:8,justifyContent:'center'}}>
    <Text style={[styles.title,{fontSize:wide?62:43,lineHeight:wide?68:48}]}>My Trips</Text>
    <Text style={[styles.body,{maxWidth:440,fontSize:15}]}>{trips.length?'Everything you’re looking forward to, in one place.':'A place for your next adventure.'}</Text>
    <TextAction label="Plan together in Collab" onPress={()=>router.push('/collab')} icon="people-outline"/>
    {wide&&!trips.length&&creating?<View style={[line,{marginTop:18,gap:20}]}><Text style={styles.heading}>Plan your first trip</Text>{fields(form,F)}{err('trip')}<Button label="Create trip" onPress={addTrip}/></View>:null}
   </View>
   <View style={{width:wide&&!trips.length?undefined:wide?210:100,flex:wide&&!trips.length?1:undefined,borderRadius:4,overflow:'hidden'}}><Photo source={images.suitcase} height={wide&&!trips.length?440:wide?150:112}/></View>
  </View>
  {trips.length?<View style={line}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><Text style={styles.heading}>Your adventures</Text><TextAction label={creating?'Close new trip':'New trip'} icon={creating?'close-outline':'add-outline'} onPress={()=>{Create(!creating);E('')}}/></View>
   {trips.map(t=><Pressable key={t.id} accessibilityRole="button" accessibilityLabel={t.name} accessibilityState={{selected:selected===t.id}} onPress={()=>selectTrip(t)} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:1,borderBottomColor:c.line}}>
    <View style={{height:9,width:9,borderRadius:5,backgroundColor:selected===t.id?c.green:c.line}}/>
    <View style={{flex:1,minWidth:0,gap:3}}><Text style={{fontSize:17,color:selected===t.id?c.dark:c.muted,fontWeight:selected===t.id?'700':'500'}}>{t.name}</Text><Text style={[styles.body,{fontSize:12}]}>{range(t.start,t.end)}</Text></View><Text style={{color:c.gold,fontSize:11}}>{tripPhase(t,localDay())}</Text><Ionicons name="chevron-forward" size={19} color={c.muted}/>
   </Pressable>)}
  </View>:null}
  {creating&&(!wide||trips.length>0)?<View style={[line,{maxWidth:wide?620:undefined}]}><Text style={styles.heading}>{trips.length?'Plan another trip':'Plan your first trip'}</Text>{fields(form,F)}{err('trip')}<Button label="Create trip" onPress={addTrip}/></View>:null}
  {place?<View style={line}><Text style={styles.eyebrow}>Add to itinerary</Text><View style={{flexDirection:'row',alignItems:'center',gap:14}}><View style={{width:70,borderRadius:4,overflow:'hidden'}}><Photo source={images[place.id]||images.hero} height={70}/></View><View style={{flex:1,gap:4}}><Text style={styles.heading}>{place.name}</Text><Text style={styles.body}>{place.destination}</Text></View></View>{trip?<Button label={alreadyAdded?'✓ Added to '+trip.name:'Add idea to '+trip.name} disabled={alreadyAdded} onPress={()=>addIdea()}/>:<Text style={styles.body}>Choose or create a trip to add this discovery.</Text>}</View>:null}
  {trip?<View style={{gap:28}}>
   <View style={[line,{gap:9}]}>
    <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={[dot,{width:7,height:7}]}/><Text style={styles.eyebrow}>{tripPhase(trip,localDay())}</Text></View>
    <Text style={[styles.title,{fontSize:wide?48:38,lineHeight:wide?54:44}]}>{trip.name}</Text><Text style={{color:c.muted,fontSize:15}}>{range(trip.start,trip.end)} · {daysBetween(trip.start,trip.end)} nights</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:wide?36:20,paddingVertical:12}}>{[{v:String(ideas.length),l:'Places & plans'},{v:String(booked.length),l:'Confirmed stays'},{v:'£'+booked.reduce((sum,b)=>sum+Number(b.cost||0),0).toFixed(2),l:'Hotel costs'}].map(x=><View key={x.l} style={{gap:4,minWidth:75}}><Text style={{fontFamily:'serif',color:c.dark,fontSize:27}}>{x.v}</Text><Text style={{fontSize:12,color:c.muted}}>{x.l}</Text></View>)}</View>
    <Button label="Open travel mode" onPress={()=>router.push({pathname:'/journey',params:{stage:'Travel',trip:trip.id}})}/>
   </View>
   <View style={{flexDirection:wide?'row':'column',gap:wide?46:28,alignItems:'flex-start'}}>
    <View style={{flex:wide?1.25:undefined,width:wide?undefined:'100%',minWidth:0,gap:20}}>
     <View style={line}><SectionTitle label="Ideas & itinerary" sub="Plan your days, or leave room to explore."/>
      {!ideas.length?<Text style={styles.body}>Add a saved place or import a discovery to start your shortlist.</Text>:null}
      {ideas.map((idea,index)=><View key={idea.placeId} style={{flexDirection:'row',gap:9}}>
       <View style={marker}><View style={dot}/>{index<ideas.length-1?<View style={{flex:1,width:1,backgroundColor:c.line,marginTop:4}}/>:null}</View>
       <View style={{flex:1,minWidth:0,gap:6,paddingBottom:16}}><Tag label={idea.day??'Unscheduled idea'}/><Text style={styles.heading}>{idea.name}</Text>
        <View style={styles.row}>{idea.sourceUrl?<TextAction label="Original post ↗" icon="open-outline" onPress={()=>Linking.openURL(idea.sourceUrl).catch(()=>{})}/>:null}<TextAction label="Show on map" icon="map-outline" onPress={()=>router.push({pathname:'/map',params:{place:idea.placeId,destination:places.find(entry=>entry.id===idea.placeId)?.destination}})}/><TextAction label="View place ↗" onPress={()=>router.push({pathname:'/place/[id]',params:{id:idea.placeId}})}/><TextAction label={idea.day?'Change day':'Put on a day'} icon="calendar-outline" onPress={()=>{setIdeaDay(idea.day??'');setEditingIdea(idea.placeId);E('')}}/></View>
        {editingIdea===idea.placeId?<View style={{gap:8}}><Input value={ideaDay} onChangeText={setIdeaDay} placeholder="Date YYYY-MM-DD (blank to unschedule)"/>{err('idea')}<Button label="Save day" onPress={()=>assignDay(idea)}/></View>:null}
       </View>
      </View>)}
     </View>
     {shortlist.length?<View style={line}><SectionTitle label="From your saved places"/>{shortlist.map(p=><Pressable key={p.id} accessibilityRole="button" accessibilityLabel={'Add '+p.name+' to itinerary'} onPress={()=>addIdea(p)} style={{flexDirection:'row',alignItems:'center',gap:12,paddingBottom:12,borderBottomWidth:1,borderBottomColor:c.line}}><View style={{width:52,borderRadius:3,overflow:'hidden'}}><Photo source={images[p.id]||images.hero} height={52}/></View><View style={{flex:1}}><Text style={{fontSize:16,color:c.dark}}>{p.name}</Text><Text style={styles.body}>{p.destination}</Text></View><Ionicons name="add-circle-outline" size={24} color={c.green}/></Pressable>)}</View>:null}
     <TextAction label="Find more places" onPress={()=>router.push('/discover')}/>
    </View>
    <View style={{flex:wide?1:undefined,width:wide?undefined:'100%',minWidth:0,gap:18}}>
     <View style={line}>
      <SectionTitle label="Accommodation" sub={booked.length+' confirmed '+(booked.length===1?'stay':'stays')+' · '+booked.filter(b=>!b.cost).length+' without price'}/>
      {gaps.length?gaps.map(g=><View key={g.start} style={{flexDirection:'row',alignItems:'flex-start',gap:9}}><Ionicons name="bed-outline" color={c.gold} size={18}/><View style={{flex:1}}><Text style={{fontSize:13,color:c.gold,fontWeight:'700'}}>Accommodation needed</Text><Text style={styles.body}>{g.start} → {g.end}</Text></View></View>):<Text style={{color:c.green,fontSize:14}}>All nights covered by confirmed stays.</Text>}
      {overlaps.length?<Text style={{color:c.coral,fontSize:13}}>Check overlapping confirmed bookings.</Text>:null}
      {sorted.length?<Text style={styles.eyebrow}>Booking timeline</Text>:null}
      {sorted.map((b,index)=><View key={b.id} style={{flexDirection:'row',gap:9}}><View style={marker}><View style={[dot,{backgroundColor:b.confirmed?c.green:c.muted}]}/>{index<sorted.length-1?<View style={{flex:1,width:1,backgroundColor:c.line,marginTop:4}}/>:null}</View><View style={{flex:1,gap:5,paddingBottom:12}}><Tag label={b.confirmed?'Confirmed':'Tentative'}/><Text style={styles.heading}>{b.name}</Text><Text style={styles.body}>{range(b.start,b.end)} · {b.cost?'£'+b.cost:'Price not entered'}</Text>{b.deadline?<Text style={styles.body}>Free cancellation deadline: {b.deadline}</Text>:null}<View style={styles.row}><TextAction label="Edit booking" icon="create-outline" onPress={()=>{B(b);I(b.id);C(b.confirmed);BookingOpen(true);E('')}}/><TextAction label={b.confirmed?'Mark tentative':'Confirm booking'} icon="checkmark-outline" onPress={()=>S(old=>old.map(t=>t.id===trip.id?{...t,bookings:t.bookings.map(x=>x.id===b.id?{...x,confirmed:!x.confirmed}:x)}:t))}/></View></View></View>)}
      {!bookingOpen?<TextAction label="Add hotel booking" icon="add-outline" onPress={()=>{B(blank);I('');C(true);BookingOpen(true);E('')}}/>:null}
     </View>
     {bookingOpen?<View style={line}><SectionTitle label={editing?'Edit hotel booking':'Add hotel booking'}/>{fields(booking,B,true)}<View style={styles.row}><Button label="Confirmed" active={confirmed} onPress={()=>C(true)}/><Button label="Tentative" active={!confirmed} onPress={()=>C(false)}/></View>{err('booking')}<View style={styles.row}><Button label="Save booking" onPress={saveBooking}/><TextAction label="Cancel edit" icon="close-outline" onPress={()=>{I('');B(blank);C(true);BookingOpen(false);E('')}}/></View></View>:null}
    </View>
   </View>
  </View>:null}
  {err('storage')}<Text style={[styles.body,{fontSize:12,borderTopWidth:1,borderTopColor:c.line,paddingTop:16}]}>Personal trips and manual GBP bookings are stored on this device. Cancellation dates are informational.</Text>
 </View>
}
