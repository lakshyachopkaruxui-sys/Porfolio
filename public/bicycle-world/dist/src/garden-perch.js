import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Small solid-colour parts share one draw per moving piece. Everything is
// authored facing +Z, the direction the real route leaves the junction.
function join(pieces){
  const g=mergeGeometries(pieces,false);
  for(const piece of pieces)piece.dispose();
  return g;
}
function part(geometry,color,x,y,z,tilt=0){
  const flat=geometry.index?geometry.toNonIndexed():geometry;
  if(flat!==geometry)geometry.dispose();
  flat.deleteAttribute('uv');flat.rotateX(tilt);flat.translate(x,y,z);
  const v=new Float32Array(flat.getAttribute('position').count*3);
  const tint=new THREE.Color(color);
  for(let i=0;i<v.length;i+=3)tint.toArray(v,i);
  flat.setAttribute('color',new THREE.BufferAttribute(v,3));
  flat.computeVertexNormals();return flat;
}

// A flat wooden arrow with a flared head. From above the same head reads as
// a pointer, rather than showing the end of a cylindrical peg.
export function vaneGeometry(){
  const pieces=[];
  const shaft=new THREE.BoxGeometry(.245,.265,1.22);
  pieces.push(part(shaft,'#b75b42',0,0,-.24));
  const head=new THREE.BufferGeometry();
  const p=[[-.355,-.352,.255],[.355,-.352,.255],[.355,.352,.255],[-.355,.352,.255],[0,0,1.01]];
  head.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));
  head.setIndex([0,1,4,1,2,4,2,3,4,3,0,4,0,3,2,0,2,1]);
  pieces.push(part(head,'#d77553',0,0,0));
  pieces.push(part(new THREE.BoxGeometry(.252,.274,.08),'#f5d499',0,0,-.725));
  pieces.push(part(new THREE.CylinderGeometry(.084,.095,.415,8),'#79543c',0,-.32,0));
  pieces.push(part(new THREE.CylinderGeometry(.145,.151,.105,8),'#45675c',0,-.445,0));
  return join(pieces);
}
// Carve one continuous profile for the little kingfisher, from breast to
// crown. The cheek and throat are painted directly on the same facets.
function plumage(){
  // height, half width, fore/aft centre, half depth
  const rings=[
    [.029,0,-.012,0],[.061,.135,-.008,.175],[.154,.203,-.020,.265],
    [.25,.238,-.019,.32],[.337,.227,-.012,.333],[.392,.194,.039,.266],
    [.488,.217,.112,.227],[.553,.225,.118,.227],[.625,.207,.107,.211],
    [.687,.165,.105,.175],[.73,.094,.098,.115],[.747,0,.103,0]
  ];
  const sides=20,positions=[],colors=[];
  const back=new THREE.Color('#1686b9'),cheek=new THREE.Color('#fffdf5');
  const breast=['#ffd291','#ffdf9a','#ffe29e','#ffc875','#ffb75f','#ffad51'].map(c=>new THREE.Color(c));
  const cap=['#1686b9','#219ec6','#2cbed0','#50d2d8','#62d7d9'].map(c=>new THREE.Color(c));
  const throat=[-.009,.001,.007,.018,.03,.044,.043,.027,0,0,0];
  const eyeLine=[0,.009,.028,.046,.059,.058,.045,.02,0,0,0];
  function vertex(r,i,sector){
    const [y,w,z,d]=rings[r],angle=i*2*Math.PI/sides,a=Math.min(i,sides-i);
    const lift=r===6?eyeLine[a]:r===5?throat[a]:0;
    positions.push(w*Math.sin(angle),y+lift,z+d*Math.cos(angle));
    let tint=r>=7?cap[r-7]:back;
    if(sector===1)tint=breast[r];
    if(sector===2)tint=cheek;
    colors.push(tint.r,tint.g,tint.b);
  }
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<sides;i++){
    const front=Math.min(i,sides-i-1)<6;
    const sector=front&&r<5?1:front&&r===5?2:0;
    if(r>0){vertex(r,i,sector);vertex(r,i+1,sector);vertex(r+1,i,sector);}
    if(r<rings.length-2){vertex(r,i+1,sector);vertex(r+1,i+1,sector);vertex(r+1,i,sector);}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();return g;
}

