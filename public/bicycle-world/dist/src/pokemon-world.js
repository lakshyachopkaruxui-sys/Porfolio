import {sleepPhase,needsPose,facing,takeoffHeight,liftFraction,launchTime,launchMix} from './garden-sleep.js';
import {bindSleepEyes} from './sleeping-eyes.js';
import * as THREE from 'three';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {loadModelScene,disposeCharacterAsset} from './character-loader.js';
import {choosePokemonHabitats,pokemonMotion} from './pokemon-habitats.js';
import {createPokemonPose,getPokemonAnchor} from './pokemon-pose.js';
import {createPikachuGait} from './pikachu-gait.js';
import {createGroundPokemonGait} from './ground-pokemon-gait.js';
import {createReplacementCharacterPose} from './replacement-character-poses.js';
import {createCompanionDusk,ROOSTS} from './companion-dusk.js';
import {createSleepCues} from './pokemon-sleep-cues.js';

export function createCompanionPose(id,model,spec={}){
  if(id==='pikachu')return createPikachuGait(model);
  if(id==='bulbasaur')return createGroundPokemonGait(id,model);
  if(id==='charmander'||id==='snorlax')return createReplacementCharacterPose(id,model,spec);
  return createPokemonPose(id,model);
}

const loadClock=()=>globalThis.performance?.now?.()??Date.now();
function reportLoadTiming(observer,phase,startedAt,id,key=null){
  if(typeof observer!=='function')return;
  const endedAt=loadClock();
  // Diagnostics must never change whether an optional inhabitant can load.
  try{observer({phase,id,key,startedAtMs:startedAt,endedAtMs:endedAt,durationMs:Math.max(0,endedAt-startedAt)});}catch{}
}

export async function loadPokemonAsset(id,signal,{onLoadTiming}={}){
  const url=new URL(`../assets/pokemon/${id}.glb`,import.meta.url);
  const fetchStart=onLoadTiming?loadClock():0;
  let parseStart;
  const scene=await loadModelScene(url,{signal,onBytes(){
    reportLoadTiming(onLoadTiming,'fetch-body',fetchStart,id);parseStart=onLoadTiming?loadClock():0;
  }});
  reportLoadTiming(onLoadTiming,'gltf-parse-images',parseStart,id);
  return scene;
}

