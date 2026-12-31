import * as THREE from 'three';
import {DIRECTION_BOARDS} from './wayfinding-config.js';

import {panelGeometry,paintJunction,inkTexture,signTexture,inkBeforeDraw} from './garden-signs.js';
import {makeKingfisher,makeNightPerches,vaneGeometry} from './garden-perch.js';

const TEXTURE_HEIGHT=232,BOARD_HEIGHT=1.84;
const BOARD_CENTER_Y=1.51+BOARD_HEIGHT/2;
const lengths={about:6.05,projects:4.95,work:5.11,music:5.96,cloud:6.24};
const POINTER_Y=BOARD_CENTER_Y+BOARD_HEIGHT/2+.495;

/** Static park signs: small local textures and one instanced post batch. */
export function createWayfinding(scene){
  // Let the timber guide mark the entrance. Keep junction signs along
  // the circuit, without a competing second board in the opening composition.
  const boards=DIRECTION_BOARDS.filter(board=>board.id!=='arrival');
  const root=new THREE.Group();root.name='Garden direction boards';scene.add(root);
  const postGeometry=new THREE.CylinderGeometry(.145,.19,1.61,8);
  const postMaterial=new THREE.MeshStandardMaterial({color:'#845134',roughness:1});
  const posts=new THREE.InstancedMesh(postGeometry,postMaterial,boards.length);
  posts.castShadow=true;root.add(posts);
  const dummy=new THREE.Object3D();
  const views=[],targets=[];
  // Point with the bike or the mouse. A sustained glance at a single
  // distant sign borrows the existing ride readout, never a floating label.
  let hover=null,tracking=null,since=0,reading=null;
  const screen=new THREE.Vector3();
  function accent(mesh){
    const item=views.find(v=>v.mesh===mesh);
    if(item)item.play=true;
  }
  const forward=new THREE.Vector3();
  const hiddenPost=new THREE.Matrix4().makeScale(0,0,0);
  const arrowGeometry=vaneGeometry();
  const painted=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91});
  const guide=makeKingfisher(painted);
  root.add(guide.bird);
  let disposed=false,nightPerches=null;
  for(const [index,board] of boards.entries()){
    const group=new THREE.Group();group.position.set(board.x,0,board.z);
    group.rotation.y=Math.atan2(12,17.5);root.add(group);
    // A centred socket meets the underside. It never crosses the turning plaque.
    dummy.position.set(board.x,.785,board.z);dummy.updateMatrix();posts.setMatrixAt(index,dummy.matrix);
    const width=lengths[board.target]??6.24;
    const plank=panelGeometry(width,BOARD_HEIGHT,.18,.13);
    const canvas=document.createElement('canvas');canvas.width=Math.round(TEXTURE_HEIGHT*width/BOARD_HEIGHT);canvas.height=TEXTURE_HEIGHT;
    const texture=signTexture(canvas,ctx=>paintJunction(ctx,board));
    const distant=document.createElement('canvas');
    distant.height=164;distant.width=Math.round(distant.height*width/BOARD_HEIGHT);
    const road=signTexture(distant,ctx=>paintJunction(ctx,board,true));
    const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
    const mesh=new THREE.Mesh(plank,material);
    if(globalThis.portfolioTouchGarden)mesh.onBeforeRender=inkBeforeDraw;
    mesh.castShadow=true;
    mesh.name=`Junction pointer: ${board.label}`;mesh.position.set(0,BOARD_CENTER_Y,0);group.add(mesh);
    // The plaque can turn to face the rider. Its pointer keeps the
    // same world bearing in both camera views and on either side of the sign.
    const arrow=new THREE.Group();arrow.name=`Direction arrow: ${board.label}`;
    arrow.position.set(board.x,POINTER_Y,board.z);
    arrow.rotation.y=Math.atan2(board.pointerTarget.x-board.x,board.pointerTarget.z-board.z);
    arrow.add(new THREE.Mesh(arrowGeometry,painted));root.add(arrow);
    mesh.userData.stop=board.target;
    mesh.userData.itinerary=board.label+'  ·  '+(board.nextLabel?'Next: '+board.nextLabel:'Last stop');
    const raycast=mesh.raycast;
    // The vane and the planks are one target. Ignore both when the
    // chase camera hides this post, even if the ray crosses the arrow.
    mesh.userData.routeTip='Ride to '+board.label+'. '+(board.nextLabel?'Next: '+board.nextLabel+'.':'Last stop.');
    mesh.raycast=function(ray,hits){
      if(!group.visible)return;
      raycast.call(this,ray,hits);
      const before=hits.length;
      arrow.children[0].raycast(ray,hits);
      for(let i=before;i<hits.length;i++)hits[i].object=this;
    };
    targets.push(mesh);
    views.push({group,mesh,arrow,index,board,texture,road,far:false,detail:null,post:dummy.matrix.clone(),near:false,play:false,depart:false,started:-2});
  }
  posts.computeBoundingSphere();
  return {root,targets,accent,
    get ahead(){return reading?.mesh.userData.itinerary||'';},
    hover(item){
      const next=targets.includes(item)?item:null;
      if(next!==hover&&next)accent(next);
      hover=next;
    },
    update(camera,{follow=false,time=0,reduced=false,rider=null,night=false}={}){
    if(disposed)return;
    camera.getWorldDirection(forward);
    const screenScale=BOARD_HEIGHT*.5*(globalThis.innerHeight||768)*camera.projectionMatrix.elements[5];
    const vertical=Math.sqrt(Math.max(0,1-forward.y**2));
    let closest=null,limit=26*26,second=Infinity;
    let candidate=null,best=Infinity;
    const bearing=rider?.heading,canRead=Number.isFinite(bearing)&&rider.speed>.1;
    const alongX=canRead?-Math.sin(bearing):0,alongZ=canRead?-Math.cos(bearing):0;
    for(const view of views){
      // Exclude signs that pass between the chase camera and the bicycle.
      // Swap the matching post in the same instance buffer, never the map.
      const p=view.group.position,eye=camera.position;
      const depth=(p.x-eye.x)*forward.x+(BOARD_CENTER_Y-eye.y)*forward.y+(p.z-eye.z)*forward.z;
      const visible=!follow||depth>=8.25;
      if(view.group.visible!==visible){
        view.group.visible=view.arrow.visible=visible;
        posts.setMatrixAt(view.index,visible?view.post:hiddenPost);
        posts.instanceMatrix.needsUpdate=true;
      }
      if(visible){
        // Reserve a band between switches so a coasting camera cannot
        // alternate faces. No canvas redraws during a ride.
        const px=screenScale*vertical/(camera.isPerspectiveCamera?Math.max(1,depth):1);
        view.far=px<(view.far?61:49);
        const reading=hover===view.mesh&&!reduced&&!view.far;
        if(reading&&!view.detail){
          const canvas=document.createElement('canvas');
          canvas.width=view.texture.image.width;canvas.height=TEXTURE_HEIGHT;
          view.detail=inkTexture(canvas,c=>paintJunction(c,view.board,false,true));
        }
        view.mesh.material.map=view.far?view.road:reading?view.detail:view.texture;
      }
      const d2=rider?(rider.x-p.x)**2+(rider.z-p.z)**2:Infinity;
      // Use both the heading and projected position. Ignore boards behind
      // the bike, near the edges or offscreen even when the camera swings.
      if(canRead&&visible&&view.far&&d2>16&&d2<48*48){
        const dx=p.x-rider.x,dz=p.z-rider.z;
        const along=dx*alongX+dz*alongZ,across=Math.abs(dx*alongZ-dz*alongX);
        if(along>0&&across<Math.min(10,3+.2*along)){
          screen.set(p.x,BOARD_CENTER_Y,p.z).project(camera);
          if(Math.abs(screen.x)<(tracking===view ? .56 : .44)&&Math.abs(screen.y)<.76&&Math.abs(screen.z)<1){
            const score=along+2*across-(tracking===view?4:0);
            if(score<best){best=score;candidate=view;}
          }
        }
      }
      if(d2>20*20)view.near=false;
      if(d2<limit){second=limit;closest=view;limit=d2}
      else if(d2<second)second=d2;
      const justArrived=visible&&d2<12*12&&!view.near;
      if(justArrived)view.near=true;
      view.depart=visible&&!reduced&&(justArrived||view.play);
      if(view.play||justArrived)view.started=time;
      view.play=false;
      if(reduced||!visible)view.started=-2;
      const u=(time-view.started)/.65;
      view.mesh.rotation.z=u>=0&&u<1?-.035*Math.sin(u*3*Math.PI)*(1-u)**2:0;
      view.group.rotation.y=follow?Math.atan2(camera.position.x-view.group.position.x,camera.position.z-view.group.position.z):Math.atan2(12,17.5);
    }
    if(candidate!==tracking||time<since){tracking=candidate;since=time;reading=null;}
    if(tracking&&time-since>.32)reading=tracking;
    // Let a bird recede before its neighbour takes over, even when two
    // signs share a stretch of road around the north bend.
    const gap=Math.sqrt(second)-Math.sqrt(limit);
    if(night&&!nightPerches)nightPerches=makeNightPerches(root,views);
    nightPerches?.(camera,time,reduced,night);
    guide.update(!night&&closest?.group.visible?closest:null,time,reduced,limit,gap);
  },dispose(){
    if(disposed)return;disposed=true;
    const geometries=new Set(),materials=new Set(),textures=new Set();
    for(const v of views){textures.add(v.texture);textures.add(v.road);if(v.detail)textures.add(v.detail);}
    root.traverse(object=>{if(object.isInstancedMesh)object.dispose();if(object.geometry)geometries.add(object.geometry);for(const material of Array.isArray(object.material)?object.material:[object.material])if(material){materials.add(material);if(material.map)textures.add(material.map);}});
    root.removeFromParent();for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();for(const texture of textures)texture.dispose();
  }};
}
