import React, {useCallback, useEffect, useRef, useState} from 'react';
import {router} from 'expo-router';
import ExplodedEarth from './ExplodedEarth.web';
import {people,places} from './data';
import {images} from './media';


const degreesToRadians=Math.PI/180;
const fullTurn=2*Math.PI;
const rotationDuration=36000;
const facing=(longitude:number)=>-Math.PI/2-longitude*degreesToRadians;
const thailand=places.find(place=>place.id==='fisher')!;
const continents=['Africa','Antarctica','Asia','Europe','North America','Oceania','South America'] as const;
type Continent=(typeof continents)[number];
const stories=[
 {continent:'Asia' as const,place:{...thailand,destination:'Koh Samui, Thailand'},person:people[0],photo:images.fisher},
 {continent:'Asia' as const,place:{name:'Mount Fuji',destination:'Japan',lat:35.36,lon:138.73},photo:images.japan},
 {continent:'Oceania' as const,place:{name:'Milford Sound',destination:'New Zealand',lat:-44.6483,lon:167.9058},photo:images.forest},
 {continent:'Oceania' as const,place:{name:'Suva',destination:'Fiji',lat:-18.1416,lon:178.4419},photo:images.local},
 {continent:'Oceania' as const,place:{name:'Bora Bora',destination:'French Polynesia',lat:-16.5004,lon:-151.7415},photo:images.hero},
 {continent:'North America' as const,place:{name:'Grand Canyon South Rim',destination:'United States',lat:36.0619,lon:-112.1077},photo:images.sunset},
 {continent:'South America' as const,place:{name:'Santa Cruz Island',destination:'Galápagos, Ecuador',lat:-0.6394,lon:-90.3661},photo:images.hidden},
 {continent:'North America' as const,place:{name:'Willemstad',destination:'Curaçao',lat:12.1084,lon:-68.9335},photo:images.old},
 {continent:'South America' as const,place:{name:'Christ the Redeemer',destination:'Brazil',lat:-22.9519,lon:-43.2105},photo:images.canopy},
 {continent:'Europe' as const,place:{name:'Ponta Delgada',destination:'Azores, Portugal',lat:37.7395,lon:-25.6687},photo:images.forest},
 {continent:'Europe' as const,place:{name:'Eiffel Tower',destination:'France',lat:48.8582,lon:2.2945},photo:images.paris},
 {continent:'Africa' as const,place:{name:'Table Mountain',destination:'South Africa',lat:-33.9628,lon:18.4098},photo:images.coast},
 {continent:'Africa' as const,place:{name:'Zanzibar',destination:'Tanzania',lat:-6.1659,lon:39.2026},photo:images.thailand},
 {continent:'Africa' as const,place:{name:'La Digue',destination:'Seychelles',lat:-4.3554,lon:55.8353},photo:images.coast},
 {continent:'Asia' as const,place:{name:'Hulhulé',destination:'Maldives',lat:4.1833,lon:73.5333},photo:images.silver},
].map(story=>{
 const photo=new URL(story.photo);
 photo.searchParams.set('w','320');
 return {...story,photo:photo.href,angle:facing(story.place.lon)};
});

const antarcticPeninsula={name:'Antarctic Peninsula',destination:'Antarctica',lat:-64.8,lon:-62.8};
type DiscoveryPlace={name:string;destination:string;lat:number;lon:number;id?:string};

function openPlace(place:DiscoveryPlace){
 if(place.id) router.push({pathname:'/place/[id]',params:{id:place.id}});
 else window.open(`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`,'_blank','noopener,noreferrer');
}

