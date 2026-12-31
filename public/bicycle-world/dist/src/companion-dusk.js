import * as THREE from 'three';
import {TRAILHEAD_GUIDE_POSITION as sign,TRAILHEAD_GUIDE_YAW as signAngle} from './trailhead-guide.js';
import {createGroundSpill} from './garden-spill.js';

// Two clear meadows, measured against the folded models, including the tails.
// y aligns the lowest part of the fitted pose with the turf.
export const ROOSTS={
  articuno:{x:-3.8,z:-29.55,y:.38,yaw:-1.225,top:1.14,radius:2.15,scale:1.22},
  charizard:{x:-11,z:-71,y:1.476,yaw:.5,top:1.29,radius:2.65}
};
const tones={pikachu:0xffcc39,bulbasaur:0x57daa3,charmander:0xff8a37,
  vaporeon:0x69caff,articuno:0x8ce4ff,charizard:0xff9146,snorlax:0x68c9c5};
const smooth=THREE.MathUtils.smoothstep;

const sleepingHeights={pikachu:.99,bulbasaur:1.5,charmander:.8,vaporeon:1.32,'snorlax-standing':2.34};
const sx=Math.sin(signAngle),sz=Math.cos(signAngle);
// A letter above a hidden face looks like a floating button. Check the line
// from the lens to the head against the timber sign, trees and buildings.
function inSight(camera,p,h,obstacles){
  const eye=camera.position,dx=p.x-eye.x,dz=p.z-eye.z,dy=p.y+h*.66-eye.y;
  const t=((sign.x-eye.x)*sx+(sign.z-eye.z)*sz)/(dx*sx+dz*sz);
  if(t>0&&t<1&&eye.y+dy*t<4.8&&Math.abs((eye.x+dx*t-sign.x)*sz-(eye.z+dz*t-sign.z)*sx)<2.24)return false;
  const d=dx*dx+dz*dz;
  if(d<.001)return true;
  for(const a of obstacles){
    const x=a.x-eye.x,z=a.z-eye.z,u=(dx*x+dz*z)/d;
    if(u<=0||u>=1||eye.y+dy*u>(a.height??4))continue;
    if((x-dx*u)**2+(z-dz*u)**2<a.radius*a.radius)return false;
  }
  return true;
}

