import * as THREE from 'three';
import {destinationName} from './destination-names.js';
import {STOP_SIGNS} from './layout.js';

// Each miniature has the same quiet palette and a silhouette that survives
// mipmapping. Paint once on the board itself, with no extra scene objects.
function miniature(c,id,x,y,size,awake=false){
  c.save();c.translate(x-size/2,y-size/2);c.scale(size/100,size/100);
  const pine='#2b5650',leaf='#6c9474',teal='#488580',moss='#a7bb82',sun='#eab962',clay='#ca674b',milk='#fff9e7',wood='#956041',shade='#304e4d';
  function shape(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
  }
  function oval(color,a,b,rx,ry=rx){
    c.fillStyle=color;c.beginPath();c.ellipse(a,b,rx,ry,0,0,2*Math.PI);c.fill();
  }
  function block(color,a,b,w,h,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(a,b,w,h,r);c.fill();
  }
  function fir(a,b,h){
    block(wood,a-h*.034,b-h*.46,h*.068,h*.46);
    shape(leaf,a,b-h,a-h*.27,b-h*.21,a+h*.27,b-h*.21);
    shape(pine,a,b-h,a-h*.05,b-h*.21,a+h*.27,b-h*.21);
  }
  oval('#31473223',50,87,43,5);
  switch(id){
    case 'about':
      oval(sun,68,awake?14:24,15);fir(83,86,48);
      shape('#dfbc87',14,42,41,26,68,42,68,84,14,84);
      shape(milk,18,44,41,24,64,44,64,84,18,84);
      shape(clay,4,49,41,13,78,49,66,49,41,26,16,49);
      shape('#a64c35',41,13,78,49,66,49,41,26);
      block(awake?sun:pine,32,54,18,30,4);oval(sun,41,41,5);oval(leaf,14,78,10);
      break;
    case 'projects':
      if(awake)c.translate(0,-6);
      block(wood,33,13,34,28,7);block('#eddab7',40,20,20,18,3);
      block('#8f4f39',8,32,84,52,9);block('#cb724d',8,28,84,48,8);
      block('#edac63',8,28,84,24,7);block(awake?milk:pine,44,46,12,16,3);block(milk,47,48,6,5,1);
      break;
    case 'work':
      oval(shade,41,53,35);oval(teal,41,53,26);oval(pine,41,53,22);
      oval('#edab69',41,53,14);oval(milk,41,53,4);
      if(awake){c.translate(3,-7);oval(sun,18,21,6);}
      shape(clay,64,59,64,15,94,7,94,24,73,29,73,60);oval(clay,61,60,12,9);
      break;
    case 'music':
      shape(pine,36,16,64,16,64,43,89,78,82,87,18,87,11,78,36,43);
      shape('#e5efdf',43,18,57,18,57,44,81,80,19,80,43,44);
      shape(teal,34,57,66,57,81,80,19,80);
      block(leaf,30,12,40,10,4);oval(milk,43,69,5);oval('#b7d4b7',54,51,5);
      oval(sun,76,awake?23:35,7);oval(sun,86,awake?7:19,4);
      if(awake){oval(teal,25,33,6);oval(teal,16,15,4);}
      break;
    case 'cloud':
      block(clay,16,21,19,12,3);block(pine,35,14,36,24,6);
      block(shade,4,28,92,55,9);block(teal,4,28,92,19,6);
      oval(milk,51,56,24);oval(pine,51,56,18);oval('#72b0b2',51,56,11);oval(milk,56,51,awake?10:4);
      if(awake)shape(sun,83,1,87,12,98,16,87,20,83,31,79,20,68,16,79,12);
      block(sun,78,34,11,7,2);
      break;
    case 'hop':
      oval(sun,65,24,14);
      for(const [a,b,t] of [[4,55,0],[19,41,0],[36,35,0],[51,38,0]])oval(pine,a+4,b,4);
      shape(clay,56,41,87,54,63,62,67,54);
      for(const y of [68,82]){
        c.strokeStyle=teal;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(5,y);
        for(let i=0;i<3;i++)c.bezierCurveTo(15+30*i,y-14,25+30*i,y+14,35+30*i,y);c.stroke();
      }break;
    case 'garden':
      oval(sun,52,32,21);
      shape(moss,1,78,30,40,54,67,76,46,99,78);
      shape(leaf,0,76,31,64,60,72,80,57,100,76,91,85,8,85);
      fir(21,82,52);fir(77,81,63);fir(91,84,35);
      shape(milk,37,85,54,76,43,67,56,64,49,68,62,76,55,85);
      break;
  }
  c.restore();
}
function type(c,label,x,y,size,maxWidth,weight,color,align='left',family='DM Sans'){
  const font=n=>weight+' '+n+'px "'+family+'",system-ui,sans-serif';
  c.font=font(size);c.textAlign=align;c.textBaseline='alphabetic';
  const natural=c.measureText(label).width;
  if(natural>maxWidth)c.font=font(size*maxWidth/natural);
  const sample=c.measureText('H');
  c.fillStyle=color;c.fillText(label,x,y+sample.actualBoundingBoxAscent/2);
}

