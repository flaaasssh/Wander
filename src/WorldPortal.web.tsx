import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {router} from 'expo-router';
import ExplodedEarth from './ExplodedEarth.web';
import {people} from './data';
import {images} from './media';
import {useWander} from './store';

export default function WorldPortal(){
 const section = useRef<HTMLElement>(null);
 const overlay = useRef<HTMLDivElement>(null);
 const photoButton = useRef<HTMLButtonElement>(null);
 const connector = useRef<SVGSVGElement>(null);
 const line = useRef<SVGLineElement>(null);
 const pin = useRef<SVGCircleElement>(null);
 const [scene, setScene] = useState(0);
 const [paused, setPaused] = useState(false);
 const [expanded, setExpanded] = useState(false);
 const [scrolled, setScrolled] = useState(false);
 const {places, recs} = useWander();
 const stories = useMemo(()=>places.flatMap((place,index)=>{
  const recommenders = people.filter(person=>person.id!=='me' && recs.some(rec=>
   rec.placeId===place.id && rec.personId===person.id && !rec.sponsored));
  if(!recommenders.length || !images[place.id]) return [];
  const person = recommenders[index % recommenders.length];
  const photo = new URL(images[place.id]);
  photo.searchParams.set('w','320');
  return [{place, person, photo:photo.href}];
 }),[places,recs]);
 const story = stories[scene % stories.length];
 const nextStory = useCallback(()=>setScene(value=>value+1),[]);

 useEffect(()=>{
  if(paused || expanded || scrolled || stories.length<2) return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const timer=window.setInterval(()=>{
   if(!motion.matches && !document.hidden && !overlay.current?.contains(document.activeElement)) nextStory();
  },5000);
  return ()=>window.clearInterval(timer);
 },[paused,expanded,scrolled,stories.length,nextStory,scene]);

 useEffect(()=>{
  const track=section.current;
  if(!track) return;
  let root=track.parentElement;
  while(root && !/^(auto|scroll|overlay)$/.test(getComputedStyle(root).overflowY)) root=root.parentElement;
  const scroller=root ?? window;
  const update=()=>{
   const viewport=root?.getBoundingClientRect().top ?? 0;
   const passed=viewport-track.getBoundingClientRect().top;
   const progress=Math.max(0,Math.min(1,(passed-12)/132));
   track.style.setProperty('--gx-story-opacity',String(1-progress));
   setScrolled(progress===1);
  };
  track.style.setProperty('--gx-viewport',`${root?.clientHeight ?? window.innerHeight}px`);
  const resize=()=>{
   track.style.setProperty('--gx-viewport',`${root?.clientHeight ?? window.innerHeight}px`);
   update();
  };
  scroller.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',resize);
  update();
  return ()=>{
   scroller.removeEventListener('scroll',update);
   window.removeEventListener('resize',resize);
  };
 },[]);

 const project=useCallback(({x,y,visible}:{x:number;y:number;visible:boolean})=>{
  const svg=connector.current;
  const photo=photoButton.current;
  if(!svg || !photo || !line.current || !pin.current) return;
  svg.style.visibility=visible?'visible':'hidden';
  if(!visible) return;
  const bounds=svg.getBoundingClientRect();
  const bubble=photo.getBoundingClientRect();
  const targetX=x*bounds.width;
  const targetY=y*bounds.height;
  line.current.setAttribute('x1',String(bubble.left+bubble.width/2-bounds.left));
  line.current.setAttribute('y1',String(bubble.top+bubble.height/2-bounds.top));
  line.current.setAttribute('x2',String(targetX));
  line.current.setAttribute('y2',String(targetY));
  pin.current.setAttribute('cx',String(targetX));
  pin.current.setAttribute('cy',String(targetY));
 },[]);

 return <>
  <style>{`
   .gx{position:relative;color:#f3f3ed;font-family:Arial,Helvetica,sans-serif}
   .gx-panel{height:max(480px,calc(var(--gx-viewport,100svh) - 90px));overflow:hidden;isolation:isolate;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 49%,#17364a,#0a131d 61%,#06080d);border-radius:14px}
   .gx-top{z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px clamp(14px,4vw,55px) 0}
   .gx-brand{font-size:19px;letter-spacing:.2em;font-weight:750}
   .gx-brand span{color:#e8bfa1}
   .gx-topnav{display:flex;gap:clamp(8px,2vw,30px)}
   .gx button{cursor:pointer}
   .gx button:focus-visible,.gx a:focus-visible{outline:2px solid #f4d1b5;outline-offset:4px}
   .gx-topnav button,.gx-control button{padding:9px 0;border:0;background:none;color:#e0e9eb;font-size:12px}
   .gx-stage{position:relative;flex:1;min-height:0;max-height:min(71svh,114vw);width:100%;margin:auto 0}
   .gx-real-earth{position:absolute;inset:0}
   .gx-story{position:absolute;z-index:2;left:clamp(5%,calc(50% - 315px),26%);top:15%;width:clamp(120px,23%,194px);display:grid;justify-items:center;gap:5px;text-align:center;animation:gx-rise .5s ease-out both}
   .gx-overlay{position:absolute;inset:0;opacity:var(--gx-story-opacity,1);pointer-events:none}
   .gx-overlay .gx-story{pointer-events:auto}
   .gx-connector{position:absolute;inset:0;width:100%;height:100%;visibility:hidden;overflow:visible}
   .gx-connector line{stroke:#ffe0bd;stroke-width:1.5}
   .gx-connector circle{fill:#fff4df;stroke:#c3794e;stroke-width:2}
   .gx-photo{width:clamp(64px,10vw,116px);aspect-ratio:1;padding:0;border:2px solid #e8c7ac;border-radius:50%;overflow:hidden;background:#22475b;box-shadow:0 0 0 5px #d0e7f522,0 7px 25px #000a}
   .gx-photo img{width:100%;height:100%;object-fit:cover;display:block}
   .gx-story strong{color:#fff;font-size:clamp(12px,1.5vw,16px);line-height:1.2}
   .gx-caption{padding:6px 8px;display:grid;gap:3px;border-radius:8px;background:#081019ed}
   .gx-story a{font-size:11px;color:#ecd2bd;text-underline-offset:2px}
   .gx-intro{text-align:center;padding:0 12px 14px}
   .gx-intro h1{font:400 clamp(28px,5vw,67px)/1.02 Georgia,serif;letter-spacing:-.045em;margin:0 0 5px}
   .gx-intro p{color:#bacbd4;font-size:11px;margin:4px 0}
   .gx-control{display:flex;flex-wrap:wrap;justify-content:center;column-gap:18px}
   .gx-control button{min-height:40px}
   .gx-control button:first-child,.gx button:hover{color:#f4c7a8}
   @keyframes gx-rise{from{opacity:0;translate:0 12px;scale:.88}to{opacity:1;translate:0 0;scale:1}}
   @media(max-width:600px){
    .gx-story{left:2%;top:8%;width:38%}
    .gx-brand{font-size:15px}
    .gx-topnav button{font-size:11px}
   }
   @media(prefers-reduced-motion:reduce){.gx-story{animation:none}.gx-spin{display:none}}
  `}</style>
  <section className="gx" ref={section} aria-label="WANDER globe introduction">
   <div className="gx-panel">
    <header className="gx-top">
     <div className="gx-brand">WANDER<span>.</span></div>
     <nav className="gx-topnav" aria-label="Intro quick navigation">
      <button type="button" aria-label="Explore the interactive map" onClick={()=>router.push('/map')}>Explore</button>
      <button type="button" onClick={()=>router.push('/creators')}>Creators</button>
      <button type="button" onClick={()=>router.push('/mine')}>My Wander</button>
     </nav>
    </header>
    <div className="gx-stage" aria-label="3D Earth globe">
     <div className="gx-real-earth"><ExplodedEarth expanded={expanded} location={story?.place} onProject={project} paused={paused}/></div>
     {!expanded && story && <div className="gx-overlay" ref={overlay} inert={scrolled} aria-hidden={scrolled}>
      <svg className="gx-connector" ref={connector} aria-hidden="true">
       <line ref={line}/><circle ref={pin} r="4"/>
      </svg>
      <article key={story.place.id} className="gx-story">
       <button ref={photoButton} type="button" className="gx-photo" aria-label={`Open ${story.place.name}`}
        onClick={()=>router.push({pathname:'/place/[id]',params:{id:story.place.id}})}>
        <img src={story.photo} alt="" width="116" height="116"/>
       </button>
       <div className="gx-caption">
        <strong>{story.place.name}</strong>
        <a href={`${process.env.EXPO_BASE_URL??''}/creator/${story.person.id}`} onClick={event=>{
         if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
         event.preventDefault();
         router.push({pathname:'/creator/[id]',params:{id:story.person.id}});
        }}>{story.person.name}</a>
       </div>
      </article>
     </div>}
    </div>
    <div className="gx-intro">
     <h1>There is more out there.</h1>
     {story && !expanded && !scrolled && <p>Illustrative photo · {story.place.destination}</p>}
     <div className="gx-control">
      {stories.length>1 && !expanded && !scrolled && <button type="button" onClick={nextStory}>Next recommendation</button>}
      <button className="gx-spin" type="button" onClick={()=>setPaused(value=>!value)}>{paused?'Resume animation':'Pause animation'}</button>
      <button type="button" aria-pressed={expanded} onClick={()=>setExpanded(value=>!value)}>
       {expanded?'Reassemble the world':'Explore the world within'}
      </button>
     </div>
    </div>
   </div>
  </section>
 </>;
}