function oval(color,x,y,z,w,h,d,tilt=0){
  return part(new THREE.IcosahedronGeometry(1,1).scale(w,h,d),color,x,y,z,tilt);
}

function wingGeometry(){
  // A folded wing follows the flank and narrows towards the tail. Keep
  // the hinge at the shoulder so it can open cleanly for takeoff.
  const wing=new THREE.IcosahedronGeometry(1,1);
  const p=wing.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,.061+.075*x-.083*z*z,-.100+.133*y*(1+.45*z)+.057*z,-.118+.238*z);
  }
  const g=part(wing,'#237eae',0,0,0);
  const colors=g.attributes.color,blue=new THREE.Color('#218fbf'),aqua=new THREE.Color('#34cdd7');
  for(let i=0;i<p.count;i+=3){
    const height=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;
    const tint=height>-.094?aqua:height>-.18?blue:null;
    if(tint)for(let j=i;j<i+3;j++)colors.setXYZ(j,tint.r,tint.g,tint.b);
  }
  return g;
}

// One little kingfisher in the garden. A short loop shows where a sign leads.
// Nothing flaps at rest and the bird never crosses the lettering.
export function makeKingfisher(material){
  const bird=new THREE.Group();bird.name='Junction kingfisher';
  const bill=new THREE.CylinderGeometry(.009,.067,.247,8).scale(1,1,.81);
  const pieces=[
    plumage(),
    part(bill,'#213e52',0,.503,.409,Math.PI/2+.045),
    oval('#2078aa',0,.334,-.345,.092,.041,.205,.278),
    oval('#42c4da',0,.361,-.345,.063,.024,.21,.278)
  ];
  for(const side of [-1,1]){
    pieces.push(oval('#102737',side*.137,.566,.293,.049,.052,.049));
    pieces.push(oval('#ffffff',side*.15,.58,.328,.017,.017,.017));
    pieces.push(oval('#f78a40',side*.075,.041,.045,.047,.044,.081));
  }
  const body=new THREE.Mesh(join(pieces),material);bird.add(body);
  const wing=wingGeometry(),wings=[];
  for(const side of [-1,1]){
    const panel=new THREE.Mesh(wing,material);panel.position.set(side*.174,.392,.004);
    panel.scale.x=side;panel.rotation.order='ZXY';wings.push(panel);bird.add(panel);
  }
  bird.visible=false;
  let perch=null,launch=-10;
  function update(next,time,reduced,distanceSquared,gap){
    if(!next){
      bird.visible=false;perch=null;return;
    }
    if(next!==perch){
      perch=next;launch=-10;
      bird.rotation.order='YXZ';
    }
    const angle=next.arrow.rotation.y;
    if(reduced)launch=-10;
    else if(next.depart&&time-launch>=2.9)launch=time;
    const t=Math.max(0,Math.min(1,(time-launch)/2.9));
    const fly=t>0&&t<1;
    const arc=fly?Math.sin(Math.PI*t):0;
    // The first half travels along the bearing, then banks to the side
    // before braking into the same perch.
    const forward=-.39+4.4*arc*arc;
    const cross=1.12*arc*arc*Math.sin(t*2*Math.PI);
    bird.position.set(next.arrow.position.x+Math.sin(angle)*forward+Math.cos(angle)*cross,
      next.arrow.position.y+.137+1.12*arc+.18*arc*Math.sin(4*Math.PI*t),
      next.arrow.position.z+Math.cos(angle)*forward-Math.sin(angle)*cross);
    const turn=THREE.MathUtils.smoothstep(t,.31,.62)+THREE.MathUtils.smoothstep(t,.76,.997);
    bird.rotation.set(-.19*arc*Math.cos(t*Math.PI),angle+Math.PI*turn,.36*arc*Math.sin(t*Math.PI*2),'YXZ');
    const spread=fly?(.6+.4*Math.cos(t*Math.PI*29))*Math.min(1,arc*4)*2.42:0;
    wings[0].rotation.z=-spread;wings[1].rotation.z=spread;
    const unfurl=Math.min(1,arc*5);
    for(const wing of wings){
      wing.rotation.x=-.97*unfurl;
      wing.scale.z=1+.22*unfurl;
    }
    const size=reduced?1:(1-THREE.MathUtils.smoothstep(distanceSquared,20*20,26*26))*THREE.MathUtils.smoothstep(gap,.45,4);
    // Soften touchdown around the feet, leaving the route and perch fixed.
    const land=Math.max(0,Math.min(1,(time-launch-2.9)/.31));
    const tuck=.085*Math.sin(land*Math.PI)*(1-land);
    bird.scale.set(size*(1+tuck*.4),size*(1-tuck),size*(1+tuck*.4));
    bird.visible=size>.025;
  }
  return {bird,update};
}

