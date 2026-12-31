import {createGroundSpill} from './garden-spill.js';
import {createFlowerBeds,mountFlowerBeds} from './flower-beds.js';
import * as THREE from 'three';
import {createGardenCulling} from './garden-culling.js';
import {overlapsRoad} from './navigation.js';
import {STOPS,WORLD_BOUNDS,RIVER,BRIDGES,START,STOP_SIGNS,ARRIVAL_SIGN,STRUCTURE_COLLIDERS} from './layout.js';
import {DIRECTION_BOARDS} from './wayfinding-config.js';
import {createGardenStonePrototype,GARDEN_STONE_NAME} from './garden-stones.js';
import {HOP_SITES,localPoint} from './river-hop/hop-sites.js';
import {HOP} from './river-hop/trajectory.js';

// Small groves frame open lawns. Placement is deterministic and respects the
// entire canopy, not just a tree's trunk, around roads and destination courts.
const GROVES=[[14,9],[28,35],[-59,29],[-32,30],[-15,27],[6,34],[32,9],[60,4],
  [-63,-20],[-41,-32],[-24,-7],[-2,-12],[12,-35],[58,-38],
  [-59,-63],[-28,-58],[-10,-46],[11,-54],[28,-81],[51,-76],
  [-39,-101],[-20,-99],[6,-99],[28,-99],
  [-17,0],[5,-18],[18,-9],[4,-86],[-34,-76],[-53,-100],[-56,-34]];
const TREE_NAMES=['Tree_01_Material_0','Tree_02_Material_0','Tree_03_Material_0','Tree_04_Material_0','Tree_05_Material_0'];
// Mature trees should read clearly above the rider. Uniform scaling preserves
// the supplied models; the larger crowns participate in every clearance check.
const TREE_SCALE=1.4;

// Authored transplants frame the return bridge's outer banks and far corner.
// Donor groves retain a pair; the existing tree identities, scale and rotation
// are preserved rather than reseeding the landscape.
const TREE_TRANSPLANTS=Object.freeze([
  {grove:25,name:'Tree_05_Material_0',x:56,z:-64,pocket:'lower east bank'},
  {grove:26,name:'Tree_01_Material_0',x:60,z:-43,pocket:'upper east bank'},
  {grove:11,name:'Tree_01_Material_0',x:62,z:-68,pocket:'lower east bank companion'},
  {grove:8,name:'Tree_01_Material_0',x:59,z:-96,pocket:'far outer corner from Meet Lakshya'},
  {grove:13,name:'Tree_03_Material_0',x:61,z:-85,pocket:'outer corner companion from Viewfinder'}
]);

export function treeTransplantClearance(x,z,radius){
  if(!gardenClearance(x,z,radius))return false;
  return HOP_SITES.every(site=>{
    const p=localPoint({x,z},site);
    return Math.abs(p.x-HOP.x)>=radius+6||Math.abs(p.z-(HOP.launch+HOP.land)/2)>=radius+27;
  });
}

export function planGardenTreeTransplants(placements){
  const proposed=placements.map(p=>({...p})),moves=[];
  for(const target of TREE_TRANSPLANTS){
    const tree=proposed.find(p=>p.kind==='tree'&&p.grove===target.grove&&p.name===target.name);
    if(!tree||!treeTransplantClearance(target.x,target.z,tree.radius))continue;
    const trunk=Math.max(.32,tree.height*.065);
    if(proposed.some(q=>q!==tree&&Math.hypot(target.x-q.x,target.z-q.z)<
      (q.kind==='tree'?(tree.radius+q.radius)*.82:trunk+q.radius+.2)))continue;
    moves.push({grove:tree.grove,name:tree.name,from:{x:tree.x,z:tree.z},to:{x:target.x,z:target.z},pocket:target.pocket});
    tree.x=target.x;tree.z=target.z;
  }
  return moves;
}
export function gardenClearance(x,z,radius){
  if(DIRECTION_BOARDS.some(b=>Math.hypot(x-b.x,z-b.z)<radius+5.3))return false;
  // Ground separation alone does not prevent a foreground canopy from hiding
  // a sign in the fixed oblique camera. Reserve a short reading corridor too.
  if(DIRECTION_BOARDS.some(b=>{
    const dx=x-b.x,dz=z-b.z,forward=dx*.565+dz*.825,lateral=dx*.825-dz*.565;
    return forward>0&&forward<16&&Math.abs(lateral)<radius+4.8;
  }))return false;
  const b=WORLD_BOUNDS;
  if(x-radius<b.minX+1||x+radius>b.maxX-1||z-radius<b.minZ+1||z+radius>b.maxZ-1)return false;
  if(z+radius>RIVER.minZ-1.8&&z-radius<RIVER.maxZ+1.8)return false;
  if(BRIDGES.some(b=>Math.abs(x-b.x)<b.width/2+radius+2&&z>b.minZ-radius-3&&z<b.maxZ+radius+3))return false;
  if(Math.hypot(x-START.x,z-START.z)<radius+9)return false;
  if(Object.values(STOPS).some(s=>Math.hypot(x-s.focus.x,z-s.focus.z)<s.size+radius+2.5))return false;
  if([...Object.values(STOP_SIGNS),ARRIVAL_SIGN].some(s=>Math.hypot(x-s.x,z-s.z)<radius+7))return false;
  if(STRUCTURE_COLLIDERS.some(c=>Math.hypot(x-c.x,z-c.z)<radius+c.radius+3))return false;
  return !overlapsRoad(x,z,radius+2);
}

