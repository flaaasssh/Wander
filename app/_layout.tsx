import {Tabs} from 'expo-router';
import {Platform,useWindowDimensions} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {Ionicons} from '@expo/vector-icons';
import {Provider} from '../src/store';
import {CloudProvider} from '../src/cloud';
import ShareRoot from '../src/ShareRoot';
import ShareReceiver from '../src/ShareReceiver';
import {c} from '../src/ui';

const icon=(name:React.ComponentProps<typeof Ionicons>['name'])=>({color,size}:{color:string;size:number})=><Ionicons name={name} color={color} size={size}/>;
export default function Layout(){
 const {width}=useWindowDimensions();const desktop=Platform.OS==='web'&&width>=1024;
 return <ShareRoot><CloudProvider><Provider><StatusBar style="light"/><ShareReceiver/>
  <Tabs screenOptions={{
   headerShown:false,sceneStyle:{backgroundColor:c.cream},
   tabBarActiveTintColor:c.green,tabBarInactiveTintColor:c.muted,
   tabBarStyle:{display:desktop?'none':'flex',minHeight:65,paddingTop:7,backgroundColor:c.surface,borderTopColor:c.line,borderTopWidth:1,elevation:0},
   tabBarLabelStyle:{fontSize:10,fontWeight:'700',letterSpacing:.1},
   tabBarHideOnKeyboard:true,
  }}>
   <Tabs.Screen name="index" options={{title:'Home',tabBarButtonTestID:'nav-home',tabBarIcon:icon('home-outline')}}/>
   <Tabs.Screen name="discover" options={{title:'Discover',tabBarButtonTestID:'nav-discover',tabBarIcon:icon('compass-outline')}}/>
   <Tabs.Screen name="map" options={{title:'Map',tabBarButtonTestID:'nav-map',tabBarIcon:icon('map-outline')}}/>
   <Tabs.Screen name="trips" options={{title:'Trips',tabBarButtonTestID:'nav-trips',tabBarIcon:icon('airplane-outline')}}/>
   <Tabs.Screen name="mine" options={{href:null,title:'My Profile'}}/>
   <Tabs.Screen name="creators" options={{href:null,title:'Creators'}}/>
   <Tabs.Screen name="contribute" options={{href:null,title:'Contribute'}}/>
   <Tabs.Screen name="collab" options={{href:null,title:'Collab'}}/>
   <Tabs.Screen name="journey" options={{href:null,title:'Journey'}}/>
   <Tabs.Screen name="inbox" options={{href:null,title:'Discovery Inbox'}}/>
   <Tabs.Screen name="place/[id]" options={{href:null,title:'Place'}}/>
   <Tabs.Screen name="creator/[id]" options={{href:null,title:'Profile'}}/>
  </Tabs>
 </Provider></CloudProvider></ShareRoot>;
}
