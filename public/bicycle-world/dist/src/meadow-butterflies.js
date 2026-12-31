import * as THREE from 'three';

// Pocket meadows along the circuit. Each patch has a heading, the direction
// away from the track and the size of its little colony.
const patches=[
  [12.4,23.1,1.38,-.2,.98,2], [8.1,17.6,1.34,.28,-.96,3],
  [-19,8.7,1.62,-.12,-.99,2], [-41,15.3,1.54,-.15,-.99,3],
  [-52,-4.8,-0.12,.96,.28,2], [-23,-22.3,-1.6,.1,-1,2],
  [-28,-36.9,1.41,.03,1,3], [-44,-69,0.66,.83,-.55,2],
  [-22,-74,-2.1,.72,-.69,2], [16,-66,-1.44,-.15,-.99,3],
  [38,-38,2.26,-.76,-.65,2], [49,9,3.14,-.97,-.24,3], [28,21.7,1.34,.1,-1,2]
];
const palettes=[
  [0x482c26,0xffbf54,0xf18029,0xffdf87], // honey
  [0x163f52,0x56caf1,0x267cb6,0xb7eff7], // blue
  [0x512c37,0xff7857,0xe34246,0xffbb88] // coral
];
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// One half, viewed from above, nose toward negative Z. The two lobes
// are cut from the same wing. Each facet has its own colour, on both faces.
function classicWing(){
  const xyz=[],slots=[];
  const tri=(slot,a,b,c)=>{xyz.push(...a,...b,...c);slots.push(slot,slot,slot);};
  const pin=[.022,0,.013];
  const rim=[
    [.028,0,-.078],[.22,.014,-.262],[.478,0,-.352],
    [.589,-.013,-.298],[.579,-.02,-.142],[.485,-.02,-.041],
    [.365,-.012,.021],[.446,-.033,.132],[.385,-.05,.246],
    [.251,-.036,.289],[.128,-.014,.246],[.021,0,.091]
  ];
  const inner=rim.map(([x,y,z],i)=>{
    const f=i===2||i===3||i===4 ? .72 : i===6 ? .91 : .84;
    return [pin[0]+(x-pin[0])*f,y+.01,pin[2]+(z-pin[2])*f];
  });
  for(let i=0;i<rim.length-1;i++){
    tri(0,rim[i],rim[i+1],inner[i]);
    tri(0,inner[i],rim[i+1],inner[i+1]);
    tri([2,1,3,1,1,2,0,2,1,1,2][i],pin,inner[i],inner[i+1]);
  }
  // Small ivory eyes in the dark leading edge, inlaid on each side.
  for(const [x,y,z,r] of [[.428,.001,-.276,.032],[.514,-.007,-.201,.024]]){
    for(const side of [-1,1]){
      const h=y+side*.012;
      tri(4,[x-r,h,z],[x,h,z-r],[x+r,h,z]);
      tri(4,[x-r,h,z],[x+r,h,z],[x,h,z+r]);
    }
  }
  const head=[0,.024,-.157],tail=[0,0,.218],neck=[.036,.006,-.093];
  tri(0,head,neck,tail);
  tri(0,head,[.008,.012,-.112],[.097,.032,-.239]);
  return bakeWing(xyz,slots,palettes);
}

function bakeWing(xyz,slots,palettes){
  const colors=palettes.map(palette=>{
    const ink=[...palette,0xfff6d4].map(hex=>new THREE.Color(hex));
    const a=new Float32Array(xyz.length*2);
    for(let i=0;i<slots.length;i++){
      ink[slots[i]].toArray(a,3*i);ink[slots[i]].toArray(a,3*i+xyz.length);
    }
    return a;
  });
  return {shape:new Float32Array(xyz),colors};
}

