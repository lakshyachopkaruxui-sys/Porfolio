import {createSpeechJaw} from './woody-speech.js';
// A hosted desktop gets its portrait in a separate document. Check the
// identical position and joint data directly there before reusing contacts.
export function matchesRideGeometry(model,meshes){
  if(model.name!=='Sketchfab_Scene'||meshes.length!==20)return;
  const boots=meshes.find(mesh=>mesh.name==='Woody_mesh_8');
  if(!boots?.isSkinnedMesh||boots.skeleton.bones.length!==94||
      boots.geometry.attributes.position?.count!==2100||boots.geometry.index?.count!==8928)return;
  let signature=0;
  for(const mesh of meshes){
    if(mesh.morphTargetInfluences?.length)return;
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    for(const attr of [position,skinIndex,skinWeight]){
      if(!attr)continue;
      const array=attr.array;
      if(attr.isInterleavedBufferAttribute||array.byteOffset%4||array.byteLength%4)return;
      const words=new Uint32Array(array.buffer,array.byteOffset,array.byteLength/4);
      for(let i=0;i<words.length;i++)signature=(Math.imul(signature,31)+words[i])|0;
    }
  }
  return signature===1249391145;
}
// Welcome clones can pass the same check to their original model.
// Consume the check once. Restores and other models use full calibration.
const checkedSoles=new WeakSet();
export function rememberSoles(model){checkedSoles.add(model);}
// The full neutral-pose scan produces five support vertices per boot:
// min/max X, lowest Y and min/max Z within 12 mm of the sole.
const contactVertices=[
  [
    [621, -0.64042600679, 0.00741440779, -0.06887666685],
    [608, -0.477654365, 0.00634263203, -0.10112640797],
    [514, -0.61626601184, -0.00143521979, 0.03621797852],
    [437, -0.54355253816, 0.01040648167, -0.26572184522],
    [662, -0.54253933016, 0.00016373553, 0.06560147935]
  ],
  [
    [1629, -0.45540835829, 0.00634104659, -0.10112631567],
    [1647, -0.2926359066, 0.00741282252, -0.06887666656],
    [1603, -0.31679671305, -0.00143680506, 0.03621797881],
    [1526, -0.38951020065, 0.01040489674, -0.26572104865],
    [1665, -0.3905226021, 0.00016215026, 0.06560147965]
  ]
];
function measureContacts(THREE,meshes){
  const boots=meshes.find(m=>m.name==='Woody_mesh_8');
  if(!boots?.isSkinnedMesh||boots.geometry.attributes.position?.count!==2100)return;
  const soles=[];
  for(const foot of contactVertices){
    const vertices=[];
    for(const [index,x,y,z] of foot){
      const p=boots.getVertexPosition(index,new THREE.Vector3()).applyMatrix4(boots.matrixWorld);
      if(!(Math.max(Math.abs(p.x-x),Math.abs(p.y-y),Math.abs(p.z-z))<1e-8))return;
      vertices.push(p);
    }
    soles.push({vertices,lowest:vertices[2].y});
  }
  return soles;
}
/**
 * Bone-based adaptation of the supplied TS3 Woody mesh to the existing bicycle.
 * Input contacts are in the bicycle lean rig's local coordinates. This module
 * owns imported bone transforms; movement, cadence and contact timing stay with
 * the rider controller. The GLB's original geometry and materials are retained.
 */
