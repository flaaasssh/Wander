import type * as Three from 'three';
import {continentOutlines} from './continentOutlines';

const pieces = [
 ['North America', 48, -100, .58],
 ['Europe', 53, 20, .68],
 ['Asia', 43, 90, .54],
 ['Oceania', -24, 138, .65],
 ['South America', -18, -60, .60],
 ['Africa', 4, 20, .60],
 ['Antarctica', -90, 0, .66],
] as const;

export function createContinentPieces(T:typeof Three, geometry:Three.SphereGeometry, globe:Three.MeshPhysicalMaterial){
 return pieces.map(([name,latitude,longitude,size])=>{
  const mask=document.createElement('canvas');
  mask.width=1080;
  mask.height=540;
  const context=mask.getContext('2d')!;
  context.fillStyle='white';
  context.fill(new Path2D(continentOutlines[name]));
  // Alpha maps read the green channel, so the oceans must be black.
  context.globalCompositeOperation='destination-over';
  context.fillStyle='black';
  context.fillRect(0,0,mask.width,mask.height);
  const alphaMap=new T.CanvasTexture(mask);
  const material=globe.clone();
  material.alphaMap=alphaMap;
  material.alphaTest=.45;
  material.side=T.FrontSide;
  // The cut-outs use the high-resolution imagery and a warm rim from the scene lights.
  const mesh=new T.Mesh(geometry,material);

  const caption=document.createElement('canvas');
  caption.width=384;
  caption.height=72;
  const labelContext=caption.getContext('2d')!;
  labelContext.font='600 36px Arial';
  labelContext.textAlign='center';
  labelContext.textBaseline='middle';
  labelContext.fillStyle='#ffe0bd';
  labelContext.fillText(name,192,36);
  const labelMap=new T.CanvasTexture(caption);
  labelMap.colorSpace=T.SRGBColorSpace;
  const label=new T.Sprite(new T.SpriteMaterial({map:labelMap,transparent:true,depthTest:false,toneMapped:false}));
  const radians=Math.PI/180;
  const orientation=new T.Quaternion().setFromEuler(
   new T.Euler(latitude*radians,-Math.PI/2-longitude*radians,0,'XYZ'),
  );
  return {mesh,label,orientation,size,textures:[alphaMap,labelMap]};
 });
}