// The narrow endgrain is shared with the trailhead posts. Keep the face
// nearly neutral so even a row of signs leaves the river in the foreground.
function face(c){
  const {width:w,height:h}=c.canvas;
  const ink='#25473e',muted='#425c52';
  c.fillStyle='#8b624a';c.fillRect(0,0,w,h);
  c.fillStyle='#f7f4db';c.fillRect(0,.024*h,w,.932*h);
  c.fillStyle='#e3eadc';c.fillRect(0,.060*h,w,.885*h);
  return {w,h,ink,muted};
}
// Centre the illustration with its title so the onward destination gets
// the whole second line. Both viewing distances share the same layout.
export function paintJunction(c,board,far=false,awake=false){
  const {w,h}=face(c);
  const icon=(far ? .427 : .47)*h,gap=.072*h;
  const title=(far ? .39 : .374)*h,usable=w-.26*h;
  c.font='700 '+title+'px "DM Sans",system-ui,sans-serif';
  const natural=c.measureText(board.label).width;
  const line=Math.min(usable-icon-gap,natural);
  const start=(w-line-icon-gap)/2;
  miniature(c,board.target,start+icon/2,.302*h,icon,awake);
  type(c,board.label,start+icon+gap,.302*h,title,line,700,'#112e28');
  const next=board.nextLabel?'Next: '+board.nextLabel:'Last stop';
  // Follow the fitted title size, even on longer names. At road distance
  // the extra weight keeps fine strokes visible as the texture shrinks.
  const fittedTitle=natural ? title*line/natural : title;
  const subtitle=fittedTitle*(far ? .74 : .72);
  type(c,next,w/2,.691*h,subtitle,usable,far?600:500,far?'#213e37':'#325347','center');
}
export function paintDoor(c,id){
  const s=STOP_SIGNS[id],w=c.canvas.width,h=c.canvas.height;
  const label=id==='cloud'?destinationName(id):s.text;
  // Original landmark nameplate with the existing building-specific settings.
  c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#29433e';
  let size=Math.min(s.fontSize??58,h*(s.fontScale??.55));
  const font=n=>'400 '+n+'px "Mochiy Pop P One",sans-serif';
  c.font=font(size);const width=c.measureText(label).width;
  if(width>w*.918)c.font=font(size*w*.918/width);
  c.textAlign='center';c.textBaseline='middle';c.fillText(label,w/2,h/2);
}
export function paintHop(c){
  const {w,h,ink}=face(c);
  miniature(c,'hop',.56*h,.465*h,.665*h);
  type(c,'River Hop',1.07*h,.49*h,h*.367,w-1.36*h,600,ink);
}
export function paintGuide(c){
  const {width:w,height:h}=c.canvas;c.fillStyle='#faf4e4';c.fillRect(0,0,w,h);
  miniature(c,'garden',w/2,h*.238,h*.382);
  type(c,'Lakshya’s Garden',w/2,h*.57,h*.135,w*.84,600,'#24463d','center');
  type(c,'First stop: Meet Lakshya',w/2,h*.78,h*.092,w*.82,500,'#465e53','center');
}
// A slim timber edge gives the sign a solid profile. The back uses its own
// outward UVs so directions stay readable on either bank. One draw per sign.
export function panelGeometry(width,height,depth,cut){
  const x=width/2,y=height/2,z=depth/2;
  const outline=[[-x+cut,-y],[x-cut,-y],[x,-y+cut],[x,y-cut],[x-cut,y],[-x+cut,y],[-x,y-cut],[-x,-y+cut]];
  const positions=[],uvs=[],indices=[];
  for(const sign of [1,-1]){
    const base=positions.length/3;
    for(const [u,v] of outline){positions.push(u*sign,v,z*sign);uvs.push(.5+u/width,.5+v/height);}
    for(let i=1;i<7;i++)indices.push(base,base+i,base+i+1);
  }
  for(let i=0;i<outline.length;i++){
    const base=positions.length/3;
    for(const point of [outline[i],outline[(i+1)%8]])for(const side of [-1,1]){
      positions.push(...point,z*side);uvs.push(.005,.005);
    }
    indices.push(base,base+2,base+1,base+2,base+3,base+1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
// A junction has two complete faces, but a camera can only see one.
// Keep each canvas at the original size and paint the requested face
// immediately before its first GPU upload. Off-camera faces allocate no
// 2D context and do not trigger font work during the welcome.
const unpainted=new WeakMap();
export function prepareInk(texture){
  const render=unpainted.get(texture);
  if(render){render();texture.needsUpdate=true;unpainted.delete(texture);}
}
export function inkBeforeDraw(_renderer,_scene,_camera,_geometry,material){
  prepareInk(material.map);
}
export function signTexture(canvas,paint,names){
  return inkTexture(canvas,paint,names,globalThis.portfolioTouchGarden===true);
}
export function inkTexture(canvas,paint,names=['700 46px "DM Sans"','600 42px "DM Sans"','500 40px "DM Sans"'],lazy=false){
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  if(lazy){
    unpainted.set(texture,()=>paintInk(canvas,paint,names,texture));
    texture.addEventListener('dispose',()=>unpainted.delete(texture));
  }else paintInk(canvas,paint,names,texture);
  return texture;
}
function paintInk(canvas,paint,names,texture){
  const ctx=canvas.getContext('2d');
  paint(ctx);
  const fonts=canvas.ownerDocument?.fonts;
  if(fonts?.load&&names.some(name=>!fonts.check?.(name))){
    let live=true;
    texture.addEventListener('dispose',()=>{live=false});
    Promise.all(names.map(name=>fonts.load(name))).then(()=>{
      if(live){paint(ctx);texture.needsUpdate=true;}
    }).catch(()=>{});
  }
  return texture;
}
