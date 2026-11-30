import React,{useState} from 'react';
import {router} from 'expo-router';

// The opening is an intentionally light, CSS-layered *prototype* of an
// exploded globe. It does not pretend to be a physically accurate 3D model.
// Each clipped Earth shell shares the same moving NASA Blue Marble texture.
// For a cinematic production render, replace the shell with a licensed 3D asset.
const earth='https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57730/land_ocean_ice_2048.jpg';
const sections=[
 {no:'01',title:'Explore map',description:'Find places worth the journey',route:'/map'},
 {no:'02',title:'Creators',description:'Discover places through people',route:'/creators'},
 {no:'03',title:'Save discoveries',description:'Keep what inspires you',route:'/inbox'},
 {no:'04',title:'My trips',description:'Make the world your own',route:'/mine?tab=Trips'}
] as const;
const layers=[
 {name:'outer',label:'ATMOSPHERE'},
 {name:'north',label:'NORTHERN HEMISPHERE'},
 {name:'mid',label:'EQUATORIAL BELT'},
 {name:'south',label:'SOUTHERN HEMISPHERE'},
 {name:'core',label:'THE CORE'}
] as const;

export default function WorldPortal(){
 const [expanded,setExpanded]=useState(false);
 const [sequence,setSequence]=useState(0);
 const replay=()=>{setExpanded(false);setSequence(v=>v+1)};
 return <>
 <style>{`
 .gx{color:#F3F3ED;background:#0A0D10;position:relative;isolation:isolate;border-radius:3px;overflow:hidden;min-height:770px;font-family:Arial,Helvetica,sans-serif;}
 .gx:before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 47%,#142634 0%,#0A0D10 57%,#06080A 100%);}
 .gx-top{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:24px clamp(20px,4vw,55px) 4px;letter-spacing:.12em;}
 .gx-brand{font-size:19px;letter-spacing:.23em;font-weight:750;color:#F4F3ED;white-space:nowrap;}
 .gx-brand span{color:#DBB99D;}
 .gx-topnote{color:#9AADB5;font-size:10px;letter-spacing:.2em;text-transform:uppercase;white-space:nowrap;}
 .gx-topnav{display:flex;gap:clamp(8px,2vw,30px);align-items:center;}
 .gx-topnav button{background:none;color:#B8C4C5;border:0;cursor:pointer;padding:9px 0;font-size:10px;letter-spacing:.14em;text-transform:uppercase;}
 .gx-topnav button:hover,.gx-topnav button:focus-visible{color:#F0C6A8;outline-offset:5px;}
 .gx-stage{height:530px;position:relative;z-index:2;display:flex;justify-content:center;align-items:center;perspective:1100px;}
 .gx-stage:before{content:'';position:absolute;width:min(93%,690px);height:75%;border-radius:50%;background:radial-gradient(ellipse,#23495F27 0%,transparent 66%);filter:blur(30px);pointer-events:none;}
 .gx-earth{--diameter:330px;position:relative;width:var(--diameter);height:var(--diameter);filter:drop-shadow(0 24px 30px #000B);}
 .gx-body{position:absolute;inset:0;border-radius:50%;overflow:visible;}
 .gx-part{position:absolute;inset:0;border-radius:50%;overflow:hidden;filter:drop-shadow(0 1px 5px #07131DAA);backface-visibility:hidden;will-change:transform;}
 .gx-layer{position:absolute;inset:0;border-radius:50%;overflow:hidden;}
 .gx-texture{position:absolute;inset:0;width:400%;height:100%;background-image:url('${earth}');background-size:50% 100%;background-repeat:repeat-x;animation:gx-rotate 28s linear infinite;will-change:transform;}
 .gx-light{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 26%,#FFFFFF2E,transparent 37%),radial-gradient(ellipse at 50% 42%,transparent 30%,#05162244 68%,#01080CEB 100%),linear-gradient(90deg,#08152299,transparent 38%,#03111D99);box-shadow:inset -17px -18px 40px #0009,inset 3px 2px 12px #DBF7FD61;pointer-events:none;}
 .gx-part--north .gx-layer{clip-path:polygon(0% 0%,100% 0%,100% 38%,0% 38%);}
 .gx-part--mid .gx-layer{clip-path:polygon(0% 35%,100% 35%,100% 64%,0% 64%);}
 .gx-part--south .gx-layer{clip-path:polygon(0% 61%,100% 61%,100% 100%,0% 100%);}
 .gx-part--north{animation:gx-north 7.2s cubic-bezier(.23,.7,.26,1) both;}
 .gx-part--mid{animation:gx-mid 7.2s cubic-bezier(.23,.7,.26,1) both;}
 .gx-part--south{animation:gx-south 7.2s cubic-bezier(.23,.7,.26,1) both;}
 .gx-core{position:absolute;top:50%;left:50%;width:38%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%) scale(0);background:radial-gradient(circle at 27% 28%,#FFE6B3,#DC9873 35%,#693F38 76%,#201923);border:1px solid #FFD4B877;box-shadow:0 0 24px #F6AE8455,inset -13px -10px 22px #2613209C;animation:gx-core 7.2s ease-in-out both;}
 .gx-atmosphere{position:absolute;inset:-5%;border:1px solid #AAD6F66D;border-radius:50%;box-shadow:0 0 20px #7CAEDB22,inset 0 0 12px #A7D8FC22;animation:gx-atmosphere 7.2s ease-in-out both;}
 .gx-orbit{position:absolute;inset:-22%;border:1px solid #B9D4E231;border-radius:50%;transform:rotate(-30deg) scaleY(.45);pointer-events:none;}
 .gx-orbit:nth-child(2){inset:-10%;border-color:#AAC9D41E;transform:rotate(29deg) scaleX(.53);}
 .gx-axis{position:absolute;left:50%;top:-20%;bottom:-20%;border-left:1px dashed #BCD4DB33;transform:rotate(-23deg);pointer-events:none;}
 .gx-cross{position:absolute;width:5px;height:5px;background:#EBC3A6;border-radius:50%;box-shadow:0 0 13px #FFE2C0;}
 .gx-cross--a{top:15%;right:5%;}.gx-cross--b{bottom:11%;left:2%;}
 .gx-annotation{position:absolute;z-index:2;display:flex;gap:11px;align-items:center;font-size:9px;letter-spacing:.18em;color:#C1D3D5;white-space:nowrap;opacity:0;animation:gx-annotate 7.2s ease both;}
 .gx-annotation:before{content:'';width:43px;height:1px;background:#E6BAA16B;}
 .gx-annotation--a{top:19%;left:calc(50% + 162px);}
 .gx-annotation--b{top:52%;right:calc(50% + 180px);flex-direction:row-reverse;}
 .gx-annotation--c{bottom:19%;left:calc(50% + 139px);}
 .gx-caption{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font-size:9px;letter-spacing:.2em;color:#7D969F;text-transform:uppercase;white-space:nowrap;}
 .gx-control{position:relative;z-index:3;text-align:center;display:flex;flex-wrap:wrap;gap:11px;align-items:center;justify-content:center;padding:0 15px 25px;}
 .gx-trigger{font-size:10px;letter-spacing:.18em;color:#09121A;background:#E7D9C8;border:1px solid #F5E3D6;padding:15px 27px;min-width:190px;min-height:46px;cursor:pointer;transition:background .25s;}
 .gx-trigger:hover{background:#fff;}
 .gx-replay{background:none;border:1px solid #FFFFFF43;color:#D8E0DF;padding:15px 21px;min-height:46px;cursor:pointer;font-size:10px;letter-spacing:.14em;}
 .gx-intro{position:relative;text-align:center;padding:4px 24px 24px;z-index:3;}
 .gx-intro p{font-size:10px;letter-spacing:.25em;color:#CFB59E;margin:0 0 8px;}
 .gx-intro h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(37px,5.4vw,73px);line-height:1.08;letter-spacing:-.05em;margin:0 0 10px;}
 .gx-intro small{font-size:13px;color:#AFBEC0;line-height:1.5;}
 .gx-sections{position:relative;z-index:3;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:#FFFFFF21;border-top:1px solid #FFFFFF24;}
 .gx-section{border:0;text-align:left;cursor:pointer;background:#0D1217;color:white;min-height:116px;padding:22px clamp(12px,2vw,28px);display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:background .2s;animation:gx-linkIn .8s both;}
 .gx-section:nth-child(1){animation-delay:5.4s}.gx-section:nth-child(2){animation-delay:5.6s}.gx-section:nth-child(3){animation-delay:5.8s}.gx-section:nth-child(4){animation-delay:6s}
 .gx-section:hover,.gx-section:focus-visible{background:#1C3441;outline:1px solid #EAC6AB;}
 .gx-sectionTop{display:flex;justify-content:space-between;gap:10px;font-size:10px;letter-spacing:.19em;color:#E2BFA6;}
 .gx-sectionTitle{font-family:Georgia,serif;font-size:clamp(18px,2.2vw,27px);font-weight:400;}
 .gx-sectionSub{font-size:11px;color:#8FA4AC;}
 .gx.is-open .gx-part,.gx.is-open .gx-core,.gx.is-open .gx-atmosphere,.gx.is-open .gx-annotation{animation:none;}
 .gx.is-open .gx-part--north{transform:translate(-38px,-72px) rotate(-13deg) scale(.94)}
 .gx.is-open .gx-part--mid{transform:translate(48px,0) rotate(8deg) scale(.92)}
 .gx.is-open .gx-part--south{transform:translate(-33px,79px) rotate(-8deg) scale(.93)}
 .gx.is-open .gx-core{transform:translate(-50%,-50%) scale(1)}
 .gx.is-open .gx-atmosphere{transform:scale(1.22);opacity:.65}
 .gx.is-open .gx-annotation{opacity:1}
 .gx.is-open .gx-part,.gx.is-open .gx-atmosphere,.gx.is-open .gx-core{transition:transform 1.1s cubic-bezier(.2,.72,.22,1),opacity 1s;}
 @keyframes gx-rotate{to{transform:translateX(-50%)}}
 @keyframes gx-north{0%,17%{transform:translate(0,0) scale(.85);opacity:0}25%{transform:translate(0,0) scale(1);opacity:1}43%,63%{transform:translate(-38px,-72px) rotate(-13deg) scale(.94)}84%,100%{transform:translate(0,0) scale(1)}}
 @keyframes gx-mid{0%,17%{transform:translate(0,0) scale(.85);opacity:0}25%{transform:translate(0,0) scale(1);opacity:1}43%,63%{transform:translate(48px,0) rotate(8deg) scale(.92)}84%,100%{transform:translate(0,0) scale(1)}}
 @keyframes gx-south{0%,17%{transform:translate(0,0) scale(.85);opacity:0}25%{transform:translate(0,0) scale(1);opacity:1}43%,63%{transform:translate(-33px,79px) rotate(-8deg) scale(.93)}84%,100%{transform:translate(0,0) scale(1)}}
 @keyframes gx-core{0%,32%,74%{transform:translate(-50%,-50%) scale(0);opacity:0}45%,63%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(0);opacity:0}}
 @keyframes gx-atmosphere{0%,24%{opacity:0;transform:scale(.5)}40%,63%{opacity:.75;transform:scale(1.18)}85%,100%{opacity:.5;transform:scale(1)}}
 @keyframes gx-annotate{0%,31%{opacity:0}44%,63%{opacity:1}80%,100%{opacity:0}}
 @keyframes gx-linkIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
 @media(max-width:860px){.gx{min-height:0}.gx-topnote{display:none}.gx-top{padding:20px 19px 0}.gx-topnav{gap:14px}.gx-topnav button{font-size:9px}.gx-stage{height:420px}.gx-earth{--diameter:min(60vw,280px)}.gx-annotation--a,.gx-annotation--b,.gx-annotation--c{display:none}.gx-sections{grid-template-columns:repeat(2,minmax(0,1fr))}.gx-section{min-height:106px}.gx-intro{padding-bottom:22px}}
 @media(max-width:420px){.gx-brand{font-size:16px}.gx-topnav{gap:7px}.gx-topnav button{font-size:8px;letter-spacing:0}.gx-stage{height:320px}.gx-earth{--diameter:min(55vw,230px)}.gx-control{padding-bottom:18px}.gx-intro h1{font-size:36px}.gx-section{padding:16px 14px}.gx-sectionTitle{font-size:19px}.gx-sectionSub{font-size:10px}}
 @media(prefers-reduced-motion:reduce){.gx-part,.gx-core,.gx-atmosphere,.gx-annotation,.gx-texture,.gx-section{animation:none!important}.gx-core{opacity:0!important}.gx-part{transform:none!important;opacity:1!important}.gx-annotation{opacity:0!important}.gx-atmosphere{opacity:.5!important}.gx.is-open .gx-core{opacity:1!important}.gx.is-open .gx-part--north{transform:translate(-20px,-38px)!important}.gx.is-open .gx-part--mid{transform:translate(22px,0)!important}.gx.is-open .gx-part--south{transform:translate(-17px,43px)!important}}
 `}</style>
 <section className={expanded?'gx is-open':'gx'} aria-label="WANDER animated globe introduction">
  <header className="gx-top">
    <div className="gx-brand">WANDER<span>.</span></div>
    <div className="gx-topnote">A world of places, waiting to be discovered</div>
    <nav className="gx-topnav" aria-label="Intro quick navigation">
      <button type="button" aria-label="Explore the interactive map" onClick={()=>router.push('/map')}>Explore</button>
      <button type="button" onClick={()=>router.push('/creators')}>Creators</button>
      <button type="button" onClick={()=>router.push('/mine')}>My Wander</button>
    </nav>
  </header>
  <div className="gx-stage" aria-label="Animated globe that separates into atmospheric and planetary layers">
   <div className="gx-axis"/>
   <div className="gx-orbit"/><div className="gx-orbit"/>
   <div className="gx-cross gx-cross--a"/><div className="gx-cross gx-cross--b"/>
   <div className="gx-earth" key={sequence}>
     <div className="gx-body">
       {layers.filter(l=>l.name==='north'||l.name==='mid'||l.name==='south').map(l=><div className={'gx-part gx-part--'+l.name} key={l.name} aria-hidden="true"><div className="gx-layer"><div className="gx-texture"/><div className="gx-light"/></div></div>)}
       <div className="gx-core" aria-hidden="true"/>
       <div className="gx-atmosphere" aria-hidden="true"/>
     </div>
   </div>
   <div className="gx-annotation gx-annotation--a">ATMOSPHERIC SHELL</div>
   <div className="gx-annotation gx-annotation--b">CONTINENTAL SURFACE</div>
   <div className="gx-annotation gx-annotation--c">PLANETARY CORE</div>
   <div className="gx-caption">EARTH / 001 — NASA BLUE MARBLE</div>
  </div>
  <div className="gx-intro">
   <p>THE ART OF GOING SOMEWHERE</p>
   <h1>There is more out there.</h1>
   <small>See it. Save it. Go there — together.</small>
  </div>
  <div className="gx-control">
    <button className="gx-trigger" type="button" aria-pressed={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'REASSEMBLE THE WORLD':'EXPLORE THE WORLD WITHIN'}</button>
    <button className="gx-replay" type="button" onClick={replay} aria-label="Replay Earth opening animation">↺ REPLAY INTRO</button>
  </div>
  <div className="gx-sections" aria-label="Open WANDER sections">
    {sections.map(s=><button className="gx-section" key={s.no} type="button" onClick={()=>router.push(s.route as any)} aria-label={s.title}>
       <span className="gx-sectionTop"><span>{s.no} / WANDER</span><span aria-hidden="true">↗</span></span>
       <span className="gx-sectionTitle">{s.title}</span>
       <span className="gx-sectionSub">{s.description}</span>
    </button>)}
  </div>
 </section>
 </>;
}
