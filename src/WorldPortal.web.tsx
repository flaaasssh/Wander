import React from 'react';
import {router} from 'expo-router';

// Editorial globe hero. NASA Blue Marble is a public-domain Earth mosaic.
// CSS texture scroll creates an endlessly revolving globe; the section links
// reveal after the entrance animation and remain accessible by keyboard.
const texture='https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57730/land_ocean_ice_2048.jpg';
const sections=[
 {key:'map',number:'01',title:'Explore map',sub:'Find your next somewhere',path:'/map'},
 {key:'creators',number:'02',title:'Creators',sub:'Follow a local point of view',path:'/creators'},
 {key:'save',number:'03',title:'Save a find',sub:'Keep everything inspiring',path:'/inbox'},
 {key:'trips',number:'04',title:'My trips',sub:'Turn discoveries into plans',path:'/mine?tab=Trips'},
] as const;
export default function WorldPortal(){
 return <>
 <style>{`
 .wp-hero{position:relative;overflow:hidden;isolation:isolate;background:#0B1E2C;color:#F7F5EF;border-radius:12px;min-height:620px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);align-items:center;padding:64px clamp(24px,5vw,82px);gap:16px;}
 .wp-hero:before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 82% 46%,#23485C 0%,transparent 48%),linear-gradient(115deg,#0C2232 18%,#071724 100%);}
 .wp-hero:after{content:'';position:absolute;inset:0;opacity:.15;pointer-events:none;background-image:radial-gradient(#FFFFFF 0.65px,transparent .75px);background-size:22px 22px;}
 .wp-copy{z-index:3;position:relative;max-width:540px;}
 .wp-eyebrow{color:#E7BA99;font-size:11px;letter-spacing:3.2px;font-weight:700;margin:0 0 26px;}
 .wp-title{font-size:clamp(53px,5.8vw,96px);line-height:.96;letter-spacing:-.07em;font-weight:500;margin:0;font-family:Georgia, 'Times New Roman', serif;}
 .wp-title em{font-weight:400;font-style:italic;color:#EDB799;}
 .wp-lede{margin:28px 0 27px;max-width:365px;color:#C9D9DD;font-size:16px;line-height:1.7;}
 .wp-cta{display:inline-flex;align-items:center;justify-content:center;gap:22px;min-height:52px;padding:0 23px;border-radius:3px;border:0;background:#F1D9BF;color:#142B35;font-size:13px;font-weight:700;cursor:pointer;transition:transform .2s,background .2s;}
 .wp-cta:hover{background:#fff1df;transform:translateY(-2px);}
 .wp-quiet{margin:21px 0 0;font-size:11px;letter-spacing:1.25px;color:#95ADB8;}
 .wp-stage{position:relative;width:100%;height:500px;min-width:0;display:flex;justify-content:center;align-items:center;perspective:1000px;}
 .wp-halo{position:absolute;width:min(100%,510px);aspect-ratio:1;border:1px solid #C0D5DD22;border-radius:50%;transform:rotate(-22deg) scaleX(1.16);pointer-events:none;}
 .wp-halo:after{content:'';position:absolute;inset:26px;border:1px solid #C0D5DD1B;border-radius:50%;}
 .wp-sphere{width:min(95%,410px);aspect-ratio:1;position:relative;overflow:hidden;border-radius:50%;box-shadow:0 0 0 1px #C7E5F855,0 0 70px #81C5D622,24px 21px 65px #020F1EBA;animation:wp-enter 1.6s cubic-bezier(.21,.75,.24,1) both;}
 .wp-texture{position:absolute;inset:0;width:400%;height:100%;background-image:url('${texture}');background-position:left center;background-size:50% 100%;background-repeat:repeat-x;animation:wp-spin 36s linear infinite;}
 .wp-sphere:after{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse at 30% 29%,#FFFFFF24 0%,transparent 33%),radial-gradient(ellipse at 28% 28%,transparent 36%,#0A1B2A40 63%,#04111FF5 100%),linear-gradient(90deg,#07121E81,transparent 35%,#091C2E77);}
 .wp-latitude{position:absolute;inset:-6%;pointer-events:none;border:1px solid #DAEAF122;border-radius:50%;transform:rotate(70deg) scaleX(.25);}
 .wp-caption{position:absolute;bottom:3px;right:22px;color:#96B6C5;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;}
 .wp-orbitDot{position:absolute;width:5px;height:5px;background:#F1C6A8;border-radius:50%;box-shadow:0 0 16px #F4BE9C;}
 .wp-orbitDot.one{top:10%;right:20%;}.wp-orbitDot.two{bottom:13%;left:9%;}
 .wp-paths{display:flex;flex-wrap:wrap;gap:11px;margin-top:24px;}
 .wp-path{appearance:none;cursor:pointer;text-align:left;border:1px solid #FFFFFF31;background:#FFFFFF0D;color:#F5F5F2;padding:16px 15px;border-radius:6px;min-width:210px;flex:1;display:flex;gap:12px;align-items:center;transition:background .25s,transform .25s,border-color .25s;animation:wp-reveal .8s both;}
 .wp-path:hover,.wp-path:focus-visible{background:#FFFFFF1A;border-color:#EDBE9A;transform:translateY(-3px);}
 .wp-num{color:#E6BB9B;font-size:12px;letter-spacing:1px;align-self:flex-start;margin-top:3px;}
 .wp-path strong{display:block;font-weight:600;font-size:15px;letter-spacing:-.2px;}
 .wp-path small{display:block;font-size:11px;color:#A8BDC5;line-height:1.5;margin-top:3px;}
 .wp-arrow{margin-left:auto;color:#EEC3A5;font-size:20px;}
 .wp-path:nth-child(1){animation-delay:.85s}.wp-path:nth-child(2){animation-delay:1s}.wp-path:nth-child(3){animation-delay:1.15s}.wp-path:nth-child(4){animation-delay:1.3s}
 @keyframes wp-enter{from{opacity:0;transform:scale(.52) rotate(-16deg);filter:blur(8px)}to{opacity:1;transform:scale(1) rotate(0);filter:blur(0)}}
 @keyframes wp-spin{from{transform:translateX(0)}to{transform:translateX(-50%)}}
 @keyframes wp-reveal{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
 @media(max-width:850px){.wp-hero{grid-template-columns:1fr;min-height:unset;padding:40px 23px 34px;gap:0}.wp-title{font-size:clamp(48px,11vw,76px)}.wp-lede{font-size:14px;margin:20px 0}.wp-stage{height:340px}.wp-sphere{width:min(83%,300px)}.wp-caption{right:0;bottom:3px}.wp-paths{gap:9px;margin-top:14px}.wp-path{min-width:calc(50% - 10px);padding:13px 10px}.wp-path strong{font-size:13px}.wp-path small{font-size:10px}.wp-path .wp-arrow{font-size:15px}.wp-num{font-size:10px}}
 @media(max-width:380px){.wp-stage{height:285px}.wp-sphere{width:min(82%,240px)}.wp-path{min-width:100%}.wp-hero{padding-left:18px;padding-right:18px}}
 @media(prefers-reduced-motion:reduce){.wp-texture,.wp-sphere,.wp-path{animation:none!important}.wp-cta,.wp-path{transition:none!important}}
 `}</style>
 <div className="wp-hero" aria-label="WANDER immersive world discovery introduction">
  <div className="wp-copy">
   <p className="wp-eyebrow">THE WORLD IS WAITING · WANDER</p>
   <h1 className="wp-title">Go somewhere.<br/><em>Feel everything.</em></h1>
   <p className="wp-lede">The places you dream about. The people who know them. Your next unforgettable journey starts here.</p>
   <button className="wp-cta" type="button" aria-label="Explore the interactive map" onClick={()=>router.push('/map')}>Explore the world <span aria-hidden="true">↗</span></button>
   <p className="wp-quiet">DISCOVER / SAVE / MAKE IT YOURS</p>
  </div>
  <div className="wp-stage" aria-label="Slowly rotating illustrated world globe">
   <div className="wp-halo"/>
   <div className="wp-orbitDot one"/><div className="wp-orbitDot two"/>
   <div className="wp-sphere"><div className="wp-texture"/><div className="wp-latitude"/></div>
   <div className="wp-caption">EARTH · NASA BLUE MARBLE</div>
  </div>
  <div className="wp-paths" style={{gridColumn:'1 / -1'}} aria-label="Explore WANDER sections">
  {sections.map(s=><button key={s.key} type="button" className="wp-path" aria-label={s.title} onClick={()=>router.push(s.path as any)}>
   <span className="wp-num">{s.number}</span><span><strong>{s.title}</strong><small>{s.sub}</small></span><span className="wp-arrow" aria-hidden="true">↗</span>
  </button>)}
  </div>
 </div>
 </>;
}