// The same cut is used for the garden and the close-up specimen view.
// Wings are double sided. Edges, light catches and colour changes share
// vertices, so they won't flicker when a wing flips or becomes edge-on.
export function butterflyWing(style='classic'){
  if(style!=='petal'&&style!=='kite')return classicWing();
  const kite=style==='kite';
  // Body, outer fold, midtone, sunlit fold, paper, inner shadow, warm edge.
  const inks=kite?[
    [0x283852,0x40689a,0x79b7e1,0xa4d8f0,0xfff3d6,0x425c84,0xefa864],
    [0x573a36,0xce5f48,0xf69456,0xffc780,0xfff3ce,0xa84f43,0x4e8389],
    [0x3a3752,0x7464a5,0xa395cf,0xd2c1ee,0xffebcd,0x615984,0xee926f]
  ]:[
    [0x5f4032,0xba6037,0xffad47,0xffda74,0xfff2bc,0xd07539,0xf29336],
    [0x19473f,0x216663,0x4cbfa9,0x93e2c0,0xffefc4,0x2a7c79,0x3ca898],
    [0x603b40,0xbb5554,0xff9070,0xffbe91,0xffedbc,0xce6260,0xf07862]
  ];
  // Outer curve, then the fraction at which the petal folds. The notch
  // joins the forewing and hindwing. Two edges turn down at that crease.
  const rim=kite?[
    [.018,.002,-.101,1],[.158,.047,-.226,.8],[.304,.014,-.271,.7],
    [.438,.066,-.346,.93],[.618,.076,-.388,.75],[.563,-.014,-.214,.66],
    [.564,-.051,-.131,.81],[.451,.008,-.042,.76],[.306,-.034,.018,1],
    [.448,-.063,.113,.84],[.337,.005,.22,.67],[.362,.079,.494,.63],
    [.216,-.014,.303,.81],[.103,.022,.225,.75],[.016,.004,.105,1]
  ]:[
    [.019,.004,-.107,1],[.141,.017,-.270,.93],[.266,.017,-.363,.89],
    [.415,.004,-.391,.85],[.531,-.016,-.345,.79],[.589,-.038,-.239,.75],
    [.572,-.043,-.126,.79],[.477,-.033,-.036,.88],[.331,-.033,.012,1],
    [.425,-.032,.117,.89],[.410,-.04,.237,.81],[.319,-.025,.323,.82],
    [.196,-.006,.332,.86],[.082,.016,.258,.91],[.017,.009,.113,1]
  ];
  const hub=[.022,.019,.008],xyz=[],slots=[];
  const inside=rim.map(([x,y,z,f],i)=>{
    if(f===1)return rim[i];
    const h=kite?(i%2 ? .018 : -.022):.032;
    return [hub[0]+(x-hub[0])*f,y+h,hub[2]+(z-hub[2])*f];
  });
  function tri(slot,a,b,c){
    for(const p of [a,b,c]){xyz.push(p[0],p[1],p[2]);slots.push(slot);}
  }
  const faces=kite?[3,4,2,3,2,1,3,5,1,2,3,4,2,1]:[6,2,3,3,2,2,6,5,6,2,3,2,6,5];
  const edges=kite?[1,2,1,2,3,4,6,1,5,1,2,6,1,5]:[1,6,3,4,4,6,1,1,1,6,3,6,1,1];
  for(let i=0;i<faces.length;i++){
    const a=rim[i],b=rim[i+1],c=inside[i],d=inside[i+1];
    tri(faces[i],hub,c,d);
    if(a!==c)tri(edges[i],a,b,c);
    if(b!==d)tri(edges[i],c,b,d);
  }
  // The two body halves meet at the hinge through the entire wing beat.
  const head=[0,0,-.162],neck=[.042,.007,-.083],heart=[0,0,-.031];
  const abdomen=[.028,.005,.095],base=[.012,.005,-.112],elbow=[.071,.018,-.212];
  tri(0,heart,head,neck);
  tri(0,heart,neck,abdomen);
  tri(0,heart,abdomen,[0,0,.246]);
  tri(0,head,base,elbow);
  tri(0,elbow,base,[.122,.023,-.267]);
  return bakeWing(xyz,slots,inks);
}

