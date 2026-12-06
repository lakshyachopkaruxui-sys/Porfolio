import * as THREE from 'three';
import {DIRECTION_BOARDS,BOARD_WIDTH} from './wayfinding-config.js';

const FACE='#e9eee6',INK='#243f37';
const TEXTURE_WIDTH=768,TEXTURE_HEIGHT=212,CORNER_RADIUS=18;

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

function paintBoard(ctx,board,following){
  const w=TEXTURE_WIDTH,h=TEXTURE_HEIGHT,r=CORNER_RADIUS;
  ctx.clearRect(0,0,w,h);
  // Transparent corners cut the actual plaque silhouette, not just its artwork.
  ctx.fillStyle=FACE;ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(w-r,0);
  ctx.quadraticCurveTo(w,0,w,r);ctx.lineTo(w,h-r);ctx.quadraticCurveTo(w,h,w-r,h);
  ctx.lineTo(r,h);ctx.quadraticCurveTo(0,h,0,h-r);ctx.lineTo(0,r);
  ctx.quadraticCurveTo(0,0,r,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=INK;ctx.textBaseline='middle';ctx.textAlign='left';
  // Keep the original icon origin and projected bearing aligned with the landmark.
  if(following){
    ctx.textAlign='center';ctx.font='500 25px "DM Sans", sans-serif';ctx.fillText('TO',65,63);
    ctx.textAlign='left';
  }else{
    ctx.save();ctx.translate(65,63);ctx.rotate(board.angle);ctx.beginPath();
    ctx.moveTo(30,0);ctx.lineTo(4,-24);ctx.lineTo(4,-9);ctx.lineTo(-27,-9);
    ctx.lineTo(-27,9);ctx.lineTo(4,9);ctx.lineTo(4,24);ctx.closePath();ctx.fill();ctx.restore();
  }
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
  const postOpacity=new THREE.InstancedBufferAttribute(new Float32Array(boards.length).fill(1),1);
  postGeometry.setAttribute('postOpacity',postOpacity);
  postMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float postOpacity; varying float postCoverage;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n postCoverage=postOpacity;');
    shader.fragmentShader='varying float postCoverage;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(postCoverage < 1.0 && (postCoverage <= 0.0 || fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) >= postCoverage)) discard;`);
  };
  const posts=new THREE.InstancedMesh(postGeometry,postMaterial,boards.length);
  posts.castShadow=true;root.add(posts);
  const dummy=new THREE.Object3D();
  const colliders=[];
  const views=[];
  const riderView=new THREE.Vector3(),signView=new THREE.Vector3();
  const shaftGeometry=new THREE.BoxGeometry(.18,.12,1),headGeometry=new THREE.ConeGeometry(.42,.8,3);
  let following=false,disposed=false;
  for(const [index,board] of boards.entries()){
    const group=new THREE.Group();group.position.set(board.x,0,board.z);
    group.rotation.y=Math.atan2(12,17.5);root.add(group);
    // Mount planks on the front of the post, so the post cannot cross lettering.
    dummy.position.set(board.x-.565*.25,1.85,board.z-.825*.25);dummy.updateMatrix();posts.setMatrixAt(index,dummy.matrix);
    colliders.push({x:board.x,z:board.z,radius:.2,kind:'direction-board'});
    const canvas=document.createElement('canvas');canvas.width=TEXTURE_WIDTH;canvas.height=TEXTURE_HEIGHT;
    const ctx=canvas.getContext('2d');paintBoard(ctx,board,following);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false,transparent:true,alphaTest:.01});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(BOARD_WIDTH,BOARD_WIDTH*TEXTURE_HEIGHT/TEXTURE_WIDTH),material);
    mesh.name=`Junction pointer: ${board.label}`;mesh.position.set(0,2.7,0);group.add(mesh);
    // The closer view uses a real world-bearing pointer, not an arrow baked
    // for a different projection. The readable upright plaque faces the rider.
    const arrow=new THREE.Group();arrow.position.set(board.x,3.7,board.z);
    arrow.rotation.y=Math.atan2(board.pointerTarget.x-board.x,board.pointerTarget.z-board.z);
    const arrowMaterial=new THREE.MeshStandardMaterial({color:'#fff4d7',roughness:1,transparent:true});
    const shaft=new THREE.Mesh(shaftGeometry,arrowMaterial);shaft.position.z=-.15;
    const head=new THREE.Mesh(headGeometry,arrowMaterial);head.rotation.x=Math.PI/2;head.position.z=.7;
    arrow.add(shaft,head);arrow.visible=false;root.add(arrow);
    views.push({group,mesh,ctx,texture,board,arrow,arrowMaterial,index});
  }
  // Canvas lettering does not update itself when its initially missing font loads.
  // Reuse each texture and ignore a late font completion after world teardown.
  const fonts=document.fonts;
  if(fonts?.load)Promise.all([fonts.load('600 43px "DM Sans"'),fonts.load('500 35px "DM Sans"')]).then(()=>{
    if(disposed)return;
    for(const view of views){paintBoard(view.ctx,view.board,following);view.texture.needsUpdate=true;}
  }).catch(()=>{});
  return {root,colliders,update(camera,{follow=false}={}){
    if(disposed)return;
    if(follow!==following){
      following=follow;
      for(const view of views){
        view.arrow.visible=follow;
        // The pole stays fixed. Move the facing plaque ahead of its complete
        // offset/radius envelope so an opposite-side view cannot cut letters.
        view.mesh.position.z=follow ? .45 : 0;
        paintBoard(view.ctx,view.board,following);
        view.texture.needsUpdate=true;
      }
    }
    const rider=camera.userData.riderCenter;
    if(follow&&rider)riderView.copy(rider).applyMatrix4(camera.matrixWorldInverse);
    for(const {group,mesh,arrow,arrowMaterial,index} of views){
      group.rotation.y=follow?Math.atan2(camera.position.x-group.position.x,camera.position.z-group.position.z):Math.atan2(12,17.5);
      let opacity=1,scale=1;
      if(follow&&rider){
        signView.copy(group.position);signView.y+=mesh.position.y;
        signView.applyMatrix4(camera.matrixWorldInverse);
        const depth=-signView.z;
        if(depth>camera.near&&depth<-riderView.z){
          const halfWidth=depth*camera.aspect/camera.projectionMatrix.elements[5];
          scale=THREE.MathUtils.clamp(.72*halfWidth/BOARD_WIDTH,.16,1);
          // Compare the rider and sign on the sign's depth plane. Keep the
          // board fully readable beside the road and clear it on crossing.
          const ratio=signView.z/riderView.z;
          const xGap=Math.abs(signView.x-riderView.x*ratio)-BOARD_WIDTH*scale/2;
          const yGap=Math.abs(signView.y-riderView.y*ratio)-BOARD_WIDTH*scale*TEXTURE_HEIGHT/TEXTURE_WIDTH/2;
          opacity=THREE.MathUtils.smoothstep(Math.max(xGap-1.05*ratio,yGap-1.8*ratio),-.4,.65);
        }
      }
      mesh.scale.setScalar(scale);
      mesh.material.opacity=opacity;
      mesh.visible=opacity>.015;
      arrow.visible=follow&&mesh.visible;
      arrowMaterial.opacity=opacity;
      if(Math.abs(postOpacity.getX(index)-opacity)>.002){
        postOpacity.setX(index,opacity);postOpacity.needsUpdate=true;
      }
    }
  },dispose(){
    if(disposed)return;disposed=true;
    const geometries=new Set(),materials=new Set(),textures=new Set();
    root.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const material of Array.isArray(object.material)?object.material:[object.material])if(material){materials.add(material);if(material.map)textures.add(material.map);}});
    root.removeFromParent();posts.dispose();for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();for(const texture of textures)texture.dispose();
  }};
}
