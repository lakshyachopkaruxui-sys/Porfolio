// The supplied eye atlases all line up vertically. The UVs in these GLBs
// point up, so the curved lids are two rows above the default expression.
const atlas={
  pikachu:'PikachuEyeDh_PikachuEyeDh.png',charizard:'Material_12',
  articuno:'Material_36',vaporeon:'Material_11'
};

// The two meshes without alternate expressions use their own skin colours.
// Work in bind space so the lids follow the head through the entire pose.
function fitLids(material,id,amount,compile,key){
  const painted=id==='bulbasaur';
  // One eye panel is glossy all the way to its rectangular seam. Match
  // both panels to the surrounding head, retaining the painted highlights.
  if(!painted)material.roughness=.6;
  material.customProgramCacheKey=()=>key+':lids-'+id;
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.lidAmount=amount;
    const varying=painted?'varying vec3 lidPosition;\n':'';
    if(painted)shader.vertexShader=varying+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlidPosition=position;');
    shader.fragmentShader=varying+'uniform float lidAmount;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      if(lidAmount>0.0){
        ${painted?`
          vec2 q=vec2(abs(lidPosition.x)-.405,lidPosition.y+.121)/vec2(.136,.18);
          float face=smoothstep(-.132,-.036,lidPosition.z)*(1.-smoothstep(1.11,1.42,max(abs(q.x),abs(q.y))));
          vec3 skin=diffuse*vec3(.305,.947,.658);`:`
          vec2 q=(fract(vMapUv)-vec2(.5,.54))/vec2(.25,.3);
          float face=1.-smoothstep(1.16,1.42,max(abs(q.x),abs(q.y)));
          vec3 skin=diffuse*vec3(1.,.1912,0.);`}
        float arc=q.y+.09-.235*q.x*q.x;
        float line=1.-smoothstep(.085,.16,abs(arc)+.12*pow(abs(q.x),6.));
        float lid=smoothstep(-.08,.08,abs(arc)-1.65*(1.-lidAmount)+.09);
        vec3 shut=mix(skin,vec3(.019,.012,.013),line);
        diffuseColor.rgb=mix(diffuseColor.rgb,shut,face*lid);
      }`);
  };
}

export function bindSleepEyes(model,id){
  const owned=[],amount={value:0};
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const source=mesh.material;
    if(!source?.isMeshStandardMaterial)return;
    const tiled=source.map&&source.name.split(' ')[0]===atlas[id];
    const single=id==='charmander'&&source.map&&/^Material_(50|73)$/.test(source.name);
    const painted=id==='bulbasaur'&&source.vertexColors;
    if(!tiled&&!single&&!painted)return; // Snorlax already has closed eyes.
    // The flight adapter already owns this one clone and reinstalls it on
    // every pose update. Give it a private offset without replacing it.
    const flight=tiled&&source.name==='Material_12 (Charizard orange)';
    const map=source.map,material=flight?source:source.clone(),key=source.customProgramCacheKey();
    if(tiled){
      // Independent offset, shared image source, same shader and GPU texture.
      material.map=map.clone();
      if(!flight){
        material.onBeforeCompile=source.onBeforeCompile;
        material.customProgramCacheKey=()=>key;
      }
    }else fitLids(material,id,amount,source.onBeforeCompile,key);
    mesh.material=material;
    owned.push({mesh,source,material,map,tiled});
  });
  // A longer intermediate expression on takeoff stays visible when a
  // phone draws only a few frames as the bird raises its head.
  const flyer=id==='articuno'||id==='charizard';
  const closed=flyer?.63:.59,half=flyer?.43:.47;
  let row=0;
  return {
    update(rest){
      amount.value=Math.max(0,Math.min(1,(rest-.42)/.2));
      const next=rest>=closed?2:rest>=half?1:0;
      if(row===next)return;
      row=next;
      for(const {material,map,tiled} of owned)if(tiled)material.map.offset.y=map.offset.y-.25*row;
    },
    dispose(){
      for(const {mesh,source,material,map,tiled} of owned){
        if(mesh.material===material)mesh.material=source;
        if(tiled)material.map.dispose();
        if(material===source)source.map=map;else material.dispose();
      }
      owned.length=0;
    }
  };
}
