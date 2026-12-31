import * as THREE from 'three';
import {BRIDGES,RIDER_HALF_WHEELBASE,RIDER_RADIUS,RIVER,STOPS,WORLD_BOUNDS} from './layout.js';
import {pointOnRoad} from './navigation.js';
import {HOP_SITES} from './river-hop/hop-sites.js';
import {DIRECTION_BOARDS} from './wayfinding-config.js';

// Small variations along the shoulders keep the middle of each guided
// route open. Coordinates on the original banks are alternate spawn points.
const patches={
  'arrival-ultra':[6.4,23.7,.78,.24],
  'arrival-classic':[-25,4.95,.8,.18],
  'south-love':[-57,-3,.28,.9],
  'south-heal':[2,-60.4,1,.22],
  'north-cherish':[39,-6.5,.45,.3],
  'river-heal':[43,23.75,.58,.28]
};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const sq=v=>v*v;
const near=(x,z,other,r)=>sq(x-other.x)+sq(z-other.z)<sq(r);
export function scatterOnLoop(p,obstacles,rider,random=Math.random,occupied=[],nature=[]){
  const patch=patches[p.id],walls=protectedAreas(obstacles),r=p.radius;
  // Validate the position actually used, including after a late download
  // or a restore into the middle of a patch. Never drop a ball onto the bike.
  function clear(x,z){
    return x>=WORLD_BOUNDS.minX+r+.3&&x<=WORLD_BOUNDS.maxX-r-.3&&
      z>=WORLD_BOUNDS.minZ+r+.3&&z<=WORLD_BOUNDS.maxZ-r-.3&&
      (z<=RIVER.minZ-r-.6||z>=RIVER.maxZ+r+.6)&&
      !(rider&&near(x,z,rider,r+2.6))&&
      !walls.some(c=>near(x,z,c,r+c.radius+.3))&&
      !nature.some(c=>near(x,z,c,r+c.radius+.3))&&
      !occupied.some(c=>near(x,z,c,r+c.radius+.65));
  }
  if(patch){
    const [cx,cz,w,d]=patch;
    for(let i=0;i<8;i++){
      const x=cx+(random()*2-1)*w,z=cz+(random()*2-1)*d;
      if(clear(x,z))return {...p,x,z,onTrail:true};
    }
  }
  if(clear(p.x,p.z))return p;
  // A returning rider can be parked on a fixed spot. Try nearby open grass
  // on the same bank before retiring this instance for the current visit.
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,d=r+3.3,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
    if(clear(x,z)&&!pointOnRoad({x,z},-r))return {...p,x,z};
  }
  return null;
}

// Keep the landings, bridges, signs and entrances clear even after repeated
// bumps. The balls never join the bicycle's navigation or collision graph.
function protectedAreas(obstacles){
  const fixed=[...obstacles,...DIRECTION_BOARDS.map(p=>({...p,radius:3.5})),
    ...Object.values(STOPS).map(p=>({...p,radius:p.radius+.6}))];
  for(const bridge of BRIDGES){
    for(const z of [bridge.minZ,bridge.maxZ])fixed.push({x:bridge.x,z,radius:bridge.width*.52});
  }
  for(const site of HOP_SITES){
    for(let offset=-17;offset<=17;offset+=2){
      fixed.push({x:site.x+Math.sin(site.yaw)*offset,z:site.z+Math.cos(site.yaw)*offset,radius:2.4});
    }
  }
  return fixed;
}

// Vertical motion uses world units and seconds. Limit the energy taken
// from a hit, so a light ball hops while a large one only lifts a little.
const gravity=16;
function lift(b,speed){
  if(b.y>0||b.vy>0||speed<1.15)return;
  const up=Math.min(Math.sqrt(2*gravity*Math.min(.76,b.r*1.14)),speed*.51);
  b.vy=up;
  // Divert a fraction of the horizontal speed into the hop.
  const scale=Math.sqrt(1-sq(up/speed));
  b.vx*=scale;b.vz*=scale;
}
function fall(b,step){
  const v=b.vy;
  b.y+=v*step-gravity*step*step*.5;
  b.vy-=gravity*step;
  if(b.y<=0){
    // Resolve at the instant of contact, carrying the fractional step
    // into the rebound. Small impacts settle rather than jitter.
    const down=Math.sqrt(Math.max(0,b.vy*b.vy+2*gravity*b.y));
    const left=clamp((-b.vy-down)/gravity,0,step);
    const rebound=down*clamp(.56-.07*b.r,.37,.52);
    b.vy=rebound>.69?rebound-gravity*left:0;
    b.y=b.vy?left*(rebound-.5*gravity*left):0;
    b.vx*=.86;b.vz*=.86;
  }
  b.dirty=true;
}