export default function WorldPortal(){
 const section = useRef<HTMLElement>(null);
 const overlay = useRef<HTMLDivElement>(null);
 const photoButton = useRef<HTMLButtonElement>(null);
 const connector = useRef<SVGSVGElement>(null);
 const line = useRef<SVGLineElement>(null);
 const pin = useRef<SVGCircleElement>(null);
 const [scene, setScene] = useState({index:0, side:"left"});
 const [paused, setPaused] = useState(false);
 const [expanded, setExpanded] = useState(false);
 const [continent, setContinent] = useState<Continent>("Asia");
 const [scrolled, setScrolled] = useState(false);
 const rotation=useRef(stories[0].angle);
 const featured=useRef(0);
 const story=stories[scene.index];
 const continentPlaces=continent==='Antarctica'
  ? [antarcticPeninsula]
  : stories.filter(item=>item.continent===continent).map(item=>item.place);
 const exploreContinent=(next:Continent)=>{
  const place=next==='Antarctica'?antarcticPeninsula:stories.find(item=>item.continent===next)?.place;
  if(place) rotation.current=facing(place.lon);
  setContinent(next);
 };
 const toggleExplore=()=>{
  if(expanded) rotation.current=stories[featured.current].angle;
  else setContinent(story.continent);
  setExpanded(!expanded);
 };
 const showStory=(index:number)=>setScene(previous=>({index,side:previous.side==="left"?"right":"left"}));
 const nextStory=()=>{
  const next=(featured.current+1)%stories.length;
  rotation.current=stories[next].angle;
  featured.current=next;
  showStory(next);
 };

 useEffect(()=>{
  const track=section.current;
  if(paused || expanded || !track) return;
  let visible=true;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});
  observer.observe(track);
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  let previous=0;
  const spin=(now:number)=>{
   const elapsed=previous?now-previous:0;
   previous=now;
   if(visible && !media.matches && !document.hidden && !overlay.current?.contains(document.activeElement)){
    rotation.current=(rotation.current-fullTurn*Math.min(elapsed,100)/rotationDuration)%fullTurn;
    // The highest cosine is the longitude closest to the center of the visible globe.
    let nearest=featured.current;
    for(let index=0;index<stories.length;index++){
     if(Math.cos(stories[index].angle-rotation.current)>Math.cos(stories[nearest].angle-rotation.current)) nearest=index;
    }
    if(nearest!==featured.current){
     featured.current=nearest;
     showStory(nearest);
    }
   }
   frame=requestAnimationFrame(spin);
  };
  frame=requestAnimationFrame(spin);
  return ()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
  };
 },[paused,expanded]);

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
   .gx-story{position:absolute;z-index:2;--gx-inset:clamp(5%,calc(50% - 315px),26%);--gx-entry-x:-12px;left:var(--gx-inset);top:15%;width:clamp(120px,23%,194px);display:grid;justify-items:center;gap:5px;text-align:center;animation:gx-rise .5s ease-out both}
   .gx-story-right{--gx-entry-x:12px;left:auto;right:var(--gx-inset)}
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
   .gx-continents,.gx-continent-places{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px auto;max-width:640px}
   .gx-continents button,.gx-continent-places button{min-height:32px;padding:4px 9px;border:1px solid #abc1ca55;border-radius:16px;background:#0b1b26;color:#e0e9eb;font-size:12px}
   .gx-continents button[aria-pressed="true"]{background:#f4c7a8;color:#13232d;border-color:#f4c7a8}
   .gx-continent-places button{border-color:transparent;text-decoration:underline;text-underline-offset:3px}
   .gx-control{display:flex;flex-wrap:wrap;justify-content:center;column-gap:18px}
   .gx-control button{min-height:40px}
   .gx-control button:first-child,.gx button:hover{color:#f4c7a8}
   @keyframes gx-rise{from{opacity:0;translate:var(--gx-entry-x) 8px;scale:.88}to{opacity:1;translate:0 0;scale:1}}
   @media(max-width:600px){
    .gx-story{--gx-inset:2%;top:8%;width:38%}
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
     <div className="gx-real-earth"><ExplodedEarth expanded={expanded} location={story.place} onProject={project} rotation={rotation}/></div>
     {!expanded && story && <div className="gx-overlay" ref={overlay} inert={scrolled} aria-hidden={scrolled}>
      <svg className="gx-connector" ref={connector} aria-hidden="true">
       <line ref={line}/><circle ref={pin} r="4"/>
      </svg>
      <article key={story.place.name} className={`gx-story gx-story-${scene.side}`}>
       <button ref={photoButton} type="button" className="gx-photo" aria-label={`Open ${story.place.name}`}
        onClick={()=>openPlace(story.place)}>
        <img src={story.photo} alt="" width="116" height="116"/>
       </button>
       <div className="gx-caption">
        <strong>{story.place.name}</strong>
        {story.person && <a href={`${process.env.EXPO_BASE_URL??''}/creator/${story.person.id}`}>{story.person.name}</a>}
       </div>
      </article>
     </div>}
    </div>
    <div className="gx-intro">
     <h1>{expanded?continent:'There is more out there.'}</h1>
     {expanded && <>
      <nav className="gx-continents" aria-label="Explore by continent">
       {continents.map(name=><button key={name} type="button" aria-pressed={continent===name}
        onClick={()=>exploreContinent(name)}>{name}</button>)}
      </nav>
      <div className="gx-continent-places" role="group" aria-label={`Featured places in ${continent}`}>
       {continentPlaces.map(place=><button key={place.name} type="button" onClick={()=>openPlace(place)}>
        {place.name} ↗
       </button>)}
      </div>
     </>}
     {story && !expanded && !scrolled && <p>Illustrative photo · {story.place.destination}</p>}
     <div className="gx-control">
      {stories.length>1 && !expanded && !scrolled && <button type="button" onClick={nextStory}>Next discovery</button>}
      {!expanded && <button className="gx-spin" type="button" onClick={()=>setPaused(value=>!value)}>{paused?'Resume animation':'Pause animation'}</button>}
      <button type="button" aria-pressed={expanded} onClick={toggleExplore}>
       {expanded?'Reassemble the world':'Explore the world within'}
      </button>
     </div>
    </div>
   </div>
  </section>
 </>;
}
