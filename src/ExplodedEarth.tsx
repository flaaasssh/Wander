import React from 'react';
import {View,Text} from 'react-native';

// Platform-neutral type fallback for TypeScript resolution.
// On web, Metro resolves ExplodedEarth.web.tsx with a real Three.js scene.
export default function ExplodedEarth({expanded:_expanded=false}:{expanded?:boolean;rotation?:React.RefObject<number>}){
 return <View accessibilityLabel="Earth illustration" style={{flex:1,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:80}}>🌎</Text></View>;
}
