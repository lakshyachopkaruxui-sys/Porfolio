import * as THREE from 'three';
import {createFoldedRest} from './folded-rest.js';

export const ARTICUNO_FLIGHT_PERIOD=9.4;
const BEAT=1.3,BEATS=3,ATTITUDE=.64;
const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
const finite=value=>Number.isFinite(value)?value:0;
// Preserve the pre-repair world's uniform size, independent of a new wing pose.
export const ARTICUNO_FIT_WIDTH=9.99810232144111;

/** Continuous-velocity folds and a faster power stroke, sampled in seconds. */
export function sampleArticunoStroke(time,target={},delay=0){
  const local=((finite(time)%ARTICUNO_FLIGHT_PERIOD)+ARTICUNO_FLIGHT_PERIOD)%ARTICUNO_FLIGHT_PERIOD-delay;
  const active=local>=0&&local<BEAT*BEATS;
  let phase=0,roll=0,fold=0,lift=0;
  if(active){
    phase=(local%BEAT)/BEAT;
    if(phase<.16)roll=.25*smooth(phase/.16);
    else if(phase<.48)roll=THREE.MathUtils.lerp(.25,-.38,smooth((phase-.16)/.32));
    else{
      const recovery=(phase-.48)/.52;
      roll=THREE.MathUtils.lerp(-.38,0,smooth(recovery));
      fold=Math.sin(Math.PI*smooth(recovery));
    }
    lift=Math.sin(Math.PI*smooth(phase));
  }
  target.phase=phase;target.roll=roll;target.fold=fold;target.lift=lift;
  target.active=active;target.glide=!active;return target;
}

/** Native Articuno skin, with a rigid hip-centred flight attitude instead of
 * extreme thigh/tail rotations. All borrowed transforms restore on disposal. */
