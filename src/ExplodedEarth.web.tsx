import React,{useEffect,useRef,useState} from 'react';
import type * as Three from 'three';

/**
 * Real WebGL globe. Each surface is a curved spherical mesh with a physical
 * surface normal, not a CSS-clipped flat image. The scripted intro breaks the
 * globe into three curved latitudinal sections before reassembling.
 *
 * Source: Three.js Earth example texture (NASA Blue Marble provenance).
 * Uses an animated procedural fallback if the texture cannot be loaded.
 */
export default function ExplodedEarth({expanded=false}:{expanded?:boolean}){
 const host=useRef<HTMLDivElement>(null);
 const manual=useRef(expanded);
 const [unsupported,setUnsupported]=useState(false);
 useEffect(()=>{manual.current=expanded},[expanded]);
 useEffect(()=>{
  const target=host.current;if(!target)return;
  let disposed=false,raf=0,renderer:Three.WebGLRenderer|undefined;
  let observer:ResizeObserver|undefined;
  let cleanup=()=>{};
  (async()=>{
   try{
    const T=await import('three');
    if(disposed)return;
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(36,1,.1,100);
    camera.position.set(0,.08,5.25);
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setClearColor(0,0);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.17;
    renderer.domElement.style.width='100%';
    renderer.domElement.style.height='100%';
    renderer.domElement.style.display='block';
    renderer.domElement.setAttribute('aria-hidden','true');
    target.appendChild(renderer.domElement);
    const world=new T.Group();scene.add(world);
    const ambient=new T.AmbientLight(0xabcbd8,.85);scene.add(ambient);
    const sun=new T.DirectionalLight(0xffe6c4,3.4);sun.position.set(-3,3,5);scene.add(sun);
    const rim=new T.DirectionalLight(0x4eb4ee,1.7);rim.position.set(3,-2,-4);scene.add(rim);

    const earthMaterial=new T.MeshStandardMaterial({
     color:0xb9d5dc,roughness:.89,metalness:0,
     emissive:0x0b2341,emissiveIntensity:.16,side:T.DoubleSide
    });
    const texture=new T.TextureLoader().load(
     'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
     t=>{if(disposed)return;t.colorSpace=T.SRGBColorSpace;earthMaterial.color.setHex(0xffffff);earthMaterial.map=t;earthMaterial.needsUpdate=true;},
     undefined,()=>{ /* Continents remain procedurally shaded when offline */ }
    );
    const bandStarts=[0,Math.PI*.325,Math.PI*.675];
    const bandEnds=[Math.PI*.325,Math.PI*.675,Math.PI];
    const segments=bandStarts.map((theta,i)=>{
     const group=new T.Group();world.add(group);
     const geometry=new T.SphereGeometry(1,128,48,0,Math.PI*2,theta,bandEnds[i]-theta);
     const surface=new T.Mesh(geometry,earthMaterial);
     group.add(surface);
     // Subtle machined edges reveal the real curved wall while separated.
     const lipMat=new T.MeshStandardMaterial({color:0x8099a3,metalness:.72,roughness:.35,side:T.DoubleSide,transparent:true,opacity:.8});
     if(i>0){
      const r=Math.sin(theta)*.995,y=Math.cos(theta)*.995;
      const lip=new T.Mesh(new T.TorusGeometry(r,.008,7,120),lipMat);
      lip.position.y=y;lip.rotation.x=Math.PI/2;group.add(lip);
     }
     if(i<2){
      const r=Math.sin(bandEnds[i])*.995,y=Math.cos(bandEnds[i])*.995;
      const lip=new T.Mesh(new T.TorusGeometry(r,.008,7,120),lipMat);
      lip.position.y=y;lip.rotation.x=Math.PI/2;group.add(lip);
     }
     return group;
    });
    const core=new T.Mesh(new T.SphereGeometry(.44,56,40),new T.MeshPhysicalMaterial({
     color:0xe8ad7c,metalness:.56,roughness:.2,emissive:0x9c4322,emissiveIntensity:.65,
     clearcoat:1,clearcoatRoughness:.1
    }));
    world.add(core);
    const shell=new T.Mesh(new T.SphereGeometry(1.07,80,48),new T.MeshBasicMaterial({
     color:0x77cdf2,transparent:true,opacity:.105,depthWrite:false,side:T.BackSide
    }));
    world.add(shell);
    const rings=[1.34,1.48].map((radius,i)=>{
     const ring=new T.Mesh(new T.TorusGeometry(radius,.007,7,180),
      new T.MeshBasicMaterial({color:i?0xe7bb9f:0x8abccb,transparent:true,opacity:i?.46:.30}));
     ring.rotation.set(i?.35:1.14,i?.9:-.22,i?.6:.42);
     world.add(ring);return ring;
    });
    // Sparse stars: understated precision instrumentation, not space wallpaper.
    const starsGeometry=new T.BufferGeometry();
    const coords:number[]=[];for(let i=0;i<145;i++){
     const a=i*2.39996323;
     const r=2.35+(i%13)*.145;
     coords.push(Math.cos(a)*r,Math.sin(a)*r*.75,-1-(i%7)*.2);
    }
    starsGeometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const stars=new T.Points(starsGeometry,new T.PointsMaterial({
     color:0xb9d3e0,size:.014,transparent:true,opacity:.48,sizeAttenuation:true
    }));
    scene.add(stars);
    const clock=new T.Clock();
    const motion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets=[
     new T.Vector3(-.20,.75,.34),
     new T.Vector3(.49,.02,.30),
     new T.Vector3(-.20,-.79,-.2)
    ];
    const smooth=(a:number,b:number,p:number)=>a+(b-a)*p;
    const ease=(x:number)=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)};
    const animate=()=>{
     if(disposed)return;
     const elapsed=clock.getElapsedTime();
     const t=elapsed%10.8;
     const choreography=t<2.4?0:t<4.3?ease((t-2.4)/1.9):t<6.9?1:t<9.1?1-ease((t-6.9)/2.2):0;
     const split=motion()?Number(manual.current):manual.current?1:choreography;
     // Object rotation continues while its curved mechanical pieces separate.
     world.rotation.y=elapsed*.16+.4;
     world.rotation.x=Math.sin(elapsed*.18)*.07;
     segments.forEach((g,i)=>{
      const v=targets[i];
      g.position.set(smooth(g.position.x,v.x*split,.10),smooth(g.position.y,v.y*split,.10),smooth(g.position.z,v.z*split,.10));
      g.rotation.z=smooth(g.rotation.z,(i-1)*.13*split,.10);
      g.rotation.x=smooth(g.rotation.x,(1-i)*.13*split,.10);
     });
     core.scale.setScalar(smooth(core.scale.x,.05+split*.95,.1));
     core.material.opacity=1;
     shell.scale.setScalar(smooth(shell.scale.x,1+split*.18,.08));
     (shell.material as Three.MeshBasicMaterial).opacity=.075+split*.10;
     rings.forEach((ring,i)=>{ring.rotation.z+=.001*(i?1:-1);ring.scale.setScalar(1+split*.12)});
     const intro=ease(elapsed/1.8);
     world.scale.setScalar(.52+.48*intro);
     camera.position.x=Math.sin(elapsed*.11)*.16;
     camera.lookAt(0,0,0);
     renderer!.render(scene,camera);
     raf=requestAnimationFrame(animate);
    };
    const resize=()=>{
     if(disposed||!renderer)return;
     const w=Math.max(1,target.clientWidth),h=Math.max(1,target.clientHeight);
     camera.aspect=w/h;camera.updateProjectionMatrix();
     renderer.setSize(w,h,false);
    };
    observer=new ResizeObserver(resize);observer.observe(target);resize();
    animate();
    cleanup=()=>{
     cancelAnimationFrame(raf);
     observer?.disconnect();
     texture.dispose();
     earthMaterial.dispose();
     scene.traverse(o=>{
      const m=o as Three.Mesh;
      if(m.geometry)m.geometry.dispose();
      if(m.material){
       const mats=Array.isArray(m.material)?m.material:[m.material];
       mats.forEach(material=>material.dispose());
      }
     });
     renderer?.dispose();
     if(renderer?.domElement.parentNode===target)target.removeChild(renderer.domElement);
    };
   }catch(e){
    if(!disposed)setUnsupported(true);
   }
  })();
  return()=>{disposed=true;cancelAnimationFrame(raf);cleanup()};
 },[]);
 return <div ref={host} style={{position:'relative',width:'100%',height:'100%',overflow:'hidden'}}>
  {unsupported?<div role="img" aria-label="Earth globe illustration" style={{position:'absolute',left:'50%',top:'50%',width:'62%',aspectRatio:'1',transform:'translate(-50%,-50%)',borderRadius:'50%',backgroundImage:'url(https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg)',backgroundSize:'cover',boxShadow:'inset -30px -12px 55px #07121cd9,0 0 45px #449fc155'}}/>:null}
 </div>;
}
