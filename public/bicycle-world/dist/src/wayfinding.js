import * as THREE from 'three';
import {DIRECTION_BOARDS,BOARD_WIDTH} from './wayfinding-config.js';

const FACE='#e9eee6',INK='#243f37';
const TEXTURE_WIDTH=768,TEXTURE_HEIGHT=212,CORNER_RADIUS=18;
const BOARD_CENTER_Y=2.7,BOARD_HEIGHT=BOARD_WIDTH*TEXTURE_HEIGHT/TEXTURE_WIDTH;
const POINTER_Y=BOARD_CENTER_Y+BOARD_HEIGHT/2+1.55;
const POINTER_SCALE=.90;
const HOVER_HEIGHT=.19,HOVER_PERIOD=2.8;
const BRIDGE_RAIL_RED=new THREE.Color().setRGB(.8,.0927933,.0802075);

// The shoulders flare on every side so a rider approaching along the road
// can still read the direction in profile. Short fillets round both ends.
function createPointerGeometry(){
  const profile=new THREE.Path();
  profile.moveTo(0,-1.13);
  profile.lineTo(.15,-1.13);
  profile.quadraticCurveTo(.23,-1.13,.23,-1.04);
  profile.lineTo(.23,-.10);
  profile.quadraticCurveTo(.23,-.02,.30,-.02);
  profile.lineTo(.49,-.02);
  profile.quadraticCurveTo(.64,-.02,.57,.13);
  profile.lineTo(.14,1.05);
  profile.quadraticCurveTo(.08,1.17,0,1.17);
  return new THREE.LatheGeometry(profile.getPoints(4),8).rotateX(Math.PI/2).scale(1,.84,1);
}

function lettering(ctx,text,x,y,size,weight,maxWidth){
  // Measure the current font, including its fallback before web fonts arrive.
  // Known destination names keep their natural letter proportions when fitted.
  ctx.font=`${weight} ${size}px "DM Sans", sans-serif`;
  const width=ctx.measureText(text).width;
  if(width>maxWidth){
    size=Math.max(12,Math.floor(size*maxWidth/width));
    ctx.font=`${weight} ${size}px "DM Sans", sans-serif`;
  }
  ctx.fillText(text,x,y);
}

function paintBoard(ctx,board){
  const w=TEXTURE_WIDTH,h=TEXTURE_HEIGHT,r=CORNER_RADIUS;
  ctx.clearRect(0,0,w,h);
  // Transparent corners cut the actual plaque silhouette, not just its artwork.
  ctx.fillStyle=FACE;ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(w-r,0);
  ctx.quadraticCurveTo(w,0,w,r);ctx.lineTo(w,h-r);ctx.quadraticCurveTo(w,h,w-r,h);
  ctx.lineTo(r,h);ctx.quadraticCurveTo(0,h,0,h-r);ctx.lineTo(0,r);
  ctx.quadraticCurveTo(0,0,r,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=INK;ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='500 25px "DM Sans", sans-serif';ctx.fillText('TO',65,63);
  ctx.textAlign='left';
  lettering(ctx,board.label,120,63,43,600,w-120-36);
  const next=board.nextLabel?`Next: ${board.nextLabel}`:board.id==='arrival'?'Welcome to the garden.':'Explore at your own pace.';
  lettering(ctx,next,120,155,35,500,w-120-36);
}

/** Static park signs: small local textures and one instanced post batch. */
export function createWayfinding(scene){
  // The welcome board supplies the first-stop cue. Keep junction signs along
  // the circuit, without a competing second board in the opening composition.
  const boards=DIRECTION_BOARDS.filter(board=>board.id!=='arrival');
  const root=new THREE.Group();root.name='Garden direction boards';scene.add(root);
  const postGeometry=new THREE.CylinderGeometry(.11,.14,3.7,6);
  const postMaterial=new THREE.MeshStandardMaterial({color:'#6b7051',roughness:1});
  const posts=new THREE.InstancedMesh(postGeometry,postMaterial,boards.length);
  posts.castShadow=true;root.add(posts);
  const dummy=new THREE.Object3D();
  const views=[];
  const arrowGeometry=createPointerGeometry();
  const arrowMaterial=new THREE.MeshStandardMaterial({color:BRIDGE_RAIL_RED,emissive:BRIDGE_RAIL_RED,emissiveIntensity:.07,roughness:1,metalness:0});
  let following=false,disposed=false;
  for(const [index,board] of boards.entries()){
    const group=new THREE.Group();group.position.set(board.x,0,board.z);
    group.rotation.y=Math.atan2(12,17.5);root.add(group);
    // Mount planks on the front of the post, so the post cannot cross lettering.
    dummy.position.set(board.x-.565*.25,1.85,board.z-.825*.25);dummy.updateMatrix();posts.setMatrixAt(index,dummy.matrix);
    const canvas=document.createElement('canvas');canvas.width=TEXTURE_WIDTH;canvas.height=TEXTURE_HEIGHT;
    const ctx=canvas.getContext('2d');paintBoard(ctx,board);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false,alphaTest:.5});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(BOARD_WIDTH,BOARD_HEIGHT),material);
    mesh.name=`Junction pointer: ${board.label}`;mesh.position.set(0,BOARD_CENTER_Y,0);group.add(mesh);
    // The plaque can turn to face the rider. Its floating pointer keeps the
    // same world bearing in both camera views and on either side of the sign.
    const arrow=new THREE.Group();arrow.name=`Direction arrow: ${board.label}`;
    arrow.position.set(board.x,POINTER_Y,board.z);
    arrow.scale.setScalar(POINTER_SCALE);
    arrow.rotation.y=Math.atan2(board.pointerTarget.x-board.x,board.pointerTarget.z-board.z);
    arrow.add(new THREE.Mesh(arrowGeometry,arrowMaterial));root.add(arrow);
    views.push({group,mesh,ctx,texture,board,arrow,phase:index*2.4});
  }
  // Canvas lettering does not update itself when its initially missing font loads.
  // Reuse each texture and ignore a late font completion after world teardown.
  const fonts=document.fonts;
  if(fonts?.load)Promise.all([fonts.load('600 43px "DM Sans"'),fonts.load('500 35px "DM Sans"')]).then(()=>{
    if(disposed)return;
    for(const view of views){paintBoard(view.ctx,view.board);view.texture.needsUpdate=true;}
  }).catch(()=>{});
  return {root,update(camera,{follow=false,time=0,reduced=false}={}){
    if(disposed)return;
    if(follow!==following){
      following=follow;
      for(const view of views){
        // The pole stays fixed. Move the facing plaque ahead of its complete
        // offset/radius envelope so an opposite-side view cannot cut letters.
        view.mesh.position.z=follow ? .45 : 0;
      }
    }
    for(const view of views){
      view.group.rotation.y=follow?Math.atan2(camera.position.x-view.group.position.x,camera.position.z-view.group.position.z):Math.atan2(12,17.5);
      view.arrow.position.y=POINTER_Y+(reduced?0:HOVER_HEIGHT*Math.sin(time*2*Math.PI/HOVER_PERIOD+view.phase));
    }
  },dispose(){
    if(disposed)return;disposed=true;
    const geometries=new Set(),materials=new Set(),textures=new Set();
    root.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const material of Array.isArray(object.material)?object.material:[object.material])if(material){materials.add(material);if(material.map)textures.add(material.map);}});
    root.removeFromParent();posts.dispose();for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();for(const texture of textures)texture.dispose();
  }};
}
