import * as THREE from 'three';
import {GARDEN_PALETTE} from './garden-palette.js';

const lawn=new THREE.Color(GARDEN_PALETTE.ground);
const shade=lawn.clone().multiplyScalar(.41);
const humus=[0x624936,0x76553a,0x6f523c,0x534634].map(n=>new THREE.Color(n));
const green=[0x204934,0x2c653e,0x3c8048,0x568f47,0x76a749,0x95b950].map(n=>new THREE.Color(n));

// Return unindexed, ground-relative triangles. Width and depth are radii.
// One opaque surface fades into the lawn without an alpha layer or decal.
export function vergeBase(width=1.18,depth=.69,seed=0){
  const points=[],phase=seed*2.39996;
  const vertex=(p,color)=>points.push({x:p[0],y:p[1],z:p[2],color,flex:0});
  function tri(a,b,c,first,second=first,third=first){
    vertex(a,first);vertex(b,second);vertex(c,third);
  }
  const n=15,edge=[],inside=[],outside=[];
  const height=Math.min(1,depth/.69);
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n;
    const r=.925+.068*Math.sin(3*a+phase)+.045*Math.cos(5*a-phase);
    const x=width*r*Math.cos(a),z=depth*r*Math.sin(a);
    outside.push([x*1.27,.012,z*1.29]);
    edge.push([x*.84,.015,z*.83]);
    inside.push([x*.67,.032+.019*Math.cos(a*3+phase),z*.67]);
  }
  const center=[0,.077*height,0];
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    // The shadow has a green edge and a dark heart under the foliage.
    tri(outside[i],edge[i],outside[j],lawn,shade,lawn);
    tri(edge[i],edge[j],outside[j],shade,shade,lawn);
    tri(edge[i],inside[i],edge[j],shade,humus[i%4],shade);
    tri(inside[i],inside[j],edge[j],humus[i%4],humus[j%4],shade);
    tri(center,inside[j],inside[i],humus[3],humus[j%4],humus[i%4]);
  }
  // Overlapping fans of cupped leaves. The tallest sit behind the stems;
  // two shorter sprays spill over the soil towards the rider.
  const crowns=[[-.47,-.08,.82],[.42,-.22,.88],[.04,-.27,1],[-.18,.31,.65],[.44,.25,.58]];
  for(const [k,[cx,cz,h]] of crowns.entries()){
    const base=[(cx+.058*Math.sin(phase+k))*width,.025,(cz+.06*Math.cos(phase+k))*depth];
    for(let i=0;i<6;i++){
      const a=phase+k*1.71+i*Math.PI/3,length=.42+.06*Math.sin(a*3+k);
      const rise=height*h*(.27+.095*Math.cos(a*2+k));
      function leaf(r,s,y){
        return [base[0]+width*(Math.cos(a)*length*r-Math.sin(a)*s),y,
          base[2]+depth*(Math.sin(a)*length*1.32*r+Math.cos(a)*s*1.42)];
      }
      const fold=leaf(.48,0,rise*1.08+.038),tip=leaf(1,0,rise*(k>=3&&i%2===0?.36:1));
      const light=3+(i+k)%3;
      for(const side of [-1,1]){
        const shoulder=leaf(.62,side*.143,rise*.70);
        const tone=side<0?1:2;
        tri(base,shoulder,fold,green[0],green[tone],green[light]);
        tri(fold,shoulder,tip,green[light],green[tone],green[light-1]);
      }
    }
  }
  return points;
}

// Warm centres and a little transmitted light in the petals after dusk.
// Restrict it to the paint on the blossoms, leaving the soil in shadow.
export function vergeMaterial(moving=false){
  const material=new THREE.MeshStandardMaterial({
    side:THREE.DoubleSide,vertexColors:true,roughness:1,flatShading:moving
  });
  const dusk=material.userData.dusk={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.vergeDusk=dusk;
    shader.fragmentShader='uniform float vergeDusk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 petal=diffuseColor.rgb;
      float warm=smoothstep(.34,.86,petal.r);
      float gold=smoothstep(.24,.64,petal.g)*(1.-smoothstep(.12,.4,petal.b));
      outgoingLight+=vergeDusk*warm*(petal*vec3(.14,.106,.125)+vec3(.211,.107,.021)*gold);
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=> 'garden-petal-light-v1';
  return material;
}
