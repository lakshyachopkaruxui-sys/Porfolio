import * as THREE from 'three';

// One batch of ground reflections. Keep the falloff in alpha: interpolating
// RGB into black would lift the perimeter during conversion to display sRGB.
export function createGroundSpill(name,capacity,distanceFade=false){
  const geometry=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const material=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,opacity:0,toneMapped:false});
  material.onBeforeCompile=shader=>{
    const common='varying vec2 spillUV;\n'+(distanceFade?'varying float spillFade;\n':'');
    shader.vertexShader=common+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nspillUV=uv*2.-1.;');
    if(distanceFade)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nspillFade=1.-.72*smoothstep(12.,42.,-mvPosition.z);');
    shader.fragmentShader=common+shader.fragmentShader.replace('#include <opaque_fragment>',`
      ${distanceFade?'diffuseColor.a*=spillFade;':''}
      float r2=dot(spillUV,spillUV);
      // Hot near the source, a broad penumbra, then a flat tangent at zero.
      diffuseColor.a*=exp2(-6.5*r2)*(1.-smoothstep(.36,.94,r2));
      #include <opaque_fragment>`).replace('#include <fog_fragment>',`
      #include <fog_fragment>
      #ifdef USE_FOG
        gl_FragColor.a*=1.-fogFactor;
      #endif`);
  };
  material.customProgramCacheKey=()=>distanceFade?'soft-spill-far':'soft-spill';
  const mesh=new THREE.InstancedMesh(geometry,material,capacity);
  mesh.name=name;mesh.visible=false;mesh.raycast=()=>{};
  // The entire moving batch is only two triangles per stamp. Clip each
  // against the viewport instead of rebuilding a world bound on every hop.
  mesh.frustumCulled=false;
  const transform=new THREE.Matrix4(),tint=new THREE.Color();
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0,tint);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  let changed=false;
  return {mesh,
    stamp(index,x,y,z,radius,colorHex,brightness=1){
      transform.makeScale(radius,1,radius).setPosition(x,y,z);
      mesh.setMatrixAt(index,transform);
      mesh.setColorAt(index,tint.setHex(colorHex).multiplyScalar(brightness*brightness));
      changed=true;
    },
    show(opacity,count=capacity){
      mesh.count=count;material.opacity=opacity;mesh.visible=count>0&&opacity>0;
      if(changed&&mesh.visible){
        mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
        changed=false;
      }
    },
    dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose();}
  };
}
