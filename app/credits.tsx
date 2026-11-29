import React from 'react';
import {View,Text,Pressable,ScrollView,Linking} from 'react-native';
import {router} from 'expo-router';
import {library,images} from '../src/media';
import {Screen,BrandHeader,styles,Photo,Button,c,SectionTitle} from '../src/ui';

export default function PhotoCredits(){
 const photos=Object.values(library);
 return <Screen>
  <BrandHeader eyebrow="RESPONSIBLE TRAVEL PHOTOGRAPHY"/>
  <Button label="← Back to Discover" active={false} onPress={()=>router.push('/')}/>
  <Text style={styles.eyebrow}>THE PHOTOGRAPHIC ARCHIVE</Text>
  <Text style={styles.title}>Real places. Real photographers.</Text>
  <Text style={styles.body}>Every published photograph is linked to its original creator, source and licence. Images are either verified to depict a named destination or labelled as surrounding-area imagery. We don't use a generic hotel photo and claim it is the property.</Text>
  <View style={{borderRadius:24,overflow:'hidden'}}><Photo source={images['Koh Samui']} height={230}><View style={{padding:19,backgroundColor:'#09292187',gap:5}}><Text style={{color:'white',fontSize:22,fontWeight:'900'}}>A thoughtful way to see the world.</Text><Text style={{color:'#DFE9E3',fontSize:12}}>Location-matched images, creator credit, transparent licensing</Text></View></Photo></View>
  <SectionTitle label="Image sources" sub="Tap any photograph credit to see its source or Creative Commons licence."/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:15}}>
   {photos.map(photo=><View key={photo.id} style={[styles.card,{flex:1,flexBasis:290,minWidth:250}]}>
    <Photo source={photo.url} height={185}/>
    <View style={{padding:16,gap:7}}>
     <Text style={styles.heading}>{photo.title}</Text>
     <Text style={styles.body}>{photo.scope==='exact'?'Photographed at this exact named place':'Photo of the destination or surrounding area — not the named venue'}</Text>
     <Text style={{fontSize:12,color:c.green,fontWeight:'800'}}>© {photo.creator} · {photo.licence}</Text>
     <Text style={{fontSize:11,color:c.muted}}>Photos may be cropped to fit cards. No endorsement is implied.</Text>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:9}}>
      <Button label="Original photograph ↗" active={false} onPress={()=>Linking.openURL(photo.sourceUrl).catch(()=>{})}/>
      <Button label="Licence ↗" active={false} onPress={()=>Linking.openURL(photo.licenceUrl).catch(()=>{})}/>
     </View>
    </View>
   </View>)}
  </View>
  <Text style={[styles.body,{fontSize:12}]}>Where venue-specific photography has not been sourced, WANDER uses clearly identified destination scenery. Creator accounts remain fictional examples. For production, creators and hospitality partners can submit approved photo collections with explicit publication rights and accurate location attribution.</Text>
 </Screen>;
}
