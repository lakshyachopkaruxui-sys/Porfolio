import * as THREE from 'three';
import {vergeBase,vergeMaterial} from './verge-base.js';
import {RIVER} from './layout.js';

// Small flower beds at the butterfly clearings and bends. Each entry gives
// the centre, direction towards the road in degrees and petal colour.
// All roots clear the path ribbons, arrival courts and both jump corridors.
// Set back from the path in little drifts at the grove edges, stone
// pockets and bridge approaches. Leave long stretches of open lawn.
const beds=[
  [14.5,15.8,8,0], [3.3,28.3,154,1],
  [-57.7,-17.2,77,0], [-40.6,-30.2,8,2],
  [-52.6,-65.7,120,1], [-43.1,-75.2,-64,0],
  [-19,-80.2,-42,0], [4.1,-71.9,106,1],
  [26.6,-11.3,119,2], [20.6,-16.3,112,0],
  [57.8,8.7,-76,2],
];

// The same folded leaves and cupped five-petal blooms grow at the gate.
// Build the facets once. The stem flexes, the head keeps its shape.
const palettes=[
  [0xe99227,0xffbf46,0xffdf73,0xffedac],
  [0xc34439,0xf46853,0xff8a69,0xffb288],
  [0xe16c35,0xff9951,0xffbd78,0xffda92],
];
export function wildflower(kind){
  const petals=palettes[kind].map(c=>new THREE.Color(c));
  const greens=[0x275a41,0x3d8051,0x6b9c4b,0x93b94f].map(c=>new THREE.Color(c));
  const core=[0x8a4927,0xb26125,kind===0?0xe19532:0xffbe39,kind===0?0xffbf4d:0xffde6b].map(c=>new THREE.Color(c));
  const points=[];
  function tri(a,b,c,color){
    for(const v of [a,b,c])points.push({x:v[0],y:v[1],z:v[2],flex:Math.min(1,v[1]/.48)**2,color});
  }
  const stem=(i,y)=>[.041*Math.cos(i*2*Math.PI/3),y,.041*Math.sin(i*2*Math.PI/3)];
  for(let i=0;i<3;i++){
    const a=stem(i,0),b=stem(i+1,0),c=stem(i,.73),d=stem(i+1,.73);
    tri(a,c,b,greens[i]);tri(c,d,b,greens[i]);
  }
  for(const side of [-1,1]){
    const y=side===1?.19:.095;
    const a=[0,y,0],tip=[side*.43,y+.19,.02],fold=[side*.21,y+.19,.02];
    for(const edge of [-1,1]){
      const z=side*edge*.126;
      const b=[side*.15,y+.11,z],c=[side*.31,y+.16,z*.78];
      if(edge===1){
        tri(a,b,fold,greens[1]);tri(b,c,fold,greens[3]);tri(c,tip,fold,greens[2]);
      }else{
        tri(a,fold,b,greens[1]);tri(b,fold,c,greens[1]);tri(c,fold,tip,greens[2]);
      }
    }
  }
  // Tip the cup towards the path. Each petal has a shaded root, a folded
  // ridge and an illuminated rim, with an inset two-tone pollen button.
  function face(a,u,v,depth){
    const x=u*Math.cos(a)-v*Math.sin(a),y=u*Math.sin(a)+v*Math.cos(a);
    return [x,.73+.8*y+.6*depth,-.6*y+.8*depth];
  }
  for(let i=0;i<5;i++){
    const a=Math.PI/2+i*2*Math.PI/5;
    const ridge=face(a,.17,0,.022);
    const rim=[[0,0,0],[.137,-.095,.016],[.248,-.082,.046],[.288,0,.062],
      [.248,.082,.046],[.137,.095,.016]].map(v=>face(a,...v));
    for(let j=0;j<6;j++)tri(ridge,rim[j],rim[(j+1)%6],petals[[0,1,2,3,2,0][j]]);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/4;
    const l=face(a,.091,0,.017),r=face(b,.091,0,.017);
    const u=face(a,.068,0,.069),v=face(b,.068,0,.069);
    tri(l,r,u,core[0]);tri(u,r,v,core[1]);tri(u,v,face(0,0,0,.059),core[i<4?3:2]);
  }
  return points;
}

