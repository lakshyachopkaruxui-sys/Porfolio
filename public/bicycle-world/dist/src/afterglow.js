import * as THREE from 'three';

const palettes={
  lantern:{rim:0xffc571,frame:0x67dbbf,lamp:0xff9145,fill:.54,wall:.38,paint:.44},
  moon:{rim:0x91deff,frame:0x84bcff,lamp:0xc7f4ff,fill:.48,wall:1.35,paint:.69},
  meadow:{rim:0x86ffcd,frame:0x4bfaca,lamp:0xffdd80,fill:.52,wall:.33,paint:1.33}
};
export const isStudy=name=>Object.hasOwn(palettes,name);

// A small soft source at the lens, with no screen-wide bloom or extra light pass.
export function lens(parent,colour,size,x,y,z){
  const data=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    data.set([255,255,255,Math.round(255*(.68*Math.exp(-9*r*r)+.32*Math.exp(-60*r*r)))],4*i);
  }
  const texture=new THREE.DataTexture(data,64,64);
  texture.magFilter=texture.minFilter=THREE.LinearFilter;texture.needsUpdate=true;
  const material=new THREE.SpriteMaterial({color:colour,map:texture,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,toneMapped:false});
  const halo=new THREE.Sprite(material);
  halo.position.set(x,y,z);halo.scale.setScalar(size);
  halo.raycast=()=>{};parent.add(halo);
  return {texture,set(t){halo.visible=t>0;material.opacity=t;},dispose(){halo.removeFromParent();material.dispose();texture.dispose();}};
}

// Only the ride receives the night treatment. The welcome shares its source
// materials, so never patch them directly or dispose their textures.
export function nightKit({group,wheels,finish},look){
  const rig=group.getObjectByName('Bicycle lean rig');
  const settings=palettes[look]||palettes.lantern;
  const lit=new Map(),originals=[];
  const level={value:0},edge={value:new THREE.Color(settings.rim)};
  finish.person.traverse(node=>{
    if(!node.isMesh)return;
    originals.push([node,node.material]);
    function highlight(base){
      if(!base?.isMeshStandardMaterial)return base;
      if(lit.has(base))return lit.get(base);
      const m=base.clone();
      m.onBeforeCompile=shader=>{
        shader.uniforms.rideNight=level;
        shader.uniforms.rideEdge=edge;
        shader.fragmentShader='uniform float rideNight; uniform vec3 rideEdge;\n'+shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float edgeLight = 1.0-abs(dot(normalize(vViewPosition),normal));
           totalEmissiveRadiance += rideNight * (diffuseColor.rgb * ${settings.fill.toFixed(2)}
              + rideEdge * (.04 + .62 * edgeLight * edgeLight) * (.35+.65*diffuseColor.rgb));`);
      };
      m.customProgramCacheKey=()=>'garden-rim-'+look;
      lit.set(base,m);return m;
    }
    node.material=Array.isArray(node.material)?node.material.map(highlight):highlight(node.material);
  });
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.052,12,8),new THREE.MeshBasicMaterial({color:0xfff2c4,toneMapped:false}));
  lamp.position.set(0,.995,.347);lamp.scale.set(1.22,.78,.86);lamp.name='Rear reflector';rig.add(lamp);
  const glow=lens(lamp,settings.lamp,look==='lantern'?.82:.64,0,0,.04);
  // One feathered, depth-tested reflection. Share the lens gradient and
  // inherit the wheelbase pitch, never the pedalling or steering motion.
  const moon=look==='moon',honey=look==='lantern';
  const bounce=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    map:glow.texture,color:honey?0xff9f42:moon?0x58baff:0x41ffba,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false
  }));
  bounce.name='Reflected bicycle light';
  bounce.rotation.x=-Math.PI/2;
  bounce.position.set(0,.043,honey?.53:.16);
  bounce.scale.set(honey?2.6:3.6,honey?3.3:5.2,1);
  bounce.raycast=()=>{};group.add(bounce);
  const dots=[];
  if(look==='meadow'){
    const geometry=new THREE.SphereGeometry(.029,7,5);
    const mat=new THREE.MeshBasicMaterial({color:0xd5ffcd,toneMapped:false});
    for(const wheel of wheels)for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3;
      const dot=new THREE.Mesh(geometry,mat);dot.position.set(0,.238*Math.sin(a),.238*Math.cos(a));
      wheel.add(dot);dots.push(dot);
    }
  }
  const paints=[[finish.frame,settings.frame,settings.paint],[finish.frameLight,settings.frame,settings.paint*.9],
    [finish.sidewall,settings.rim,settings.wall],[finish.metal,settings.rim,look==='moon'?.46:.1]]
    .map(([m,c,v])=>[m,new THREE.Color(c).multiplyScalar(v),m.emissive.clone()]);
  function set(t,airborne=false){
    bounce.visible=!airborne && t>0;
    if(t===level.value)return;
    bounce.material.opacity=t*(honey?.39:moon?.49:.46);
    level.value=t;
    for(const [m,col,day] of paints)m.emissive.copy(col).multiplyScalar(t).add(day);
    glow.set(t);
    lamp.visible=t>.02;lamp.scale.set(1.22*t,.78*t,.86*t);
    for(const d of dots)d.scale.setScalar(t);
  }
  return {set,dispose(){
    for(const [node,base] of originals)node.material=base;
    for(const m of lit.values())m.dispose();
    for(const [m,,day] of paints)m.emissive.copy(day);
    glow.dispose();
    bounce.removeFromParent();bounce.geometry.dispose();bounce.material.dispose();
    lamp.removeFromParent();lamp.geometry.dispose();lamp.material.dispose();
    if(dots.length){dots[0].geometry.dispose();dots[0].material.dispose();for(const d of dots)d.removeFromParent();}
  }};
}
