import React, {useEffect, useRef, useState} from 'react';
import {router} from 'expo-router';
import ExplodedEarth from './ExplodedEarth';

const branches = [
 {title:'Explore map', description:'Find places worth the journey', route:'/map', side:'right', level:'upper'},
 {title:'Creators', description:'Discover places through people', route:'/creators', side:'left', level:'upper'},
 {title:'Save discoveries', description:'Keep what inspires you', route:'/inbox', side:'right', level:'lower'},
 {title:'My trips', description:'Make the world your own', route:'/trips', side:'left', level:'lower'},
] as const;

export default function WorldPortal(){
 const section = useRef<HTMLElement>(null);
 const panel = useRef<HTMLDivElement>(null);
 const rotation = useRef(0);
 const scrollToProgress = useRef<(progress:number)=>void>(()=>{});
 const [active, setActive] = useState(-1);
 const [expanded, setExpanded] = useState(false);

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
   setActive(Math.min(branches.length-1, Math.floor(rotation.current*5)-1));
  };
  scrollToProgress.current = progress => {
   const {passed, distance} = measure();
   scroller.scrollBy({top:distance*progress-passed, behavior:motion.matches?'instant':'smooth'});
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
 },[]);

 const branch = branches[active];
 return <>
  <style>{`
   .gx{height:calc(var(--gx-viewport,100svh) * 2.4);position:relative;color:#f3f3ed;font-family:Arial,Helvetica,sans-serif}
   .gx-panel{position:sticky;top:0;height:var(--gx-viewport,100svh);overflow:hidden;isolation:isolate;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 48%,#142634,#090d12 65%,#06080b)}
   .gx-top{z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px clamp(14px,4vw,55px) 0}
   .gx-brand{font-size:19px;letter-spacing:.2em;font-weight:750}
   .gx-brand span,.gx-branch span{color:#e8bfa1}
   .gx-topnav{display:flex;gap:clamp(8px,2vw,30px)}
   .gx button{cursor:pointer}
   .gx button:focus-visible{outline:2px solid #f4d1b5;outline-offset:4px}
   .gx-topnav button,.gx-control button{padding:9px 0;border:0;background:none;color:#ced9dc;font-size:11px;letter-spacing:.08em}
   .gx-stage{position:relative;container-type:size;flex:1;min-height:0;max-height:min(65svh,105vw);width:100%;margin:auto 0}
   .gx-real-earth{position:absolute;inset:0}
   .gx-lines{position:absolute;top:50%;left:50%;width:100cqh;height:100cqh;transform:translate(-50%,-50%);overflow:visible;pointer-events:none}
   .gx-lines path{fill:none;stroke:#efbb98;stroke-width:1.4;vector-effect:non-scaling-stroke;animation:gx-draw .55s ease-out backwards}
   .gx-lines circle{fill:#ffe1c8;filter:drop-shadow(0 0 4px #efbb98)}
   .gx-lines-mobile{display:none}
   .gx-branch{position:absolute;z-index:2;left:calc(50% + 39cqh);top:calc(50% - 24cqh);max-width:calc(50% - 39cqh - 6px);width:max-content;transform:translateY(-50%);text-align:left;border:0;background:none;color:#faf4ea;padding:8px;animation:gx-reveal .4s .12s ease-out both}
   .gx-branch[data-side=left]{left:auto;right:calc(50% + 39cqh);text-align:right}
   .gx-branch[data-level=lower]{top:calc(50% + 24cqh)}
   .gx-branch strong{display:block;font:400 clamp(17px,2.3vw,34px)/1.05 Georgia,serif}
   .gx-branch small{display:block;margin-top:6px;font-size:11px;line-height:1.35;color:#b8cbd3}
   .gx-branch:hover strong,.gx-topnav button:hover,.gx-control button:hover{color:#f4c7a8}
   .gx-intro{text-align:center;padding:0 12px 13px}
   .gx-intro h1{font:400 clamp(28px,5vw,67px)/1.02 Georgia,serif;letter-spacing:-.045em;margin:0 0 5px}
   .gx-control{display:flex;flex-wrap:wrap;justify-content:center;column-gap:18px}
   .gx-control button{min-height:36px}
   .gx-control button:first-child{color:#f4c7a8}
   @keyframes gx-draw{from{stroke-dasharray:1 1;stroke-dashoffset:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}
   @keyframes gx-reveal{from{opacity:0}to{opacity:1}}
   @media(max-width:920px){
    .gx-lines-desktop{display:none}
    .gx-lines-mobile{display:block}
    .gx-branch,.gx-branch[data-side=left]{left:50%;right:auto;top:calc(50% + 38cqh);transform:translateX(-50%);max-width:92%;text-align:center;padding:3px 8px}
    .gx-branch[data-level=lower]{top:calc(50% + 38cqh)}
    .gx-branch small{margin-top:3px}
   }
   @media(max-width:420px){.gx-topnav button{font-size:10px;letter-spacing:0}.gx-brand{font-size:15px}}
   @media(prefers-reduced-motion:reduce){.gx-lines path,.gx-branch{animation:none}}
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
     <div className="gx-real-earth"><ExplodedEarth expanded={expanded} rotation={rotation}/></div>
     {branch && (()=>{
      const x = branch.side === 'right' ? 1 : -1;
      const y = branch.level === 'lower' ? 1 : -1;
      return <React.Fragment key={branch.route}>
       <svg className="gx-lines gx-lines-desktop" viewBox="-50 -50 100 100" aria-hidden="true">
        <path d={`M ${x*22} ${y*12} L ${x*32} ${y*24} H ${x*39}`} pathLength="1"/>
        <circle cx={x*22} cy={y*12} r=".55"/>
       </svg>
       <svg className="gx-lines gx-lines-mobile" viewBox="-50 -50 100 100" aria-hidden="true">
        <path d={`M ${x*15} 20 L ${x*19} 31 H 0 V 38`} pathLength="1"/>
        <circle cx={x*15} cy="20" r=".55"/>
       </svg>
       <button className="gx-branch" data-side={branch.side} data-level={branch.level}
        type="button" aria-label={branch.title} onClick={()=>router.push(branch.route)}>
        <strong>{branch.title} <span aria-hidden="true">↗</span></strong>
        <small>{branch.description}</small>
       </button>
      </React.Fragment>;
     })()}
    </div>

    <div className="gx-intro">
     <h1>There is more out there.</h1>
     <div className="gx-control">
      <button type="button" onClick={()=>active===3?router.push('/discover'):scrollToProgress.current((active+2)/5+.07)}>
       {active<0?'Scroll to explore ↓':active===3?'Continue to Discover ↗':'Next branch ↓'}
      </button>
      <button type="button" aria-pressed={expanded} onClick={()=>setExpanded(value=>!value)}>
       {expanded?'Reassemble the world':'Explore the world within'}
      </button>
     </div>
    </div>
   </div>
  </section>
 </>;
}