export function createWoodyRig(THREE, model) {
  const group=new THREE.Group();group.name='Woody character';
  const placement=new THREE.Group();placement.name='Woody fitted placement';group.add(placement);
  const MODEL_SCALE=1.10;
  placement.scale.setScalar(MODEL_SCALE);placement.rotation.y=Math.PI;placement.add(model);
  const allBones=[],rest=new Map(),meshes=[];
  model.traverse(object=>{
    if(object.isBone){allBones.push(object);rest.set(object,{position:object.position.clone(),quaternion:object.quaternion.clone(),scale:object.scale.clone()});}
    if(object.isMesh){meshes.push(object);object.castShadow=true;object.receiveShadow=true;object.frustumCulled=false;}
  });
  const speechJaw=createSpeechJaw(THREE,allBones);
  const find=suffix=>{
    const bone=allBones.find(item=>item.name===`ValveBipedBip01_${suffix}_Woody_arm`);
    if(!bone)throw new Error(`Woody rig is missing ${suffix}`);
    return bone;
  };
  const pelvis=find('Pelvis'),spine=find('Spine'),head=find('Head1'),neck=find('Neck1');
  const chains=[[-1,'L'],[1,'R']].map(([side,prefix])=>({side,prefix,
    thigh:find(`${prefix}_Thigh`),calf:find(`${prefix}_Calf`),foot:find(`${prefix}_Foot`),toe:find(`${prefix}_Toe0`),
    clavicle:find(`${prefix}_Clavicle`),upperArm:find(`${prefix}_UpperArm`),forearm:find(`${prefix}_Forearm`),hand:find(`${prefix}_Hand`),
  }));
  const up=new THREE.Vector3(0,1,0),scratch=new THREE.Vector3(),worldQ=new THREE.Quaternion(),parentQ=new THREE.Quaternion();
  const a=new THREE.Vector3(),b=new THREE.Vector3(),direction=new THREE.Vector3(),bend=new THREE.Vector3(),joint=new THREE.Vector3();
  const deltaQ=new THREE.Quaternion(),targetQ=new THREE.Quaternion(),groupQ=new THREE.Quaternion(),bodyInverse=new THREE.Quaternion();
  const goal=new THREE.Vector3(),pole=new THREE.Vector3(),targetLocal=new THREE.Vector3(),contactActual=new THREE.Vector3();
  const rotationAxis=new THREE.Vector3(),rotationDelta=new THREE.Quaternion();
  const supportAnkle=new THREE.Vector3(),supportHip=new THREE.Vector3();
  const desiredHips=new THREE.Vector3(),currentHips=new THREE.Vector3(),shift=new THREE.Vector3();
  group.updateMatrixWorld(true);
  const bonePosition=bone=>bone.getWorldPosition(new THREE.Vector3());
  // A neutral head removes the asset's pre-posed sideways glance. Its eyes are
  // children of this bone, so they travel with the same transform.
  const neutralHead=neck.getWorldQuaternion(new THREE.Quaternion());

  function worldToRig(vector){return group.worldToLocal(vector);}
  function rigToWorld(vector){return group.localToWorld(vector);}
  function setWorldRotation(bone,rotation){
    bone.parent.getWorldQuaternion(parentQ).invert();
    bone.quaternion.copy(parentQ).multiply(rotation).normalize();
    bone.updateWorldMatrix(false,true);
  }
  function alignChild(bone,child,target){
    bone.getWorldPosition(a);child.getWorldPosition(b);
    direction.copy(b).sub(a).normalize();bend.copy(target).sub(a).normalize();
    deltaQ.setFromUnitVectors(direction,bend);
    bone.getWorldQuaternion(worldQ);worldQ.premultiply(deltaQ);
    setWorldRotation(bone,worldQ);
  }
  function rotateInRig(bone,x,y,z,angle){
    rotationAxis.set(x,y,z).applyQuaternion(groupQ);
    rotationDelta.setFromAxisAngle(rotationAxis,angle);
    bone.getWorldQuaternion(worldQ).premultiply(rotationDelta);setWorldRotation(bone,worldQ);
  }
  function solveTwoBone(first,middle,end,target,bendDirection,lengths){
    first.getWorldPosition(a);direction.copy(target).sub(a);
    const requested=direction.length(),total=lengths[0]+lengths[1];
    if(requested<1e-8)direction.set(0,-1,0);else direction.divideScalar(requested);
    const distance=Math.min(Math.max(requested,Math.abs(lengths[0]-lengths[1])+1e-6),total-1e-6);
    const along=(lengths[0]**2-lengths[1]**2+distance**2)/(2*distance);
    const height=Math.sqrt(Math.max(0,lengths[0]**2-along**2));
    bend.copy(bendDirection).addScaledVector(direction,-bendDirection.dot(direction));
    if(bend.lengthSq()<1e-7)bend.set(1,0,0).addScaledVector(direction,-direction.x);
    bend.normalize();joint.copy(a).addScaledVector(direction,along).addScaledVector(bend,height);
    alignChild(first,middle,joint);alignChild(middle,end,target);
    return Math.max(0,requested-total,Math.abs(lengths[0]-lengths[1])-requested);
  }

  // GLTFLoader shares the skin across the rider's submeshes. Refresh
  // every distinct skeleton once per pose even for multi-skin assets.
  const skins=new Set(meshes.filter(m=>m.isSkinnedMesh).map(m=>m.skeleton));
  function scanSoles(){
    // Both boots share a skeleton. Read influences once in this neutral pose.
    // group.updateMatrixWorld(true) above already resolved each mesh matrix.
    const soles=chains.map(()=>({vertices:[],lowest:Infinity}));
    const footSlots=new Map();
    for(const skin of skins){
      skin.update();
      const slots=skin.bones.map(bone=>chains.findIndex(c=>bone===c.foot||bone===c.toe));
      if(slots.some(slot=>slot>=0))footSlots.set(skin,slots);
    }
    for(const mesh of meshes){
      if(!mesh.isSkinnedMesh)continue;
      const slots=footSlots.get(mesh.skeleton);
      if(!slots)continue;
      const positions=mesh.geometry.getAttribute('position'),weights=mesh.geometry.getAttribute('skinWeight'),indices=mesh.geometry.getAttribute('skinIndex');
      if(!weights||!indices)continue;
      const packed=!weights.isInterleavedBufferAttribute && !indices.isInterleavedBufferAttribute &&
        !weights.normalized && !indices.normalized && weights.itemSize===4 && indices.itemSize===4;
      const joints=packed?indices.array:null,values=packed?weights.array:null;
      for(let i=0;i<positions.count;i++){
        let left=0,right=0;
        for(let channel=0;channel<4;channel++){
          const k=i*4+channel;
          const slot=slots[packed?joints[k]:indices.getComponent(i,channel)];
          if(slot===0)left+=(packed?values[k]:weights.getComponent(i,channel));
          else if(slot===1)right+=(packed?values[k]:weights.getComponent(i,channel));
        }
        if(left<.65&&right<.65)continue;
        const vertex=new THREE.Vector3().fromBufferAttribute(positions,i);
        mesh.applyBoneTransform(i,vertex);vertex.applyMatrix4(mesh.matrixWorld);
        const sole=soles[left>=.65?0:1];
        sole.vertices.push(vertex);sole.lowest=Math.min(sole.lowest,vertex.y);
      }
    }
    return soles;
  }
  function calibrateSoles(){
    const verified=checkedSoles.delete(model) ||
      (globalThis.frameElement?.gardenSlowDraw===true && matchesRideGeometry(model,meshes));
    // measureContacts also checks all transformed support vertices.
    const supports=verified && measureContacts(THREE,meshes);
    const soles=supports || scanSoles();
    if(supports){
      for(const skin of skins)skin.update();
      // The bike is never frustum culled and is picked via its accessories.
      // Each of these opaque meshes has a unique material, so its sort centre
      // cannot change draw order. Keep exact bounds for all other materials.
      const one=new Set(),shared=new Set();
      for(const {material} of meshes){
        if(one.has(material))shared.add(material);
        one.add(material);
      }
      for(const mesh of meshes){
        const m=mesh.material;
        if(mesh.isSkinnedMesh && !mesh.frustumCulled && !mesh.boundingSphere &&
           mesh.geometry.boundingSphere && m && !Array.isArray(m) &&
           !m.transparent && !m.transmission && !shared.has(m))
          mesh.boundingSphere=mesh.geometry.boundingSphere.clone();
      }
      globalThis.performance?.mark?.('garden-contacts-reused');
    }
    for(const [index,chain] of chains.entries()){
      const {vertices,lowest}=soles[index];
      if(!vertices.length)throw new Error(`Woody ${chain.prefix} boot has no weighted sole vertices`);
      const soleBounds=new THREE.Box3();
      for(const point of vertices)if(point.y<=lowest+.012)soleBounds.expandByPoint(point);
      const contact=soleBounds.getCenter(new THREE.Vector3());contact.y=lowest;
      // Store a bone-local contact so its calibration follows scale and rotation.
      chain.soleOffset=chain.foot.worldToLocal(contact.clone());
      chain.neutralFoot=chain.foot.getWorldQuaternion(new THREE.Quaternion());
      chain.soleCalibration={minimumY:lowest,point:contact.toArray(),boneLocal:chain.soleOffset.toArray()};
    }
  }
  calibrateSoles();

  for(const chain of chains){
    const p=bonePosition(chain.thigh),k=bonePosition(chain.calf),f=bonePosition(chain.foot),s=bonePosition(chain.upperArm),e=bonePosition(chain.forearm),w=bonePosition(chain.hand);
    chain.legLengths=[p.distanceTo(k),k.distanceTo(f)];chain.armLengths=[s.distanceTo(e),e.distanceTo(w)];
    chain.handContact=new THREE.Vector3(-chain.side*1.2,-.27,0);
    chain.neutralHand=new THREE.Quaternion().setFromAxisAngle(up,-chain.side*Math.PI/2);
    chain.fingers=allBones.filter(bone=>bone.name.startsWith(`ValveBipedBip01_${chain.prefix}_Finger`));
  }
  const measurements={modelScale:MODEL_SCALE,legLengths:chains.map(c=>({side:c.side,lengths:[...c.legLengths]})),armLengths:chains.map(c=>({side:c.side,lengths:[...c.armLengths]})),soleCalibration:chains.map(c=>({side:c.side,...c.soleCalibration})),handCalibration:chains.map(c=>({side:c.side,boneLocal:c.handContact.toArray()})),hands:[],feet:[],maxReachError:0,supportCrouch:0};

  function update(pose){
    if(!pose?.hips||!pose?.shoulders)return;
    for(const bone of allBones){const saved=rest.get(bone);bone.position.copy(saved.position);bone.quaternion.copy(saved.quaternion);bone.scale.copy(saved.scale);}
    placement.position.set(0,0,0);
    const bodyDirection=scratch.copy(pose.shoulders).sub(pose.hips);
    if(pose.bodyQuaternion)bodyDirection.applyQuaternion(bodyInverse.copy(pose.bodyQuaternion).invert());
    const pitch=Math.atan2(bodyDirection.z,bodyDirection.y);
    placement.quaternion.setFromEuler(new THREE.Euler(pitch,Math.PI,0,'XYZ'));
    if(pose.bodyQuaternion)placement.quaternion.premultiply(pose.bodyQuaternion);
    group.updateWorldMatrix(true,true);
    currentHips.copy(bonePosition(chains[0].thigh)).add(bonePosition(chains[1].thigh)).multiplyScalar(.5);worldToRig(currentHips);
    // Imported trouser geometry sits above its thigh origins. Lower the riding
    // pose slightly so the actual underside meets the saddle; release that fit
    // offset as the rider steps down, rather than adding to the controller's drop.
    desiredHips.copy(pose.hips);desiredHips.y-=.030*(1-(pose.plantProgress||0));
    shift.copy(desiredHips).sub(currentHips);placement.position.copy(shift);
    group.updateWorldMatrix(true,true);group.getWorldQuaternion(groupQ);
    // At a bridge edge the support surface can sit below the bicycle's wheels.
    // Lower the pelvis only as far as the imported leg needs, leaving a little
    // knee bend instead of stretching a bone or hovering above the ground.
    measurements.supportCrouch=0;
    for(const chain of chains){
      const foot=pose.feet?.find(item=>item.side===chain.side);
      if(!foot?.planted)continue;
      targetQ.copy(foot.rotation||new THREE.Quaternion()).multiply(chain.neutralFoot).premultiply(groupQ);
      chain.foot.getWorldScale(scratch);
      targetLocal.copy(chain.soleOffset).multiply(scratch).applyQuaternion(targetQ);
      supportAnkle.copy(foot.contact);rigToWorld(supportAnkle);supportAnkle.sub(targetLocal);worldToRig(supportAnkle);
      chain.thigh.getWorldPosition(supportHip);worldToRig(supportHip);
      const horizontal=(supportHip.x-supportAnkle.x)**2+(supportHip.z-supportAnkle.z)**2;
      const reach=chain.legLengths[0]+chain.legLengths[1]-.012;
      const availableHeight=Math.sqrt(Math.max(0,reach**2-horizontal));
      measurements.supportCrouch=Math.max(measurements.supportCrouch,supportHip.y-supportAnkle.y-availableHeight);
    }
    if(measurements.supportCrouch>0){placement.position.y-=measurements.supportCrouch;group.updateWorldMatrix(true,true);}
    // A rider reaches into a turn with their torso and shoulders; fixing the
    // chest while turning the bar would pull the far hand beyond its arm length.
    const gripRotation=pose.hands?.[0]?.rotation;
    const steering=gripRotation?2*Math.atan2(gripRotation.y,gripRotation.w):0;
    const turnAmount=Math.min(1.2,Math.abs(steering));
    // Recover most of the added turn lean as the rider stands over the frame,
    // keeping the face clear of the bar while the shoulders retain grip reach.
    rotateInRig(spine,1,0,0,-turnAmount*.55*(1-.8*(pose.plantProgress||0)));
    rotateInRig(spine,0,1,0,steering*.22);
    // Ease shoulder protraction as weight transfers to the standing foot. This
    // keeps the near hand outside the arm's minimum reach with a turned bar.
    for(const chain of chains)rotateInRig(chain.clavicle,0,1,0,chain.side*turnAmount*.45*(1-.4*(pose.plantProgress||0)));
    measurements.hands=[];measurements.feet=[];measurements.maxReachError=0;

    for(const chain of chains){
      const foot=pose.feet?.find(item=>item.side===chain.side),hand=pose.hands?.find(item=>item.side===chain.side);
      if(foot){
        targetQ.copy(foot.rotation||new THREE.Quaternion()).multiply(chain.neutralFoot).premultiply(groupQ);
        // Bone scale includes the GLB's authoring-unit conversion as well as our
        // fitted uniform scale. The contact offset was measured in bone units.
        chain.foot.getWorldScale(scratch);targetLocal.copy(chain.soleOffset).multiply(scratch).applyQuaternion(targetQ);
        goal.copy(foot.contact);rigToWorld(goal);goal.sub(targetLocal);
        pole.set(chain.side*.15,.05,-1).applyQuaternion(groupQ);
        const worldScale=group.getWorldScale(scratch).x;
        const reach=solveTwoBone(chain.thigh,chain.calf,chain.foot,goal,pole,chain.legLengths.map(length=>length*worldScale));
        setWorldRotation(chain.foot,targetQ);
        contactActual.copy(chain.soleOffset);chain.foot.localToWorld(contactActual);worldToRig(contactActual);
        const error=contactActual.distanceTo(foot.contact);
        measurements.feet.push({side:chain.side,error,contact:contactActual.toArray(),target:foot.contact.toArray(),planted:foot.planted||0,reachError:reach/worldScale});
        measurements.maxReachError=Math.max(measurements.maxReachError,reach/worldScale);
      }
      if(hand){
        targetQ.copy(hand.rotation||new THREE.Quaternion()).multiply(chain.neutralHand).premultiply(groupQ);
        chain.hand.getWorldScale(scratch);targetLocal.copy(chain.handContact).multiply(scratch).applyQuaternion(targetQ);
        goal.copy(hand.target);rigToWorld(goal);goal.sub(targetLocal);
        pole.set(chain.side*.65,-.15,.5).applyQuaternion(groupQ);
        const worldScale=group.getWorldScale(scratch).x;
        const reach=solveTwoBone(chain.upperArm,chain.forearm,chain.hand,goal,pole,chain.armLengths.map(length=>length*worldScale));
        setWorldRotation(chain.hand,targetQ);
        for(const finger of chain.fingers){
          const suffix=finger.name.split('Finger')[1].split('_')[0];
          const angle=suffix[0]==='0'?.4:suffix.length===1?.75:suffix.length===2?1.0:.65;
          finger.quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),chain.side*angle);
        }
        contactActual.copy(chain.handContact);chain.hand.localToWorld(contactActual);worldToRig(contactActual);
        const error=contactActual.distanceTo(hand.target);
        measurements.hands.push({side:chain.side,error,contact:contactActual.toArray(),target:hand.target.toArray(),reachError:reach/worldScale});
        measurements.maxReachError=Math.max(measurements.maxReachError,reach/worldScale);
      }
    }
    targetQ.setFromAxisAngle(up,pose.headYaw||0).multiply(neutralHead).premultiply(groupQ);setWorldRotation(head,targetQ);
    // SkinnedMesh overrides updateMatrixWorld to refresh bindMatrixInverse.
    // updateWorldMatrix alone updates bones but leaves CPU vertex inspection stale.
    speechJaw.apply(pose.mouthOpen,pose.dt,pose.reduced);
    group.updateMatrixWorld(true);for(const skin of skins)skin.update();
  }
  function dispose(){
    const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();
    for(const mesh of meshes){geometries.add(mesh.geometry);if(mesh.isSkinnedMesh)skeletons.add(mesh.skeleton);for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){materials.add(material);Object.values(material).forEach(value=>{if(value?.isTexture)textures.add(value);});}}
    geometries.forEach(item=>item.dispose());materials.forEach(item=>item.dispose());textures.forEach(item=>item.dispose());skeletons.forEach(item=>item.dispose());group.removeFromParent();
  }
  return {group,update,dispose,get metrics(){return measurements;},bones:{pelvis,head,chains}};
}
