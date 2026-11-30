import React,{useState} from 'react';
import {router} from 'expo-router';
import ExplodedEarth from './ExplodedEarth';

const sections=[
 {no:'01',title:'Explore map',description:'Find places worth the journey',route:'/map'},
 {no:'02',title:'Creators',description:'Discover places through people',route:'/creators'},
 {no:'03',title:'Save discoveries',description:'Keep what inspires you',route:'/inbox'},
 {no:'04',title:'My trips',description:'Make the world your own',route:'/mine?tab=Trips'}
] as const;
export default function WorldPortal(){
 const [expanded,setExpanded]=useState(false);
 return <>
 <style>{`
 .gx{color:#F3F3ED;background:#0A0D10;position:relative;isolation:isolate;border-radius:3px;overflow:hidden;min-height:770px;font-family:Arial,Helvetica,sans-serif;}
 .gx:before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 47%,#142634 0%,#0A0D10 57%,#06080A 100%);}
 .gx-top{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:24px clamp(20px,4vw,55px) 4px;letter-spacing:.12em;}
 .gx-brand{font-size:19px;letter-spacing:.23em;font-weight:750;color:#F4F3ED;white-space:nowrap;}
 .gx-brand span{color:#DBB99D;}
 .gx-topnav{display:flex;gap:clamp(8px,2vw,30px);align-items:center;}
 .gx-topnav button{background:none;color:#B8C4C5;border:0;cursor:pointer;padding:9px 0;font-size:10px;letter-spacing:.14em;text-transform:uppercase;}
 .gx-topnav button:hover,.gx-topnav button:focus-visible{color:#F0C6A8;outline-offset:5px;}
 .gx-stage{height:550px;position:relative;z-index:2;display:flex;justify-content:center;align-items:center;perspective:1100px;}
 .gx-stage:before{content:'';position:absolute;width:min(93%,690px);height:75%;border-radius:50%;background:radial-gradient(ellipse,#23495F27 0%,transparent 66%);filter:blur(30px);pointer-events:none;}
 .gx-orbit{position:absolute;inset:-22%;border:1px solid #B9D4E231;border-radius:50%;transform:rotate(-30deg) scaleY(.45);pointer-events:none;}
 .gx-orbit:nth-child(2){inset:-10%;border-color:#AAC9D41E;transform:rotate(29deg) scaleX(.53);}
 .gx-axis{position:absolute;left:50%;top:-20%;bottom:-20%;border-left:1px dashed #BCD4DB33;transform:rotate(-23deg);pointer-events:none;}
 .gx-cross{position:absolute;width:5px;height:5px;background:#EBC3A6;border-radius:50%;box-shadow:0 0 13px #FFE2C0;}
 .gx-cross--a{top:15%;right:5%;}.gx-cross--b{bottom:11%;left:2%;}
 .gx-annotation{position:absolute;z-index:2;display:flex;gap:11px;align-items:center;font-size:9px;letter-spacing:.18em;color:#C1D3D5;white-space:nowrap;opacity:0;transition:opacity .25s;}
 .gx-annotation:before{content:'';width:43px;height:1px;background:#E6BAA16B;}
 .gx-annotation--a{top:19%;left:calc(50% + 162px);}
 .gx-annotation--b{top:52%;right:calc(50% + 180px);flex-direction:row-reverse;}
 .gx-annotation--c{bottom:19%;left:calc(50% + 139px);}
 .gx-caption{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font-size:9px;letter-spacing:.2em;color:#7D969F;text-transform:uppercase;white-space:nowrap;}
 .gx-control{position:relative;z-index:3;text-align:center;display:flex;flex-wrap:wrap;gap:11px;align-items:center;justify-content:center;padding:0 15px 25px;}
 .gx-trigger{font-size:10px;letter-spacing:.18em;color:#09121A;background:#E7D9C8;border:1px solid #F5E3D6;padding:15px 27px;min-width:190px;min-height:46px;cursor:pointer;transition:background .25s;}
 .gx-trigger:hover{background:#fff;}
 .gx-intro{position:relative;text-align:center;padding:4px 24px 24px;z-index:3;}
 .gx-intro p{font-size:10px;letter-spacing:.25em;color:#CFB59E;margin:0 0 8px;}
 .gx-intro h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(37px,5.4vw,73px);line-height:1.08;letter-spacing:-.05em;margin:0 0 10px;}
 .gx-intro small{font-size:13px;color:#AFBEC0;line-height:1.5;}
 .gx-sections{position:relative;z-index:3;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:#FFFFFF21;border-top:1px solid #FFFFFF24;}
 .gx-section{border:0;text-align:left;cursor:pointer;background:#0D1217;color:white;min-height:116px;padding:22px clamp(12px,2vw,28px);display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:background .2s;}
 .gx-section:hover,.gx-section:focus-visible{background:#1C3441;outline:1px solid #EAC6AB;}
 .gx-sectionTop{display:flex;justify-content:space-between;gap:10px;font-size:10px;letter-spacing:.19em;color:#E2BFA6;}
 .gx-sectionTitle{font-family:Georgia,serif;font-size:clamp(18px,2.2vw,27px);font-weight:400;}
 .gx-sectionSub{font-size:11px;color:#8FA4AC;}
 .gx.is-open .gx-annotation{opacity:1}
 @media(max-width:860px){.gx{min-height:0}.gx-top{padding:20px 19px 0}.gx-topnav{gap:14px}.gx-topnav button{font-size:9px}.gx-stage{height:420px}.gx-annotation--a,.gx-annotation--b,.gx-annotation--c{display:none}.gx-sections{grid-template-columns:repeat(2,minmax(0,1fr))}.gx-section{min-height:106px}.gx-intro{padding-bottom:22px}}
 @media(max-width:420px){.gx-brand{font-size:16px}.gx-topnav{gap:7px}.gx-topnav button{font-size:8px;letter-spacing:0}.gx-stage{height:320px}.gx-control{padding-bottom:18px}.gx-intro h1{font-size:36px}.gx-section{padding:16px 14px}.gx-sectionTitle{font-size:19px}.gx-sectionSub{font-size:10px}}
 @media(prefers-reduced-motion:reduce){.gx-annotation,.gx-section,.gx-trigger{transition:none}}
 `}</style>
 <section className={expanded?'gx is-open':'gx'} aria-label="WANDER globe introduction">
  <header className="gx-top">
    <div className="gx-brand">WANDER<span>.</span></div>
    <nav className="gx-topnav" aria-label="Intro quick navigation">
      <button type="button" aria-label="Explore the interactive map" onClick={()=>router.push('/map')}>Explore</button>
      <button type="button" onClick={()=>router.push('/creators')}>Creators</button>
      <button type="button" onClick={()=>router.push('/mine')}>My Wander</button>
    </nav>
  </header>
  <div className="gx-stage" aria-label="3D Earth globe">
   <div className="gx-axis"/>
   <div className="gx-orbit"/><div className="gx-orbit"/>
   <div className="gx-cross gx-cross--a"/><div className="gx-cross gx-cross--b"/>
   <div className="gx-real-earth" style={{width:'100%',height:'100%',position:'absolute',inset:0}}><ExplodedEarth expanded={expanded}/></div>
   <div className="gx-annotation gx-annotation--a">ATMOSPHERIC SHELL</div>
   <div className="gx-annotation gx-annotation--b">CONTINENTAL SURFACE</div>
   <div className="gx-annotation gx-annotation--c">PLANETARY CORE</div>
   <div className="gx-caption">EARTH / 001 — NASA BLUE MARBLE</div>
  </div>
  <div className="gx-intro">
   <p>SCROLL TO ROTATE THE EARTH</p>
   <h1>There is more out there.</h1>
   <small>See it. Save it. Go there — together.</small>
  </div>
  <div className="gx-control">
    <button className="gx-trigger" type="button" aria-pressed={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'REASSEMBLE THE WORLD':'EXPLORE THE WORLD WITHIN'}</button>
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
