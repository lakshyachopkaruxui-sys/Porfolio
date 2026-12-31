import * as THREE from 'three';

// Static scenery has only position, normal and painted colour. Copy them into
// their final buffers once, retaining each source triangle and its winding.
// Keeping the local indices avoids expanding curved parts into triangle soup.
export function mergePaintedParts(parts){
  let vertices=0,corners=0;
  for(const {geometry} of parts){
    vertices+=geometry.attributes.position.count;
    corners+=geometry.index?.count??geometry.attributes.position.count;
  }
  const positions=new Float32Array(vertices*3),normals=new Float32Array(vertices*3),colors=new Float32Array(vertices*3);
  const indices=vertices<=65535?new Uint16Array(corners):new Uint32Array(corners);
  const point=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
  let offset=0,cursor=0;
  for(const {geometry,matrix,color} of parts){
    const {position,normal,color:paint}=geometry.attributes;
    if(matrix)normalMatrix.getNormalMatrix(matrix);
    for(let i=0;i<position.count;i++){
      const index=(offset+i)*3;
      point.fromBufferAttribute(position,i);
      if(matrix)point.applyMatrix4(matrix);
      point.toArray(positions,index);
      point.fromBufferAttribute(normal,i);
      if(matrix)point.applyNormalMatrix(normalMatrix);
      point.toArray(normals,index);
      if(color)color.toArray(colors,index);
      else point.fromBufferAttribute(paint,i).toArray(colors,index);
    }
    const index=geometry.index;
    if(index)for(let i=0;i<index.count;i++)indices[cursor++]=offset+index.getX(i);
    else for(let i=0;i<position.count;i++)indices[cursor++]=offset+i;
    offset+=position.count;
  }
  const combined=new THREE.BufferGeometry();
  combined.setAttribute('position',new THREE.BufferAttribute(positions,3));
  combined.setAttribute('normal',new THREE.BufferAttribute(normals,3));
  combined.setAttribute('color',new THREE.BufferAttribute(colors,3));
  combined.setIndex(new THREE.BufferAttribute(indices,1));
  return combined;
}