// The night pose is a single folded silhouette. Curve the lids and lower the
// crown into the breast, leaving the toes in the same socket as the day bird.
function sleepingPlumage(){
  const head=plumage();
  const p=head.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=p.getZ(i);
    const nod=.46*THREE.MathUtils.smoothstep(y,.36,.53);
    p.setY(i,.405+(y-.405)*Math.cos(nod)-(z-.1)*Math.sin(nod));
    p.setZ(i,.1+(z-.1)*Math.cos(nod)+(y-.405)*Math.sin(nod));
  }
  head.computeVertexNormals();
  const pieces=[
    head,
    part(new THREE.CylinderGeometry(.009,.063,.185,8).scale(1,1,.82),
      '#16344a',0,.357,.361,Math.PI/2+.88),
    oval('#2078aa',0,.318,-.342,.093,.043,.2,.24),
    oval('#42c4da',0,.345,-.343,.065,.025,.2,.24)
  ];
  for(const side of [-1,1]){
    const lid=new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side*.083,.572,.335),
      new THREE.Vector3(side*.157,.502,.304),
      new THREE.Vector3(side*.194,.565,.234));
    pieces.push(part(new THREE.TubeGeometry(lid,6,.015,5,false),
      '#092130',0,0,0,.46).translate(0,.405*(1-Math.cos(.46))+.1*Math.sin(.46),
        .1*(1-Math.cos(.46))-.405*Math.sin(.46)));
    pieces.push(oval('#f78a40',side*.075,.041,.045,.047,.044,.081));
    const wing=wingGeometry();
    if(side<0){
      // Bake the reflection. Reversing winding keeps the outer faces lit.
      wing.scale(-1,1,1);
      const vertices=wing.attributes.position;
      for(let i=0;i<vertices.count;i+=3){
        const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
        vertices.copyAt(i,vertices,i+1);vertices.setXYZ(i+1,x,y,z);
      }
      wing.computeVertexNormals();
    }
    wing.translate(side*.174,.392,.004);pieces.push(wing);
  }
  return join(pieces).scale(1.045,.9,1);
}

