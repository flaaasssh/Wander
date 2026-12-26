import React,{useCallback,useEffect,useState} from 'react';
import {Text,View,TextInput,Share,Platform,Linking} from 'react-native';
import {useLocalSearchParams,router} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Screen,BrandHeader,Button,Input,SectionTitle,Tag,Photo,c,styles,FilterRail} from '../src/ui';
import {cloud,useCloud,check,site} from '../src/cloud';
import {images} from '../src/media';
import {useWander} from '../src/store';
import {isPrivatePlace} from '../src/discovery';

type Trip={id:string;name:string;owner_id:string;start_date:string;end_date:string};
type Item={id:string;trip_id:string;author_id:string;kind:string;title:string;day:string|null;notes:string;place_id:string|null;source_url:string|null};
type Member={user_id:string;role:string;display_name:string};
type Vote={item_id:string;user_id:string};
type LocalTrip={id:string;name:string;start:string;end:string;ideas?:{name:string;placeId:string;sourceUrl:string;day?:string}[];bookings:{name:string;start:string;end:string;confirmed:boolean}[]};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const card=[styles.section,{gap:12}];
function Secret({value,change,label}:{value:string;change:(v:string)=>void;label:string}){
 return <TextInput style={styles.input} placeholder={label} placeholderTextColor={c.muted} accessibilityLabel={label} secureTextEntry autoCapitalize="none" value={value} onChangeText={change}/>;
}
function Account(){
 const {session,recovery,finishRecovery}=useCloud();const store=useWander();
 const [email,E]=useState(''),[password,P]=useState(''),[name,N]=useState(''),[bio,B]=useState(''),[status,S]=useState(''),[busy,Q]=useState(false),[mode,M]=useState('Login');
 useEffect(()=>{if(session){let live=true;cloud.from('profiles').select('display_name,bio').eq('id',session.user.id).maybeSingle().then(r=>{if(live&&r.data){N(r.data.display_name);B(r.data.bio)}});return ()=>{live=false}}},[session?.user.id]);
 async function run(fn:()=>Promise<void>){Q(true);S('');try{await fn()}catch(e){S(e instanceof Error?e.message:'Please try again.')}finally{Q(false)}}
 return <View style={card}><SectionTitle label={recovery?'Choose a new password':session?'Your account':'Travel together'} sub={session?session.user.email:'Create your private WANDER account to share trips with friends.'}/>
 {recovery?<><Secret value={password} change={P} label="New password"/><Button label="Update password" disabled={busy||password.length<8} onPress={()=>void run(async()=>{check(await cloud.auth.updateUser({password}));P('');finishRecovery();S('Password updated.')})}/></>:session?<><Input value={name} onChangeText={N} placeholder="Display name"/><Input value={bio} onChangeText={B} placeholder="Travel bio"/><Button label="Save profile" disabled={busy||!name.trim()} onPress={()=>void run(async()=>{check(await cloud.from('profiles').upsert({id:session.user.id,display_name:name.trim().slice(0,80),bio:bio.slice(0,500)}));S('Profile saved.')})}/><Button label="Import guest saved places" active={false} disabled={busy} onPress={()=>void run(async()=>{const n=await store.importGuestSaves();S(n+" guest saved places copied to your account.")})}/><Button label="Sign out" active={false} disabled={busy} onPress={()=>void run(async()=>{check(await cloud.auth.signOut());P('');N('');B('')})}/></>:<>
 <FilterRail items={['Login','Register','Reset password']} value={mode} onChange={x=>{M(x);S('')}}/>
 <TextInput style={styles.input} value={email} onChangeText={E} placeholder="Email address" accessibilityLabel="Email address" placeholderTextColor={c.muted} autoCapitalize="none" keyboardType="email-address" autoComplete="email"/>
 {mode!=='Reset password'?<Secret value={password} change={P} label="Password"/>:null}
 <Button label={mode==='Login'?'Sign in':mode==='Register'?'Create account':'Send reset email'} disabled={busy||!email.includes('@')||(mode!=='Reset password'&&password.length<8)} onPress={()=>void run(async()=>{
 if(mode==='Login'){check(await cloud.auth.signInWithPassword({email:email.trim(),password}));P('')}
 else if(mode==='Register'){const data=check(await cloud.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:site}}));P('');S(data.session?'Account created.':'Check your email to confirm your account, then sign in.')}
 else{check(await cloud.auth.resetPasswordForEmail(email.trim(),{redirectTo:site}));S('If an account exists, a reset email has been requested.')}
 })}/>
 </>}
 {status?<Text style={styles.body} accessibilityRole="alert">{status}</Text>:null}</View>
}
export default function Collab(){
 const {session,recovery}=useCloud();
 return <Screen><BrandHeader eyebrow="BETTER TOGETHER"/><Text style={styles.title}>Collab.</Text><Text style={styles.body}>One trip, everyone's best discoveries.</Text>{!session||recovery?<Account/>:<Workspace key={session.user.id} user={session.user.id}/>}</Screen>
}
function Workspace({user}:{user:string}){
 const store=useWander();const params=useLocalSearchParams<{invite?:string}>();
 const [trips,T]=useState<Trip[]>([]),[selected,Q]=useState(''),[items,I]=useState<Item[]>([]),[members,M]=useState<Member[]>([]),[votes,V]=useState<Vote[]>([]);
 const [tab,A]=useState('Overview'),[name,N]=useState(''),[start,S]=useState(''),[end,E]=useState(''),[invite,J]=useState(typeof params.invite==='string'?params.invite:''),[code,C]=useState(''),[role,R]=useState('editor');
 const [title,F]=useState(''),[day,D]=useState(''),[kind,K]=useState('place'),[notes,O]=useState(''),[source,U]=useState(''),[busy,B]=useState(false),[msg,G]=useState(''),[local,L]=useState<LocalTrip[]>([]);
 const localTrips=[...new Map([...local,...store.trips].map(t=>[t.id,t])).values()];
 const [edit,H]=useState('');const [editPlace,EP]=useState<string|null>(null);
 const pinNotes=(id:string)=>{const p=store.places.find(x=>x.id===id&&isPrivatePlace(x));return p?'Shared private pin · '+p.destination+' · Coordinates: '+p.lat+', '+p.lon:''};
 const sharedCoords=(notes:string)=>{const m=notes.match(/Coordinates: (-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)/);if(!m||Math.abs(Number(m[1]))>85||Math.abs(Number(m[2]))>180)return null;return m[1]+','+m[2]};
 const trip=trips.find(t=>t.id===selected);const owner=trip?.owner_id===user;const canEdit=owner||members.some(m=>m.user_id===user&&m.role==='editor');
 const loadTrips=useCallback(async()=>{const list=check(await cloud.from('shared_trips').select('*').order('start_date')) as Trip[];T(list);Q(old=>list.some(t=>t.id===old)?old:list[0]?.id??'')},[]);
 const loadItems=useCallback(async()=>{if(!selected)return;const [a,b]=await Promise.all([cloud.from('trip_items').select('*').eq('trip_id',selected).order('day',{nullsFirst:false}),cloud.rpc('trip_people',{t:selected})]);const next=check(a) as Item[];const team=check(b) as Member[];const v=next.length?check(await cloud.from('trip_votes').select('item_id,user_id').in('item_id',next.map(x=>x.id))) as Vote[]:[];return {next,team,v}},[selected]);
 useEffect(()=>{let live=true;loadTrips().catch(e=>{if(live)G(e.message)});const timer=setInterval(()=>loadTrips().catch(()=>{}),15000);return ()=>{live=false;clearInterval(timer)}},[loadTrips]);
 useEffect(()=>{let live=true;I([]);M([]);V([]);C('');H('');const refresh=()=>loadItems().then(r=>{if(live&&r){I(r.next);M(r.team);V(r.v)}}).catch(e=>{if(live)G(e.message)});void refresh();const timer=setInterval(refresh,10000);return()=>{live=false;clearInterval(timer)}},[loadItems]);
 useEffect(()=>{AsyncStorage.getItem('wander-trips-v1').then(v=>{try{const list=v?JSON.parse(v):[];if(Array.isArray(list))L(list)}catch{}}).catch(()=>{})},[user]);
 async function refresh(){const r=await loadItems();if(r){I(r.next);M(r.team);V(r.v)}}
 async function run(fn:()=>Promise<void>){B(true);G('');try{await fn()}catch(e){G(e instanceof Error?e.message:'Something went wrong.')}finally{B(false)}}
 async function create(n:string,a:string,b:string,existing?:LocalTrip){if(!n.trim()||!validDate(a)||!validDate(b)||b<a)throw Error('Enter a trip name and valid start and end dates.');
 const created=check(await cloud.from('shared_trips').insert({name:n.trim().slice(0,150),start_date:a,end_date:b}).select().single()) as Trip;
 if(existing){const rows=[...(existing.ideas??[]).map(p=>({trip_id:created.id,kind:'place',title:p.name,place_id:p.placeId,day:p.day??null,source_url:p.sourceUrl,notes:pinNotes(p.placeId)})),...existing.bookings.map(b=>({trip_id:created.id,kind:'hotel',title:b.name,place_id:null,day:b.start,source_url:null,notes:(b.confirmed?'Confirmed':'Tentative')+' · Check out '+b.end}))];if(rows.length)check(await cloud.from('trip_items').insert(rows))}
 await loadTrips();Q(created.id);N('');S('');E('');A('Overview')}
 async function addItem(place?:{id:string;name:string}){if(!trip)return;if(!place&&!title.trim())throw Error('Enter a title.');if(!place&&day&&(!validDate(day)||day<trip.start_date||day>trip.end_date))throw Error('Choose a date within the trip.');if(source&&!/^https?:\/\//i.test(source))throw Error('Use an https or http source URL.');
 const payload={kind:place?'place':kind,title:(place?.name??title).trim().slice(0,200),day:place?null:day||null,notes:place?pinNotes(place.id):notes,source_url:place?store.inbox.find(i=>i.placeId===place.id&&i.status==='saved'&&i.sourceUrl)?.sourceUrl??null:source||null,place_id:place?.id??(edit?editPlace:null)};
 if(edit&&!place)check(await cloud.from('trip_items').update(payload).eq('id',edit).eq('trip_id',trip.id).select().single());else check(await cloud.from('trip_items').insert({...payload,trip_id:trip.id}));
 F('');D('');O('');U('');H('');await refresh()}
 const shown=items.filter(i=>i.trip_id===selected);
 return <>
 <View style={styles.row}><Button label="My account" active={tab==='Account'} onPress={()=>A('Account')}/><Button label="Refresh trips" active={false} disabled={busy} onPress={()=>void run(async()=>{await loadTrips();await refresh()})}/></View>
 {tab==='Account'?<Account/>:null}
 <View style={card}><SectionTitle label="Create or join a shared trip"/>
 <Input value={name} onChangeText={N} placeholder="Shared trip name"/><Input value={start} onChangeText={S} placeholder="Start YYYY-MM-DD"/><Input value={end} onChangeText={E} placeholder="End YYYY-MM-DD"/>
 <Button label="Create shared trip" disabled={busy||!name.trim()} onPress={()=>void run(()=>create(name,start,end))}/>
 <Input value={invite} onChangeText={J} placeholder="Invitation code"/>
 <Button label="Join trip" active={false} disabled={busy||!invite.trim()} onPress={()=>void run(async()=>{const id=check(await cloud.rpc('join_trip',{invite_token:invite.trim()}));await loadTrips();Q(id);J('');A('Overview')})}/>
 {localTrips.length?<><Text style={styles.body}>Copy a personal trip saved on this device into Collab (including guest trips). Hotel names and dates are shared, not payment information.</Text>{localTrips.map(t=><Button key={t.id} label={'Share '+t.name} disabled={busy} active={false} onPress={()=>void run(()=>create(t.name,t.start,t.end,t))}/>)}</>:null}
 </View>
 <View style={styles.row}>{trips.map(t=><Button key={t.id} label={t.name} active={selected===t.id} disabled={busy} onPress={()=>{Q(t.id);A('Overview')}}/>)}</View>
 {trip?<><View style={styles.card}><Photo source={images.thailand} height={210}><View style={{padding:20,gap:8,backgroundColor:c.scrim}}><Tag label={owner?'TRIP OWNER':canEdit?'CONTRIBUTOR':'VIEW ONLY'} dark/><Text style={[styles.heading,{fontSize:34}]}>{trip.name}</Text><Text style={styles.body}>{trip.start_date} – {trip.end_date}</Text></View></Photo><View style={{padding:16,flexDirection:'row',justifyContent:'space-between',gap:12}}>{[[shown.filter(x=>x.kind==='place').length,'Places'],[shown.filter(x=>x.kind==='hotel').length,'Stays'],[members.length,'Travellers']].map(([n,label])=><View key={label}><Text style={{fontSize:24,color:c.green}}>{n}</Text><Text style={styles.body}>{label}</Text></View>)}</View></View>
 <FilterRail items={['Overview','Places','Itinerary','Bookings','People']} value={tab} onChange={A}/>
 {tab==='People'?<View style={card}><SectionTitle label="Travel crew"/>{members.map(m=><View key={m.user_id} style={{gap:6}}><Text style={styles.body}>{m.display_name}{m.user_id===user?' (you)':''} · {m.role}</Text>{owner&&m.role!=='owner'?<View style={styles.row}><Button label={m.role==='editor'?'Make viewer':'Make contributor'} active={false} disabled={busy} onPress={()=>void run(async()=>{check(await cloud.from('trip_members').update({role:m.role==='editor'?'viewer':'editor'}).eq('trip_id',trip.id).eq('user_id',m.user_id));await refresh()})}/><Button label='Remove member' active={false} disabled={busy} onPress={()=>void run(async()=>{check(await cloud.from('trip_members').delete().eq('trip_id',trip.id).eq('user_id',m.user_id));await refresh()})}/></View>:null}</View>)}
 {owner?<><View style={styles.row}>{['editor','viewer'].map(x=><Button key={x} label={x==='editor'?'Can contribute':'View only'} active={role===x} onPress={()=>R(x)}/>)}</View><Button label="Create invitation" disabled={busy} onPress={()=>void run(async()=>{const r=check(await cloud.from('trip_invites').insert({trip_id:trip.id,role}).select('token').single());C(r.token)})}/>{code?<><Text selectable style={styles.body}>{site+'?invite='+code}</Text><Text selectable style={styles.body}>Code: {code} · expires in 7 days</Text><Button label="Share invitation" onPress={()=>void run(async()=>{const link=site+'?invite='+code;if(Platform.OS==='web'){if(navigator.share)await navigator.share({title:'Join my WANDER trip',url:link});else if(navigator.clipboard){await navigator.clipboard.writeText(link);G('Invitation copied.')}else G('Select and copy the invitation link above.')}else await Share.share({message:link})})}/></>:null}</>:null}</View>:null}
 {['Overview','Places','Itinerary','Bookings'].includes(tab)?<>
 <SectionTitle label={tab==='Overview'?'Shared plans':tab==='Places'?'Group discoveries':tab==='Bookings'?'Your bookings':'Daily itinerary'}/>
 {shown.filter(i=>tab==='Overview'||tab==='Places'&&i.kind==='place'||tab==='Bookings'&&i.kind==='hotel'||tab==='Itinerary'&&i.day).map(i=><View style={card} key={i.id}><Tag label={i.day??i.kind.toUpperCase()}/><Text style={styles.heading}>{i.title}</Text>{i.notes?<Text style={styles.body}>{i.notes}</Text>:null}<Text style={styles.body}>{i.author_id===user?'Added by you':'Added by '+(members.find(m=>m.user_id===i.author_id)?.display_name??'a traveller')}</Text><View style={styles.row}>{i.kind==='place'?<Button label={(votes.some(v=>v.item_id===i.id&&v.user_id===user)?'♥ ':'♡ ')+votes.filter(v=>v.item_id===i.id).length} active={false} disabled={!canEdit||busy} onPress={()=>void run(async()=>{if(votes.some(v=>v.item_id===i.id&&v.user_id===user))check(await cloud.from('trip_votes').delete().eq('item_id',i.id).eq('user_id',user));else check(await cloud.from('trip_votes').insert({item_id:i.id}));await refresh()})}/>:null}{i.place_id&&store.places.some(p=>p.id===i.place_id)?<Button label="Show on map" active={false} onPress={()=>router.push({pathname:'/map',params:{place:i.place_id!}})}/>:null}{sharedCoords(i.notes)?<Button label="Open shared pin in Maps" active={false} onPress={()=>void Linking.openURL('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(sharedCoords(i.notes)!)).catch(()=>{})}/>:null}{i.source_url&&/^https?:\/\//i.test(i.source_url)?<Button label="Original link" active={false} onPress={()=>void Linking.openURL(i.source_url!)} />:null}{canEdit&&(owner||i.author_id===user)?<><Button label="Edit plan" active={false} onPress={()=>{H(i.id);EP(i.place_id);F(i.title);D(i.day??'');K(i.kind);O(i.notes);U(i.source_url??'')}}/><Button label="Remove" active={false} disabled={busy} onPress={()=>void run(async()=>{check(await cloud.from('trip_items').delete().eq('id',i.id));await refresh()})}/></>:null}</View></View>)}
 {canEdit?<View style={card}><SectionTitle label={edit?'Edit shared plan':'Add a shared plan'}/><View style={styles.row}>{['place','activity','hotel','transport'].map(x=><Button key={x} label={x} active={kind===x} onPress={()=>K(x)}/>)}</View><Input value={title} onChangeText={F} placeholder="Place or activity name"/><Input value={day} onChangeText={D} placeholder="Date YYYY-MM-DD (optional)"/><Input value={notes} onChangeText={O} placeholder="Notes or booking status"/><Input value={source} onChangeText={U} placeholder="Original link (optional)"/><Button label={edit?'Save changes':'Add to shared trip'} disabled={busy||!title.trim()} onPress={()=>void run(()=>addItem())}/>{edit?<Button label="Cancel edit" active={false} onPress={()=>{H('');F('');D('');O('');U('')}}/>:null}
 {!edit?store.places.filter(p=>store.saved.includes(p.id)).map(p=><Button key={p.id} label={'Share saved '+p.name} active={false} disabled={busy||shown.some(i=>i.place_id===p.id)} onPress={()=>void run(()=>addItem(p))}/>):null}</View>:null}</>:null}
 </>:null}
 {msg?<Text accessibilityRole="alert" style={styles.body}>{msg}</Text>:null}
 </>;
}
