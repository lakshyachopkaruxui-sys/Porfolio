import * as THREE from 'three';
import {LANDMARKS} from './layout.js';

// Recesses and the upper surface of the doorstep in each builder's coordinates.
// The two round buildings have an additional rotation inside their root.
const entries={
  projects:{rimY:.29,door:[0,1.73,.55,.92,1.05],step:[0,.815,1.77,1.06,.29],glass:['#668f9a','#9ac6bd']},
  about:{rimY:.35,door:[.78,1.54,.70,.63,.95],step:[.78,.695,1.48,.64,.78]},
  work:{rimY:.37,door:[0,1.47,1.17,.72,.89],step:[0,.735,1.88,.70,.77]},
  music:{rimY:.53,door:[-1,1.4,1.54,.62,.89],step:[-1,.56,1.94,.89,.35]},
  cloud:{rimY:.37,door:[0,1.68,.83,.59,1.07],step:[0,.49,1.65,.72,.31],glass:['#83c5c0','#c7e2d4']},
};

// Build the spill once from the actual porticos, lenses and panes. Nothing in
// this batch can cast a shadow, consume a sampler or alter a daytime material.
export function createYardLight(scene,world,lenses){
  const roots=world?.landmarks?.roots;
  if(!roots?.get)return;
  const positions=[],colors=[],indices=[];
  const cream=new THREE.Color('#ffe6a1'),amber=new THREE.Color('#ffa343');
  const point=new THREE.Vector3(),normal=new THREE.Vector3(),tone=new THREE.Color();
  function vertex(p,c,a){
    positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b,a);
    return positions.length/3-1;
  }
  // Feathered ellipses. Local +z faces the approach, +y faces the sky.
  function spill(center,yaw,rx,ry,alpha,horizontal=false){
    const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const up=horizontal?new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)):new THREE.Vector3(0,1,0);
    const first=vertex(center,cream,alpha),segments=14;
    for(const [radius,strength] of [[.25,.82],[.53,.39],[.8,.078],[1,0]]){
      const start=positions.length/3;
      tone.copy(cream).lerp(amber,radius);
      for(let j=0;j<segments;j++){
        const angle=2*Math.PI*j/segments;
        point.copy(center).addScaledVector(right,Math.cos(angle)*radius*rx).addScaledVector(up,Math.sin(angle)*radius*ry);
        const a=vertex(point,tone,strength*alpha),b=start+(j+1)%segments;
        if(start===first+1)indices.push(first,a,b);
        else indices.push(a-segments,a,b,b,b-segments,a-segments);
      }
    }
  }
  // Preserve the arched silhouettes, transoms and narrow panes on the actual
  // door hinges. Exterior builders bake their glass colours into the palette.
  function recess([x,y,z,w,h],transform){
    const first=positions.length/3;
    for(const [height,brightness] of [[-1,.24],[-.55,.62],[.34,.52],[1,.14]]){
      tone.copy(cream).lerp(amber,.6-.3*height);
      for(const offset of [-1,-.5,0,.5,1]){
        point.set(x+w*offset,y+h*height,z+.005).applyMatrix4(transform);
        const i=vertex(point,tone,brightness*(1-.69*offset*offset));
        if(i>=first+5&&offset>-1)indices.push(i-6,i-5,i,i,i-1,i-6);
      }
    }
  }
  for(const [id,root] of roots){
    const spec=entries[id];if(!spec)continue;
    const glazing=(spec.glass||['#a4d8d2']).map(hex=>new THREE.Color(hex));
    const [main,trim]=glazing;
    const matches=(c,r,g,b)=>Math.abs(c.r-r)+Math.abs(c.g-g)+Math.abs(c.b-b)<1e-5;
    root.updateWorldMatrix(true,true);
    root.traverse(object=>{
      const geometry=object.geometry;
      if(!object.isMesh||geometry.index||!geometry.attributes.color)return;
      const {position,color,normal:n}=geometry.attributes;
      for(let i=0;i<position.count;i+=3){
        const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
        if(!matches(main,r,g,b)&&!(trim&&matches(trim,r,g,b)))continue;
        point.fromBufferAttribute(position,i);normal.fromBufferAttribute(n,i);
        // Omit the reverse and sill of box glazing.
        if(Math.abs(normal.y)>.01||point.dot(normal)<.25)continue;
        for(let j=i;j<i+3;j++){
          point.fromBufferAttribute(position,j);
          const upper=point.y>3;
          const fade=THREE.MathUtils.smoothstep(point.y,upper?3.1:1,upper?4.3:2.75);
          tone.copy(cream).lerp(amber,fade*.85);
          point.addScaledVector(normal,.002).applyMatrix4(object.matrixWorld);
          indices.push(vertex(point,tone,(upper ? .76 : .84)-.18*fade));
        }
      }
    });
    const localYaw=root.userData.entranceLenses?.[0]?.yaw||0,yaw=localYaw+root.rotation.y;
    const transform=root.matrixWorld.clone().multiply(new THREE.Matrix4().makeRotationY(localYaw));
    recess(spec.door,transform);
    const [sx,sy,sz,rx,rz]=spec.step;
    const step=new THREE.Vector3(sx,sy+.005,sz).applyMatrix4(transform);
    spill(step,yaw,rx*root.scale.x,rz*root.scale.z,.51,true);
    // Extend the threshold across the circular plinth and onto the court.
    // Light stays on the arrival disc, below the route line and guide boards.
    const x=spec.step[0]*root.scale.x,r=LANDMARKS[id].radius;
    const rim=Math.sqrt(r*r-x*x);
    const center=new THREE.Vector3(x,0,rim-.77).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(root.position);
    center.y=spec.rimY*root.scale.y+.005;
    spill(center,yaw,1.34,.64,.39,true);
    center.x+=Math.sin(yaw)*1.35;center.z+=Math.cos(yaw)*1.35;center.y=.052;
    spill(center,yaw,2.55,2.8,.46,true);
  }
  // Reuse the original mounting transforms. A narrow core and wider amber
  // fringe wrap each lamp without covering the text on the entrance signs.
  for(const matrix of lenses||[]){
    const center=new THREE.Vector3(0,0,.55).applyMatrix4(matrix);
    const yaw=Math.atan2(matrix.elements[8],matrix.elements[10]);
    spill(center,yaw,.66,.72,.35);
    spill(center,yaw,.24,.31,.85);
  }
  if(!indices.length)return;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);geometry.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,
    polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-1});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Window light and lantern spill';mesh.visible=false;mesh.renderOrder=-1;
  scene.add(mesh);
  return {
    setLevel(level){mesh.visible=level>0;material.opacity=level;},
    dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();},
  };
}