export function createCompanionDusk(root,capacity,obstacles=[]){
  const level={value:0},ember={value:0},bindings=new Map();
  let dreams,reflection,n=0,k=0,choice=null,previous=null,best=17,dt=0;
  const probe=new THREE.Vector3();
  let alpha=0,markTime=0,still=false,lens=null;
  const waterline=new THREE.Vector3(),label=new THREE.Vector3();
  const blockers=obstacles.filter(o=>o.radius>=.44);
  const stamp=new THREE.Object3D(),right=new THREE.Vector3();
  // Preserve the original maps, skin corrections and dark facial details.
  // Each species' duplicates share a material, so bind a given paint once.
  function bind(model,id){
    function tint(m){
      if(!m?.isMeshStandardMaterial||bindings.has(m))return;
      const ice=id==='articuno';
      const fire=id==='charmander'&&m.name==='Material_201';
      const compile=m.onBeforeCompile,key=m.customProgramCacheKey;
      const base=key.call(m),hue=new THREE.Color(tones[id]);
      bindings.set(m,{compile,key});
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        shader.uniforms.companionHue={value:hue};
        shader.uniforms.companionDusk=level;
        if(fire)shader.uniforms.tailWarmth=ember;
        shader.fragmentShader=(fire?'uniform float tailWarmth;':'')+'uniform vec3 companionHue; uniform float companionDusk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          vec3 dye=diffuseColor.rgb;
          float pigment=smoothstep(.024,.38,max(max(dye.r,dye.g),dye.b));
          ${ice?`
          // Separate the blue feathers, dark face details and white breast
          // in moonlight without tinting the eyelids or adding a glow pass.
          float blue=smoothstep(.075,.35,dye.b-dye.r);
          float white=smoothstep(.38,.69,dye.g)*(1.-blue);
          vec3 moon=dye*mix(vec3(.98,1.04,1.12),vec3(.16,.48,1.08),blue);
          vec3 chilled=outgoingLight*mix(vec3(.72),vec3(.27,.49,.89),blue);
          chilled+=pigment*(moon*(.27+.15*white)+companionHue*(.023+.32*rim*rim));
          outgoingLight=mix(outgoingLight,chilled,companionDusk);
          `:`
          outgoingLight+=companionDusk*(1.-.52*smoothstep(13.,43.,length(vViewPosition)))*pigment*(dye*.235+companionHue*(.062+.21*rim*rim));
          `}
          ${fire?'outgoingLight+=companionDusk*tailWarmth*vec3(1.18,.29,.028);':''}
          #include <opaque_fragment>`);
      };
      m.customProgramCacheKey=()=>base+(ice?':moon-feathers':fire?':warm-tail':':garden-night-tint-v2');
      m.needsUpdate=true;
    }
    model.traverse(obj=>{if(obj.isMesh){if(Array.isArray(obj.material))obj.material.forEach(tint);else tint(obj.material);}});
  }
  function begin(night,camera,step,clock,quiet){
    ember.value=quiet?.63:.63+.065*Math.sin(clock*3.1)+.03*Math.sin(clock*6.4);
    dt=step;lens=camera;choice=null;best=17;
    n=0;k=0;level.value=smooth(night,.35,1);
    if(!level.value)return;
    if(!dreams){
      const z=new THREE.Shape();
      z.moveTo(-.38,.47);z.lineTo(.38,.47);z.lineTo(.38,.28);z.lineTo(-.13,-.27);
      z.lineTo(.31,-.27);z.quadraticCurveTo(.5,-.36,.31,-.47);
      z.lineTo(-.39,-.47);z.lineTo(-.39,-.28);z.lineTo(.12,.27);z.lineTo(-.31,.27);
      z.quadraticCurveTo(-.48,.38,-.38,.47);
      dreams=new THREE.InstancedMesh(new THREE.ShapeGeometry(z,3),
        new THREE.MeshBasicMaterial({color:'#fffdf2',depthWrite:false,transparent:true,toneMapped:false}),2);
      dreams.name='Garden companion dreams';dreams.frustumCulled=false;dreams.raycast=()=>{};
      dreams.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      reflection=createGroundSpill('Moonlit companion reflections',capacity);
      root.add(dreams,reflection.mesh);
    }
    if(camera){stamp.quaternion.copy(camera.quaternion);right.setFromMatrixColumn(camera.matrixWorld,0);}
    else{right.set(1,0,0);stamp.quaternion.identity();}
  }
  function rest(record,time,reduced,camera,distance){
    if(!dreams||!record.body.visible||distance>55)return;
    const {spec,body}=record,roost=ROOSTS[spec.id];
    const p=spec.kind==='swim'?waterline.set(.45,0,.92).applyQuaternion(body.quaternion).add(body.position):body.position;
    const radius=roost?roost.radius*body.scale.x:Math.min(2.45,spec.bodyRadius*1.18);
    const height=spec.id==='charizard'?.08:roost?roost.top*body.scale.x:sleepingHeights[spec.key]??sleepingHeights[spec.id]??record.crown;
    const strength=smooth(record.rest,.42,1)*(1-.69*smooth(distance,12,44));
    reflection.stamp(n++,p.x,spec.kind==='swim'?.009:-.015,p.z,radius,tones[spec.id],strength);
    const score=distance-(record===previous?.9:0);
    if(record.rest<.78||distance>16||score>best)return;
    const focus=spec.id==='articuno'?waterline.set(0,0,.59*body.scale.x).applyQuaternion(body.quaternion).add(body.position):
      spec.id==='charizard'?waterline.set(.65,0,1.86).applyQuaternion(body.quaternion).add(body.position):p;
    if(camera){
      probe.copy(focus);probe.y+=height+.32;probe.project(camera);
      if(Math.abs(probe.x)>.94||probe.y<-.79||probe.y>.73||Math.abs(probe.z)>1||
         !inSight(camera,focus,height,blockers))return;
    }
    best=score;choice=record;label.copy(focus);markTime=time;still=reduced;
    record.labelY=height;
    record.labelFade=(1-smooth(distance,9,16))*smooth(record.rest,.78,1);
  }
  function drawMark(){
    const {index,labelY:height,labelFade:falloff}=choice;
    const time=markTime,reduced=still,camera=lens,p=label;
    const scale=.224;
    for(let j=0;j<(reduced?1:2);j++){
      const u=reduced?.46:(time*.322+index*.217+.5*j)%1;
      stamp.position.copy(p).addScaledVector(right,.12+u*.32+.055*Math.sin(u*6.283));
      stamp.position.y+=height+.16+u*.86;
      if(camera)stamp.quaternion.copy(camera.quaternion);else stamp.quaternion.identity();
      stamp.rotateZ(-.15+u*.27);
      stamp.scale.setScalar(scale*(.84+.23*u)*Math.min(1,u*6,(1-u)*5)*falloff);
      stamp.updateMatrix();dreams.setMatrixAt(k++,stamp.matrix);
    }
  }
  function finish(){
    if(!dreams)return;
    if(choice!==previous)alpha=0;
    previous=choice;
    if(choice){
      alpha=still?1:Math.min(1,alpha+dt*5);
      drawMark();
    }
    dreams.count=k;dreams.visible=k>0&&level.value>0;
    dreams.material.opacity=.9*alpha*level.value;
    if(dreams.visible)dreams.instanceMatrix.needsUpdate=true;
    reflection.show(.21*level.value,n);
  }
  function dispose(){
    if(dreams){dreams.removeFromParent();dreams.dispose();dreams.geometry.dispose();dreams.material.dispose();reflection.dispose();}
    for(const [m,prev] of bindings){m.onBeforeCompile=prev.compile;m.customProgramCacheKey=prev.key;m.needsUpdate=true;}
    bindings.clear();
  }
  return {begin,bind,rest,finish,dispose};
}