// One sunlit batch for the rooted flowers and the five leaves lifted by
// passing wheels. Planting adds no obstacles or raycast targets.
export function createSlipstream(scene){
  const flowers=[],leaves=Array.from({length:5},()=>({life:0}));
  const types=palettes.map((_,i)=>wildflower(i));
  const colors=[0xf7ad54,0xcacf5d,0xe7864b].map(x=>new THREE.Color(x));
  beds.forEach(([x,z,angle,tint],i)=>{
    const a=angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
    function plant(side,inset,h,turn,kind){
      flowers.push({x:x+c*side+s*inset,z:z-s*side+c*inset,h,cx:x,cz:z,
        cos:Math.cos(a+turn),sin:Math.sin(a+turn),points:types[kind],bend:0});
    }
    const side=i%2?1:-1;
    flowers.push({x,z,cx:x,cz:z,h:1,cos:c,sin:s,points:vergeBase(.91,.59,i),bend:0});
    // Offset the tallest stem, then step down to a bud on the open side.
    // At the signs, these small clusters are continuations of a larger bed.
    const size=i===0||i>=5&&i<=8?.85:1;
    plant(-.11*side,-.12,size*(1.05+.13*Math.cos(i*5)),-.21*side,tint);
    plant(side*(.42+.065*Math.sin(i*3)),.08,size*(.79+.08*Math.sin(i)),.48*side,i%3===1?2:tint);
    plant(-side*.46,.21,size*(.61+.06*Math.cos(i)),-.53*side,tint===0?2:0);
  });
  const size=(flowers.reduce((n,b)=>n+b.points.length,0)+leaves.length*6)*3;
  const attr=()=>new THREE.BufferAttribute(new Float32Array(size),3).setUsage(THREE.DynamicDrawUsage);
  const g=new THREE.BufferGeometry(),pos=attr(),rgb=attr();
  g.setAttribute('position',pos);g.setAttribute('color',rgb);
  const m=vergeMaterial(true);
  const mesh=new THREE.Mesh(g,m);mesh.name='Passing breeze';mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.visible=false;mesh.raycast=()=>{};scene.add(mesh);
  const posRange={start:0,count:0},rgbRange={start:0,count:0};
  let n=0,time=0,next=0,idx=0,idle=false,lastX,lastZ;
  function vertex(x,y,z,c){
    pos.setXYZ(n,x,y,z);rgb.setXYZ(n++,c.r,c.g,c.b);
  }
  function update(p,dt,off,still=false,night=0){
    m.userData.dusk.value=THREE.MathUtils.smoothstep(night,.35,1);
    if(off){
      idle=false;mesh.visible=false;
      for(let i=0;i<leaves.length;i++)leaves[i].life=0;
      for(let i=0;i<flowers.length;i++)flowers[i].bend=0;
      return;
    }
    // Keep rooted plants in place during a jump, a pause or reduced motion.
    if(still)for(const leaf of leaves)leaf.life=0;
    time+=dt;
    const speed=still?0:Math.min(1,Math.abs(p.speed)/7),vx=-Math.sin(p.heading),vz=-Math.cos(p.heading);
    if(idle&&!speed&&p.x===lastX&&p.z===lastZ)return;
    n=0;lastX=p.x;lastZ=p.z;idle=!speed;
    const response=still?1:1-Math.exp(-9*dt);
    for(let i=0;i<flowers.length;i++){
      const b=flowers[i],dx=b.cx-p.x,dz=b.cz-p.z,d=dx*dx+dz*dz;
      if(d>=1024){b.bend=0;continue;}
      b.bend+=(Math.max(0,1-d/64)*speed-b.bend)*response;
      if(b.bend<.001)b.bend=0;
      else idle=false;
      // Fade a whole clump about its common root, never detach a stem.
      const lod=Math.min(1,(1024-d)/448),h=b.h*lod;
      const x=b.cx+lod*(b.x-b.cx),z=b.cz+lod*(b.z-b.cz);
      const bx=(vx+.12*dx)*b.bend*.32,bz=(vz+.12*dz)*b.bend*.32,drop=.075*b.bend*b.bend;
      for(let j=0;j<b.points.length;j++){
        const v=b.points[j];
        vertex(x+h*(v.x*b.cos+v.z*b.sin+v.flex*bx),-.03+h*(v.y-v.flex*drop),
          z+h*(v.z*b.cos-v.x*b.sin+v.flex*bz),v.color);
      }
    }
    if(speed>.26&&time>=next&&(p.z<RIVER.minZ-2||p.z>RIVER.maxZ+2)){
      const l=leaves[idx++%leaves.length],side=idx%2?1:-1;
      l.life=1;l.x=p.x+vz*side*.56;l.z=p.z-vx*side*.56;
      l.dx=vz*side*(.62+speed*.45);l.dz=-vx*side*(.62+speed*.45);
      l.lift=.22+speed*.7;next=time+.48-.27*speed;
    }
    for(let i=0;i<leaves.length;i++){
      const l=leaves[i];if(l.life<=0)continue;
      idle=false;
      l.life=Math.max(0,l.life-dt*.86);
      const t=1-l.life,a=i+t*9,x=l.x+l.dx*t,z=l.z+l.dz*t,y=.055+l.lift*4*t*(1-t);
      const r=.139*Math.min(1,l.life*6,t*12),u=r*Math.sin(a),v=r*Math.cos(a),w=r*.6*Math.cos(a*1.7);
      for(let j=-1;j<=1;j+=2){
        const c=colors[(i+(j+1)/2)%3];
        vertex(x-u,y-w,z-v,c);vertex(x+v*.55*j,y+.024,z-u*.55*j,c);vertex(x+u,y+w,z+v,c);
      }
    }
    g.setDrawRange(0,n);mesh.visible=n>0;
    if(n){
      // Keep the range objects across frames. Only the nearby beds upload.
      posRange.count=rgbRange.count=3*n;
      pos.clearUpdateRanges();pos.updateRanges.push(posRange);pos.needsUpdate=true;
      rgb.clearUpdateRanges();rgb.updateRanges.push(rgbRange);rgb.needsUpdate=true;
    }
  }
  return {update,dispose(){scene.remove(mesh);g.dispose();m.dispose();}};
}
