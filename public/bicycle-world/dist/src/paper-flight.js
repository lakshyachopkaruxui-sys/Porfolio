import {lens} from './afterglow.js';
import * as THREE from 'three';

// The wings are lofted through airfoil sections so they catch the garden light
// even when seen edge-on. All of the coloured folds share one draw call.
export function makeGlider(){
  const points=[],colours=[];
  const cream=0xffedbd,ivory=0xfff8e0,honey=0xffbf54,coral=0xeb6642,cedar=0xa84d32,teal=0x347365;
  function tri(a,b,c,tint){
    const [r,g,bv]=new THREE.Color(tint).toArray();
    points.push(...a,...b,...c);
    colours.push(r,g,bv,r,g,bv,r,g,bv);
  }
  function connect(ring,next,paint){
    for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      const tint=Array.isArray(paint)?paint[j]:paint;
      tri(ring[j],ring[k],next[k],tint);
      tri(ring[j],next[k],next[j],tint);
    }
  }
  function cap(ring,tint){
    for(let j=1;j<ring.length-1;j++)tri(ring[0],ring[j],ring[j+1],tint);
  }
  const linen=[cream,ivory,0xffefc9,0xf3d296,0xddad68,0xe2b877,0xeec785,0xf8d496];
  const apricot=[honey,0xffc858,honey,0xf0a540,0xc47026,0xe78b35,0xffb34c,0xffcf75];
  // span, rise, leading and trailing edges, half-thickness and wing paint
  const sections=[
    [.022, .025,-.97, .42, .067,linen],
    [.21, .045,-.75, .49, .077,linen],
    [.63, .115,-.27, .635,.069,linen],
    [.70, .132,-.19, .658,.067,apricot],
    [.78, .16, -.10, .68, .062,linen],
    [.96, .221, .113,.709,.058,coral],
    [1.025,.263,.217,.705,.045,coral],
    [1.052,.298,.326,.658,.025,coral]
  ];
  for(const side of [-1,1]){
    let last;
    for(const [x,y,a,b,t,paint] of sections){
      const ring=[[0,0],[.064,.73],[.25,1],[.93,.37],[1,-.05],[.953,-.56],[.25,-.72],[.04,-.54]]
        .map(([p,k])=>[x*side,y+t*k,a+(b-a)*p]);
      if(last)connect(last,ring,paint);
      last=ring;
    }
    cap(last,0xd85632);
  }
  // Tapered keel and the small tail fin of a hand-launched glider.
  const spine=[
    [-1.08,.035,.037,.05,honey],[-1.045,.07,.08,.051,honey],[-.94,.135,.139,.045,coral],
    [-.8,.156,.164,.04,coral],[-.7,.16,.175,.032,honey],[-.39,.157,.181,.023,cream],
    [.14,.132,.132,.016,cream],[.44,.095,.102,.028,cream],[.77,.06,.07,.074,teal],
    [.823,.036,.046,.086,honey]
  ];
  let prev;
  for(const [z,w,h,rise,paint] of spine){
    const ring=Array.from({length:10},(_,j)=>[w*Math.sin(j*Math.PI/5),rise+h*Math.cos(j*Math.PI/5),z]);
    if(prev)connect(prev,ring,paint);else cap(ring,coral);
    prev=ring;
  }
  cap(prev,cedar);
  const fin=[[.18,.105],[.53,.42],[.64,.449],[.73,.409],[.8,.131],[.712,.053],[.39,.061]];
  const walls=side=>fin.map(([z,y])=>[side*(.041-y*.041),y,z]);
  const left=walls(-1),right=walls(1);
  connect(left,right,[honey,honey,0xff974f,cedar,cedar,cedar,coral]);
  for(const wall of [left,right])cap(wall,coral);
  const shape=new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  shape.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  shape.computeVertexNormals();
  shape.computeBoundingSphere();
  const glider=new THREE.Mesh(shape,new THREE.MeshStandardMaterial({
    vertexColors:true,flatShading:true,roughness:.92,metalness:0,
    emissive:0x40200d,emissiveIntensity:.35,side:THREE.DoubleSide
  }));
  glider.name='Garden glider';
  glider.castShadow=true;
  return glider;
}