// A single texture-free draw for the whole flock. Alternate bright four-point
// stars with little grains so the wake stays legible without drawing a ribbon.
function createGlints(parent){
  const life=1.76,sizes=[1,.3,.54,.24,.73,.37];
  const pool=Array.from({length:128},()=>({born:-Infinity,x:0,y:0,z:0,size:0,phase:0,grain:false}));
  const shape=[[0,0],[0,1],[-.235,.23],[-.86,0],[-.235,-.23],[0,-1],[.235,-.23],[.86,0],[.235,.23]];
  const geometry=new THREE.BufferGeometry(),indices=[];
  const position=new THREE.BufferAttribute(new Float32Array(pool.length*9*3),3).setUsage(THREE.DynamicDrawUsage);
  const color=new THREE.BufferAttribute(new Float32Array(pool.length*9*4),4).setUsage(THREE.DynamicDrawUsage);
  const gold=new THREE.Color(0xffdb81),centre=new THREE.Color(0xfffee4);
  for(let i=0;i<pool.length*9;i+=9){
    for(let j=0;j<9;j++){
      (j?gold:centre).toArray(color.array,(i+j)*4);
      if(j)indices.push(i,i+j,i+j%8+1);
    }
  }
  geometry.setAttribute('position',position);geometry.setAttribute('color',color);geometry.setIndex(indices);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false});
  const sparks=new THREE.Mesh(geometry,material);
  sparks.name='Butterfly glints';sparks.visible=false;sparks.frustumCulled=false;sparks.raycast=()=>{};
  parent.add(sparks);
  const right=new THREE.Vector3(),up=new THREE.Vector3();
  let next=0;
  function emit(b,now,scale,flying,camera,x,y,z,dt){
    const p=pool[next];next=(next+1)%pool.length;
    // Project a short offset behind the last *actual* flight segment.
    // Ease it to zero at reversals instead of flipping the tail abruptly.
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    const dx=b.lastX-x,dy=b.lastY-y,dz=b.lastZ-z;
    const side=dx*right.x+dy*right.y+dz*right.z;
    const rise=dx*up.x+dy*up.y+dz*up.z;
    const norm=Math.hypot(side,rise,.38*dt);
    const a=scale*(.25*side/norm+.075*Math.sin(b.phase+now*5.6));
    const h=scale*(.13*rise/norm-.245);
    const mark=sizes[b.glintIndex];
    b.glintIndex=(b.glintIndex+1)%sizes.length;
    p.born=now;p.x=b.lastX+a*right.x+h*up.x;
    p.y=Math.max(.18,b.lastY+a*right.y+h*up.y);p.z=b.lastZ+a*right.z+h*up.z;
    p.phase=b.phase+now*5.6;
    p.size=scale*mark*(flying?.226:.19);p.grain=mark<.4;
  }
  function draw(now,camera){
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    let n=0;
    for(const p of pool){
      const age=(now-p.born)/life;
      if(age>=1)continue;
      // Stagger the catches of light. Old grains sink and lose their edges
      // in world space, even when the perspective changes during a flight.
      const fade=1-smooth((age-.21)/.79);
      const pulse=.87+.13*Math.cos(age*19+p.phase);
      const shine=(.53+.47*smooth(age/.066))*pulse;
      const radius=p.size*(.34+.66*fade)*shine;
      const drift=age*.14;
      const x=p.x+drift*Math.sin(p.phase+age*3.6);
      const y=Math.max(.12,p.y-age*(.24+.16*age));
      const z=p.z+drift*Math.cos(p.phase+age*2.7);
      const alpha=fade*shine;
      for(let j=0;j<9;j++){
        const r=p.grain&&j%2===0?radius*2:radius;
        const dx=shape[j][0]*r,dy=shape[j][1]*r;
        position.setXYZ(n,x+dx*right.x+dy*up.x,y+dx*right.y+dy*up.y,z+dx*right.z+dy*up.z);
        color.setW(n++,alpha*(j?.88:1));
      }
    }
    sparks.visible=n>0;
    geometry.setDrawRange(0,n/9*24);
    if(n){
      position.clearUpdateRanges();position.addUpdateRange(0,n*3);position.needsUpdate=true;
      color.clearUpdateRanges();color.addUpdateRange(0,n*4);color.needsUpdate=true;
    }
  }
  function clear(){
    if(!sparks.visible)return;
    sparks.visible=false;
    for(const p of pool)p.born=-Infinity;
    geometry.setDrawRange(0,0);
  }
  return {emit,draw,clear,dispose(){parent.remove(sparks);geometry.dispose();material.dispose();}};
}