// Resolve a circle against the bicycle's entire axle segment. Keep the bike
// kinematic so a guided ride never has to replan after contact.
function bump(b,x,z,ux,uz,vx,vz,step,gentle){
  const dx=b.x-x,dz=b.z-z;
  const along=clamp(ux*dx+uz*dz,-RIDER_HALF_WHEELBASE,RIDER_HALF_WHEELBASE);
  const rx=dx-along*ux,rz=dz-along*uz;
  const radius=RIDER_RADIUS+b.r;
  if(rx*rx+rz*rz>=radius*radius)return false;
  const distance=Math.hypot(rx,rz);
  const nx=distance>1e-6?rx/distance:uz,nz=distance>1e-6?rz/distance:-ux;
  const push=(vx-b.vx)*nx+(vz-b.vz)*nz;
  // A bounded side-slip steers big props around the leading tyre, so
  // pushing through the contact never carries them along the whole trail.
  const correction=radius-distance+.002;
  const spin=Math.sign((ux*rz-uz*rx)*(nx*ux+nz*uz))||1;
  const slide=spin*correction*Math.abs(nx*ux+nz*uz)*Math.min(2,.46*b.r*b.r);
  b.x+=nx*correction-nz*slide;b.z+=nz*correction+nx*slide;
  if(push<=.12||gentle)return false;
  const impulse=Math.min(15,push*(b.touch?2.7*step:1.48)/(1+b.mass*.41));
  // A slight glance keeps a straight-on hit from balancing on the front tyre.
  const deflect=Math.abs(nx*ux+nz*uz)*Math.min(1.9,impulse*.33)*spin;
  b.vx+=impulse*nx-nz*deflect;b.vz+=impulse*nz+nx*deflect;
  if(!b.touch)lift(b,impulse);
  return true;
}

function keepClear(b,obstacles){
  // The raised button can extend past the rolling radius. Reserve the full
  // mesh at fixed obstacles, including the low rim of the garden. A rebound
  // off a post near a bank must not push the ball through the water boundary.
  const r=b.envelope;
  const left=WORLD_BOUNDS.minX+r+.2,right=WORLD_BOUNDS.maxX-r-.2;
  const back=b.north?WORLD_BOUNDS.minZ+r+.2:RIVER.maxZ+r+.6;
  const front=b.north?RIVER.minZ-r-.6:WORLD_BOUNDS.maxZ-r-.2;
  for(let pass=0;pass<3;pass++){
    if(b.x<left||b.x>right){
      b.vx=(b.x<left?1:-1)*Math.abs(b.vx)*.32;
      b.x=clamp(b.x,left,right);
    }
    if(b.z<back||b.z>front){
      b.vz=(b.z<back?1:-1)*Math.abs(b.vz)*.32;
      b.z=clamp(b.z,back,front);
    }
    let corrected=false;
    for(const c of obstacles){
      const radius=c.radius+r,dx=b.x-c.x,dz=b.z-c.z;
      if(dx*dx+dz*dz>=radius*radius-1e-7)continue;
      const d=Math.hypot(dx,dz),nx=d?dx/d:1,nz=d?dz/d:0;
      b.x=c.x+nx*radius;b.z=c.z+nz*radius;
      const hit=Math.min(0,b.vx*nx+b.vz*nz)*1.37;
      b.vx-=nx*hit;b.vz-=nz*hit;
      corrected=true;
    }
    if(!corrected)return;
  }
  // A tight corner can have competing contact normals. Stop at the previous
  // safe point instead of tunnelling through either surface.
  b.x=b.px;b.z=b.pz;b.vx=b.vz=0;
}

function collide(a,b,reduced){
  const dx=b.x-a.x,dz=b.z-a.z,r=a.r+b.r;
  if(dx*dx+dz*dz>=r*r)return;
  const d=Math.hypot(dx,dz),nx=d?dx/d:1,nz=d?dz/d:0;
  const wa=b.mass/(a.mass+b.mass),wb=1-wa;
  const impulse=Math.max(0,1.44*((a.vx-b.vx)*nx+(a.vz-b.vz)*nz));
  a.x-=nx*(r-d)*wa;a.z-=nz*(r-d)*wa;
  b.x+=nx*(r-d)*wb;b.z+=nz*(r-d)*wb;
  a.vx-=nx*impulse*wa;a.vz-=nz*impulse*wa;
  b.vx+=nx*impulse*wb;b.vz+=nz*impulse*wb;
  if(!reduced){
    lift(a,Math.min(Math.hypot(a.vx,a.vz),impulse*wa*.64));
    lift(b,Math.min(Math.hypot(b.vx,b.vz),impulse*wb*.64));
  }
}