// Two shared draws for the garden. No image downloads, glyph atlas, timers
// or per-frame object creation. A Z always faces the camera above its bird.
export function makeNightPerches(root,views){
  const count=views.length;
  const plumageMaterial=new THREE.MeshStandardMaterial({
    vertexColors:true,roughness:1,emissive:'#112331',emissiveIntensity:.23
  });
  const birds=new THREE.InstancedMesh(sleepingPlumage(),plumageMaterial,count);
  birds.name='Sleeping kingfishers';
  const z=new THREE.Shape();
  z.moveTo(-.36,.5);z.lineTo(.41,.5);z.lineTo(.41,.33);z.lineTo(-.19,-.31);
  z.lineTo(.32,-.31);z.quadraticCurveTo(.5,-.42,.32,-.5);z.lineTo(-.43,-.5);
  z.lineTo(-.43,-.32);z.lineTo(.16,.31);z.lineTo(-.36,.31);
  z.quadraticCurveTo(-.52,.41,-.36,.5);
  const letters=new THREE.InstancedMesh(new THREE.ShapeGeometry(z,3),
    new THREE.MeshBasicMaterial({color:'#fffdf3',transparent:true,opacity:.91,
      depthWrite:false,toneMapped:false}),count*2);
  letters.name='Kingfisher dreams';
  letters.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(birds,letters);
  const stamp=new THREE.Object3D(),right=new THREE.Vector3();
  const poses=views.map(({arrow})=>{
    stamp.rotation.copy(arrow.rotation);
    stamp.position.set(0,.137,-.39).applyQuaternion(stamp.quaternion).add(arrow.position);
    stamp.updateMatrix();
    const crown=new THREE.Vector3(0,.71,.15).applyQuaternion(stamp.quaternion).add(stamp.position);
    return {base:stamp.matrix.clone(),crown};
  });
  // The post batch already covers every junction. Keep the same conservative
  // bounds even when a hidden junction returns to view.
  const bounds=new THREE.Sphere().setFromPoints(poses.map(p=>p.crown));
  bounds.radius+=2;
  birds.boundingSphere=bounds;letters.boundingSphere=bounds;
  // Along the north bend the nearer sleeper can line up with another
  // junction. Route the breath beside the lettering in screen space.
  // Pool the five small bounds and project only the visible plaques.
  const panels=views.map(({mesh})=>{
    mesh.geometry.computeBoundingBox();
    return {box:mesh.geometry.boundingBox,rect:new THREE.Box2()};
  });
  const point=new THREE.Vector3(),ndc=new THREE.Vector2();
  function measurePanels(camera){
    for(let i=0;i<count;i++){
      const {group,mesh}=views[i],{box,rect}=panels[i];
      rect.makeEmpty();
      if(!group.visible)continue;
      for(let j=0;j<4;j++){
        point.set((j&1?box.max:box.min).x,(j&2?box.max:box.min).y,box.max.z)
          .applyQuaternion(mesh.quaternion).add(mesh.position)
          .applyQuaternion(group.quaternion).add(group.position).project(camera);
        if(point.z>=-1&&point.z<=1)rect.expandByPoint(ndc.set(point.x,point.y));
      }
    }
  }
  function clearLettering(index,camera){
    point.copy(stamp.position).applyMatrix4(camera.matrixWorldInverse);
    const unit=camera.projectionMatrix.elements[0]/(camera.isPerspectiveCamera?Math.max(.01,-point.z):1);
    const pad=.17*unit;
    const margin=pad*camera.projectionMatrix.elements[5]/camera.projectionMatrix.elements[0];
    point.applyMatrix4(camera.projectionMatrix);
    let factor=1;
    for(let i=0;i<count;i++){
      if(i===index)continue;
      const {min,max}=panels[i].rect;
      const gap=Math.max(min.y-point.y,point.y-max.y);
      if(gap>=3*margin)continue;
      const left=min.x-point.x-pad,other=max.x-point.x+pad;
      if(left>=0||other<=0)continue;
      const side=(-left<other?left:other)/unit;
      const bend=1-THREE.MathUtils.smoothstep(gap,margin,3*margin);
      // A deep overlap or change of sides dissolves into the background.
      const edge=THREE.MathUtils.smoothstep(Math.abs(left+other)/unit,0,.32);
      const reach=1-THREE.MathUtils.smoothstep(Math.abs(side),1.27,1.65);
      factor*=1-bend*(1-edge*reach);
      stamp.position.addScaledVector(right,side*bend);
      point.x+=side*bend*unit;
    }
    return factor;
  }
  let previous=-1;
  return function update(camera,time,reduced,night){
    birds.visible=letters.visible=night;
    if(!night)return;
    measurePanels(camera);
    let mask=0,n=0,k=0;
    right.setFromMatrixColumn(camera.matrixWorld,0);
    for(let i=0;i<count;i++)if(views[i].arrow.visible)mask|=1<<i;
    for(let i=0;i<count;i++){
      if(!(mask&(1<<i)))continue;
      const pose=poses[i];
      if(mask!==previous)birds.setMatrixAt(n,pose.base);
      n++;
      const amount=reduced?1:2;
      for(let j=0;j<amount;j++){
        const t=reduced?.41:(time*.35+i*.217+j*.5)%1;
        const drift=.06+.24*t+.067*Math.sin(t*2*Math.PI);
        const size=reduced?.19:(.137+.11*t)*Math.min(1,t*6,(1-t)*5);
        stamp.position.copy(pose.crown).addScaledVector(right,drift);
        stamp.position.y+=.12+.65*t;
        stamp.quaternion.copy(camera.quaternion);
        stamp.rotateZ(-.16+.27*t);
        stamp.scale.setScalar(size*clearLettering(i,camera));stamp.updateMatrix();
        letters.setMatrixAt(k++,stamp.matrix);
      }
    }
    if(mask!==previous){birds.count=n;birds.instanceMatrix.needsUpdate=true;previous=mask;}
    letters.count=k;letters.instanceMatrix.needsUpdate=true;
  };
}
