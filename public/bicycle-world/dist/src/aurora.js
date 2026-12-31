import * as THREE from 'three';

// A strip around the horizon. Its rays follow the orientation of the camera,
// so a bend in the path reveals a new part of the same sky. At the far plane
// the depth buffer keeps every puff, branch and roof in front of the lights.
export function createAurora(){
  const material=new THREE.ShaderMaterial({
    name:'Night garden • northern lights',transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    uniforms:{twilight:{value:0},drift:{value:0}},
    vertexShader:`
      uniform float drift;
      varying vec2 sky;
      varying vec4 fold;
      void main(){
        float a=(uv.x-.5)*6.28318530718;
        float h=mix(-.055,.65,uv.y);
        float t=drift*.12;
        sky=vec2(a,h);
        // Integer harmonics meet exactly at the back of the cylinder.
        float wind=sin(3.*a+t*.48);
        float turn=sin(7.*a+.8*wind-t*.43);
        float frill=sin(16.*a+turn*.85+t);
        fold=vec4(.023+.022*turn+.011*wind+.008*frill,
          .068+.029*sin(5.*a-t*.36+1.)+.011*cos(13.*a+wind+t*.5),
          .77+.17*cos(9.*a+turn+t)+.06*frill,wind);
        vec3 ray=vec3(-sin(a),h,-cos(a));
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`
      uniform float twilight;
      uniform float drift;
      varying vec2 sky;
      varying vec4 fold;
      float silk(float d,float height){
        float edge=smoothstep(-.009,.005,d);
        return edge*exp(-max(d,0.)/height)+.16*exp(-abs(d)*55.);
      }
      void main(){
        float a=sky.x,h=sky.y,t=drift*.12;
        float x=a-.22*h+.045*fold.w;
        float rib=sin(95.*x+t)+.65*sin(221.*x-t*.75)+.42*cos(384.*x+t);
        float d=h-fold.x-.0015*rib;
        float farGlow=silk(h-fold.y,.049);
        float nearGlow=silk(d,.041)*fold.z;
        float rays=.9+.12*rib;
        vec3 base=mix(vec3(.126,.231,.357),vec3(.051,.092,.235),smoothstep(-.036,.162,h));
        vec3 violet=vec3(.245,.164,.44)*farGlow;
        vec3 mint=mix(vec3(.153,.596,.362),vec3(.04,.334,.475),smoothstep(.0,.058,d));
        vec3 colour=base+violet+mint*nearGlow*rays;
        // A handful of small points between the folds. Fixed in world space.
        vec2 grid=vec2((a/6.28318530718+.5)*104.,h*16.);
        vec2 cell=floor(grid);
        vec3 r=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
        r+=dot(r,r.yzx+33.33);
        vec2 seed=fract((r.xx+r.yz)*r.zy);
        float dist=length(fract(grid)-.18-seed*.64);
        float star=1.-smoothstep(.0,.037+.014*seed.x,dist);
        colour+=vec3(.89,.96,1.)*star*step(.57,seed.y)*smoothstep(.003,.065,h)*(.75+.21*sin(drift*1.7+seed.x*36.));
        gl_FragColor=vec4(colour,twilight*smoothstep(-.048,-.014,h));
      }`
  });
  const veil=new THREE.Mesh(new THREE.PlaneGeometry(1,1,256,1),material);
  veil.name='Night garden • aurora';veil.frustumCulled=false;veil.renderOrder=-1000;
  veil.raycast=()=>{};
  return veil;
}
