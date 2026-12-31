import {panelGeometry,paintHop,inkTexture} from '../garden-signs.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HOP} from './trajectory.js';
export function createRampModel(scene){
const rampRoot=new THREE.Group();rampRoot.name='River Hop ramps';scene.add(rampRoot);
const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true});const deck=mat('#d6b47e'),edge=mat('#31726b');
const extra=[];
const seams=[];
function ramp(start,landing){
 const length=HOP.launch-HOP.launchStart;const h=u=>HOP.lip*(landing?(1-u)**3:u**3),shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(length,0);for(let i=24;i>=0;i--)shape.lineTo(i*length/24,h(i/24));shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:HOP.width,bevelEnabled:false,steps:1});const mesh=new THREE.Mesh(geometry,deck);mesh.rotation.y=-Math.PI/2;mesh.position.set(HOP.x+HOP.width/2,0,start);mesh.castShadow=true;mesh.receiveShadow=true;rampRoot.add(mesh);extra.push(geometry);
 for(let i=1;i<12;i++){const g=new THREE.BoxGeometry(HOP.width-.24,.025,.028);g.translate(HOP.x,h(i/12)+.025,start+i*length/12);seams.push(g);}
 for(const side of [-1,1])for(let i=0;i<12;i++){const a=new THREE.Vector3(HOP.x+side*(HOP.width/2-.12),h(i/12)+.035,start+i*length/12),b=new THREE.Vector3(a.x,h((i+1)/12)+.035,start+(i+1)*length/12);const g=new THREE.BoxGeometry(.10,.05,a.distanceTo(b));const stripe=new THREE.Mesh(g,edge);stripe.position.copy(a).add(b).multiplyScalar(.5);stripe.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),b.clone().sub(a).normalize());stripe.userData.edgeStripe=true;rampRoot.add(stripe);extra.push(g);}
}
ramp(HOP.launchStart,false);ramp(HOP.land,true);
const seamGeometry=mergeGeometries(seams),seamMaterial=mat('#9b8059');seams.forEach(g=>g.dispose());extra.push(seamGeometry);rampRoot.add(new THREE.Mesh(seamGeometry,seamMaterial));
const stripeMeshes=rampRoot.children.filter(o=>o.userData.edgeStripe),stripeCopies=stripeMeshes.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});const stripeGeometry=mergeGeometries(stripeCopies);stripeCopies.forEach(g=>g.dispose());stripeMeshes.forEach(o=>rampRoot.remove(o));rampRoot.add(new THREE.Mesh(stripeGeometry,edge));extra.push(stripeGeometry);
// Mount the sign on the grass beside the takeoff. Transform the timber
// assembly as one unit so the posts meet the face on both crossings.
const signAssembly=new THREE.Group();signAssembly.name='River Hop instruction sign';
signAssembly.position.set(HOP.x-4.8,0,HOP.land+2);signAssembly.rotation.y=.20;
rampRoot.add(signAssembly);
const signCanvas=document.createElement('canvas');
signCanvas.width=768;signCanvas.height=221;
const signTexture=inkTexture(signCanvas,paintHop);
const sign=new THREE.Mesh(panelGeometry(4.24,1.22,.20,.108),
  new THREE.MeshBasicMaterial({map:signTexture,toneMapped:false}));
sign.name='River Hop timber';sign.position.y=2.13;sign.castShadow=true;
signAssembly.add(sign);
const legs=[];
for(const x of [-1.68,1.68]){
  legs.push(new THREE.BoxGeometry(.22,1.64,.20).translate(x,.78,0));
  legs.push(new THREE.BoxGeometry(.29,.32,.26).translate(x,.14,0));
}
const supports=mergeGeometries(legs);legs.forEach(g=>g.dispose());extra.push(supports);
const posts=new THREE.Mesh(supports,seamMaterial);posts.castShadow=true;signAssembly.add(posts);
return {root:rampRoot,dispose(){rampRoot.removeFromParent();extra.forEach(g=>g.dispose());deck.dispose();edge.dispose();seamMaterial.dispose();signTexture.dispose();sign.geometry.dispose();sign.material.dispose();}};
}
