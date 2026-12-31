import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paintGuide,inkTexture,panelGeometry} from './garden-signs.js';

// A stationary trailhead object, separate from both the rider and road layout.
// The placement is clear of the original circuit and existing arrival signs.
export const TRAILHEAD_GUIDE_POSITION=Object.freeze({x:11,z:14});
export const TRAILHEAD_GUIDE_YAW=Math.atan2(12,17.5);

export function createTrailheadGuide(scene,{
  position=TRAILHEAD_GUIDE_POSITION,
  canvasFactory=()=>document.createElement('canvas')
}={}) {
  const canvas=canvasFactory();canvas.width=768;canvas.height=512;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('The garden guide drawing surface could not initialize.');
  let disposed=false;
  const root=new THREE.Group();
  root.name='Garden trailhead guide';
  root.position.set(position.x,0,position.z);
  root.rotation.y=TRAILHEAD_GUIDE_YAW;
  scene.add(root);
  const pieces=[];
  const matrix=new THREE.Matrix4(),tint=new THREE.Color();
  const vector=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
  function timber(color,x,y,z,w,h,d) {
    const prototype=new THREE.BoxGeometry(1,1,1);
    const geometry=prototype.toNonIndexed();prototype.dispose();
    vector.set(x,y,z);scale.set(w,h,d);matrix.compose(vector,rotation,scale);
    geometry.applyMatrix4(matrix);geometry.deleteAttribute('uv');
    tint.set(color);
    const values=new Float32Array(geometry.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3){values[i]=tint.r;values[i+1]=tint.g;values[i+2]=tint.b;}
    geometry.setAttribute('color',new THREE.BufferAttribute(values,3));
    pieces.push(geometry);
  }
  // Posts, inset backboard and a weather cap form one small shared mesh.
  timber('#864e32',-1.55,2.08,0,.28,4.16,.32);
  timber('#864e32',1.55,2.08,0,.28,4.16,.32);
  timber('#805132',0,3.14,.01,4.05,2.76,.22);
  timber('#69402b',-2.05,3.14,.12,.16,2.9,.38);
  timber('#69402b',2.05,3.14,.12,.16,2.9,.38);
  timber('#bb5635',0,4.57,.13,4.45,.18,.61);
  timber('#e6a456',0,4.48,.27,4.34,.055,.32);
  for(const x of [-1.55,1.55]){
    timber('#284e43',x,.23,0,.35,.46,.40);
    timber('#efb55d',x,.48,0,.35,.075,.40);
    timber('#efb55d',x,1.50,0,.31,.085,.35);
  }
  timber('#69402b',0,1.72,.13,4.25,.16,.38);
  const geometry=mergeGeometries(pieces,false);
  for(const piece of pieces)piece.dispose();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
  const frame=new THREE.Mesh(geometry,material);
  frame.name='Trailhead timber frame';frame.castShadow=true;frame.receiveShadow=true;root.add(frame);

  const texture=inkTexture(canvas,paintGuide);
  const faceGeometry=panelGeometry(3.91,2.61,.35,.015);
  const faceMaterial=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
  const face=new THREE.Mesh(faceGeometry,faceMaterial);
  face.name='Garden guide — select to open riding controls';
  face.position.set(0,3.14,0);root.add(face);
  for(const mesh of [frame,face])mesh.userData.gardenGuide=true;
  root.updateMatrixWorld(true);
  return {
    root,
    title:'Garden guide',
    hitMeshes:[frame,face],
    position:Object.freeze({x:position.x,z:position.z}),
    colliders:[{x:position.x,z:position.z,radius:2.28,kind:'garden-guide'}],
    dispose() {
      if(disposed)return;
      disposed=true;root.removeFromParent();
      geometry.dispose();material.dispose();faceGeometry.dispose();faceMaterial.dispose();texture.dispose();
    }
  };
}