export function createMeadowButterflies(scene,style='classic'){
  const {shape,colors}=butterflyWing(style),flies=[];
  let k=0;
  for(const [x,z,bearing,ox,oz,count] of patches){
    for(let j=0;j<count;j++,k++){
      const along=[.58,-.78,1.46][j],across=[-.26,.42,2.13][j];
      flies.push({
        x:x+oz*along+ox*across,z:z-ox*along+oz*across,
        ox,oz,bearing,phase:k*2.4,colour:k%3,size:[1,.85,.78][j],
        lift:[2.62,3.26,2.03][j],drift:[1.14,.71,1.51][j],sweep:[.7,-.87,1.17][j],
        height:[1.03,2.06,.79][j],trigger:[6.9,6.55,6.21][j]**2,
        age:0,armed:true,lastX:0,lastY:0,lastZ:0,sampled:-1,nextGlint:0,glintIndex:k%3
      });
    }
  }
  // One draw. Only the nearby pairs are written, no per-frame allocations.
  const stride=shape.length*2;
  const positions=new Float32Array(flies.length*stride),tints=new Float32Array(positions.length);
  const colourSlots=new Int8Array(flies.length).fill(-1);
  const geometry=new THREE.BufferGeometry();
  const position=new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage);
  const color=new THREE.BufferAttribute(tints,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',position);geometry.setAttribute('color',color);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Meadow butterflies';mesh.raycast=()=>{};mesh.frustumCulled=false;
  mesh.visible=false;scene.add(mesh);
  let elapsed=0,active=0,launches=0,frame=0,glints=null;
  let rest=0,guest=null,blend=0,hold=0,cooldown=0;
  function release(){hold=0;cooldown=14;rest=0;}
  function update(rider,dt,hidden=false,bell=null,night=false,camera=null){
    frame++;
    const sparkle=night&&!hidden&&camera;
    if(!sparkle)glints?.clear();
    if(!bell||hidden){
      rest=blend=hold=0;guest=null;
    }else{
      const stopped=Math.abs(rider.speed)<.05;
      rest=stopped?rest+dt:0;
      cooldown=Math.max(0,cooldown-dt);
      if(stopped&&!guest&&!cooldown&&rest>3.6){
        let best=121;
        for(const b of flies){
          const d=(rider.x-b.x)**2+(rider.z-b.z)**2;
          if(d<best&&!b.age){best=d;guest=b;}
        }
        if(guest)hold=6.2;
      }
      if(guest){
        if(!stopped||hold>0&&(hold-=dt)<=0)release();
        blend=Math.min(1,Math.max(0,blend+dt*(hold>0?.49:stopped?-.66:-1.8)));
        if(!blend)guest=null;
      }
    }
    active=0;
    if(hidden){
      if(mesh.visible)for(const b of flies){b.age=0;b.armed=true;}
      mesh.visible=false;return;
    }
    elapsed+=dt;
    let cursor=0,slot=0,dirty=false;
    const moving=Math.abs(rider.speed)>.35;
    for(const b of flies){
      const dx=rider.x-b.x,dz=rider.z-b.z,d2=dx*dx+dz*dz;
      if(b.age>0){
        b.age+=dt;
        if(b.age>=4.45)b.age=0;
      }else if(!b.armed){
        if(d2>121)b.armed=true;
      }else if(moving&&d2<b.trigger){
        b.armed=false;b.age=dt||.001;launches++;
      }
      if(d2>1024)continue;
      if(b.age>0)active++;
      const a=b.age;
      const rise=smooth(a/.87)*(1-smooth((a-1.37)/3.08));
      const drift=smooth(a/1.51)*(1-smooth((a-2.1)/2.35));
      const t=elapsed+b.phase;
      const across=drift*(b.drift+.32*Math.sin(t*4));
      const along=drift*(b.sweep+.56*Math.sin(t*3.2));
      let x=b.x+Math.sin(t*1.7)*.33+b.ox*across+b.oz*along;
      let z=b.z+Math.cos(t*1.26)*.26+b.oz*across-b.ox*along;
      let y=b.height+.17*Math.sin(t*3.64)+rise*(b.lift+.18*Math.cos(t*8.1));
      const yaw=b.bearing+.69*Math.sin(t*1.9)+drift*.89*Math.sin(3.2*t);
      let scale=b.size*(1-smooth((d2-529)/495));

      // A brief faster beat on takeoff. Returning to the hover phase exactly
      // keeps the wing tips continuous as the butterfly settles.
      let flap=.46+.64*Math.sin(t*(17.6+1.5*b.size)+Math.PI*6*smooth(a/1.46));
      const pitch=.41+.19*Math.sin(2.7*t)+.2*rise,sp=Math.sin(pitch),cp=Math.cos(pitch);
      let bank=.26*Math.sin(t*2.8);
      if(b===guest){
        const w=smooth(blend),arc=Math.sin(w*Math.PI);
        x+=(bell.x-x)*w+arc*.63*Math.cos(t*2);
        z+=(bell.z-z)*w+arc*.35*Math.sin(t*3);
        y+=(bell.y+.037-y)*w+arc*(.82+.12*Math.sin(t*6));
        scale+=(.32-scale)*w;
        flap+=(.87+.22*Math.sin(3.3*t)-flap)*smooth((blend-.81)/.19);
        bank*=1-w;
      }
      // Measure the body's path rather than its wing beat or the camera.
      // Preserve slow hovering trails, but stop emitting while perched.
      if(sparkle&&dt>0&&d2<256&&b.sampled===frame-1&&elapsed>=b.nextGlint&&!(b===guest&&blend===1)){
        const step=(x-b.lastX)**2+(y-b.lastY)**2+(z-b.lastZ)**2;
        if(step>(.065*dt)**2&&step<(16*dt)**2){
          const flying=step>(1.1*dt)**2;
          glints??=createGlints(mesh);
          glints.emit(b,elapsed,scale,flying,camera,x,y,z,dt);
          b.nextGlint=elapsed+(flying?.074:.139)+.009*b.colour;
        }
      }else if(!sparkle)b.nextGlint=0;
      b.lastX=x;b.lastY=y;b.lastZ=z;b.sampled=frame;
      const sy=Math.sin(yaw)*scale,cy=Math.cos(yaw)*scale;
      if(colourSlots[slot]!==b.colour){
        colourSlots[slot]=b.colour;tints.set(colors[b.colour],cursor);dirty=true;
      }
      slot++;
      for(let side=-1;side<=1;side+=2){
        const sw=Math.sin(flap+side*bank),cw=Math.cos(flap+side*bank);
        for(let i=0;i<shape.length;i+=3){
          const u=side*(shape[i]*cw-shape[i+1]*sw);
          const v=shape[i]*sw+shape[i+1]*cw;
          const w=v*sp+shape[i+2]*cp;
          positions[cursor++]=x+cy*u+sy*w;
          positions[cursor++]=y+scale*(v*cp-shape[i+2]*sp);
          positions[cursor++]=z-sy*u+cy*w;
        }
      }
    }
    if(sparkle)glints?.draw(elapsed,camera);
    mesh.visible=cursor>0;geometry.setDrawRange(0,cursor/3);
    if(cursor){
      position.clearUpdateRanges();position.addUpdateRange(0,cursor);position.needsUpdate=true;
      if(dirty)color.needsUpdate=true;
    }
  }
  return {mesh,update,release,get visiting(){return !!guest;},get landed(){return blend===1&&hold>0;},get active(){return active;},get launches(){return launches;},
    dispose(){glints?.dispose();scene.remove(mesh);geometry.dispose();material.dispose();}};
}
