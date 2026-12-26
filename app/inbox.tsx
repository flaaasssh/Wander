import React,{useEffect,useState} from 'react';
import {Text,View,TextInput,Pressable,Linking,Platform,Keyboard} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useWander} from '../src/store';
import {Screen,BrandHeader,styles,Input,Button,Tag,SectionTitle,c,FilterRail,TextAction} from '../src/ui';
import {captionText,creatorFromProfileLink,InboxItem,findPlaces,placeCandidates,parsePinCoordinates,isPrivatePlace} from '../src/discovery';
import {categories} from '../src/data';

const shareKey='wander-share-pending-v1';
const shortcutPrefix='https://flaaasssh.github.io/Wander/share/index.html#wander-share=';
const open=(url:string)=>{void Linking.openURL(url).catch(()=>{})};

function ShareSetup(){
 const [expanded,E]=useState(false),[copied,C]=useState(false);
 return <View style={{gap:9}}>
  <TextAction label={expanded?'Hide iPhone share setup':'Set up Instagram sharing on iPhone'} icon="logo-instagram" onPress={()=>E(!expanded)}/>
  {expanded?<View style={[styles.section,{gap:12}]}>
   <Text style={styles.heading}>Save to WANDER from Instagram</Text>
   <Text style={styles.body}>Use the free Apple Shortcuts app while the native iPhone build is being prepared. Set this up once, then share a Reel straight to your inbox.</Text>
   <Text style={styles.body}>1. Open Shortcuts, create a new shortcut named “Save to WANDER” and enable Show in Share Sheet. Accept URLs and Text.</Text>
   <Text style={styles.body}>2. Add the URL Encode action. Set its input to Shortcut Input.</Text>
   <Text style={styles.body}>3. Add a Text action. Paste this prefix, then insert the URL Encoded Text variable immediately after the equals sign.</Text>
   <Text selectable style={{color:c.dark,fontSize:14,lineHeight:22}}>{shortcutPrefix}</Text>
   {Platform.OS==='web'?<Button label={copied?'Prefix copied ✓':'Copy shortcut URL prefix'} active={false} onPress={()=>{void navigator.clipboard?.writeText(shortcutPrefix).then(()=>C(true)).catch(()=>C(false))}}/>:null}
   <Text style={styles.body}>4. Add Open URLs, using the output of that Text action. Save the shortcut.</Text>
   <Text style={styles.body}>In Instagram, tap Share, then the system share options and Save to WANDER. If a post does not expose a shareable link, use Copy link and paste it here instead.</Text>
   <TextAction label="Open Apple Shortcuts" icon="open-outline" onPress={()=>open('shortcuts://create-shortcut')}/>
   <TextAction label="Apple instructions" icon="open-outline" onPress={()=>open('https://support.apple.com/en-gb/guide/shortcuts/apd163eb9f95/9.0/ios/26')}/>
   <Text style={styles.body}>The shortcut sends the link or text into Safari for your confirmation. It does not connect to your Instagram account, download the video or access private posts.</Text>
  </View>:null}
 </View>;
}

