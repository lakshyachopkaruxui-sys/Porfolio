import {paintDoor,signTexture,inkBeforeDraw,panelGeometry} from './garden-signs.js';
import * as THREE from 'three';
import {WORLD_BOUNDS,PATHS,BRIDGES,RIVER,STOPS,START,ARRIVAL_SIGN,STOP_SIGNS,STRUCTURE_COLLIDERS,terrainHeight} from './layout.js';
import {createLandmarks} from './landmarks.js';
import {createStudioDisplays} from './studio-displays.js';
import {createBridgeDecks} from './bridge-decks.js';
import {GARDEN_PALETTE} from './garden-palette.js';
import {createWayfinding} from './wayfinding.js';

/** Shared route foundation plus the current architectural silhouette layer. */
export function createWorld(scene,{landmarkFactory=createLandmarks,fallbackCrossing=true}={}){
  const colors={...GARDEN_PALETTE,edge:'#e9e7d9',structure:'#987858',ink:'#29433e',paper:'#fffaf0',accent:'#b57659'};
  const materials=new Map();
  const material=color=>{if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:1}));return materials.get(color);};
  const boxGeometry=new THREE.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,color){const mesh=new THREE.Mesh(boxGeometry,material(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
  function disc(x,z,r,color,y=.04){const mesh=new THREE.Mesh(new THREE.CircleGeometry(r,64),material(color));mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.receiveShadow=true;scene.add(mesh);return mesh;}
  function label(id,x,y,z,width=6,height=.9){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024*height/width);
    const texture=signTexture(canvas,ctx=>paintDoor(ctx,id),['400 64px "Mochiy Pop P One"']);
    const mesh=new THREE.Mesh(panelGeometry(width,height,.024,.002),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));mesh.position.set(x,y,z);mesh.rotation.y=.6;scene.add(mesh);return mesh;
  }
  // Each surface shares its material, shading and depth order across
  // the same section. Start a new index strip at every path boundary.
  function trailSurface(paths,color,edge){
    const count=paths.reduce((n,path)=>n+path.points.length,0);
    const positions=new Float32Array(count*6);
    const indices=new Uint16Array((count-paths.length)*6);
    const y=edge ? .012 : .022;
    let v=0,t=0;
    for(const path of paths){
      const points=path.points,width=path.width+(edge ? .8 : 0);
      for(let i=0;i<points.length;i++){
        const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
        const length=Math.hypot(b.x-a.x,b.z-a.z)||1;
        const nx=-(b.z-a.z)/length*width/2,nz=(b.x-a.x)/length*width/2;
        const k=v/3;
        positions[v++]=p.x+nx;positions[v++]=y;positions[v++]=p.z+nz;
        positions[v++]=p.x-nx;positions[v++]=y;positions[v++]=p.z-nz;
        if(i+1===points.length)continue;
        indices[t++]=k;indices[t++]=k+1;indices[t++]=k+2;
        indices[t++]=k+1;indices[t++]=k+3;indices[t++]=k+2;
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    geometry.setIndex(new THREE.BufferAttribute(indices,1));
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}));
    mesh.receiveShadow=true;
    mesh.renderOrder=edge?2:1;
    scene.add(mesh);
  }
  const b=WORLD_BOUNDS,worldWidth=b.maxX-b.minX,worldDepth=b.maxZ-b.minZ,centerX=(b.minX+b.maxX)/2,centerZ=(b.minZ+b.maxZ)/2;
  const ground=box(centerX,-.18,centerZ,worldWidth,.3,worldDepth,colors.ground);ground.castShadow=false;ground.renderOrder=3;
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(500,500),material(colors.outer));outer.rotation.x=-Math.PI/2;outer.position.y=-.37;outer.renderOrder=4;scene.add(outer);
  for(const x of[b.minX,b.maxX])box(x,.1,(b.minZ+b.maxZ)/2,.35,.25,b.maxZ-b.minZ,colors.edge);
  for(const z of[b.minZ,b.maxZ])box(centerX,.1,z,worldWidth,.25,.35,colors.edge);
  // River Hop replaces the circuit and its border to fit the approach.
  // Batch only the five fixed paths. Keep the circuit independently editable.
  for(const section of [PATHS.slice(0,1),PATHS.slice(1)]){
    trailSurface(section,GARDEN_PALETTE.edge,true);
    trailSurface(section,colors.path,false);
  }
  // A standalone world still draws its own crossings. Full Play waits for
  // the supplied river and bridge assets before the first garden frame.
  const riverSurface=fallbackCrossing?box(centerX,-.055,(RIVER.minZ+RIVER.maxZ)/2,worldWidth,.1,RIVER.maxZ-RIVER.minZ,colors.water):null;
  if(riverSurface)riverSurface.castShadow=false;
  // Open water meets the lawns directly; no bank strip cuts through imported decks.
  function raisedSurface(x,startZ,endZ,width,color){
    const vertices=[],indices=[],columns=24,rows=60;
    for(let row=0;row<=rows;row++)for(let column=0;column<=columns;column++){const px=x-width/2+width*column/columns,pz=startZ+(endZ-startZ)*row/rows;vertices.push(px,terrainHeight(pz,px)+.025,pz);}
    for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){const a=row*(columns+1)+column,b=a+1,c=a+columns+1,d=c+1;indices.push(a,c,b,b,c,d);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,material(color));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
  }
  const bridgeSurfaces=[];
  if(fallbackCrossing)for(const bridge of BRIDGES)bridgeSurfaces.push(raisedSurface(bridge.x,bridge.minZ,bridge.maxZ,bridge.width,'#d4c7ae'));
  // The continuous sand surface reads as a garden path; navigation supplies its own route cue.
  // One welcome board owns arrival. A second "ARRIVAL" plaque only repeats it.
  disc(START.x,START.z,5.2,colors.path);
  const doorSigns=[];
  for(const [id,stop]of Object.entries(STOPS)){
    disc(stop.focus.x,stop.focus.z,stop.size,colors.court);
    const ring=new THREE.Mesh(new THREE.RingGeometry(stop.size-.1,stop.size,64),new THREE.MeshBasicMaterial({color:'#acb5a3',side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(stop.focus.x,.047,stop.focus.z);scene.add(ring);
    const sign=STOP_SIGNS[id];const board=label(id,sign.x,sign.y,sign.z,sign.width,sign.height??.75);
    if(globalThis.portfolioTouchGarden)board.onBeforeRender=inkBeforeDraw;
    board.userData.stop=id;doorSigns.push(board);
    board.name='Garden entrance: '+id;board.rotation.y=sign.yaw??0;
    if(id==='projects'&&!sign.attached)box(sign.x,.45,sign.z,.18,.9,.18,colors.structure);
  }
  const landmarks=landmarkFactory(scene,colors);
  const bridgeDecks=fallbackCrossing?createBridgeDecks(scene,colors):null;
  const studioDisplays=createStudioDisplays(landmarks.studioRoots,colors);
  const wayfinding=createWayfinding(scene);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.25,.34,40),new THREE.MeshBasicMaterial({color:'#365e4f',side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
  let routeLine=null;
  function setRoute(points){if(routeLine){scene.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null;}if(!points?.length)return;const linePoints=[];for(let i=0;i<points.length;i++){const a=points[Math.max(0,i-1)],b=points[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));for(let j=i?1:0;j<=steps;j++){const t=j/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;linePoints.push(new THREE.Vector3(x,terrainHeight(z,x)+.10,z));}}routeLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePoints),new THREE.LineDashedMaterial({color:GARDEN_PALETTE.route,dashSize:.7,gapSize:.45,transparent:true,opacity:.95}));routeLine.computeLineDistances();scene.add(routeLine);}
  return {ground,riverSurface,ring,landmarks,doorSigns,studioDisplays,bridgeDecks,bridgeSurfaces,wayfinding,colliders:STRUCTURE_COLLIDERS.filter(c=>c.x!==ARRIVAL_SIGN.x||c.z!==ARRIVAL_SIGN.z),setRoute,update(time,reduced,dt=.016){studioDisplays.update(dt,reduced);}};
}