export function createArticunoPose(model){
  model.updateWorldMatrix(true,true);
  const hips=model.getObjectByName('Hips_04');
  if(!hips?.isBone)return {supported:false,update(){},reset(){},dispose(){},get motionState(){return {style:'unsupported',glide:true,phase:0,effort:0};}};
  const anchor=model.worldToLocal(hips.getWorldPosition(new THREE.Vector3()));
  const inverse=model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const rests=new Map(),delta=new THREE.Quaternion(),stroke={},elbowStroke={},tipStroke={};
  // The takeoff stroke can share the launch clock and then smoothly hand
  // off to normal flight. Reuse one scratch sample during the crossover.
  const launchStroke={};
  function sample(t,wingTime,launch,out,delay){
    if(launch===0||t===wingTime)return sampleArticunoStroke(t,out,delay);
    if(launch===1)return sampleArticunoStroke(wingTime,out,delay);
    sampleArticunoStroke(t,out,delay);
    sampleArticunoStroke(wingTime,launchStroke,delay);
    out.roll=THREE.MathUtils.lerp(out.roll,launchStroke.roll,launch);
    out.fold=THREE.MathUtils.lerp(out.fold,launchStroke.fold,launch);
    out.lift=THREE.MathUtils.lerp(out.lift,launchStroke.lift,launch);
    if(launch>=.5)out.phase=launchStroke.phase;
    out.active=out.active||launchStroke.active;out.glide=!out.active;
    return out;
  }
  const rollAxis=[0,Math.sin(ATTITUDE),Math.cos(ATTITUDE)];
  const foldAxis=[0,Math.cos(ATTITUDE),-Math.sin(ATTITUDE)];
  const state={style:'native-feather-flight',glide:true,phase:0,effort:0};
  function joint(name,axis){
    const bone=model.getObjectByName(name);if(!bone?.isBone)return null;
    if(!rests.has(bone))rests.set(bone,bone.quaternion.clone());
    const relative=inverse.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    return {bone,axis:new THREE.Vector3(...axis).applyQuaternion(relative.invert()).normalize()};
  }
  const wings=[['L',1,'065','067','069'],['R',-1,'081','083','085']].map(([side,sign,shoulder,elbow,wrist])=>({
    sign,shoulder:joint(`${side}Shoulder_${shoulder}`,rollAxis),
    elbow:joint(`${side}ForeArm1_${elbow}`,rollAxis),fold:joint(`${side}ForeArm1_${elbow}`,foldAxis),
    wrist:joint(`${side}Hand1_${wrist}`,rollAxis),
  }));
  const neck=joint('Neck_072',[1,0,0]),head=joint('Head_077',foldAxis),liftHead=joint('Head_077',[1,0,0]);
  const legs=[['L','05','06','07'],['R','024','025','026']].map(([side,a,b,c])=>({
    thigh:joint(`${side}Thigh_${a}`,[1,0,0]),calf:joint(`${side}Leg_${b}`,[1,0,0]),foot:joint(`${side}Foot_${c}`,[1,0,0]),
  }));
  const tail=Array.from({length:19},(_,i)=>({
    pitch:joint(`Tail${i+1}_${String(44+i).padStart(3,'0')}`,[1,0,0]),
    yaw:joint(`Tail${i+1}_${String(44+i).padStart(3,'0')}`,foldAxis),
  }));
  const folded=createFoldedRest('articuno',model);
  // Retract the projected lengths of the feather fan and haunches as
  // these continuous skins fold. Keep the exact authored flight scales.
  const tuckScales=[];
  function compact(name,x,y=1,z=1){
    const bone=model.getObjectByName(name);
    if(bone?.isBone)tuckScales.push({bone,bind:bone.scale.clone(),tucked:new THREE.Vector3(x,y,z).multiply(bone.scale)});
  }
  compact('LArm_066',.569,.82,.82);compact('RArm_082',.569,.82,.82);
  compact('LThigh_05',.55);compact('RThigh_024',.55);
  const neckFlight=new THREE.Quaternion(),headFlight=new THREE.Quaternion();
  const nape=head?.bone.position.clone();
  let compacted=false;
  const children=model.children.map(child=>({child,position:child.position.clone()}));
  const attitude=new THREE.Group();attitude.name='Articuno local flight attitude';attitude.position.copy(anchor);model.add(attitude);
  for(const {child}of children){attitude.add(child);child.position.sub(anchor);}
  const turn=(record,angle)=>{if(record)record.bone.quaternion.multiply(delta.setFromAxisAngle(record.axis,angle));};
  const restore=()=>{
    folded.reset();for(const [bone,q]of rests)bone.quaternion.copy(q);
    if(compacted){
      for(const {bone,bind}of tuckScales)bone.scale.copy(bind);
      if(nape)head.bone.position.copy(nape);
      compacted=false;
    }
  };
  let disposed=false;
  function reset(){
    restore();attitude.quaternion.identity();attitude.position.copy(anchor);
    state.glide=true;state.phase=0;state.effort=0;model.updateMatrixWorld(true);
  }
  return {
    supported:true,anchor:anchor.clone(),fitWidth:ARTICUNO_FIT_WIDTH,
    update({time=0,wingTime=time,launch=1,turnRate=0,reaction=0,reduced=false,lighter=false,roost=0,rest=0,breath=0,stir=0,wake=0}={}){
      if(disposed)return;
      restore();const t=finite(time),quiet=reduced||lighter||roost>=1;
      const effort=quiet?0:1-roost;
      const bend=effort*clamp(finite(turnRate),-.8,.8),greet=effort*clamp(finite(reaction));
      const clock=quiet?6:t,beat=quiet?6:finite(wingTime);
      sample(clock,beat,launch,stroke,0);
      sample(clock,beat,launch,elbowStroke,.045);
      sample(clock,beat,launch,tipStroke,.085);
      // Keep phase and joint delays intact as the wings close or open.
      stroke.roll*=effort;stroke.lift*=effort;
      elbowStroke.roll*=effort;elbowStroke.fold*=effort;
      tipStroke.roll*=effort;tipStroke.fold*=effort;
      const flex=effort*Math.sin(t*.65)*.008;
      const tipFlex=effort*Math.sin(t*.72-.5)*.018;
      const tucked=smooth(rest/.78);
      attitude.rotation.set(ATTITUDE-.44*roost+.45*rest+stroke.lift*.016,0,0);
      attitude.position.copy(anchor);attitude.position.y+=stroke.lift*.085;
      turn(neck,-.08+.34*roost-stroke.lift*.008);
      turn(head,effort*Math.sin(t*.47)*.012+bend*.035+greet*.055);
      for(const wing of wings){
        turn(wing.shoulder,wing.sign*(-.30+stroke.roll+flex+.42*roost)+bend*.015);
        turn(wing.elbow,wing.sign*(elbowStroke.roll*.10-elbowStroke.fold*.055));
        turn(wing.fold,wing.sign*(elbowStroke.fold*.13+.86*roost));
        turn(wing.wrist,wing.sign*(tipStroke.roll*.12-tipStroke.fold*.04+flex*.8+tipFlex));
      }
      // Fold at the knee/ankle instead of hauling thigh-weighted belly vertices
      // through the former 2-radian hip rotation. Toes trail behind the ankles.
      for(const leg of legs){turn(leg.thigh,.10);turn(leg.calf,-2.05+1.35*roost);turn(leg.foot,-1.20+1.67*roost);}
      for(let i=0;i<tail.length;i++){
        const weight=i===0?.15:1;
        turn(tail[i].pitch,(i===0?.44*roost:0)+effort*Math.sin(t*.85-i*.24)*(.006+i*.0005)*weight);
        turn(tail[i].yaw,(effort*Math.sin(t*.65-i*.22)*(.005+i*.0005)-bend*.01*(i/18))*weight);
      }
      state.glide=stroke.glide;state.phase=quiet?0:stroke.phase;state.effort=stroke.lift;
      if(rest>0){
        // Raise the head before opening the wings. On landing the beak
        // settles last. Both follow the light, so a reversal stays smooth.
        const release=1-smooth((rest-.56)/.44);
        if(release>0){
          if(neck)neckFlight.copy(neck.bone.quaternion);
          if(head)headFlight.copy(head.bone.quaternion);
        }
        folded.update(tucked,breath,stir,wake);
        if(release>0){
          neck?.bone.quaternion.slerp(neckFlight,release);
          head?.bone.quaternion.slerp(headFlight,release);
        }
        // A little room between breast and beak keeps the sleeping profile
        // clear. Lift the crest first, then let the wrists follow the elbows.
        if(nape)head.bone.position.copy(nape).multiplyScalar(1+.40*tucked+.29*wake);
        turn(liftHead,-.32*wake);
        if(wake>0){
          const reach=wake*(1-smooth((rest-.32)/.37));
          for(const wing of wings){
            turn(wing.shoulder,wing.sign*reach*.21);
            turn(wing.elbow,wing.sign*reach*.09);
            turn(wing.wrist,wing.sign*reach*-.065);
          }
        }
        for(const {bone,bind,tucked:target}of tuckScales)bone.scale.lerpVectors(bind,target,tucked);
        compacted=true;
      }
      model.updateMatrixWorld(true);
    },reset,
    dispose(){
      if(disposed)return;reset();disposed=true;
      for(const {child,position}of children){model.add(child);child.position.copy(position);}
      attitude.removeFromParent();model.updateMatrixWorld(true);
    },
    get motionState(){return {...state};},
  };
}
