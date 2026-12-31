import {createGroundSpill} from './garden-spill.js';
import {createBallMotion,scatterOnLoop} from './rolling-props.js';
import {POKEBALL_MODEL_URL} from './model-files.js';
import * as THREE from 'three';
import {pointOnRoad} from './navigation.js';
import {loadModelScene,disposeCharacterAsset} from './character-loader.js';

export const GARDEN_POKEBALL_URL = POKEBALL_MODEL_URL;
// Keep the supplied enamel meshes instanced. The dark trail silhouettes now
// use the existing red and white classic, shared with the four inner pockets.
export const GARDEN_POKEBALL_VARIANTS = Object.freeze(['ClassicBall','MasterBall','GreatBall','HealBall','LoveBall','DiveBall','LureBall']);

// Radius is a conservative envelope for placement, including the raised
// button. The actual bottom of the rotated mesh sets the resting height.
function ball(id,variant,x,z,height,yaw,pitch,roll){
  const radius=height*(variant==='ClassicBall' ? .513 : .536);
  return Object.freeze({id,variant,x,z,height,yaw,pitch,roll,radius,
    kind:height>=3?'monument':height>=2?'medium':'small'});
}
export const GARDEN_POKEBALL_PLACEMENTS = Object.freeze([
  ball('river-dive','DiveBall',3,-41,4.2,.94,.38,-.48),
  ball('west-master','MasterBall',-55,-41,4,-.16,-.22,.31),
  ball('west-great','GreatBall',62,-61,3.6,2.5,.74,.26),
  ball('lab-lure','LureBall',20,-41,3.2,-.4,-.42,1.03),
  ball('north-heavy','ClassicBall',-64,-61,3.1,1.62,-.17,-.21),
  ball('south-love','LoveBall',-50.5,-41,2.5,2.66,-.3,.48),
  ball('south-heal','HealBall',7,-39,2.3,1.4,.6,-.27),
  ball('lab-love','LoveBall',60,-65,2.1,-.1,1.08,.2),
  ball('river-heal','HealBall',17,-37,2.1,.87,-.51,-.7),
  ball('arrival-ultra','ClassicBall',-58,-37,1.7,1.72,-.12,.19),
  ball('north-cherish','ClassicBall',0,-36.5,1.35,2.21,-.15,-.24),
  ball('arrival-classic','ClassicBall',-52,-37,.95,1.38,-.16,-.35),
  // Open shoulders inside the loop. Each can be reached from the path
  // without putting an obstacle on the automatic ride to a destination.
  ball('meadow-turn','ClassicBall',-11,8,2.2,1.02,-.14,-.22),
  ball('inner-curve','ClassicBall',-20,-17,1.1,-2.46,-.27,.31),
  ball('river-bend','ClassicBall',-8,-30,3.2,-.69,-.17,.12),
  ball('east-sweep','ClassicBall',23,-25,1.35,1.88,-.16,-.24)
]);

// Evaluate the lowest vertex only on spawn and on changed instances. The
// off-centre button and bevels roll with the model. Use one support height
// for the initial pose and the first frame of a nudge, including the path lip.
function groundContact(point,surfaces,matrix){
  const e=matrix.elements;
  let low=Infinity;
  for(const surface of surfaces){
    const a=(surface.batch??surface).geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      const y=e[1]*a.getX(i)+e[5]*(a.getY(i)-.5)+e[9]*a.getZ(i);
      if(y<low)low=y;
    }
  }
  const floor=pointOnRoad(point,0) ? .022 : pointOnRoad(point,-.4) ? .012 : -.03;
  return floor-low-.003;
}
function placedBounds(placement,surfaces){
  const {x,z,height,pitch,yaw,roll}=placement;
  const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,roll,'YXZ'));
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),rotation,new THREE.Vector3().setScalar(height));
  const centerY=groundContact(placement,surfaces,matrix);
  matrix.elements[13]=centerY;
  matrix.multiply(new THREE.Matrix4().makeTranslation(0,-.5,0));
  return {...placement,centerY,matrix,batches:[]};
}