// The pack shares one atlas. Its UV islands distinguish the five crowns from
// bark, and the mushroom's stem, gills and cap. Height alone would tint the
// branches of the broadleaf tree green. Bake the paint once per prototype.
// Convert the small palette once. Only the blend factor varies by vertex.
const pigmentColors=new Map();
function pigment(hex){
  if(!pigmentColors.has(hex))pigmentColors.set(hex,new THREE.Color(hex));
  return pigmentColors.get(hex);
}
function nightPigment(geometry,height,tree){
  const {position,uv}=geometry.attributes;
  const ink=new THREE.Color(),colors=new THREE.BufferAttribute(new Uint8Array(position.count*4),4,true);
  const gradient=(a,b,t)=>ink.copy(pigment(a)).lerp(pigment(b),THREE.MathUtils.smoothstep(t,0,1));
  for(let i=0;i<position.count;i++){
    const h=position.getY(i)/height,u=uv.getX(i);
    let directional=1;
    if(tree){
      if(u<.5)gradient(0x472e2b,0x805447,h/.42);
      else if(h<.80)gradient(0x11373e,0x287073,(h-.24)/.56);
      else gradient(0x287073,0x55ad9e,(h-.80)/.20);
    }else if(u<.1){
      gradient(0x975635,0xffce72,h/.43);directional=.34;
    }else if(u>.5||h<.50){
      // A narrow edge of honey light, bright even on downward-facing facets.
      ink.copy(pigment(u>.5?0xffdf89:0xffad43));directional=.05;
    }else gradient(0x9e4822,0xc87b42,(h-.63)/.37);
    colors.setXYZW(i,ink.r,ink.g,ink.b,directional);
  }
  geometry.setAttribute('gardenPigment',colors);
}