export function createBallMotion(placements,obstacles,write){
  const walls=protectedAreas(obstacles);
  const bodies=placements.map(p=>{
    const r=p.height*.493;
    return {id:p.id,x:p.x,z:p.z,north:p.z<RIVER.minZ,r,envelope:Math.max(r,p.radius||0),mass:.25+r**3,
      vx:0,vz:0,y:0,vy:0,yaw:new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch,p.yaw,p.roll,'YXZ')),
      touch:false,dirty:false};
  });
  const axis=new THREE.Vector3(),turn=new THREE.Quaternion();
  let previous=null,awake=false,hits=0,lastHit=null;
  function advance(rider,dt,reduced=false,grounded=true){
    if(!(dt>0)){previous=null;return;}
    const start=previous||{x:rider.x,z:rider.z,heading:rider.heading};
    const dx=rider.x-start.x,dz=rider.z-start.z;
    const track=grounded&&previous&&dx*dx+dz*dz<=sq(12*dt+.03);
    if(!awake&&track&&dx===0&&dz===0)return;
    // Stunts and teleports break the contact segment, not gravity.
    const vx=dx/dt,vz=dz/dt;
    const steps=clamp(Math.ceil(dt*120-1e-6),1,15),step=dt/steps;
    for(let n=1;n<=steps;n++){
      const t=n/steps,x=start.x+t*dx,z=start.z+t*dz;
      const angle=start.heading+(rider.heading-start.heading)*t;
      const ux=-Math.sin(angle),uz=-Math.cos(angle);
      for(const b of bodies){
        b.px=b.x;b.pz=b.z;
        if(reduced){
          if(b.y||b.vy)b.dirty=true;
          b.vx=b.vz=b.y=b.vy=0;
        }else if(b.vy||b.y)fall(b,step);
        if(b.vx||b.vz){
          b.x+=b.vx*step;b.z+=b.vz*step;
          const speed=Math.hypot(b.vx,b.vz);
          const drag=b.y?1-step*.14:Math.max(0,1-step*(.84+(.88+.65*b.r)/speed));
          b.vx*=drag;b.vz*=drag;
        }
        if(!track||!near(x,z,b,b.r+RIDER_RADIUS+RIDER_HALF_WHEELBASE+.1)){b.touch=false;continue;}
        const hit=bump(b,x,z,ux,uz,vx,vz,step,reduced);
        if(hit&&!b.touch){hits++;lastHit=b.id;}
        if(hit)b.touch=true;
      }
      for(let i=0;i<bodies.length;i++){
        const b=bodies[i];
        if(b.px===b.x&&b.pz===b.z)continue;
        for(let j=0;j<bodies.length;j++)if(j!==i)collide(b,bodies[j],reduced);
      }
      for(const b of bodies){
        if(b.px===b.x&&b.pz===b.z)continue;
        keepClear(b,walls);
        const mx=b.x-b.px,mz=b.z-b.pz,d=Math.hypot(mx,mz);
        if(!d)continue;
        if(!reduced){
          axis.set(mz/d,0,-mx/d);
          b.yaw.premultiply(turn.setFromAxisAngle(axis,d/b.r)).normalize();
        }
        b.dirty=true;
      }
    }
    previous=grounded?start:null;
    start.x=rider.x;start.z=rider.z;start.heading=rider.heading;
    awake=false;
    for(let i=0;i<bodies.length;i++){
      const b=bodies[i];
      if(b.vx||b.vz||b.y||b.vy)awake=true;
      if(!b.dirty)continue;
      write(placements[i],i,b);b.dirty=false;
    }
  }
  function nearby(rider){
    let best=2.65,result=null;
    for(const b of bodies){
      const gap=Math.hypot(b.x-rider.x,b.z-rider.z)-b.r;
      if(gap<best && !b.y && Math.hypot(b.vx,b.vz)<.12){best=gap;result=b;}
    }
    return result;
  }
  function nudge(rider){
    const b=nearby(rider);
    if(!b)return false;
    let dx=b.x-rider.x,dz=b.z-rider.z,len=Math.hypot(dx,dz);
    if(len<1e-6){dx=-Math.sin(rider.heading||0);dz=-Math.cos(rider.heading||0);len=1;}
    const speed=4.8/Math.sqrt(.65+b.mass);
    b.vx=dx*speed/len;b.vz=dz*speed/len;
    lift(b,speed);awake=true;
    return true;
  }
  return {advance,bodies,nearby,nudge,get hits(){return hits;},get lastHit(){return lastHit;}};
}
