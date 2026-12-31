import * as THREE from 'three';
import {vergeBase,vergeMaterial} from './verge-base.js';
import {wildflower} from './slipstream.js';

// Authored verges, independent of the slipstream's moving petals. Face each
// composition towards the approaching rider. Keep the road and sightline open.
// x, z, heading (degrees), scale, planting plan
export const FLOWER_BEDS=[
  // Two curving groups frame the rider, with a cluster at each timber post.
  [16.1,28.45,149,1.02,0], [17,15.3,24,.98,1],
  [-29.35,22.3,146,1.03,2], [-40.8,-76.15,-84,.97,0],
  [-17.55,-82.3,-66,.99,1], [2.04,-70.5,62,.95,2], [26.65,-8.78,165,.97,0],
];

// Broader, shorter leaves form a rosette. A small cup leans towards the
// light above it. Faceted colour gives the underside its own value even
// in the shadow of the trees, just like the five-petal flowers at the gate.
function blossom(cream){
  const points=[];
  const paint=[0x224f3e,0x36794b,0x66a258,0x9cc956,
    ...(cream ? [0xf2bc69,0xffe8b4,0xfff7de,0xfffdf0]:[0xba3d33,0xee5944,0xff8260,0xffa57a]),
    0xbc6625,0xffb62d,0xffde64].map(n=>new THREE.Color(n));
  function triangle(a,b,c,index){
    for(const [x,y,z] of [a,b,c])points.push({x,y,z,color:paint[index]});
  }
  const axis=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
  const height=cream ? .90:.82;
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,b=a+Math.PI/2;
    const p=axis(a,.038,0),q=axis(b,.038,0),u=axis(a,.026,height),v=axis(b,.026,height);
    triangle(p,u,q,i<2?1:0);triangle(u,v,q,i<2?1:0);
  }
  for(let i=0;i<6;i++){
    const a=i*2.40+.2,y=.055+i*.048,length=.46-.023*i;
    const foot=[0,y,0],fold=axis(a,length*.55,y+.23);
    const tip=axis(a,length,y+.18+i*.028);
    for(const s of [-1,1]){
      const u=axis(a+s*.69,length*.42,y+.09);
      const v=axis(a+s*.36,length*.84,y+.17);
      triangle(foot,u,fold,s<0?0:1);triangle(u,v,fold,s<0?1:2);
      triangle(v,tip,fold,s<0?2:3);
    }
  }
  const count=cream?8:6,reach=cream ? .32:.385;
  function face(a,u,v,lift){
    const x=u*Math.cos(a)-v*Math.sin(a),y=u*Math.sin(a)+v*Math.cos(a);
    return [x,height+.8*y+.6*lift,-.6*y+.8*lift];
  }
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count+.32,width=cream ? .082:.15,h=cream ? .036:.116;
    const mid=face(a,.19,0,h*.52);
    const rim=[[.035,0,0],[.15,-width*.77,.012],[reach*.82,-width,h*.7],
      [reach,-width*.55,h],[reach,width*.55,h],[reach*.82,width,h*.7],
      [.15,width*.77,.012]].map(v=>face(a,...v));
    for(let j=0;j<rim.length;j++)triangle(mid,rim[j],rim[(j+1)%rim.length],[4,5,6,7,6,5,4][j]);
  }
  const center=face(0,0,0,.129);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/4;
    const p=face(a,.112,0,.028),q=face(b,.112,0,.028),u=face(a,.076,0,.104),v=face(b,.076,0,.104);
    triangle(p,q,u,8);triangle(u,q,v,9);triangle(u,v,center,i<4?10:9);
  }
  return points;
}

// Reuse three flower templates in irregular groups. One static buffer,
// one draw call, no texture upload, animation loop or physics obstacles.
export function createFlowerBeds(){
  const blooms=[blossom(false),blossom(true),wildflower(0)];
  // species, offset across the verge, depth, height scale, turn
  const plans=[
    [[0,-.12,-.23,1.18,-.09],[1,.54,.06,.89,.45],[2,-.72,.02,.8,-.49],[2,.06,.38,.62,.26]],
    [[1,.14,-.22,1.22,.16],[0,-.49,.01,.88,-.43],[1,.69,.08,.68,.61],[2,-.08,.38,.59,-.14]],
    [[2,-.49,-.22,1.07,-.32],[1,.17,-.08,.98,.24],[0,.72,.22,.76,.4],[0,-.49,.35,.72,-.15],[2,-.98,.05,.57,-.65]],
  ];
  // Allocate the final buffers directly. Every bloom has flat, unshared
  // triangles. Each face needs only one cross product and normalization.
  const bases=FLOWER_BEDS.map(([,,,,plan],i)=>vergeBase(plan===2?1.32:1.21,.736,i));
  const count=FLOWER_BEDS.reduce((n,[,,,,plan],i)=>n+bases[i].length+
    plans[plan].reduce((sum,[species])=>sum+blooms[species].length,0),0);
  const vertices=new Float32Array(3*count),colors=new Float32Array(3*count);
  let cursor=0;
  function vertex(x,y,z,color){
    vertices[cursor]=x;colors[cursor++]=color.r;
    vertices[cursor]=y;colors[cursor++]=color.g;
    vertices[cursor]=z;colors[cursor++]=color.b;
  }
  for(const [i,[x,z,degrees,scale,plan]] of FLOWER_BEDS.entries()){
    const a=degrees*Math.PI/180;
    const sine=Math.sin(a),cosine=Math.cos(a);
    for(const p of bases[i]){
      vertex(x+scale*(cosine*p.x+sine*p.z),-.03+p.y*scale,z+scale*(cosine*p.z-sine*p.x),p.color);
    }
    for(const [species,lateral,depth,height,turn] of plans[plan]){
      const cx=x+scale*(lateral*cosine+depth*sine);
      const cz=z+scale*(depth*cosine-lateral*sine);
      const s=Math.sin(a+turn),c=Math.cos(a+turn),size=scale*height;
      for(const p of blooms[species]){
        vertex(cx+size*(c*p.x+s*p.z),-.035+size*p.y,cz+size*(c*p.z-s*p.x),p.color);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  const normals=new Float32Array(vertices.length);
  const a=new THREE.Vector3(),b=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<vertices.length;i+=9){
    b.fromArray(vertices,i+3);
    a.fromArray(vertices,i).sub(b);
    normal.fromArray(vertices,i+6).sub(b).cross(a);
    // Match BufferGeometry's float32 intermediate, including degenerate faces.
    normal.toArray(normals,i);
    normal.fromArray(normals,i).normalize();
    normal.toArray(normals,i);normal.toArray(normals,i+3);normal.toArray(normals,i+6);
  }
  geometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));
  geometry.computeBoundingSphere();
  return mountFlowerBeds(geometry);
}

export function mountFlowerBeds(geometry){
  // The existing sky, sun and shadow map light every part, including the
  // petals. The soft shade under the roots stays when the shadow map is off.
  const mesh=new THREE.Mesh(geometry,vergeMaterial());
  mesh.castShadow=true;mesh.receiveShadow=true;
  mesh.name='Garden verge flowers';mesh.raycast=()=>{};
  return mesh;
}
