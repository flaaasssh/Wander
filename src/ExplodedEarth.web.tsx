import React,{useEffect,useRef,useState} from 'react';
import type * as Three from 'three';

// NASA Goddard Blue Marble Next Generation, July 2004.
// https://svs.gsfc.nasa.gov/12564/
// Relief and ocean reflectivity maps from the Three.js Earth example assets.
const earthAssets=`${process.env.EXPO_BASE_URL??''}/earth`;
const surfaceUrl=`${earthAssets}/blue-marble.jpg`;
const normalUrl=`${earthAssets}/earth_normal_2048.jpg`;
const roughnessUrl=`${earthAssets}/surface-roughness.jpg`;

type Location = {lat:number;lon:number};
type ProjectedLocation = {x:number;y:number;visible:boolean};

export default function ExplodedEarth({expanded=false,location,onProject,paused=false}:{
 expanded?:boolean;location?:Location;onProject:(point:ProjectedLocation)=>void;paused?:boolean;
}){
 const host=useRef<HTMLDivElement>(null);
 const manual=useRef(expanded);
 const pausedRef=useRef(paused);
 const locationRef=useRef(location);
 useEffect(()=>{locationRef.current=location},[location]);
 const [unsupported,setUnsupported]=useState(false);
 useEffect(()=>{manual.current=expanded},[expanded]);
 useEffect(()=>{pausedRef.current=paused},[paused]);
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
    camera.position.set(0,.08,4.8);
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setClearColor(0,0);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.03;
    renderer.domElement.style.width='100%';
    renderer.domElement.style.height='100%';
    renderer.domElement.style.display='block';
    renderer.domElement.setAttribute('aria-hidden','true');
    target.appendChild(renderer.domElement);
    const world=new T.Group();scene.add(world);
    const ambient=new T.AmbientLight(0xd8e7ff,.92);scene.add(ambient);
    const sun=new T.DirectionalLight(0xfff7e8,2.1);sun.position.set(-3,2,5);scene.add(sun);
    const rim=new T.DirectionalLight(0x4eb4ee,1.7);rim.position.set(3,-2,-4);scene.add(rim);

    let needsRender=true;
    const earthMaterial=new T.MeshPhysicalMaterial({
     color:0xb9d5dc,roughness:1,metalness:0,specularIntensity:.47,
     emissive:0x0b2341,emissiveIntensity:.16,side:T.DoubleSide
    });
    const loader=new T.TextureLoader();
    const loadMap=(url:string, key:'map'|'normalMap'|'roughnessMap')=>loader.load(url,texture=>{
     if(disposed)return;
     texture.anisotropy=Math.min(8,renderer!.capabilities.getMaxAnisotropy());
     if(key==='map'){
      texture.colorSpace=T.SRGBColorSpace;
      earthMaterial.color.setHex(0xffffff);
     }
     earthMaterial[key]=texture;
     earthMaterial.needsUpdate=true;
     needsRender=true;
    });
    earthMaterial.normalScale.set(.54,.54);
    const textures=[loadMap(surfaceUrl,'map'),loadMap(normalUrl,'normalMap'),loadMap(roughnessUrl,'roughnessMap')];
    const bandStarts=[0,Math.PI*.325,Math.PI*.675];
    const bandEnds=[Math.PI*.325,Math.PI*.675,Math.PI];
    const segments=bandStarts.map((theta,i)=>{
     const group=new T.Group();world.add(group);
     const bandHeight=bandEnds[i]-theta;
     const geometry=new T.SphereGeometry(1,192,64,0,Math.PI*2,theta,bandHeight);
     // SphereGeometry gives each band a full-height UV range. Sample only its latitude span.
     const uv=geometry.attributes.uv;
     for(let vertex=0;vertex<uv.count;vertex++){
      const latitude=theta+(1-uv.getY(vertex))*bandHeight;
      uv.setY(vertex,1-latitude/Math.PI);
     }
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
    const shell=new T.Mesh(new T.SphereGeometry(1.035,96,64),new T.ShaderMaterial({
     uniforms:{strength:{value:.67}},
     transparent:true,depthWrite:false,side:T.FrontSide,
     vertexShader:`
      varying vec3 eyeDirection;
      varying vec3 surfaceNormal;
      void main(){
       vec4 positionInView=modelViewMatrix*vec4(position,1.0);
       eyeDirection=-positionInView.xyz;
       surfaceNormal=normalize(normalMatrix*normal);
       gl_Position=projectionMatrix*positionInView;
      }
     `,
     fragmentShader:`
      uniform float strength;
      varying vec3 eyeDirection;
      varying vec3 surfaceNormal;
      void main(){
       vec3 normal=normalize(surfaceNormal);
       float edge=pow(1.0-max(0.0,dot(normal,normalize(eyeDirection))),4.0);
       float sunlight=0.32+0.68*max(0.0,dot(normal,normalize(vec3(-3.0,2.0,5.0))));
       gl_FragColor=vec4(0.34,0.67,1.0,edge*sunlight*strength);
      }
     `
    }));
    world.add(shell);
    world.rotation.z=.18;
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
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets=[
     new T.Vector3(-.20,.75,.34),
     new T.Vector3(.49,.02,.30),
     new T.Vector3(-.20,-.79,-.2)
    ];
    const marker=new T.Vector3();
    const radians=Math.PI/180;
    let lastLocation:Location|undefined;
    let angle=2.97;
    let split=0;
    let elapsed=0, lastFrame=0;
    let isVisible=true;
    const visibility=new IntersectionObserver(([entry])=>{isVisible=entry.isIntersecting});
    visibility.observe(target);
    camera.lookAt(0,0,0);
    const animate=(now=performance.now())=>{
     if(disposed)return;
     raf=requestAnimationFrame(animate);
     const dt=Math.min(now-(lastFrame||now),50);
     lastFrame=now;
     if(!isVisible || document.hidden)return;
     const featured=locationRef.current;
     const still=reducedMotion.matches;
     if(!still && !manual.current && !pausedRef.current) elapsed+=dt;
     const facing=featured ? -Math.PI/2-featured.lon*radians : 2.97;
     const orbit=still?0:Math.sin(elapsed*.00048)*.68;
     const difference=facing+orbit-angle;
     const turn=Math.atan2(Math.sin(difference),Math.cos(difference));
     if(still || Math.abs(turn)<.0001) angle+=turn;
     else if(!pausedRef.current) angle+=turn*Math.min(1,dt*.004);
     const targetSplit=Number(manual.current);
     const remaining=targetSplit-split;
     const nextSplit=reducedMotion.matches||Math.abs(remaining)<.001
      ?targetSplit
      :split+remaining*.1;
     if(!needsRender&&angle===world.rotation.y&&nextSplit===split&&featured===lastLocation)return;
     lastLocation=featured;

     split=nextSplit;
     world.rotation.y=angle;
     segments.forEach((group,i)=>{
      group.children.slice(1).forEach(lip=>{lip.visible=split>.015});
      group.position.copy(targets[i]).multiplyScalar(split);
      group.rotation.z=(i-1)*.13*split;
      group.rotation.x=(1-i)*.13*split;
     });
     core.scale.setScalar(.05+split*.95);
     world.scale.setScalar(1-split*.18);
     shell.material.uniforms.strength.value=.8*(1-split*.8);
     rings.forEach(ring=>ring.scale.setScalar(1+split*.12));
     renderer!.render(scene,camera);
     if(featured){
      const latitude=featured.lat*radians;
      const longitude=featured.lon*radians;
      marker.set(Math.cos(latitude)*Math.cos(longitude),Math.sin(latitude),-Math.cos(latitude)*Math.sin(longitude));
      marker.applyMatrix4(world.matrixWorld);
      const visible=split<.015 && marker.dot(camera.position)>marker.lengthSq();
      marker.project(camera);
      onProject({x:(marker.x+1)/2,y:(1-marker.y)/2,visible});
     }
     needsRender=false;
    };
    const resize=()=>{
     if(disposed||!renderer)return;
     const w=Math.max(1,target.clientWidth),h=Math.max(1,target.clientHeight);
     camera.aspect=w/h;
     camera.position.z=Math.max(4.8,3.65/camera.aspect);
     camera.updateProjectionMatrix();
     renderer.setSize(w,h,false);
     needsRender=true;
    };
    observer=new ResizeObserver(resize);observer.observe(target);resize();
    animate();
    cleanup=()=>{
     cancelAnimationFrame(raf);
     observer?.disconnect();
     visibility.disconnect();
     textures.forEach(texture=>texture.dispose());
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
 },[onProject]);
 return <div ref={host} style={{position:'relative',width:'100%',height:'100%',overflow:'hidden'}}>
  {unsupported?<div role="img" aria-label="Earth globe illustration" style={{position:'absolute',left:'50%',top:'50%',height:'60%',aspectRatio:'1',transform:'translate(-50%,-50%)',borderRadius:'50%',backgroundImage:`url(${surfaceUrl})`,backgroundSize:'auto 115%',backgroundPosition:'center',boxShadow:'inset -30px -12px 55px #07121cd9,0 0 45px #449fc155'}}/>:null}
 </div>;
}