function InboxCard({item,focused,autoReview}:{item:InboxItem;focused:boolean;autoReview:boolean}){
 const s=useWander();
 const [placeId,P]=useState(item.placeId||'');
 const [collectionId,C]=useState(item.collectionIds[0]||s.collections[0]?.id||'');
 const [expand,X]=useState(false),[query,Q]=useState(''),[clue,L]=useState(''),[custom,U]=useState(false),[full,F]=useState(false);
 const [name,N]=useState(''),[destination,D]=useState(''),[category,K]=useState('Experiences'),[coordinate,G]=useState(''),[message,M]=useState('');
 const place=s.places.find(x=>x.id===item.placeId);
 const assigned=s.places.find(x=>x.id===placeId);
 const creator=creatorFromProfileLink(item.sourceUrl);
 const candidates=placeCandidates(item.sourceText+' '+item.title,s.places);
 const results=findPlaces(query,s.places);
 const suggestions=candidates.filter(p=>results.some(r=>r.id===p.id));
 const listed=[...suggestions,...results.filter(r=>!suggestions.some(p=>p.id===r.id))];
 const caption=captionText(item.sourceText);
 useEffect(()=>{if(focused&&autoReview&&item.status!=='saved'&&!creator)X(true)},[focused,autoReview,item.id]);
 useEffect(()=>{P(item.placeId||'')},[item.placeId]);
 if(creator){
   const following=s.following.includes(creator.id);
   return <View style={styles.section}>
    <Tag label="WANDER PROFILE"/>
    <Text style={styles.heading}>{creator.name}</Text>
    <Text style={styles.body}>{creator.bio}</Text>
    <View style={styles.row}>
     <Button label={following?'✓ Following':'Follow '+creator.name} active={following} onPress={()=>s.toggle('following',creator.id)}/>
     <Button label="View creator ↗" active={false} onPress={()=>router.push({pathname:'/creator/[id]',params:{id:creator.id}})}/>
     <Button label="Remove this import" active={false} onPress={()=>s.removeInbox(item.id)}/>
    </View>
   </View>;
 }
 const save=()=>{if(assigned){s.saveInbox(item.id,assigned.id,collectionId);X(false);U(false);M('');}};
 const createPin=()=>{
  const coords=parsePinCoordinates(coordinate);
  if(!coords){M('Enter the exact latitude and longitude, for example 9.48, 100.06. A shortened map link or map viewport is not an exact pin.');return}
  const result=s.createPrivatePin(item.id,{name,destination,category,...coords},collectionId);
  if('error' in result){M(result.error);return}
  X(false);U(false);M('');
 };
 return <View style={styles.section}>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:8}}>{item.platform==='Instagram'?<Ionicons name="logo-instagram" size={23} color={c.green}/>:item.platform==='TikTok'?<Ionicons name="logo-tiktok" size={23} color={c.green}/>:<Ionicons name="link-outline" size={22} color={c.green}/>}<Tag label={item.platform.toUpperCase()}/></View>
     <Text style={[styles.body,{fontSize:14}]}>{new Date(item.createdAt).toLocaleDateString('en-GB')}</Text>
   </View>
   <Text style={styles.heading}>{item.status==='saved'&&place?place.name:item.title}</Text>
   {caption?<><Text style={styles.body} numberOfLines={full?undefined:3}>{caption}</Text>{caption.length>130?<TextAction label={full?'Show less':'Read shared text'} onPress={()=>F(!full)}/>:null}</>:<Text style={styles.body}>{item.sourceUrl?'Link saved. No location or caption was provided by the sharing app.':'Shared note'}</Text>}
   <Text style={{color:item.status==='saved'?c.green:c.muted,fontWeight:'800',fontSize:14}}>{item.status==='saved'?'✓ Saved to map':place?'Suggested match — confirm location':candidates.length>1?'Multiple places mentioned — choose one':'Location not identified — review needed'}</Text>
   {place?<Text style={styles.body}>{item.status==='saved'?'Location':'Matched candidate'}: {place.name} · {place.destination}</Text>:null}
   {focused&&autoReview&&item.status==='ready'&&item.placeId&&assigned?.id===item.placeId&&!custom?<View style={{gap:5}}><Button label={'Confirm and save '+assigned.name} onPress={save}/><Text style={[styles.body,{fontSize:14,lineHeight:20}]}>Save to {s.collections.find(col=>col.id===collectionId)?.name||'your map'} · Review below to change the location or collection.</Text></View>:null}
   <View style={styles.row}>
     <Button label={expand?'Close':'Review & save'} onPress={()=>X(!expand)}/>
     {item.sourceUrl?<Button label="Original post ↗" active={false} onPress={()=>open(item.sourceUrl)}/>:null}
     {item.status==='saved'&&place?<><Button label="Add to trip" active={false} onPress={()=>router.push({pathname:'/trips',params:{discovery:item.id}})}/><Button label="View on my map" active={false} onPress={()=>router.push({pathname:'/map',params:{destination:place.destination,place:place.id,source:'My Wander'}})}/></>:null}
   </View>
   {expand?<View style={{gap:12,paddingTop:12,borderTopWidth:1,borderTopColor:c.line}}>
     <Text style={styles.heading}>Choose the exact place</Text>
     <Text style={styles.body}>Suggestions use words from the shared text, not the contents of the video. Confirm the location yourself, or keep the link for later.</Text>
     {item.status!=='saved'?<View style={{gap:5}}><Input value={clue} onChangeText={L} placeholder="Add caption or place name"/><TextAction label="Update location suggestions" disabled={!clue.trim()} onPress={()=>{s.addInboxClue(item.id,clue);L('');M('Look at the new suggestions below.')}}/></View>:null}
     <Input search value={query} onChangeText={Q} placeholder="Search WANDER places"/>
     {suggestions.length?<Text style={styles.eyebrow}>MENTIONED IN YOUR SHARE</Text>:null}
     {!custom?<View style={{gap:0}}>{listed.map(p=><Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.name} accessibilityState={{selected:placeId===p.id}} onPress={()=>{P(p.id);M('')}} style={{flexDirection:'row',alignItems:'center',gap:10,borderBottomWidth:1,borderBottomColor:c.line,paddingVertical:12,minHeight:52}}><Ionicons name={placeId===p.id?'checkmark-circle':'location-outline'} size={22} color={placeId===p.id?c.green:c.muted}/><View style={{flex:1,minWidth:0,gap:3}}><Text style={{fontSize:16,fontWeight:'600',color:c.dark}}>{p.name}</Text><Text style={[styles.body,{fontSize:14,lineHeight:20}]}>{p.destination} · {isPrivatePlace(p)?'Your private pin':p.category}</Text></View></Pressable>)}
     {listed.length===0?<Text style={styles.body}>No matching place found.</Text>:null}</View>:null}
     <TextAction label={custom?'Use an existing place':'Place not listed? Create a private pin'} icon="location-outline" onPress={()=>{U(!custom);M('');if(!custom){N(assigned?.name||query);D(assigned?.destination||'')}}}/>
     {custom?<View style={{gap:10}}>
      <Text style={styles.body}>Find the exact location in Maps, then enter its name and pin coordinates. Your pin is private; it is not a public recommendation.</Text>
      <Input value={name} onChangeText={N} placeholder="Place name"/>
      <Input value={destination} onChangeText={D} placeholder="City, island or destination"/>
      <FilterRail items={categories.filter(x=>x!=='All')} value={category} onChange={K} wrap/>
      <TextAction label="Find exact location in Google Maps" icon="open-outline" disabled={!name.trim()} onPress={()=>open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+' '+destination))}/>
      <Input value={coordinate} onChangeText={G} placeholder="Latitude, longitude"/>
      <Text style={styles.body}>Paste decimal coordinates or a full supported Maps link containing the pin coordinates. Confirm the exact spot before saving.</Text>
     </View>:null}
     <Text style={{color:c.dark,fontWeight:'700',fontSize:16}}>Save to a collection</Text>
     <View style={styles.row}>{s.collections.map(col=><Button key={col.id} label={col.name} active={collectionId===col.id} onPress={()=>C(col.id)}/>)}</View>
     {!custom?(assigned?<Text style={styles.body}>Selected: {assigned.name} · {assigned.destination}</Text>:<Text style={styles.body}>No location selected. The original link is safe in your inbox.</Text>):null}
     {message?<Text style={styles.body} accessibilityLiveRegion="polite">{message}</Text>:null}
     {custom?<Button label="Confirm and save private pin" disabled={!name.trim()||!destination.trim()||!coordinate.trim()} onPress={createPin}/>:<Button label="Save place to my map" disabled={!assigned} onPress={save}/>}
     <TextAction label="Keep for later" onPress={()=>X(false)} icon="bookmark-outline"/>
     <Button label="Remove this import" active={false} onPress={()=>s.removeInbox(item.id)}/>
   </View>:null}
 </View>;
}
export default function Inbox(){
 const s=useWander();const params=useLocalSearchParams<{review?:string}>();
 const [input,I]=useState(''),[notice,N]=useState(''),[fromShortcut,H]=useState(false),[focus,J]=useState(''),[autoReview,A]=useState(false);
 const [collectionName,CN]=useState('');
 const [tab,T]=useState<'Inbox'|'Collections'>('Inbox'),[filter,B]=useState('All');
 const [saving,V]=useState(false),[pendingId,P]=useState<string|null>(null);
 useEffect(()=>{if(Platform.OS==='web'){try{const raw=sessionStorage.getItem(shareKey);if(raw&&raw.length<=4000){I(raw);H(true)}}catch{}}},[]);
 useEffect(()=>{if(params.review){J(params.review);A(true);T('Inbox');B('All')}},[params.review]);
 // Don't discard the Shortcut hand-off until the user's accepted import is on disk.
 useEffect(()=>{if(!pendingId||!s.inbox.some(i=>i.id===pendingId))return;let active=true;
  void s.persistNow().then(ok=>{if(!active)return;if(ok){if(Platform.OS==='web')try{sessionStorage.removeItem(shareKey)}catch{}H(false);I('');P(null)}else N('Could not save on this device. The shared link is still here; retry.');V(false)});
  return()=>{active=false};
 },[pendingId,s.inbox,s.persistNow]);
 function add(){
  if(saving)return;
  const result=s.importShare(input);
  if(result.status==='invalid'){N('Enter a link or some travel notes.');return}
  N(result.status==='added'?'Added to inbox — review the place below.':'This link is already in your inbox.');
  J(result.id);A(fromShortcut);T('Inbox');B('All');Keyboard.dismiss();
  if(fromShortcut){V(true);P(result.id)}else I('');
 }
 const unmatched=s.inbox.filter(i=>i.status!=='saved'&&!creatorFromProfileLink(i.sourceUrl)).length;
 const ordered=[...s.inbox].sort((a,b)=>Number(b.id===focus)-Number(a.id===focus));
 const focusedItem=autoReview&&tab==='Inbox'?s.inbox.find(i=>i.id===focus):undefined;
 const visible=ordered.filter(i=>i.id!==focusedItem?.id).filter(i=>filter==='All'||(filter==='Needs review'?i.status!=='saved'&&!creatorFromProfileLink(i.sourceUrl):i.status==='saved'));
 return <Screen>
  <BrandHeader eyebrow="SAVE ANYWHERE · DISCOVER TOGETHER"/>
  <View style={{gap:8}}><Text style={styles.title}>Discovery Inbox.</Text>
  <Text style={styles.body}>Found somewhere special on Instagram or TikTok? Save the original post, confirm its location and add it to your next adventure.</Text></View>
  {focusedItem?<View style={{gap:8}}><Tag label="YOUR SHARED DISCOVERY"/><InboxCard key={focusedItem.id} item={focusedItem} focused autoReview/><TextAction label="See all discoveries" onPress={()=>A(false)} icon="chevron-down-outline"/></View>:null}
  <View style={{gap:12}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:10,flexWrap:'wrap'}}><Ionicons name="logo-instagram" size={26} color={c.green}/><Ionicons name="logo-tiktok" size={24} color={c.green}/><Text style={{color:c.dark,fontSize:16,fontWeight:'700'}}>Save from anywhere</Text></View>
    {fromShortcut&&!saving?<View style={{gap:4}}><Tag label="SHARED FROM YOUR SHORTCUT"/><Text style={styles.body}>Check the shared link below, then import it to your private inbox.</Text></View>:null}
    <TextInput value={input} onChangeText={I} placeholder="Paste a link or travel note…" accessibilityLabel="Paste an Instagram / TikTok / YouTube link" placeholderTextColor={c.muted} autoCapitalize="none" autoCorrect={false} multiline maxLength={4000} style={[styles.input,{minHeight:80,textAlignVertical:'top',lineHeight:24}]}/>
    <Button label="Import to my inbox →" disabled={!input.trim()||saving} onPress={add}/>
    {fromShortcut&&!saving?<TextAction label="Discard shared input" disabled={saving} icon="close-outline" onPress={()=>{try{sessionStorage.removeItem(shareKey)}catch{}H(false);I('')}}/>:null}
    {notice?<Text style={styles.body} accessibilityLiveRegion="polite">{notice}</Text>:null}
    <ShareSetup/>
    {Platform.OS!=='web'?<Text style={styles.body}>In the installed native build, choose WANDER from the system share sheet when the source app shares a URL or text.</Text>:null}
  </View>
  <View style={{flexDirection:'row',justifyContent:'space-between',gap:12,paddingBottom:10}}>{[{n:s.inbox.length,label:'Imported'},{n:unmatched,label:'Need review'},{n:s.collections.length,label:'Collections'}].map(x=><View key={x.label} style={{flex:1,gap:4}}><Text style={{fontFamily:'serif',fontSize:32,color:c.dark}}>{x.n}</Text><Text style={[styles.body,{fontSize:14}]}>{x.label}</Text></View>)}</View>
  <FilterRail items={['Inbox','Collections']} value={tab} onChange={x=>T(x as 'Inbox'|'Collections')}/><TextAction label="My saved places ↗" onPress={()=>router.push('/mine')}/>
  {tab==='Inbox'?<><SectionTitle label="Recent discoveries" sub="Keep the original source attached. Only confirmed locations become map pins."/>
    <FilterRail items={['All','Needs review','Saved']} value={filter} onChange={B} wrap/>
    {visible.length?visible.map(item=><InboxCard key={item.id} item={item} focused={item.id===focus} autoReview={false}/>):focusedItem?null:<View style={styles.section}><Text style={styles.heading}>{s.inbox.length?'Nothing in this view.':'Your next discovery starts anywhere.'}</Text><Text style={styles.body}>Save an Instagram Reel, a restaurant link, a beach guide or simply a note.</Text></View>}
  </>:<><SectionTitle label="Your collections" sub="Choose a trip or theme to organise your saved map favourites."/>
     {s.collections.map(col=><View key={col.id} style={styles.section}><Text style={styles.heading}>{col.name}</Text><Text style={styles.body}>{col.placeIds.length} saved places</Text>{s.places.filter(p=>col.placeIds.includes(p.id)).map(p=><Text key={p.id} style={styles.body}>{p.name}</Text>)}<TextAction label={'Manage '+col.name} onPress={()=>router.push({pathname:'/mine',params:{tab:'Collections'}})}/></View>)}
     <View style={styles.section}><Text style={styles.heading}>Create a collection</Text><Input value={collectionName} onChangeText={CN} placeholder="e.g. Koh Samui 2027"/><Button label="Create collection" disabled={!collectionName.trim()} onPress={()=>{s.addCollection(collectionName);CN('')}}/></View>
   </>}
 </Screen>;
}
