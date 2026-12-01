import React from 'react';
import {ShareIntentProvider} from 'expo-share-intent';
export default function ShareRoot({children}:{children:React.ReactNode}){return <ShareIntentProvider options={{resetOnBackground:false}}>{children}</ShareIntentProvider>;}
