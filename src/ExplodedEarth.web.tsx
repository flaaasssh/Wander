import React,{useEffect,useRef,useState} from 'react';
import type * as Three from 'three';
import GlobeFallback from './GlobeFallback.web';
import {createContinentPieces} from './continentPieces.web';

// NASA Goddard Blue Marble Next Generation, July 2004.
// https://svs.gsfc.nasa.gov/12564/
// Relief and ocean reflectivity maps from the Three.js Earth example assets.
const earthAssets=`${process.env.EXPO_BASE_URL??''}/earth`;
const surfaceUrl=`${earthAssets}/blue-marble.jpg`;
const normalUrl=`${earthAssets}/earth_normal_2048.jpg`;
const roughnessUrl=`${earthAssets}/surface-roughness.jpg`;

type Location = {lat:number;lon:number};
type ProjectedLocation = {x:number;y:number;visible:boolean};

export default function ExplodedEarth({expanded=false,location,onProject,rotation}:{
 expanded?:boolean;location?:Location;onProject:(point:ProjectedLocation)=>void;rotation:React.RefObject<number>;
}){
 const host=useRef<HTMLDivElement>(null);
 const manual=useRef(expanded);
 const locationRef=useRef(location);
 useEffect(()=>{locationRef.current=location},[location]);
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
    const fill=new T.HemisphereLight(0xe5edff,0x706052,1.05);
    scene.add(fill);
    const key=new T.DirectionalLight(0xffedda,2.35);
    key.position.set(-3,4,5);
    scene.add(key);
    const rim=new T.DirectionalLight(0xdbeaff,1.2);
    rim.position.set(3,2,-3);
    scene.add(rim);

    let needsRender=true;
    const earthMaterial=new T.MeshPhysicalMaterial({
     color:0xb9d5dc,roughness:.86,metalness:0,specularIntensity:.32,
     emissive:0x0b2341,emissiveIntensity:.16,side:T.DoubleSide
    });
    const geometry=new T.SphereGeometry(1,144,96);
    const surface=new T.Mesh(geometry,earthMaterial);
    world.add(surface);
    const continents=createContinentPieces(T,geometry,earthMaterial);
    continents.forEach(({mesh,label})=>scene.add(mesh,label));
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
     continents.forEach(({mesh})=>{
      mesh.material.color.copy(earthMaterial.color);
      mesh.material[key]=texture;
      mesh.material.needsUpdate=true;
     });
     needsRender=true;
    });
    earthMaterial.normalScale.set(.54,.54);
    const textures=[loadMap(surfaceUrl,'map'),loadMap(normalUrl,'normalMap'),loadMap(roughnessUrl,'roughnessMap')];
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
       gl_FragColor=vec4(0.66,0.79,0.94,edge*sunlight*strength);
      }
     `
    }));
    world.add(shell);
    world.rotation.z=.18;
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const piecePosition=new T.Vector3();
    const sphereStart=new T.Quaternion();
    const globeTilt=new T.Euler();
    const marker=new T.Vector3();
    const radians=Math.PI/180;
    let lastLocation:Location|undefined;
    let split=0;
    let isVisible=true;
    const visibility=new IntersectionObserver(([entry])=>{isVisible=entry.isIntersecting});
    visibility.observe(target);
    camera.lookAt(0,0,0);
    const animate=()=>{
     if(disposed)return;
     raf=requestAnimationFrame(animate);
     if(!isVisible || document.hidden)return;
     const featured=locationRef.current;
     const angle=rotation.current;
     const targetSplit=Number(manual.current);
     const remaining=targetSplit-split;
     const nextSplit=reducedMotion.matches||Math.abs(remaining)<.001
      ?targetSplit
      :split+remaining*.1;
     if(!needsRender&&angle===world.rotation.y&&nextSplit===split&&featured===lastLocation)return;
     lastLocation=featured;

     split=nextSplit;
     world.rotation.y=angle;
     surface.visible=split<.18;
     shell.visible=split<.18;
     const columns=camera.aspect<1.15?2:4;
     const rows=Math.ceil(continents.length/columns);
     const halfHeight=camera.position.z*Math.tan(T.MathUtils.degToRad(camera.fov/2));
     const cellHeight=halfHeight*1.86/rows;
     const cellWidth=halfHeight*camera.aspect*1.92/columns;
     const unit=Math.min(cellWidth,cellHeight);
     sphereStart.setFromEuler(globeTilt.set(0,angle,.18));
     continents.forEach(({mesh,label,orientation,size},index)=>{
      const row=Math.floor(index/columns);
      const items=Math.min(columns,continents.length-row*columns);
      const col=index%columns;
      const x=(col-(items-1)/2)*cellWidth;
      const y=((rows-1)/2-row)*cellHeight;
      piecePosition.set(x,y+.11*unit,-.65);
      mesh.visible=split>.015;
      mesh.position.copy(piecePosition).multiplyScalar(split);
      mesh.quaternion.copy(sphereStart).slerp(orientation,split);
      mesh.scale.setScalar(T.MathUtils.lerp(1,unit*size,split));
      label.visible=split>.55;
      label.material.opacity=Math.max(0,(split-.55)/.45);
      label.position.set(x,y-cellHeight*.34,.1);
      label.scale.set(unit*.94,unit*.176,1);
     });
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
     continents.forEach(piece=>piece.textures.forEach(texture=>texture.dispose()));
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
   }catch{
    renderer?.domElement.remove();
    renderer?.dispose();
    if(!disposed)setUnsupported(true);
   }
  })();
  return()=>{disposed=true;cancelAnimationFrame(raf);cleanup()};
 },[onProject,rotation]);
 return <div ref={host} role="img" aria-label={expanded?"Earth separated into North America, South America, Europe, Africa, Asia, Oceania and Antarctica":"3D Earth globe"} style={{position:'relative',width:'100%',height:'100%',overflow:'hidden'}}>
  {unsupported && <GlobeFallback expanded={expanded} surfaceUrl={surfaceUrl} location={location}
   rotation={rotation} onProject={onProject}/>}
 </div>;
}
