import * as THREE from 'three';

// Lossless, preassembled copy of the static exterior batches from landmarks.js.
// Read only after gzip decompression. Keep the input reusable across restarts.
// Last step attaches the validated groups, so errors can use the original builder.
export function createBakedLandmarks(scene,colors,buffer){
  const header=new DataView(buffer);
  const size=header.getUint32(4,true),start=12+Math.ceil(size/4)*4;
  if(header.getUint32(0)!==0x47524431||buffer.byteLength!==1861304||
     start+header.getUint32(8,true)!==1184132||
     colors.edge!=='#e9e7d9'||colors.ink!=='#29433e'||
     new Uint8Array(new Uint16Array([1]).buffer)[0]!==1)
    throw new Error('Incompatible garden exterior data');
  const nodes=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,12,size)));
  if(nodes.map(n=>n.data.stop).join()!=='projects,cloud,work,music,about')
    throw new Error('Unrecognised garden layout');
  const roots=new Map(),base=new THREE.CylinderGeometry(1,1,1,24),geometries=[base];
  const limestone=new THREE.MeshStandardMaterial({color:'#aeb09e',roughness:1});
  limestone.name='Garden limestone';
  const paint=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true});
  paint.name='Garden architecture palette';
  function geometry(n){
    const result=new THREE.BufferGeometry();
    for(const key of ['position','normal','color']){
      const attr=new Float32Array(buffer,start+n[key+'Offset'],3*n.count);
      result.setAttribute(key,new THREE.BufferAttribute(attr,3));
    }
    // Consecutive corner offsets are small and compress well. Recover exactly
    // the original Uint16 indices, including repeated vertices and winding.
    const corners=new Uint16Array(buffer,start+n.indexOffset,n.corners).slice();
    for(let i=1;i<corners.length;i++)corners[i]+=corners[i-1];
    result.setIndex(new THREE.BufferAttribute(corners,1));
    const vector=v=>new THREE.Vector3().fromArray(v);
    result.boundingBox=new THREE.Box3(vector(n.min),vector(n.max));
    result.boundingSphere=new THREE.Sphere(vector(n.center),n.radius);
    geometries.push(result);
    return result;
  }
  function build(n){
    const node=n.kind==='architecture'?new THREE.Mesh(geometry(n),paint):
      n.kind==='base'?new THREE.Mesh(base,limestone):new THREE.Group();
    if(node.isMesh)node.castShadow=node.receiveShadow=true;
    node.name=n.name;
    node.userData=n.data;
    node.position.fromArray(n.position);
    node.rotation.fromArray(n.rotation);
    node.scale.fromArray(n.scale);
    if(n.children)for(const child of n.children)node.add(build(child));
    return node;
  }
  for(const node of nodes)roots.set(node.data.stop,build(node));
  let disposed=false;
  for(const root of roots.values())scene.add(root);
  return {roots,studioRoots:new Map(),dispose(){
    if(disposed)return;
    disposed=true;
    for(const root of roots.values())root.removeFromParent();
    for(const item of geometries)item.dispose();
    limestone.dispose();paint.dispose();
  }};
}

// These views share the building download. No copy and no changes to
// materials or transforms. A missed hint uses the source garden generator.
export function readEntranceMesh(buffer){
  if(!buffer || buffer.byteLength!==1861304 ||
     new DataView(buffer).getUint32(0)!==0x47524431 ||
     new Uint8Array(new Uint16Array([1]).buffer)[0]!==1)return;
  const geometry=new THREE.BufferGeometry();
  let offset=1184132;
  for(const key of ['position','normal','color']){
    const data=new Float32Array(buffer,offset,4676*3);
    geometry.setAttribute(key,new THREE.BufferAttribute(data,3));
    offset+=data.byteLength;
  }
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer,offset,6276),1));
  geometry.computeBoundingSphere();
  return geometry;
}
