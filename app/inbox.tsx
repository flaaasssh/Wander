import React,{useState} from 'react';
import {Text,View,ScrollView,Pressable,Linking} from 'react-native';
import {router} from 'expo-router';
import {useWander} from '../src/store';
import {Screen,BrandHeader,styles,Input,Button,Tag,SectionTitle,c} from '../src/ui';
import {creatorFromProfileLink, InboxItem} from '../src/discovery';

function InboxCard({item}:{item:InboxItem}){
 const s=useWander();
 const [placeId,P]=useState(item.placeId||'');
 const [collectionId,C]=useState(item.collectionIds[0]||'wishlist');
 const [expand,X]=useState(false);
 const place=s.places.find(x=>x.id===item.placeId);
 const assigned=s.places.find(x=>x.id===placeId);
 const creator=creatorFromProfileLink(item.sourceUrl);
 if(creator){
   const following=s.following.includes(creator.id);
   return <View style={[styles.card,{padding:18,gap:12}]}>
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
 return <View style={[styles.card,{padding:18,gap:12}]}>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}>
     <Tag label={item.platform.toUpperCase()}/>
     <Text style={styles.body}>{new Date(item.createdAt).toLocaleDateString()}</Text>
   </View>
   <Text style={styles.heading}>{item.title}</Text>
   <Text style={styles.body} numberOfLines={2}>{item.sourceText}</Text>
   <Text style={{color:item.status==='saved'?c.green:c.muted,fontWeight:'800',fontSize:12}}>{item.status==='saved'?'✓ Saved to map':place?'Suggested match — confirm location':'Location not identified — review needed'}</Text>
   {place?<Text style={styles.body}>Matched candidate: {place.name} · {place.destination}</Text>:null}
   <View style={styles.row}>
     {item.status==='saved'&&place?<Button label="Add to trip" active={false} onPress={()=>router.push({pathname:'/trips',params:{discovery:item.id}})}/>:null}
     {item.sourceUrl?<Button label="Original post ↗" active={false} onPress={()=>Linking.openURL(item.sourceUrl).catch(()=>{})}/>:null}
     <Button label={expand?'Close':'Review & save'} onPress={()=>X(!expand)}/>
   </View>
   {expand?<View style={{gap:12,backgroundColor:c.cream,padding:12,borderRadius:15}}>
      <Text style={styles.heading}>Choose the exact place</Text>
      <Text style={styles.body}>WANDER never assumes that an Instagram post identifies a hotel. Confirm a canonical place or keep the link in your inbox.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{s.places.map(p=><Button key={p.id} label={p.name} active={placeId===p.id} onPress={()=>P(p.id)}/>)}</ScrollView>
      <Text style={styles.body}>Collection</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{s.collections.map(col=><Button key={col.id} label={col.name} active={collectionId===col.id} onPress={()=>C(col.id)}/>)}</ScrollView>
      {assigned?<Text style={styles.body}>Selected: {assigned.name} · {assigned.destination}</Text>:<Text style={styles.body}>No location selected. This link will remain in your inbox until you match it.</Text>}
      <Button label="Save place to my map" disabled={!assigned} onPress={()=>{if(assigned){s.saveInbox(item.id,assigned.id,collectionId);X(false);}}}/>
      <Button label="Remove this import" active={false} onPress={()=>s.removeInbox(item.id)}/>
    </View>:null}
 </View>;
}
export default function Inbox(){
 const s=useWander();const [input,I]=useState('');const [notice,N]=useState('');
 const [collectionName,CN]=useState('');
 const [tab,T]=useState<'Inbox'|'Collections'>('Inbox');
 function add(){const result=s.importShare(input);N(result==='added'?'Added to inbox — review the place below.':result==='duplicate'?'This link is already in your inbox.':'Enter a link or some travel notes.');if(result==='added')I('')}
 const unmatched=s.inbox.filter(i=>i.status!=='saved'&&!creatorFromProfileLink(i.sourceUrl)).length;
 return <Screen>
  <BrandHeader eyebrow="SAVE ANYWHERE · DISCOVER TOGETHER"/>
  <Text style={styles.eyebrow}>YOUR TRAVEL DISCOVERIES</Text>
  <Text style={styles.title}>Discovery Inbox.</Text>
  <Text style={styles.body}>Share a Reel, Story link or TikTok into WANDER, or paste a link on the website. Review the place and save it to a collection, or paste a Wander profile link to follow its creator.</Text>
  <View style={styles.row}><View style={[styles.card,{flex:1,padding:16}]}><Text style={styles.heading}>{s.inbox.length}</Text><Text style={styles.body}>Imported</Text></View><View style={[styles.card,{flex:1,padding:16}]}><Text style={styles.heading}>{unmatched}</Text><Text style={styles.body}>Need review</Text></View><View style={[styles.card,{flex:1,padding:16}]}><Text style={styles.heading}>{s.collections.length}</Text><Text style={styles.body}>Collections</Text></View></View>
  <View style={[styles.card,{padding:17,gap:11}]}>
    <Text style={styles.heading}>Quick-save a discovery</Text>
    <Input value={input} onChangeText={I} placeholder="Paste an Instagram / TikTok / YouTube link"/>
    <Button label="Import to my inbox →" disabled={!input.trim()} onPress={add}/>
    {notice?<Text style={styles.body} accessibilityLiveRegion="polite">{notice}</Text>:null}
    <Text style={styles.body}>On iOS or Android, use Share → WANDER once you've installed the native EAS build. On web, paste a link here.</Text>
  </View>
  <View style={styles.row}><Button label="Inbox" active={tab==='Inbox'} onPress={()=>T('Inbox')}/><Button label="Collections" active={tab==='Collections'} onPress={()=>T('Collections')}/><Button label="My saved places ↗" active={false} onPress={()=>router.push('/mine')}/></View>
  {tab==='Inbox'?<><SectionTitle label="Recent discoveries" sub="Review shared places and follow creators from their Wander profile links."/>
    {s.inbox.length?s.inbox.map(item=><InboxCard key={item.id} item={item}/>):<View style={[styles.card,{padding:22,gap:10}]}><Text style={styles.heading}>Your next discovery starts anywhere.</Text><Text style={styles.body}>Save an Instagram Reel, a restaurant link, a beach guide or simply a note. The original source stays attached.</Text></View>}
  </>:<><SectionTitle label="Your collections" sub="Choose a trip or theme to organise your saved map favourites."/>
     {s.collections.map(col=>{const saved=s.inbox.filter(i=>i.status==='saved'&&i.collectionIds.includes(col.id));return <View key={col.id} style={[styles.card,{padding:18,gap:10}]}><Text style={styles.heading}>{col.name}</Text><Text style={styles.body}>{saved.length} imported discoveries</Text>{saved.map(item=><Pressable key={item.id} onPress={()=>{if(item.placeId)router.push({pathname:'/place/[id]',params:{id:item.placeId}})}}><Text style={{fontWeight:'700',color:c.green}}>{s.places.find(p=>p.id===item.placeId)?.name||item.title} ↗</Text></Pressable>)}</View>})}
     <View style={[styles.card,{padding:17,gap:10}]}><Text style={styles.heading}>Create a collection</Text><Input value={collectionName} onChangeText={CN} placeholder="e.g. Koh Samui 2027"/><Button label="Create collection" disabled={!collectionName.trim()} onPress={()=>{s.addCollection(collectionName);CN('')}}/></View>
   </>}
 </Screen>;
}