// One small shared radial mesh grounds all displays without a shadow-map pass,
// texture download, animation or per-frame allocation.
function contactShadows(placements){
  const geometry=new THREE.CircleGeometry(1,24),colors=[];
  for(let i=0;i<geometry.attributes.position.count;i++)colors.push(1,1,1,i===0?.23:0);
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  const material=new THREE.MeshBasicMaterial({color:'#183020',vertexColors:true,transparent:true,depthWrite:false});
  const mesh=new THREE.InstancedMesh(geometry,material,placements.length);mesh.name='Ball ground contacts';
  const transform=new THREE.Object3D();
  placements.forEach((p,i)=>{transform.position.set(p.x,.047,p.z);transform.rotation.set(-Math.PI/2,0,0);transform.scale.set(p.radius*1.04,p.radius*.92,1);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);});
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
  return mesh;
}

// The supplied variants share one white enamel material. Its vertex paint
// carries the actual shell, seams, trims and button. Lift those colours in
// place, keeping the dark seams dark and giving the edge a little more light.
function lightEnamel(material,night){
  material.onBeforeCompile=shader=>{
    shader.uniforms.enamelNight=night;
    shader.fragmentShader='uniform float enamelNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(enamelNight>0.){
        vec3 enamel=diffuseColor.rgb;
        float brightest=max(enamel.r,max(enamel.g,enamel.b));
        float chroma=brightest-min(enamel.r,min(enamel.g,enamel.b));
        float rim=1.-clamp(dot(normal,geometryViewDir),0.,1.);
        float glow=.095+.22*chroma+.24*rim*rim+.09*max(normal.y,0.);
        outgoingLight+=enamelNight*glow*enamel*(1.-.62*smoothstep(14.,48.,length(vViewPosition)));
      }
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>'garden-enamel-v1';
}
// Softened versions of each variant's dominant enamel for reflected light.
const reflection={ClassicBall:0xff4b36,MasterBall:0xb064ff,GreatBall:0x48acff,
  HealBall:0xffadcf,LoveBall:0xff408a,DiveBall:0x53d6ff,LureBall:0x30d5d6};

/** Transfer ownership of this dedicated source scene into a rolling display.
 * Geometry, materials and textures remain shared across instances and are
 * released once by dispose(). Callers must not reuse source after that point. */
