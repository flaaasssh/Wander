import React, {useEffect, useMemo, useRef, useState} from 'react';
import {router} from 'expo-router';
import ExplodedEarth from './ExplodedEarth.web';
import {people} from './data';
import {images} from './media';
import {useWander} from './store';

export default function WorldPortal(){
 const section = useRef<HTMLElement>(null);
 const panel = useRef<HTMLDivElement>(null);
 const rotation = useRef(0);
 const scrollToProgress = useRef<(progress:number)=>void>(()=>{});
 const [scene, setScene] = useState(0);
 const [paused, setPaused] = useState(false);
 const [expanded, setExpanded] = useState(false);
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
 const sceneCount = Math.max(1, stories.length-1);
 const visible = stories.slice(scene,scene+2);

 useEffect(()=>{
  const track = section.current;
  const sticky = panel.current;
  if(!track || !sticky) return;
  let root = track.parentElement;
  while(root && !/^(auto|scroll|overlay)$/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
  const scroller = root ?? window;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const measure = () => ({
   passed: (root?.getBoundingClientRect().top ?? 0) - track.getBoundingClientRect().top,
   distance: Math.max(1, track.offsetHeight - sticky.offsetHeight),
  });
  const update = () => {
   const {passed, distance} = measure();
   rotation.current = Math.max(0, Math.min(1, passed/distance));
   setScene(Math.min(sceneCount-1, Math.floor(rotation.current*sceneCount)));
  };
  scrollToProgress.current = next => {
   const {passed, distance} = measure();
   scroller.scrollBy({top:distance*next-passed, behavior:motion.matches?'instant':'smooth'});
  };
  const resize = () => {
   track.style.setProperty('--gx-viewport', `${root?.clientHeight ?? window.innerHeight}px`);
   update();
  };
  const observer = new ResizeObserver(resize);
  if(root) observer.observe(root);
  scroller.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', resize);
  resize();
  return () => {
   scroller.removeEventListener('scroll', update);
   window.removeEventListener('resize', resize);
   observer.disconnect();
  };
 },[sceneCount]);

 return <>
  <style>{`
   .gx{height:calc(var(--gx-viewport,100svh) * 2.15);position:relative;color:#f3f3ed;font-family:Arial,Helvetica,sans-serif}
   .gx-panel{position:sticky;top:0;height:var(--gx-viewport,100svh);overflow:hidden;isolation:isolate;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 49%,#17364a,#0a131d 61%,#06080d);border-radius:14px}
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
   .gx-story:nth-of-type(even){left:auto;right:clamp(5%,calc(50% - 315px),26%);top:auto;bottom:8%}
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
    .gx-story:nth-of-type(even){right:2%;bottom:1%}
    .gx-brand{font-size:15px}
    .gx-topnav button{font-size:11px}
   }
   @media(prefers-reduced-motion:reduce){.gx-story{animation:none}.gx-spin{display:none}}
  `}</style>
  <section className="gx" ref={section} aria-label="WANDER globe introduction">
   <div className="gx-panel" ref={panel}>
    <header className="gx-top">
     <div className="gx-brand">WANDER<span>.</span></div>
     <nav className="gx-topnav" aria-label="Intro quick navigation">
      <button type="button" aria-label="Explore the interactive map" onClick={()=>router.push('/map')}>Explore</button>
      <button type="button" onClick={()=>router.push('/creators')}>Creators</button>
      <button type="button" onClick={()=>router.push('/mine')}>My Wander</button>
     </nav>
    </header>
    <div className="gx-stage" aria-label="3D Earth globe">
     <div className="gx-real-earth"><ExplodedEarth expanded={expanded} rotation={rotation} paused={paused}/></div>
     {!expanded && visible.map(({place,person,photo})=><article key={place.id} className="gx-story">
      <button type="button" className="gx-photo" aria-label={`Open ${place.name}`}
       onClick={()=>router.push({pathname:'/place/[id]',params:{id:place.id}})}>
       <img src={photo} alt="" width="116" height="116"/>
      </button>
      <div className="gx-caption">
       <strong>{place.name}</strong>
       <a href={`${process.env.EXPO_BASE_URL??''}/creator/${person.id}`} onClick={event=>{
        if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        router.push({pathname:'/creator/[id]',params:{id:person.id}});
       }}>{person.name}</a>
      </div>
     </article>)}
    </div>
    <div className="gx-intro">
     <h1>There is more out there.</h1>
     {visible.length>0 && !expanded && <p>Illustrative photos · {visible.map(({place})=>place.destination).filter((name,i,names)=>names.indexOf(name)===i).join(' / ')}</p>}
     <div className="gx-control">
      <button type="button" onClick={()=>scene===sceneCount-1?router.push('/discover'):scrollToProgress.current((scene+1.25)/sceneCount)}>
       {scene===sceneCount-1?'Continue to Discover':'Next recommendations'}
      </button>
      <button className="gx-spin" type="button" onClick={()=>setPaused(value=>!value)}>{paused?'Resume rotation':'Pause rotation'}</button>
      <button type="button" aria-pressed={expanded} onClick={()=>setExpanded(value=>!value)}>
       {expanded?'Reassemble the world':'Explore the world within'}
      </button>
     </div>
    </div>
   </div>
  </section>
 </>;
}