// This optional cache is produced from the same source in build-garden-landmarks.
// Read new views per visit so a disposed or mutated garden cannot leak state.
function readPlanting(bytes){
  const offset=1365020;
  if(!bytes || bytes.byteLength<=offset+4 || new Uint8Array(new Uint16Array([1]).buffer)[0]!==1)return;
  try{
    const size=new DataView(bytes).getUint32(offset,true);
    const start=offset+4+Math.ceil(size/4)*4;
    if(size>100000 || start>=bytes.byteLength)return;
    const data=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,offset+4,size)));
    if(start+36*data.count!==bytes.byteLength||!data.count || !Array.isArray(data.colliders) ||
       !Array.isArray(data.transplants) || !data.batch.length ||
       !data.placements.every(p=>data.batch.includes(p.name)&&Number.isFinite(p.scale)))return;
    const geometry=new THREE.BufferGeometry();
    for(const [i,k] of ['position','color','normal'].entries()){
      geometry.setAttribute(k,new THREE.BufferAttribute(new Float32Array(bytes,start+i*12*data.count,data.count*3),3));
    }
    geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3().fromArray(data.center),data.radius);
    return {...data,geometry};
  }catch{return;}
}
export function createGardenNature(source,bytes){
  source.updateMatrixWorld(true);
  const root=new THREE.Group();root.name='Garden groves';
  const geometries=[],placements=[],colliders=[],batches=new Map();
  const material=source.getObjectByName(TREE_NAMES[0])?.material;
  if(!material)throw new Error('The supplied nature pack is missing its tree material.');
  function prototype(name){
    if(batches.has(name))return batches.get(name);
    if(name===GARDEN_STONE_NAME){
      const value={...createGardenStonePrototype(source),placements:[]};
      geometries.push(value.geometry);batches.set(name,value);return value;
    }
    const original=source.getObjectByName(name);
    if(!original?.isMesh)throw new Error(`Nature prop is missing: ${name}`);
    const geometry=original.geometry.clone();
    // The copied GLB bounds are in source coordinates. Do not rescan
    // them on every transform. Build the sphere in final coordinates below.
    geometry.boundingBox=geometry.boundingSphere=null;
    geometry.applyMatrix4(original.matrixWorld);
    geometry.computeBoundingBox();const box=geometry.boundingBox,center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
    geometry.translate(-center.x,-box.min.y,-center.z);
    const positions=geometry.attributes.position;let radius=0;
    const flex=new Float32Array(positions.count);
    for(let i=0;i<positions.count;i++){
      radius=Math.max(radius,Math.hypot(positions.getX(i),positions.getZ(i)));
      flex[i]=Math.max(0,(positions.getY(i)/size.y-.22)/.78)**2;
    }
    geometry.setAttribute('gardenFlex',new THREE.BufferAttribute(flex,1));
    const value={geometry,height:size.y,radius,placements:[]};
    geometries.push(geometry);batches.set(name,value);return value;
  }
  function place(name,x,z,height,angle,kind,grove){
    const p=prototype(name),scale=height/p.height,radius=p.radius*scale+.18;
    if(!gardenClearance(x,z,radius))return false;
    if(kind==='tree'&&placements.some(q=>q.kind==='tree'&&Math.hypot(x-q.x,z-q.z)<(radius+q.radius)*.82))return false;
    if(kind==='stone'&&placements.some(q=>q.kind==='stone'&&Math.hypot(x-q.x,z-q.z)<radius+q.radius+.1))return false;
    if(kind==='stone'&&placements.some(q=>q.kind==='tree'&&Math.hypot(x-q.x,z-q.z)<radius+Math.max(.32,q.height*.065)+.2))return false;
    if(kind==='mushroom'&&placements.some(q=>Math.hypot(x-q.x,z-q.z)<radius+(q.kind==='tree'?Math.max(.32,q.height*.065):q.radius)+.2))return false;
    const item={name,x,z,height,angle,scale,radius,kind,grove};
    p.placements.push(item);placements.push(item);
    // A low trunk obstacle leaves the canopy open; route planning and manual
    // motion share these exact colliders, including off-path wandering.
    if(kind!=='mushroom')colliders.push({x,z,radius:kind==='tree'?Math.max(.32,height*.065):kind==='stone'?radius-.18:Math.min(radius,.65),kind:'garden'});
    return true;
  }
  let transplants;
  const planting=readPlanting(bytes);
  if(planting){
    for(const name of planting.batch)prototype(name);
    for(const item of planting.placements)prototype(item.name).placements.push(item);
    placements.push(...planting.placements);
    colliders.push(...planting.colliders);
    transplants=planting.transplants;
    performance.mark('garden-planting-reused');
  }else{
    // Three unequal trees read as a grove. Search locally for clear planting
    // pockets rather than forcing a tree onto a road or shrinking it to fit.
    GROVES.forEach(([x,z],i)=>{
      for(let slot=0;slot<3;slot++){
        const height=TREE_SCALE*(slot===0?6.8+(i%3)*.65:slot===1?6.0+(i%3)*.45:5.4+(i%2)*.6);
        // Give the first fork a clear sightline from the start. The third
        // crown sits just behind the grove, with the usual clearance checks.
        if(i===4&&slot===2&&place(TREE_NAMES[(i+slot*2)%5],-17,36,height,i*.73+slot,'tree',i))continue;
        for(let attempt=0;attempt<16;attempt++){
          const angle=i*2.399+slot*2.1+attempt*1.618;
          const distance=attempt===0&&slot===0?0:3.8+(attempt%4)*1.3;
          if(place(TREE_NAMES[(i+slot*2)%5],x+Math.cos(angle)*distance,z+Math.sin(angle)*distance,height,i*.73+slot,'tree',i))break;
        }
      }
      // Keep the previous placement reservations until mushroom selection has
      // completed, then discard them below. Removing them earlier would silently
      // move already accepted mushroom clusters to newly freed candidate sites.
      if(i%3===0)place('Bush_01_Material_0',x-3.5,z-2.2,1.35,i*.8,'shrub',i);
    });
    // A few unequal stones at selected grove edges, never a carpet of props.
    for(let i=0;i<GROVES.length&&placements.filter(p=>p.kind==='stone').length<22;i+=2){
      const [x,z]=GROVES[i];
      for(let slot=0;slot<2;slot++){
        const height=slot===0?.65+(i%3)*.05:.4+(i%3)*.04;
        for(let attempt=0;attempt<16;attempt++){
          const angle=i*1.61+slot*.8+attempt*.64,distance=3.8+(attempt%5)*1.05;
          if(place(GARDEN_STONE_NAME,x+Math.cos(angle)*distance,z+Math.sin(angle)*distance,height,angle,'stone',i))break;
        }
      }
    }
    // Tiny, non-colliding dressing is added after all existing planting, so no
    // established tree, shrub, stone or navigation collider is displaced.
    for(const [group,grove]of [0,8,16].entries()){
      const [x,z]=GROVES[grove];
      let planted=false;
      for(let attempt=0;attempt<32&&!planted;attempt++){
        const angle=group*2.1+attempt*.73,distance=5.4+(attempt%5)*1.1;
        const cx=x+Math.cos(angle)*distance,cz=z+Math.sin(angle)*distance;
        const before=placements.length;
        for(const [slot,dx,dz]of [[0,0,0],[1,1.25,.15],[2,.4,1.25]]){
          place('Mushroom_01_Material_0',cx+dx,cz+dz,.35+slot*.15,angle+slot,'mushroom',group);
        }
        if(placements.length-before>=2)planted=true;
        else{
          // Retry the entire cluster rather than leaving isolated single props.
          const removed=placements.splice(before);
          const mushrooms=batches.get('Mushroom_01_Material_0');
          mushrooms.placements.splice(mushrooms.placements.length-removed.length,removed.length);
        }
      }
    }
    // Remove the unapproved shrubs from both rendering and collision ownership.
    // Stones and mushroom clusters retain their exact established positions.
    for(let i=placements.length-1;i>=0;i--){
      const item=placements[i];if(item.kind!=='shrub')continue;
      placements.splice(i,1);
      const own=batches.get(item.name).placements;own.splice(own.indexOf(item),1);
      const at=colliders.findIndex(c=>c.x===item.x&&c.z===item.z);if(at>=0)colliders.splice(at,1);
    }
    transplants=planGardenTreeTransplants(placements);
    for(const move of transplants){
      const item=placements.find(p=>p.kind==='tree'&&p.name===move.name&&p.grove===move.grove);
      const collider=colliders.find(c=>c.x===item.x&&c.z===item.z);
      if(!collider)throw new Error('A tree transplant needs its matching garden collider.');
      // Batches hold this same placement object, so the final instance matrices,
      // culling bounds and collision obstacle are created at one shared position.
      item.x=move.to.x;item.z=move.to.z;collider.x=item.x;collider.z=item.z;
    }
    // A pair at the foot of each of the first two pines, and a pair
    // beside the western bridge approach. Use the existing collision checks.
    for(const [x,z,h] of [[2.95,30,.84],[3.59,31.2,.53],[14,10.8,.74],[12.72,10.22,.46],
        [-46.7,-34.1,.8],[-47.2,-35.4,.53]]){
      place('Mushroom_01_Material_0',x,z,h,x+z,'mushroom',3);
    }
  }
  const wind={time:{value:0},strength:{value:0}};
  const foliage=material.clone();
  const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  function bend(shader){
    shader.uniforms.gardenTime=wind.time;shader.uniforms.gardenStrength=wind.strength;
    shader.vertexShader='attribute float gardenFlex; uniform float gardenTime; uniform float gardenStrength;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      if (gardenStrength > 0.0) {
      float phase = instanceMatrix[3].x * .19 + instanceMatrix[3].z * .12;
      float instanceScale = max(length(instanceMatrix[0].xyz), .001);
      float sway = sin(gardenTime * .75 + phase) * gardenStrength * gardenFlex / instanceScale;
      transformed.x += sway; transformed.z += sway * .35; }`);
  }
  const mushrooms=material.clone(),nightMix={value:0};
  function tint(shader,tree){
    bend(shader);
    if(!tree)shader.uniforms.gardenStrength={value:0};
    shader.uniforms.gardenNight=nightMix;
    shader.uniforms.gardenTree={value:tree};
    const common='uniform float gardenNight; uniform bool gardenTree; varying vec3 nightInk;\n';
    shader.vertexShader=common+'attribute vec4 gardenPigment;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      nightInk=vec3(0.);
      if(gardenNight>0.){
        vec3 facing=normalize(mat3(instanceMatrix)*normal);
        float moon=max(0.,dot(facing,vec3(-.52,.72,.46)));
        float light=.38+.86*moon+.15*max(0.,facing.y);
        nightInk=gardenPigment.rgb*mix(1.,light,gardenPigment.a);
        // A cool east-facing facet picks up the blue ribbon of the aurora.
        if(gardenTree)nightInk+=vec3(.018,.027,.075)*max(0.,facing.x)*max(0.,facing.y);
      }
      #include <project_vertex>`);
    shader.fragmentShader=common+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(gardenTree){
        float gardenLuma = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gardenLuma), .32) * vec3(.91,.92,.80);
      }`).replace('#include <opaque_fragment>',`
      outgoingLight=outgoingLight*(1.-.58*gardenNight)+nightInk*gardenNight;
      #include <opaque_fragment>`);
  }
  foliage.onBeforeCompile=shader=>tint(shader,true);
  mushrooms.onBeforeCompile=shader=>tint(shader,false);
  depth.onBeforeCompile=bend;
  foliage.customProgramCacheKey=mushrooms.customProgramCacheKey=()=> 'garden-breeze-moon-v3';
  depth.customProgramCacheKey=()=> 'garden-breeze-depth-v1';
  const dummy=new THREE.Object3D(),cullingBatches=[];
  for(const [name,p] of batches){
    if(!p.placements.length)continue;
    const isTree=name.startsWith('Tree_'),isMushroom=name==='Mushroom_01_Material_0';
    if(isTree||isMushroom)nightPigment(p.geometry,p.height,isTree);
    const batch=new THREE.InstancedMesh(p.geometry,isTree?foliage:isMushroom?mushrooms:p.material||material,p.placements.length);
    if(isTree)batch.customDepthMaterial=depth;batch.name=name;
    const items=[];p.geometry.computeBoundingSphere();
    p.placements.forEach((item,i)=>{
      dummy.position.set(item.x,-.025,item.z);dummy.rotation.set(0,item.angle,0);dummy.scale.setScalar(item.scale);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
      const matrix=dummy.matrix.clone(),sphere=p.geometry.boundingSphere.clone().applyMatrix4(matrix);sphere.radius+=.18;items.push({matrix,sphere});
    });
    batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.boundingSphere.radius+=.18;batch.castShadow=true;batch.receiveShadow=true;root.add(batch);cullingBatches.push({mesh:batch,items});
  }
  // The pale gills project a soft honey gradient. Nearby caps contribute
  // their own falloffs, so a pair naturally forms a single irregular pool.
  const caps=placements.filter(p=>p.kind==='mushroom');
  const glows=createGroundSpill('Warm light under the mushroom caps',caps.length);
  caps.forEach((p,i)=>glows.stamp(i,p.x,-.019,p.z,p.height*2.66,0xffac4d));
  root.add(glows.mesh);
  const flowers=planting?mountFlowerBeds(planting.geometry):createFlowerBeds();root.add(flowers);
  const culling=createGardenCulling(cullingBatches);
  return {root,placements,colliders,culling,transplants,update({time=0,reduced=false,lighter=false,camera,sun,night=0,activeCulling=culling}={}){
    nightMix.value=THREE.MathUtils.smoothstep(night,.35,1);
    flowers.material.userData.dusk.value=nightMix.value;
    glows.show(nightMix.value*.34);
    if(camera)activeCulling.update(camera,sun);
    wind.time.value=time;wind.strength.value=reduced||lighter?0:.12;
  },dispose(){root.removeFromParent();glows.dispose();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});geometries.forEach(g=>g.dispose());flowers.geometry.dispose();flowers.material.dispose();foliage.dispose();mushrooms.dispose();depth.dispose();}};
}