export function createGardenPokeballs(source, {naturePlacements=[],obstacles=[],rider,random} = {}) {
  const root = new THREE.Group(); root.name = 'Garden Pokeball displays';
  const placements = [], skipped = [], batches = [];
  let triangles = 0, disposed = false, contacts,motion,spill;
  const night={value:0};
  function reflect(p,index,x,z,lift=0){
    // As the sphere rises its reflected light spreads and dims. Contact
    // shadows keep the opposite response and remain anchored on the ground.
    spill.stamp(index,x,.041,z,p.radius*(3.1+.55*lift),reflection[p.variant],1/(1+1.25*lift));
  }
  function setNight(progress=0){
    night.value=THREE.MathUtils.smoothstep(progress,.35,1);
    // No daylight geometry or updates. After sunset, sample the simulation
    // once so a ball moved earlier in the day lights the correct patch.
    if(!disposed&&placements.length&&night.value>0&&!spill?.mesh.visible){
      if(!spill){
        spill=createGroundSpill('Enamel reflections',placements.length,true);
        root.add(spill.mesh);
      }
      motion.bodies.forEach((b,i)=>reflect(placements[i],i,b.x,b.z,b.y/b.r));
    }
    spill?.show(night.value*.245);
  }
  source.updateMatrixWorld(true);
  try {
    for (const variant of GARDEN_POKEBALL_VARIANTS) {
      const prototype = source.getObjectByName(variant);
      if (!prototype) throw new Error('The selected ball asset is missing ' + variant);
      const surfaces = [];
      prototype.traverse(mesh => {
        if (!mesh.isMesh) return;
        if (Array.isArray(mesh.material)) throw new Error('Ball surfaces must have one material each.');
        surfaces.push(mesh);
      });
      if (!surfaces.length) throw new Error('Invalid ball prototype geometry.');
      const accepted = [];
      for (const p of GARDEN_POKEBALL_PLACEMENTS) {
        if(p.variant!==variant)continue;
        const spot=scatterOnLoop(p,obstacles,rider,random,[...placements,...accepted],naturePlacements);
        if(spot)accepted.push(placedBounds(spot,surfaces));
        else skipped.push({id:p.id,reason:'No clear landing spot'});
      }
      if (!accepted.length) continue;
      placements.push(...accepted);
      for (const surface of surfaces) {
        lightEnamel(surface.material,night);
        const batch = new THREE.InstancedMesh(surface.geometry, surface.material, accepted.length);
        batch.name = variant + ' / ' + surface.name;
        batch.castShadow = false; batch.receiveShadow = true;
        accepted.forEach((p, i) => {batch.setMatrixAt(i,p.matrix);p.batches.push({batch,i});});
        batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        batch.instanceMatrix.needsUpdate = true; batch.computeBoundingSphere(); batch.computeBoundingBox();
        triangles += (surface.geometry.index?.count || surface.geometry.attributes.position.count) / 3 * accepted.length;
        batches.push(batch); root.add(batch);
      }
    }
    if(placements.length){
      contacts=contactShadows(placements);root.add(contacts);triangles+=24*placements.length;
    }
    const scratch=new THREE.Object3D(),offset=new THREE.Matrix4().makeTranslation(0,-.5,0);
    motion=createBallMotion(placements,obstacles,(p,index,b)=>{
      scratch.position.set(b.x,0,b.z);
      scratch.quaternion.copy(b.yaw);
      scratch.scale.setScalar(p.height);
      scratch.updateMatrix();
      scratch.matrix.elements[13]=groundContact(b,p.batches,scratch.matrix)+b.y;
      p.matrix.multiplyMatrices(scratch.matrix,offset);
      for(const {batch,i} of p.batches){
        batch.setMatrixAt(i,p.matrix);
        batch.instanceMatrix.needsUpdate=true;
        batch.computeBoundingSphere();
      }
      scratch.position.set(b.x,.047,b.z);
      scratch.rotation.set(-Math.PI/2,0,0);
      // Keep the contact on the ground. Its footprint pulls in as the
      // ball leaves it. Reuse the instanced mesh and its radial falloff.
      const footprint=p.radius/(1+.48*b.y/b.r);
      scratch.scale.set(footprint*1.04,footprint*.92,1);
      scratch.updateMatrix();
      contacts.setMatrixAt(index,scratch.matrix);
      contacts.instanceMatrix.needsUpdate=true;
      contacts.computeBoundingSphere();
      if(spill?.mesh.visible)reflect(p,index,b.x,b.z,b.y/b.r);
    });
    root.updateMatrixWorld(true);
  } catch (error) {
    batches.forEach(batch => batch.dispose()); contacts?.dispose();contacts?.geometry.dispose();contacts?.material.dispose();spill?.dispose();root.clear(); disposeCharacterAsset(source); throw error;
  }
  const diagnostics = {assetURL: GARDEN_POKEBALL_URL, placements:placements.map(({matrix,batches,...p})=>p), skipped, instances: placements.length, variants:GARDEN_POKEBALL_VARIANTS.length,get drawCalls(){return batches.length+(contacts?1:0)+(spill?.mesh.visible?1:0);}, get triangles(){return triangles+(spill?.mesh.visible?2*placements.length:0);}, animated: true, castsShadows: false};
  return {root, colliders:[], diagnostics, motion, setNight, update:motion.advance, dispose() {
    if (disposed) return; disposed = true;
    root.removeFromParent(); batches.forEach(batch => batch.dispose());contacts?.dispose();contacts?.geometry.dispose();contacts?.material.dispose();spill?.dispose(); root.clear();
    disposeCharacterAsset(source);
  }};
}

/** Optional garden dressing. Failure can be caught without blocking the ride.
 * No character file is requested here; Oak remains a lazy interior asset. */
export async function loadGardenPokeballs(scene, {signal,deadline=6000,naturePlacements=[],obstacles=[],getRider} = {}) {
  const source=await loadModelScene(GARDEN_POKEBALL_URL,{signal,stallMs:deadline});
  if(signal?.aborted){disposeCharacterAsset(source);signal.throwIfAborted();}
  const display=createGardenPokeballs(source,{naturePlacements,obstacles,rider:getRider?.()});
  try{scene.add(display.root);return display;}
  catch(error){display.dispose();throw error;}
}
