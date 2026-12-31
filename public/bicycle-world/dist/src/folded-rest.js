import * as THREE from 'three';

// Each entry is a local-space turn on the supplied skeleton, expressed in
// bind-pose axes. Cache the target quaternions once per instance. No second
// skin, animation clip or per-frame hierarchy traversal is needed.
const pitch=[1,0,0],yaw=[0,1,0],roll=[0,0,1];
const bank=a=>[0,Math.sin(a),Math.cos(a)];
const fold=a=>[0,Math.cos(a),-Math.sin(a)];
const coil=[.62,.64,.66,.64,.42,.18,.12];
const lagoon=[.30,.43,.48,.49,.37,.34,.30,.23];

export function createFoldedRest(id,model){
  const bones=new Map(),targets=[],motion=[];
  const relative=model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const delta=new THREE.Quaternion();
  model.traverse(o=>{if(o.isBone)bones.set(o.name.split('_')[0],o);});
  function bend(name,...turns){
    const bone=bones.get(name);
    if(!bone)return;
    const frame=relative.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion())).invert();
    const axis=v=>new THREE.Vector3(...v).applyQuaternion(frame).normalize();
    const target=bone.quaternion.clone();
    for(const [v,amount] of turns)target.multiply(delta.setFromAxisAngle(axis(v),amount));
    targets.push({bone,bind:bone.quaternion.clone(),target});
    return (v,inhale=0,twitch=0,stretch=0)=>motion.push({bone,axis:axis(v),inhale,twitch,stretch});
  }
  const pair=fn=>{fn('L',1);fn('R',-1);};
  if(id==='charizard'){
    // The hips carry the weight. Turn the neck in three stages toward the
    // forepaws and leave room for the upright flame outside the muzzle.
    bend('Waist',[pitch,.08]);
    bend('Spine1',[pitch,1.20])?.(pitch,-.016,-.009,-.11);
    bend('Neck1',[fold(1.28),.39],[pitch,.22])?.(pitch,0,-.038,-.12);
    bend('Neck2',[fold(1.5),.43],[pitch,.12]);
    bend('Neck3',[fold(1.62),.42],[pitch,-.06]);
    bend('Head',[pitch,-1.52],[yaw,.07],[roll,.20])?.(pitch,.012,-.055,-.09);
    pair((side,s)=>{
      bend(side+'Shoulder',[yaw,-.21*s],[roll,-.4*s]);
      bend(side+'Arm',[pitch,-1.18],[roll,-.12*s]);
      bend(side+'ForeArm',[pitch,-.49]);
      bend(side+'Hand',[pitch,.20]);
      bend(side+'Thigh',[pitch,-.76],[roll,-.15*s]);
      bend(side+'Foot',[pitch,-.91]);
      bend(side+'Feeler1',[bank(1.28),s*.14],[pitch,.21])?.(bank(1.28),s*.008,s*.045,s*.14);
      bend(side+'Feeler3',[fold(1.49),s*.91],[pitch,-.29]);
    });
    coil.forEach((a,i)=>bend('Tail'+(i+1),[pitch,i?0:-.08],[yaw,-a]));
    bend('TailA01')?.(roll,.022,.12,-.08);
  }else if(id==='articuno'){
    // Turn the beak down over the pale breast, leaving one lid visible.
    bend('Neck',[pitch,.29],[yaw,-.065])?.(pitch,-.023,-.043,-.14);
    bend('Head',[yaw,.065],[pitch,-.94],[yaw,.78],[pitch,1.16],[roll,-.30])?.(pitch,.016,-.09,-.32);
    bend('Jaw',[pitch,-.28]);
    pair((side,s)=>{
      // Draw the ankles under the breast and curl the talons inward.
      bend(side+'Thigh',[pitch,-.87],[yaw,-.19*s],[roll,-.19*s]);
      bend(side+'Leg',[pitch,-2.57]);
      bend(side+'Foot',[pitch,.52]);
      for(const toe of ['ToeA','ToeB','ToeC']){
        bend(side+toe+'1',[pitch,.03],[yaw,toe==='ToeC'?-.6*s:0]);
        bend(side+toe+'2',[pitch,.63]);
        bend(side+toe+'3',[pitch,.94]);
      }
      // The elbow rounds over the side. The wrists taper back together
      // without crossing, with the lower feathers covering the legs.
      bend(side+'Shoulder',[pitch,-.45],[fold(.2),-.07*s],[bank(.2),-.485*s])?.(bank(.2),.007*s,.022*s,0);
      bend(side+'Arm',[fold(.2),.942*s],[pitch,-.59]);
      bend(side+'ForeArm1',[fold(.2),.894*s],[bank(.2),-.296*s]);
      bend(side+'Hand1',[bank(.2),.375*s],[pitch,.16]);
    });
    for(let i=1;i<=19;i++)bend('Tail'+i,[pitch,i===1?-.209:i===4?.255:0],[fold(i<4?.441:.696),i<3?-.26:-.288]);
  }else if(id==='vaporeon'){
    // Leave the fins on the waterline, trailing around the tucked paws.
    bend('Waist');
    bend('Spine1',[pitch,.30],[yaw,.21])?.(pitch,-.021,0,-.09);
    bend('Neck',[pitch,.30],[yaw,.27])?.(pitch,0,-.035,-.10);
    bend('Head',[pitch,-.1],[yaw,.48],[roll,-.05])?.(pitch,.014,0,-.06);
    pair((side,s)=>{
      bend(side+'Arm',[pitch,-.41]);
      bend(side+'ForeArm',[pitch,-.61]);
      bend(side+'Hand',[pitch,.77]);
      bend(side+'Thigh',[pitch,.01]);
      bend(side+'Leg',[pitch,1.08]);
      bend(side+'Foot',[pitch,-.93]);
      bend(side+'Ear1',[yaw,s*.08],[roll,-s*.36])?.(roll,0,s*.19,s*.17);
      bend(side+'Tail')?.(pitch,.014,.07,0);
    });
    lagoon.forEach((a,i)=>bend('Tail'+(i+1),[pitch,i===0?-.47:i===3?.46:0],[fold(i<3?-.47:0),-a]));
  }
  let active=false;
  function reset(){
    if(!active)return;
    for(const {bone,bind}of targets)bone.quaternion.copy(bind);
    active=false;
  }
  function update(rest,breath,stir,wake){
    if(!(rest>0||wake>0))return;
    active=true;
    for(const {bone,target}of targets)bone.quaternion.slerp(target,rest);
    for(const {bone,axis,inhale,twitch,stretch}of motion){
      const a=rest*(inhale*breath+twitch*stir)+stretch*wake;
      if(a)bone.quaternion.multiply(delta.setFromAxisAngle(axis,a));
    }
  }
  return {update,reset};
}