export function createPaperFlight(scene,ground,host){
  const paper=makeGlider();
  const count=13,trail=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffedba}),count);
  trail.frustumCulled=false;
  const marks=Array.from({length:count},()=>new THREE.Vector3()),matrix=new THREE.Matrix4();
  const start=new THREE.Vector3(),target=new THREE.Vector3();
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>x*x*(3-2*x);
  let route,age=0,last=0,yaw=0,head=0,bank=0,marksUsed=0,wave=-2;
  paper.visible=trail.visible=false;
  scene.add(paper,trail);
  function stop(){
    if(!paper.visible)return;
    paper.visible=trail.visible=false;
    route=null;
    host.removeAttribute('data-flight');
  }
  function toss(rider,guide){
    if(guide&&route===guide&&paper.visible){
      // Ring again on a ride and the glider answers with a wing waggle.
      if(age-wave>1.2)wave=age;
      return;
    }
    const redirect=guide&&paper.visible&&route;
    route=guide;
    head=rider.heading;
    if(redirect)start.copy(paper.position);
    else{
      yaw=head;
      const x=rider.x+.98*Math.cos(head)-.46*Math.sin(head);
      const z=rider.z-.98*Math.sin(head)-.46*Math.cos(head);
      start.set(x,ground(x,z)+2.12,z);
      bank=0;
    }
    paper.position.copy(start);
    for(const v of marks)v.copy(start);
    paper.visible=trail.visible=true;
    paper.scale.setScalar(redirect ? .84 : .08);
    marksUsed=trail.count=0;
    age=0;wave=-2;last=performance.now();
    host.dataset.flight=guide?'route':'free';
  }
  let tips,level=0;
  const dayInk=paper.material.emissive.clone().multiplyScalar(.35);
  const nightInk=new THREE.Color(0xffc47c).multiplyScalar(.53);
  function update(guide,blocked,night=0){
    if(!paper.visible)return;
    if(blocked||(route&&route!==guide))return stop();
    const now=performance.now(),dt=Math.min(.105,Math.max(0,(now-last)/1000));
    last=now;age+=dt;
    const launch=smooth(clamp(age/.93));
    const fade=smooth(clamp(route?route.remaining/2.45:(4.3-age)/.94));
    if(fade<=0)return stop();
    if(level!==night){
      if(!tips&&night>0)tips=[-1,1].map(side=>lens(paper,0xff9f46,.82,side*1.018,.30,.53));
      paper.material.emissive.copy(dayInk).lerp(nightInk,night);
      paper.material.emissiveIntensity=1;
      trail.material.color.setRGB(1,.85+.09*night,.49+.13*night);
      if(!night)trail.material.color.set(0xffedba);
      level=night;
    }
    if(tips)for(const tip of tips)tip.set(night*fade);
    const answer=clamp((age-wave)/1.25),arc=Math.sin(Math.PI*answer);
    let x,z,heading,lift,side;
    if(route){
      const gap=Math.min(5.95*launch,route.remaining*.85);
      const at=route.lookAhead(gap),next=route.lookAhead(gap+1.45);
      if(!at||!next)return stop();
      heading=Math.hypot(at.x-next.x,at.z-next.z)>.01?Math.atan2(at.x-next.x,at.z-next.z):yaw;
      side=(1.09*Math.sin(1.66*age+.97)+.29)*fade;
      x=at.x+side*Math.cos(heading);
      z=at.z-side*Math.sin(heading);
      lift=4.33+.33*Math.sin(2.32*age-.45)+arc*.77;
    }else{
      const run=age*4.85;
      side=2.12*Math.sin(1.86*age);
      heading=head-Math.atan2(3.94*Math.cos(1.86*age),4.85);
      x=start.x+side*Math.cos(head)-run*Math.sin(head);
      z=start.z-side*Math.sin(head)-run*Math.cos(head);
      lift=3.94+.58*Math.sin(2.52*age-.5)+age*.3;
    }
    target.set(x,ground(x,z)+lift,z);
    target.lerp(start,1-smooth(clamp(age/.53)));
    paper.position.lerp(target,1-Math.exp(-17*dt));
    const turn=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    yaw+=turn*(1-Math.exp(-9*dt));
    bank+=(THREE.MathUtils.clamp(turn*1.5+side*.27,-.71,.71)-bank)*(1-Math.exp(-6*dt));
    const wiggle=.59*arc*Math.sin(answer*4*Math.PI);
    paper.rotation.set(.11+.22*(1-launch)+.09*Math.cos(2.3*age),yaw,bank+wiggle,'YXZ');
    const scale=.87*fade;
    paper.scale.setScalar(THREE.MathUtils.lerp(paper.scale.x,scale,1-Math.exp(-7.6*dt)));
    if(paper.position.distanceToSquared(marks[0])>.068){
      marks.unshift(marks.pop().copy(paper.position));
      marksUsed=Math.min(count,marksUsed+1);
    }
    trail.count=marksUsed;
    for(let i=0;i<trail.count;i++){
      const r=.059*fade*(1-i/count);
      trail.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(marks[i]));
    }
    trail.instanceMatrix.needsUpdate=true;
  }
  return {toss,update,stop,dispose(){
    stop();
    if(tips)for(const tip of tips)tip.dispose();
    scene.remove(paper,trail);
    for(const item of [paper,trail]){item.geometry.dispose();item.material.dispose();}
    trail.dispose();
  }};
}
