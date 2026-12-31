import {HOP_SITES,localPose,transformRoot,networkHeight,supportsDeck,findCrossing,networkFlight,reviewStart} from './hop-sites.js';
import {MANUAL_STUNTS} from './manual-flight.js';
import * as THREE from 'three';
import {HOP,TIMES,orbitProgress} from './trajectory.js';
import {runUpPose,rampEntry,isNearRamp} from './run-up.js';
import {STUNTS,STUNT_LABELS,createStuntPicker,stuntTrajectory,advancePerformance,performanceRate,applyStuntPose} from './stunts.js';
import {createRampModel} from './ramp-model.js';
import {fitApproaches} from './approaches.js';
import {clearRampTree} from './planting.js';

export function createFullGardenHop({scene,world,garden,rider,state,notify,onFinish}){
 const model=createRampModel(scene),approaches=fitApproaches(scene),planting=clearRampTree(garden,world);
 // Remove the selected tree from camera/companion obstacle metadata as well.
 const index=garden.nature.placements.indexOf(planting.tree);if(index>=0)garden.nature.placements.splice(index,1);
 const oldUpdate=garden.nature.update;
 garden.nature.update=options=>oldUpdate({...options,activeCulling:planting.culling});
 const secondModel=model.root.clone(true);secondModel.name='Return bridge River Hop';transformRoot(secondModel,HOP_SITES[1]);scene.add(secondModel);
 const originalRunways=scene.children.find(o=>o.name==='Optional ramp approach branches');
 const secondRunways=originalRunways.clone(true);secondRunways.name='Return bridge ramp approaches';transformRoot(secondRunways,HOP_SITES[1]);scene.add(secondRunways);
 // Keep wheels out of the new posts. The corridor up the centre is clear.
 const blockers=[];
 for(const group of [model.root,secondModel]){
   const panel=group.getObjectByName('River Hop instruction sign');
   for(const offset of [-1.68,0,1.68]){
     const {x,z}=panel.localToWorld(new THREE.Vector3(offset,0,0));
     blockers.push({x,z,radius:.20,kind:'sign',height:2.74});
   }
 }
 world.colliders.push(...blockers);
 const pivot=new THREE.Group();scene.add(pivot);
 let active=false,t=0,northbound=true,pose=null,reduced=false,returnBlend=0,inspectionPaused=false,traceCleared=false;
 const chooseStunt=createStuntPicker();let stunt='backflip';
 const aimOffset=new THREE.Vector3(),anchor=new THREE.Vector3(),normalEye=new THREE.Vector3(),orbitEye=new THREE.Vector3(),lastEye=new THREE.Vector3(),aim=new THREE.Vector3(),lastAim=new THREE.Vector3();
 let gate=null,departure=null,manual=false,flight=null,flightTime=0,lastManual=null,reviewStunt=null,edgeNotice=false,activeSite=HOP_SITES[0];
 const chooseManual=createStuntPicker();
 function automatic(previous,calm=false){
  if(active)return false;
  const crossing=findCrossing(previous,state),candidate=crossing?.candidate;
  if(!candidate){
   if(!crossing)return false;
   Object.assign(state,previous,{speed:0,steering:0,contact:{blocked:true,kind:'ramp',impactSpeed:0}});
   if(!edgeNotice){notify('Back up for a run-up, then ride straight up the centre at speed.');edgeNotice=true;}
   return true;
  }
  activeSite=crossing.site;edgeNotice=false;
  manual=true;inspectionPaused=false;reduced=calm;northbound=candidate.direction===-1;
  if(reviewStunt)stunt=reviewStunt;else do{stunt=chooseManual();}while(!MANUAL_STUNTS.includes(stunt)||stunt===lastManual);lastManual=stunt;
  gate={x:previous.x,z:previous.z,heading:previous.heading};
  flight=networkFlight({...state},candidate.direction,stunt,activeSite);flightTime=0;pose=flight.sample(0,reduced);
  t=TIMES.air;active=true;returnBlend=0;world.setRoute(null);pivot.add(rider.group);
  notify(reduced?'River crossing':STUNT_LABELS[stunt]+'!');return true;
 }
 function entry(){return rampEntry(state);}
 function near(){return HOP_SITES.some(site=>isNearRamp(localPose(state,site)));}
 function detach(){scene.add(rider.group);pivot.rotation.set(0,0,0);}
 function start(calm=false,selected){
  if(active||!isNearRamp(state))return false;
  activeSite=HOP_SITES[0];
  manual=false;reduced=calm;northbound=Math.abs(state.z-HOP.end)<Math.abs(state.z-HOP.start);
  departure={x:state.x,z:state.z,heading:state.heading};
  gate={x:state.x,z:state.z,heading:state.heading};
  stunt=STUNTS.includes(selected)?selected:chooseStunt();
  traceCleared=false;active=true;t=0;returnBlend=0;inspectionPaused=false;pivot.add(rider.group);
  notify(calm?'A steady river crossing. Riding resumes after landing.':STUNT_LABELS[stunt]+'! Riding resumes after landing.');return true;
 }
 function step(dt,calm=false){
  if(!active)return;
  if(calm&&!reduced){cancel();return;}
  if(manual){
   const u=flightTime/flight.duration,slow=reduced?1:1-.32*Math.sin(Math.PI*Math.min(1,u))**4;
   flightTime=Math.min(flight.duration,flightTime+(inspectionPaused?0:Math.max(0,Math.min(.05,dt)))*slow);
   pose=flight.sample(flightTime,reduced);t=TIMES.air+pose.u*(TIMES.landing-TIMES.air);
   Object.assign(state,{x:pose.x,z:pose.z,heading:pose.heading,speed:flight.speed,steering:0,contact:null});
   if(pose.done){active=false;detach();Object.assign(state,flight.destination,{speed:flight.speed});returnBlend=reduced?0:.55;onFinish?.();notify('Landed. Keep riding.');}
   return;
  }
  t=advancePerformance(t,inspectionPaused?0:dt);
  pose=stuntTrajectory(t,{northbound,stunt,reduced});
  if(t<TIMES.takeoff&&departure)Object.assign(pose,runUpPose(t,departure,northbound));
  if(t>=TIMES.takeoff&&!traceCleared){world.setRoute(null);traceCleared=true;}
  Object.assign(state,{x:pose.x,z:pose.z,heading:pose.heading,speed:pose.speed*performanceRate(t),steering:0,contact:null});
  if(pose.done){active=false;detach();state.z=northbound?HOP.start:HOP.end;state.speed=0;returnBlend=reduced?0:.55;onFinish?.();notify('Landed. Keep riding, or turn around for another hop.');}
 }
 function prepareRider(){
  if(!active||!pose)return;
  // The shared contact solver expects a neutral parent. Flip only afterwards.
  pivot.position.set(pose.pivotX??pose.x,pose.pivotY,pose.pivotZ??pose.z);pivot.rotation.set(0,0,0);
  rider.group.position.set(0,-HOP.pivot,0);rider.group.rotation.set(0,0,0);
 }
 function finishRider(){
  if(!active||!pose)return;
  pivot.rotation.set(0,pose.heading,0);pivot.rotateX(pose.pitch);pivot.rotateZ(pose.roll);pivot.updateMatrixWorld(true);
  rider.group.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
 }
 function updateCamera(camera,dt){
  if(active&&pose&&!reduced){
   normalEye.copy(camera.position);anchor.set(state.x,pose.pivotY,state.z);
   const base=Math.atan2(northbound&&stunt==='can-can'?-8:8,northbound?12:-12),angle=base+activeSite.yaw+orbitProgress(t)*Math.PI*2;
   const aspect=camera.aspect??(camera.right-camera.left)/(camera.top-camera.bottom);
   const radius=aspect<1?12.5:9.5;
   // Orthographic framing needs zoom; moving the eye closer alone changes no scale.
   const zoom=manual?1+(aspect<1?.2:.45)*Math.sin(Math.PI*pose.u)**2:1;
   if(Math.abs(camera.zoom-zoom)>.0001){camera.zoom=zoom;camera.updateProjectionMatrix();}
   orbitEye.set(state.x+Math.sin(angle)*radius,anchor.y+3.5,state.z+Math.cos(angle)*radius);
   const u=manual?Math.min(1,pose.u/.16):Math.min(1,t/TIMES.takeoff),weight=u*u*(3-2*u);
   camera.position.lerpVectors(normalEye,orbitEye,weight);aim.copy(anchor).add(aimOffset.set(Math.sin(activeSite.yaw)*(northbound?-2:2),manual?.15:1.3,Math.cos(activeSite.yaw)*(northbound?-2:2)));
   camera.up.set(0,1,0);camera.lookAt(aim);lastEye.copy(camera.position);lastAim.copy(aim);
  }else if(returnBlend>0){
   if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix();}
   returnBlend=Math.max(0,returnBlend-dt);const w=returnBlend/.55;
   camera.getWorldDirection(aim);aim.multiplyScalar(12).add(camera.position);
   camera.position.lerp(lastEye,w*w);aim.lerp(lastAim,w*w);camera.lookAt(aim);
  }else if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix();}
 }
 function cancel(){if(!active)return;active=false;detach();Object.assign(state,gate,{speed:0,steering:0,contact:null});returnBlend=0;pose=null;world.setRoute(null);notify('Back at the ramp. The bridge route is always open.');onFinish?.();}
 return {setInspectionPaused(value){inspectionPaused=Boolean(value);},setReviewStunt(value){reviewStunt=MANUAL_STUNTS.includes(value)?value:null;},reviewStart,supportsGround:supportsDeck,get siteId(){return activeSite.id;},get manual(){return manual;},automatic,rampHeight:networkHeight,get active(){return active;},get pose(){return pose;},get time(){return t;},get stunt(){return stunt;},get phase(){return active?pose?.phase||'Run-up':'riding';},near,entry,start,step,prepareRider,finishRider,updateCamera,cancel,
  modifyRiderPose(riderPose){if(active&&!reduced)applyStuntPose(riderPose,stunt,t);},
  dispose(){cancel();garden.nature.update=oldUpdate;secondModel.removeFromParent();secondRunways.removeFromParent();model.dispose();approaches.dispose();pivot.removeFromParent();for(const b of blockers){const i=world.colliders.indexOf(b);if(i>=0)world.colliders.splice(i,1);}}};
}
