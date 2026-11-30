import React from 'react';
import {BrandHeader, Screen} from '../src/ui';
import {Trips} from '../src/Trips';

export default function TripsPage(){
 return <Screen>
  <BrandHeader eyebrow="YOUR WORLD, YOUR WAY"/>
  <Trips/>
 </Screen>;
}