/** Optional inhabitants: small, bounded habitats; never a condition of reading. */
export function createPokemonWorld({scene,obstacles=[],trees=[],loadAsset=loadPokemonAsset,poseFactory=createCompanionPose,onLoadTiming}={}){
  const habitats=choosePokemonHabitats(obstacles,trees);
  const root=new THREE.Group();root.name='Garden Pokémon';scene.add(root);
  let asleep=false;
  const dusk=createCompanionDusk(root,habitats.length,obstacles);
  const records=habitats.map((spec,index)=>({spec,index,status:'idle',model:null,pose:null,body:null,shadow:null,clock:index*2.7,reaction:0,heading:0,near:false,motionDistance:0,lastPosition:null}));
  // Stable, small snapshots let the audio scheduler follow moving inhabitants
  // without exposing their render objects or allocating on every frame.
  const audioSources=habitats.map(spec=>({key:spec.key,id:spec.id,kind:spec.kind,x:spec.x,y:spec.y,z:spec.z,ready:false}));
  const controller=new AbortController(),frustum=new THREE.Frustum(),matrix=new THREE.Matrix4(),sphere=new THREE.Sphere(),pickPoint=new THREE.Vector3();
  const shadowPixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const offset=(y*32+x)*4,falloff=Math.max(0,1-Math.hypot((x-15.5)/15.5,(y-15.5)/15.5));
    shadowPixels[offset]=shadowPixels[offset+1]=shadowPixels[offset+2]=255;shadowPixels[offset+3]=Math.round(falloff*falloff*255);
  }
  const shadowTexture=new THREE.DataTexture(shadowPixels,32,32);shadowTexture.magFilter=THREE.LinearFilter;shadowTexture.minFilter=THREE.LinearFilter;shadowTexture.needsUpdate=true;
  const shadowGeometry=new THREE.CircleGeometry(1,20),shadowMaterial=new THREE.MeshBasicMaterial({color:'#244a34',map:shadowTexture,transparent:true,opacity:.3,depthWrite:false});
  const sources=new Map();
  let disposed=false,loading=0,lastTime=null,latestPlayer={x:18,z:22};
  function releaseSource(entry){if(entry.source&&!entry.released){entry.released=true;disposeCharacterAsset(entry.source);}}
  function sourceFor(id){
    let entry=sources.get(id);if(entry)return entry.promise;
    entry={source:null,released:false,promise:null};sources.set(id,entry);
    const sourceStart=onLoadTiming?loadClock():0;
    entry.promise=Promise.resolve().then(()=>loadAsset(id,controller.signal,{onLoadTiming})).then(source=>{
      reportLoadTiming(onLoadTiming,'source-total',sourceStart,id);
      entry.source=source;if(disposed||controller.signal.aborted)releaseSource(entry);return source;
    });
    return entry.promise;
  }
  function releaseClone(model){
    if(!model)return;
    // Clones share source geometry/materials/textures but own native skeletons.
    const skeletons=new Set();model.traverse(o=>{if(o.skeleton)skeletons.add(o.skeleton);});
    skeletons.forEach(s=>s.dispose());model.removeFromParent();
  }
  function canInteract(){
    if(disposed)return false;
    for(let ancestor=root;ancestor;ancestor=ancestor.parent)if(!ancestor.visible)return false;
    return true;
  }
  function attach(record,model){
    let pose,body,shadow,cues;
    try{
    let stageStart=onLoadTiming?loadClock():0;
    pose=poseFactory(record.spec.id,model,record.spec);
    reportLoadTiming(onLoadTiming,'pose-create',stageStart,record.spec.id,record.spec.key);
    stageStart=onLoadTiming?loadClock():0;
    pose.update({time:0,dt:0,speed:0,distance:0,moving:0,reduced:true,lighter:false});
    reportLoadTiming(onLoadTiming,'pose-initialize',stageStart,record.spec.id,record.spec.key);
    stageStart=onLoadTiming?loadClock():0;
    model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model,true),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    reportLoadTiming(onLoadTiming,'precise-bounds',stageStart,record.spec.id,record.spec.key);
    stageStart=onLoadTiming?loadClock():0;
    if(![...box.min,...box.max,...size].every(Number.isFinite)||size.y<=0)throw new Error('Companion has invalid bounds.');
    // A pose adapter may preserve the previously fitted span while repairing
    // its quiet wing attitude. Do not make the body grow to fill that pose.
    const fitWidth=Number.isFinite(pose.fitWidth)&&pose.fitWidth>0?pose.fitWidth:size.x;
    const scale=record.spec.span?record.spec.span/fitWidth:record.spec.width?record.spec.width/Math.max(size.x,size.z):record.spec.height/size.y;
    const anchor=pose.anchor?.clone?.()||getPokemonAnchor(record.spec.id,model)||(record.spec.id==='pikachu'?new THREE.Vector3(0,box.min.y,0):new THREE.Vector3(center.x,box.min.y,center.z));
    if(!Number.isFinite(scale)||scale<=0||![...anchor].every(Number.isFinite))throw new Error('Companion has invalid scale or anchor.');
    record.crown=Math.max(.5,(box.max.y-anchor.y)*scale);
    model.scale.multiplyScalar(scale);model.position.addScaledVector(anchor,-scale);
    model.traverse(object=>{
      if(!object.isMesh)return;object.castShadow=false;object.receiveShadow=true;
      // The controller owns conservative animated bounds. Imported rest-pose
      // mesh spheres must not clip the new wing/tail poses near the viewport.
      if(object.isSkinnedMesh)object.frustumCulled=false;
    });
    body=new THREE.Group();body.name=record.spec.name;body.userData.pokemon=record.spec.key;body.userData.species=record.spec.id;body.add(model);root.add(body);
    body.visible=false;record.presented=false;
    if(record.spec.kind!=='swim'){
      shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.name=`${record.spec.name} contact shadow`;shadow.rotation.x=-Math.PI/2;shadow.scale.set(record.spec.bodyRadius*.8,record.spec.bodyRadius*.65,1);shadow.visible=false;root.add(shadow);
    }
    if(record.spec.kind==='sleep'){cues=createSleepCues();cues.root.visible=false;root.add(cues.root);}
    pose.update({time:record.clock,dt:0,speed:0,distance:0,moving:0,reduced:true,lighter:false});
    dusk.bind(model,record.spec.id);
    record.eyes=bindSleepEyes(model,record.spec.id);
    record.model=model;record.body=body;record.pose=pose;record.shadow=shadow;record.cues=cues;record.status='ready';
    record.pendingFirstVisibleTiming=Boolean(onLoadTiming);
    reportLoadTiming(onLoadTiming,'attach-finish',stageStart,record.spec.id,record.spec.key);
    }catch(error){
      // Restore source meshes before the caller releases the imported asset.
      // Never publish a partially attached companion to the world controller.
      record.eyes?.dispose();body?.removeFromParent();shadow?.removeFromParent();cues?.dispose();model.removeFromParent();pose?.dispose();
      throw error;
    }
  }
  function request(record){
    record.status='loading';loading++;
    record.promise=sourceFor(record.spec.id).then(source=>{
      if(disposed||controller.signal.aborted)return;
      let model;
      try{
        const cloneStart=onLoadTiming?loadClock():0;
        model=cloneSkeleton(source);
        reportLoadTiming(onLoadTiming,'clone',cloneStart,record.spec.id,record.spec.key);
        const attachStart=onLoadTiming?loadClock():0;
        attach(record,model);reportLoadTiming(onLoadTiming,'attach-total',attachStart,record.spec.id,record.spec.key);
      }catch(error){releaseClone(model);record.status='error';record.error=error.message;}
    },error=>{if(!disposed){record.status='error';record.error=error.message;}}).finally(()=>{loading--;});
    return record.promise;
  }
  async function prepareRiding({yieldControl=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
    // These three static source models require the costly custom ground rigs.
    // Prepare one existing actor of each during genuine loading, keeping their
    // duplicates and every other species under the ordinary proximity policy.
    const startedAt=onLoadTiming?loadClock():0;
    for(const id of ['pikachu','bulbasaur','charmander']){
      if(disposed||controller.signal.aborted)throw new DOMException('Companion preparation cancelled','AbortError');
      const record=records.find(item=>item.spec.id===id);
      if(!record||record.status==='ready'||record.status==='error')continue;
      while(record.status==='idle'&&loading>=2){
        const pending=records.find(item=>item.status==='loading'&&item.promise);
        if(!pending)break;await pending.promise;
        if(disposed||controller.signal.aborted)throw new DOMException('Companion preparation cancelled','AbortError');
      }
      await(record.status==='loading'?record.promise:request(record));
      if(disposed||controller.signal.aborted)throw new DOMException('Companion preparation cancelled','AbortError');
      await yieldControl();
    }
    reportLoadTiming(onLoadTiming,'prepare-riding',startedAt,null);
    return {prepared:records.filter(item=>['pikachu','bulbasaur','charmander'].includes(item.spec.id)&&item.status==='ready').length,errors:records.filter(item=>['pikachu','bulbasaur','charmander'].includes(item.spec.id)&&item.status==='error').map(item=>item.spec.key)};
  }
  function react(key){
    if(!canInteract())return null;
    const record=records.find(r=>r.spec.key===key&&r.status==='ready');
    if(!record)return null;
    if(asleep||record.rest>.22){
      if(record.rest>.65&&!record.rustle)record.rustle=.93;
    }else record.reaction=1;
    return record.spec;
  }
  function nearest(player,maxDistance=13){
    if(!canInteract())return null;
    let result=null,distance=maxDistance;
    for(const record of records){if(record.status!=='ready'||!record.body?.visible)continue;
      const d=Math.hypot(record.body.position.x-player.x,record.body.position.z-player.z);
      if(d<distance){result=record;distance=d;}
    }return result;
  }
  return {
    root,habitats,prepareRiding,
    get asleep(){return asleep;},
    get audioSources(){
      for(let i=0;i<records.length;i++){
        const record=records[i],source=audioSources[i];
        source.ready=!asleep&&record.rest<.12&&record.status==='ready'&&record.presented&&canInteract();
        if(record.body){source.x=record.body.position.x;source.y=record.body.position.y;source.z=record.body.position.z;}
      }
      return audioSources;
    },
    get summary(){return {loaded:records.filter(r=>r.status==='ready').length,loading,errors:records.filter(r=>r.status==='error').map(r=>r.spec.key),visible:records.filter(r=>r.body?.visible).length,total:records.length};},
    get pickRoots(){return canInteract()?records.filter(r=>r.body?.visible).map(r=>r.body):[];},
    pick(ray){
      if(!canInteract())return null;
      let hit=null,closest=Infinity;
      for(const record of records){
        if(!record.body?.visible)continue;
        sphere.center.copy(record.body.position);sphere.center.y+=record.spec.kind==='fly'?.55:record.spec.height*(record.spec.behavior==='stand-sleep'?.5:.4);
        sphere.radius=record.spec.kind==='fly'?1.8:record.spec.kind==='sleep'?(record.spec.behavior==='stand-sleep'?1.65:1.7):Math.max(.75,Math.min(1.1,record.spec.height*.55));
        if(ray.intersectSphere(sphere,pickPoint)){
          const distance=ray.origin.distanceTo(pickPoint);if(distance<closest){closest=distance;hit={object:record.body,distance};}
        }
      }return hit;
    },
    isResting(key){return asleep||records.some(r=>r.spec.key===key&&r.rest>.22);},
    react,reactNearby(player=latestPlayer){const record=nearest(player);return record?react(record.spec.key):null;},
    update({time=0,reduced=false,lighter=false,camera,player=latestPlayer,active=true,night=0}={}){
      if(disposed)return;
      const dt=lastTime===null?0:Math.min(.1,Math.max(0,time-lastTime));lastTime=time;latestPlayer=player;
      if(camera){camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);}
      asleep=night>=.5;
      dusk.begin(night,camera,dt,time,reduced||lighter||!active);
      if(active){
        while(loading<2){
          let next=null,nearestDistance=Infinity;
          for(const record of records){const distance=record.spec.kind==='fly'?55+record.index*.1:Math.hypot(record.spec.x-player.x,record.spec.z-player.z);
            if(record.status==='idle'&&(record.spec.kind==='fly'||distance<48)&&distance<nearestDistance){next=record;nearestDistance=distance;}
          }
          if(!next)break;request(next);
        }
      }
      for(const record of records){
        if(record.status!=='ready')continue;
        const {spec,body}=record,distance=Math.hypot(spec.x-player.x,spec.z-player.z);
        const quiet=reduced||lighter;
        sleepPhase(record,night,dt,active,quiet);
        const {rest,stir,wake}=record;
        if(spec.kind==='fly'){
          // Approach a clear meadow from above, folding the wings on the
          // last part of the descent. Dawn retraces the same arc.
          const home=ROOSTS[spec.id],land=record.phase;
          const bird=spec.id==='articuno';
          const reach=THREE.MathUtils.smoothstep(land,0,bird?.49:.55);
          const lift=liftFraction(land,spec.id);
          const size=1+((home.scale||1)-1)*(1-THREE.MathUtils.smoothstep(lift,.24,1));
          const fold=rest;
          if(active){
            if(bird)body.scale.setScalar(size);
            if(!reduced&&!lighter&&land<1)record.clock+=dt*(1-land);
            record.reaction=reduced||lighter||asleep?0:Math.max(0,record.reaction-dt*.8);
            if(rest===1){
              record.turn=0;
              body.position.set(home.x,home.y*size,home.z);body.rotation.set(0,home.yaw,0,'YXZ');
            }else{
              const flight=pokemonMotion(spec,record.clock);
              const yaw=facing(record,flight.heading,home.yaw,1-lift*(1-.6*reach));
              body.position.set(THREE.MathUtils.lerp(spec.x+flight.x,home.x,reach),
                THREE.MathUtils.lerp(takeoffHeight(spec.id,rest)*size,spec.y+flight.y,lift)+4*lift*(1-lift),
                THREE.MathUtils.lerp(spec.z+flight.z,home.z,reach));
              body.rotation.set((flight.pitch||0)*lift,yaw,reduced||lighter?0:flight.bank*lift,'YXZ');
            }
            record.presented=true;
          }
          sphere.center.copy(body.position);sphere.radius=9*size;
          body.visible=record.presented&&(!camera||frustum.intersectsSphere(sphere));
          const near=Math.hypot(home.x-player.x,home.z-player.z);
          if(record.shadow){
            record.shadow.visible=body.visible&&lift<.2;
            const r=home.radius*size*(1-THREE.MathUtils.smoothstep(lift,0,.2));
            record.shadow.position.set(body.position.x,.016,body.position.z);
            record.shadow.scale.set(r,r*.76,1);
          }
          if(body.visible&&active&&needsPose(record,near,quiet)){
            const visibleStart=record.pendingFirstVisibleTiming?loadClock():0;
            const flight=pokemonMotion(spec,record.clock);
            record.pose.update({time:record.clock,wingTime:bird?launchTime(land):record.clock,launch:bird?launchMix(land):0,dt,reduced,lighter,rest,breath:record.breath,stir,wake,roost:fold,moving:1-fold,speed:flight.speed,turnRate:flight.turnRate,reaction:record.reaction});
            if(record.pendingFirstVisibleTiming){record.pendingFirstVisibleTiming=false;reportLoadTiming(onLoadTiming,'first-visible-update',visibleStart,spec.id,spec.key);}
          }
          if(rest>.42&&body.visible)dusk.rest(record,time,quiet,camera,near);
          continue;
        }
        sphere.center.set(spec.x,spec.y,spec.z);sphere.radius=spec.travel+spec.bodyRadius+2;
        const visible=distance<85&&(!camera||frustum.intersectsSphere(sphere));
        body.visible=visible&&(active||record.presented);if(record.shadow)record.shadow.visible=body.visible;if(record.cues)record.cues.root.visible=body.visible&&night<.3;
        if(!visible)continue;
        if(!active||!needsPose(record,distance,quiet)){
          if(rest>.42)dusk.rest(record,time,quiet,camera,distance);
          continue;
        }
        const visibleStart=record.pendingFirstVisibleTiming?loadClock():0;
        record.presented=true;
        const stride=1-THREE.MathUtils.smoothstep(rest,0,.48);
        const animating=!quiet&&stride>0&&distance<62;
        if(animating)record.clock+=dt*stride;
        record.reaction=animating?Math.max(0,record.reaction-dt*.8):0;
        const motion=pokemonMotion(spec,record.clock);
        const swim=spec.kind==='swim';
        // The swimmer stays in the river, drifting to the sheltered shallows
        // as swimming stops. Keep the other bodies inside their own meadow.
        const bank=swim?THREE.MathUtils.smoothstep(rest,0,.88):0;
        const px=spec.x+motion.x*(1-bank);
        const pz=spec.z+THREE.MathUtils.lerp(motion.z,2.16,bank);
        const nearDistance=Math.hypot(px-player.x,pz-player.z);
        if(animating&&rest===0&&nearDistance<8&&!record.near)record.reaction=1;
        record.near=nearDistance<10;
        const previousHeading=record.heading;
        const yaw=spec.kind==='sleep'?motion.heading:swim?1.05:
          spec.key==='charmander'?-.96:spec.key==='charmander-west'?1.07:
          spec.key==='bulbasaur-north'?-1.22:spec.key==='pikachu-north'?-1.17:.53;
        record.heading=facing(record,motion.heading,yaw,THREE.MathUtils.smoothstep(rest,.02,.81));
        const reaction=animating?Math.sin(record.reaction*Math.PI):0;
        const traveled=record.lastPosition?Math.hypot(px-record.lastPosition.x,pz-record.lastPosition.z):0;
        record.motionDistance+=traveled;record.lastPosition??={x:px,z:pz};record.lastPosition.x=px;record.lastPosition.z=pz;
        const speed=animating?((motion.speed??(dt>0?traveled/dt:0))*stride):0,turnRate=animating?(motion.turnRate??(dt>0?Math.atan2(Math.sin(record.heading-previousHeading),Math.cos(record.heading-previousHeading))/dt:0)):0;
        body.position.set(px,spec.y+motion.y*(1-rest)-(swim?0:.027*rest),pz);body.rotation.set(0,record.heading,0);
        if(spec.kind!=='fly'&&spec.kind!=='swim'){
          if(record.shadow){
            record.shadow.position.set(px,.016,pz);
            record.shadow.scale.set(spec.bodyRadius*(.8+.25*rest),spec.bodyRadius*(.65+.18*rest),1);
          }
        }
        record.pose.update({time:record.clock,dt,speed,distance:record.motionDistance,turnRate,acceleration:motion.acceleration??0,reduced:!animating,lighter,moving:motion.moving*stride,reaction,rest,breath:record.breath,stir,wake});
        if(rest>.42)dusk.rest(record,time,quiet,camera,distance);
        if(record.cues&&night<.3)record.cues.update({anchor:record.pose.getSleepAnchor?.(pickPoint)??pickPoint.copy(body.position).addScaledVector(THREE.Object3D.DEFAULT_UP,1.7),time:record.clock,quiet:!animating,camera});
        if(record.pendingFirstVisibleTiming){record.pendingFirstVisibleTiming=false;reportLoadTiming(onLoadTiming,'first-visible-update',visibleStart,spec.id,spec.key);}
      }
      dusk.finish();
    },
    dispose(){if(disposed)return;disposed=true;controller.abort();for(const r of records)r.eyes?.dispose();dusk.dispose();for(const r of records){r.cues?.dispose();r.pose?.dispose();releaseClone(r.model);}sources.forEach(releaseSource);root.removeFromParent();shadowGeometry.dispose();shadowMaterial.dispose();shadowTexture.dispose();},
  };
}
