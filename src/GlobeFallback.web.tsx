import React,{useEffect,useRef} from 'react';
import {continentOutlines} from './continentOutlines';

const boxByContinent={
 'North America':'12 0 482 265',
 'South America':'285 217 167 226',
 Europe:'410 20 315 145',
 Africa:'480 150 220 228',
 Asia:'615 24 465 248',
 Oceania:'850 240 230 170',
 Antarctica:'0 448 1080 92',
} as const;

const size=176;
const radians=Math.PI/180;
const turn=2*Math.PI;
const wrap=(angle:number)=>((angle%turn)+turn)%turn;

export default function GlobeFallback({expanded,surfaceUrl,location,rotation,onProject}:{
 expanded:boolean;
 surfaceUrl:string;
 location?:{lat:number;lon:number};
 rotation:React.RefObject<number>;
 onProject:(point:{x:number;y:number;visible:boolean})=>void;
}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const marker=useRef(location);
 useEffect(()=>{marker.current=location},[location]);
 useEffect(()=>{
  const globe=canvas.current;
  const host=stage.current;
  if(expanded||!globe||!host) return;
  const context=globe.getContext('2d');
  const source=document.createElement('canvas');
  source.width=720;
  source.height=360;
  const sourceContext=source.getContext('2d',{willReadFrequently:true});
  if(!context||!sourceContext) return;
  const image=new Image();
  let texture:ImageData|undefined;
  image.onload=()=>{
   sourceContext.drawImage(image,0,0,source.width,source.height);
   texture=sourceContext.getImageData(0,0,source.width,source.height);
  };
  image.src=surfaceUrl;

  const output=context.createImageData(size,size);
  const samples:Array<{offset:number;longitude:number;row:number;light:number}>=[];
  for(let y=0;y<size;y++){
   const vertical=1-2*(y+.5)/size;
   const row=Math.min(source.height-1,Math.floor((.5-Math.asin(vertical)/Math.PI)*source.height));
   for(let x=0;x<size;x++){
    const horizontal=2*(x+.5)/size-1;
    const depth=1-horizontal*horizontal-vertical*vertical;
    if(depth<=0) continue;
    const front=Math.sqrt(depth);
    samples.push({offset:4*(y*size+x),longitude:Math.atan2(horizontal,front),row,light:.50+.38*front+.12*(vertical-horizontal)});
   }
  }

  let frame=0;
  let previous=NaN;
  let lastDraw=-Infinity;
  const render=(now:number)=>{
   frame=requestAnimationFrame(render);
   if(document.hidden||!host.getBoundingClientRect().height) return;
   const angle=rotation.current;
   const center=-Math.PI/2-angle;
   if(texture&&previous!==angle&&now-lastDraw>=30){
    for(const sample of samples){
     const column=Math.floor(wrap(center+sample.longitude+Math.PI)/turn*source.width);
     const index=4*(sample.row*source.width+column);
     for(let channel=0;channel<3;channel++) output.data[sample.offset+channel]=texture.data[index+channel]*sample.light;
     output.data[sample.offset+3]=255;
    }
    context.putImageData(output,0,0);
    lastDraw=now;
    previous=angle;
   }
   const place=marker.current;
   if(place){
    const delta=place.lon*radians-center;
    const latitude=place.lat*radians;
    const bounds=host.getBoundingClientRect();
    const radius=globe.getBoundingClientRect().width/2;
    onProject({
     x:.5+Math.cos(latitude)*Math.sin(delta)*radius/bounds.width,
     y:.5-Math.sin(latitude)*radius/bounds.height,
     visible:Math.cos(delta)>0,
    });
   }
  };
  frame=requestAnimationFrame(render);
  return ()=>{cancelAnimationFrame(frame);image.onload=null;};
 },[expanded,onProject,rotation,surfaceUrl]);

 return <div ref={stage} className="gx-fallback">
  <style>{`
   .gx-fallback{position:absolute;inset:0;display:grid;place-items:center;container-type:size}
   .gx-fallback canvas{width:min(72cqh,82cqw);aspect-ratio:1;border-radius:50%;box-shadow:0 0 22px #c5d7ed24}
   .gx-fallback-pieces{width:min(94%,850px);height:92%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:8px}
   .gx-fallback-piece{min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffe0bd;font:600 clamp(10px,2.8cqw,15px)/1.2 Arial;text-align:center;animation:gx-piece-spread .65s ease-out both}
   .gx-fallback-piece svg{width:86%;min-height:0;flex:1;filter:drop-shadow(0 0 6px #65b4cb66)}
   @keyframes gx-piece-spread{from{opacity:0;scale:.4}to{opacity:1;scale:1}}
   @container(max-width:500px){.gx-fallback-pieces{grid-template-columns:repeat(3,minmax(0,1fr))}}
   @media(prefers-reduced-motion:reduce){.gx-fallback-piece{animation:none}}
  `}</style>
  {expanded?<div className="gx-fallback-pieces" aria-label="Seven continent outlines">
   {(Object.keys(boxByContinent) as Array<keyof typeof boxByContinent>).map(name=><div className="gx-fallback-piece" key={name}>
    <svg viewBox={boxByContinent[name]} aria-hidden="true">
     <path fill="#76a9a2" stroke="#b8dccd" strokeWidth="1" d={continentOutlines[name]}/>
    </svg>
    <span>{name}</span>
   </div>)}
  </div>:<canvas ref={canvas} width={size} height={size} aria-label="Earth globe illustration"/>}
 </div>;
}
