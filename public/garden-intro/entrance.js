const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const V=window.view={mode:0,mx:0,my:0,arc:0,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches};
let W,H,D,small,S,X,Y,u,v=0,t0=0,clickAt=-9000,seed,goal={},hover={},dots=[],trail=[],last=0;
const valley=$('#valley'),air=$('#air'),c=valley.getContext('2d'),fg=air.getContext('2d', {willReadFrequently:true});
const pal=[
['#86d1ee','#ffefd3','#fff7df','#9cc5c0','#679e92','#31776c','#59b2ae','#93c885','#c1d978','#59984e','#ffdf99','#275943','#f9ffe6','#ffcc50'],
['#eb8b75','#ffd593','#ffe7b7','#e19b81','#b8726a','#745766','#f8a66c','#ba8959','#eeb951','#b0613e','#ffdf99','#764149','#fff5da','#f98338'],
['#08112f','#3d6392','#173364','#285078','#123652','#072c43','#166895','#27626c','#327575','#103e48','#517d89','#0b2833','#9affef','#fddb7c']];
let P;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function fill(a,col){a.fillStyle=col;a.fill()}
function oval(a,x,y,rx,ry,col,rot=0){a.beginPath();a.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,Math.PI*2);fill(a,col)}
function poly(a,pts,col){a.beginPath();for(let i=0;i<pts.length;i+=2)a.lineTo(pts[i],pts[i+1]);a.closePath();fill(a,col)}
function line(a,pts,col,width=1){a.beginPath();for(let i=0;i<pts.length;i+=2)a.lineTo(pts[i],pts[i+1]);a.lineCap='round';a.lineJoin='round';a.strokeStyle=col;a.lineWidth=width;a.stroke()}
function glow(a,x,y,r,col){let g=a.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(a,x,y,r,r,g)}
function grad(a,y,end,...cols){let g=a.createLinearGradient(0,y,0,end);cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));return g}
function pine(x,y,h,q,detail=false){
 c.save();c.translate(x,y);c.scale(h,h);
 c.fillStyle=P[11];c.fillRect(-.038,-.7,.076,.7);
 for(let j=0;j<3;j++){let k=.24-j*.046,b=-.18-j*.195;
 poly(c,[-k,b,0,b-.45,k,b,.05,b+.06],q);
 if(detail){poly(c,[0,b-.45,k,b,.05,b+.06],'#06173133');poly(c,[-k,b,0,b-.45,-.068,b-.06],'#fff3a82d')}}
 c.restore()
}
function cloud(x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha=.46;
 c.beginPath();c.moveTo(-1,.02);c.quadraticCurveTo(-.91,-.14,-.63,-.105);c.bezierCurveTo(-.6,-.3,-.43,-.32,-.33,-.26);c.bezierCurveTo(-.15,-.72,.4,-.55,.45,-.22);c.bezierCurveTo(.6,-.25,.74,-.16,.79,-.09);c.quadraticCurveTo(1,-.1,1.12,0);fill(c,P[12]);oval(c,-.4,.085,.8,.014,P[12]);oval(c,.77,.095,.17,.009,P[12]);c.restore()
}
function daisy(a,x,y,r,col){
 line(a,[x,y,x+r*.3,y-r*2.8],P[11],Math.max(.7,r*.18));oval(a,x-r*.34,y-r*.88,r*.73,r*.24,P[11],.62);oval(a,x+r*.61,y-r*1.4,r*.69,r*.22,P[9],-.6);
 x+=r*.3;y-=r*2.8;for(let k=0;k<6;k++){let b=k*Math.PI/3;oval(a,x+Math.cos(b)*r*.59,y+Math.sin(b)*r*.54,r*.55,r*.36,col,b)}oval(a,x,y,r*.44,r*.4,'#ffaf29')
}
function landscape(){
 seed=2026;P=pal[V.mode];let night=V.mode===2,w=W,h=H,hor=small?.677:.52;
 c.fillStyle=grad(c,0,h*hor,P[0],P[1]);c.fillRect(0,0,w,h);
 let sx=w*(small?.81:V.mode===1?.57:.855),sy=h*(small?.423:V.mode===1?.346:.237),sr=Math.min(w,h)*(small?.084:V.mode===1?.093:.057);
 if(night){
 for(let i=0;i<200;i++)oval(c,rand()*w,rand()*h*hor,rand()*1.4,.93,'#f8fafccb');
 c.save();c.globalCompositeOperation='screen';
 for(let n=0;n<2;n++)for(let i=0;i<w;i+=2){
 const f=i/w,j=h*(.32+.086*Math.sin(f*9+n*2)+.044*Math.sin(f*14+n)+.07*n);
 c.fillStyle=grad(c,j-h*.36,j,'#18cccd00',n?'#9279fa18':'#44e0bf39',n?'#6e80fc55':'#3ef0bf75','#61fae800');c.fillRect(i,j-h*.36,2,h*.36)}
 c.restore()
 }
 glow(c,sx,sy,sr*3.5,night?'#89e8ff85':'#fff8cafd');oval(c,sx,sy,sr,sr,night?'#fffbd7':'#fffcec');
 if(night)for(let i=0;i<7;i++)oval(c,sx+(rand()-.5)*sr,sy+(rand()-.5)*sr,sr*.12,sr*.10,'#f0d78841')
 if(!night)for(let [x,y,z] of [[.11,.21,.082],[.36,.32,.09],[.63,.23,.052],[.9,.34,.11],[.51,.39,.06],[.01,.43,.12]])cloud(x*w,h*(y+(small?.13:0)),w*z);
 for(let j=0;j<3;j++){
 let pts=[-2,h],n=17+j*5;
 for(let i=0;i<=n;i++){let x=i*w/n,y=h*(hor-.086+.045*j+.04*Math.sin(i*.99+j*1.4)-rand()*.075+.015*j);
 pts.push(x,y)}
 pts.push(w,h);poly(c,pts,P[j+3]);
 for(let k=2;k<pts.length-4;k+=2){let [x,y,b,d]=pts.slice(k,k+4);
 if(y<d)poly(c,[x,y,b,d,x+(b-x)*.45,d+.057*h],night?'#0d224438':'#fff8e52f');
 if(j===2)for(let q=0;q<13;q++)pine(x+(b-x)*q/13,y+(d-y)*q/13+1,(.009+rand()*.027)*h,P[5])}
 }
 let level=h*hor;
 c.fillStyle=grad(c,level,h,P[6],P[7]);c.fillRect(0,level,w,h-level);
 for(let i=0;i<180;i++){let y=level+rand()*h*.22,x=rand()*w;oval(c,x,y,rand()*w*.023,rand()*1.45,Math.abs(x-sx)<sr*.7?'#fff5bbbf':'#e0fff548')}
 function bank(x){return h*(hor+.113+.034*Math.cos(7*x+.5)+.016*Math.sin(14*x))}
 for(let [a,b] of [[-.05,.46],[.8,1.15]]){
 let y=level+h*.061;poly(c,[a*w,y,b*w,y,b*w-h*.12,y-.012*h,a*w,y-.08*h],P[5]);
 for(let i=0;i<43;i++)pine((a+(b-a)*rand())*w,y-.008*h,rand()*h*.115+.016*h,P[5],true)}
 const bankPts=[0,h];for(let i=0;i<=54;i++)bankPts.push(w*i/54,bank(i/54));bankPts.push(w,h);poly(c,bankPts,grad(c,level,h,P[7],P[8],P[9]));
 // Broad facets catch the light on the slope.
 for(let i=0;i<45;i++){let x=w*rand(),y=bank(x/w)+h*.015+rand()*.38*h;poly(c,[x,y,x+rand()*h*.26,y+h*.038,x-.16*h,y+h*.028],i%2?'#f2faaf13':'#12311609')}
 for(let i=0;i<180;i++){let x=w*rand(),y=bank(x/w)+h*.02+rand()*.36*h;oval(c,x,y,rand()*10+2,1.5,'#fffdb22b')}
 // Curved trail from the water to the bicycle.
 c.beginPath();c.moveTo(W*.63,bank(.63));c.bezierCurveTo(X-.7*S,Y-.42*S,X+1.14*S,Y-.18*S,X-.55*S,H+12);
 c.lineTo(X+.57*S,H+12);c.bezierCurveTo(X+1.20*S,Y-.27*S,X-.62*S,Y-.43*S,W*.663,bank(.663));fill(c,P[10]);
 for(let [a,b,f] of [[.025,.15,.51],[.06,.09,.28],[.98,.084,.53],[.895,.038,.29],[1.025,.18,.7],[.47,.016,.21],[.512,.021,.137],[.85,.011,.14]]){
 let y=bank(a)+b*h;oval(c,a*w,y,f*h*.31,h*.013,'#12363933');pine(a*w,y,h*f*(small?.57:1),P[11],true)}
 // Soft paper light under the copy.
 c.save();c.translate(w*(small?.35:.125),h*(small?.17:.46));c.scale(w*(small?1.55:.55),h*(small?.36:.79));
 let g=c.createRadialGradient(0,0,.02,0,0,1),tone=night?'#0d213d':V.mode?'#ffe6c5':'#fff9e6';
 g.addColorStop(0,tone);g.addColorStop(.42,tone+'fa');g.addColorStop(.67,tone+'ce');g.addColorStop(1,tone+'00');c.fillStyle=g;c.fillRect(-2,-2,4,4);c.restore()
 if(!small&&!night){for(let i=0;i<4;i++){let x=(.41+.03*i)*w,y=(.195+.026*Math.sin(i*1.51))*h;line(c,[x-8,y-4,x-3,y-3,x,y,x+3,y-4,x+8,y-6],P[11],2)}}
 for(let i=0;i<36;i++){
 let f=rand(),x=w*(i%2?.96-f*.095:.435+f*.06),y=bank(x/w)+(.015+rand()*.105)*h;
 daisy(c,x,y,1+rand()*3,night?'#a3fcfe':['#fff7ca','#ff9670','#ffd54a'][i%3])}
 // Contact shadows under the two wheels and boots.
 for(let [x,z,r] of [[0,0,.28],[-.73,.28,.46],[-.97,.46,.18],[-.49,.10,.14],[.69,-.43,.11],[-.69,-.43,.11]]){
 let a=X+x*S,b=Y+z*S*.185;
 oval(c,a,b,r*S,S*.034,'#193e3d41');oval(c,a-.11*S,b+.017*S,r*S*1.3,.046*S,'#1727141b',-.1)}
 for(let i=0;i<88;i++){let x=(i%2?rand()**2:1-rand()**2)*.22*w+(i%2?0:.78*w),y=h*(.917+rand()*.118),r=S*(.012+rand()*.048);
 oval(c,x,y,r*1.3,r*.38,i%2?P[5]:P[11],(rand()-.5)*2);
 if(i%4===1)daisy(c,x,y,r*.67,night?'#a5eeff':['#fff5ca','#ffbf40','#ff8b53'][i%3])}
}
const date=()=>performance.now();
let pendingValley=false;
function paintValley(){
 if(!pendingValley)return;
 landscape();pendingValley=false;
}
window.paintValley=paintValley;
function resize(defer=false){
 W=V.w=$('main').clientWidth;H=V.h=$('main').clientHeight;small=W<=H||(W<=760&&H>510);
 X=V.x=W*(small?.59:.719);Y=V.y=H*(small?.86:.832);
 S=V.scale=small?Math.min(H*.211,W*.47):Math.min(H*.313,W*.203);
 const root=document.documentElement.style;root.setProperty("--scale",S+"px");root.setProperty("--x",X+"px");root.setProperty("--y",Y+"px");
 D=Math.min(devicePixelRatio,2,Math.sqrt(3600000/(W*H)));
 for(let surface of [valley,air]){surface.width=W*D;surface.height=H*D;surface.getContext('2d').setTransform(D,0,0,D,0,0)}
 pendingValley=true;
 if(!defer)paintValley();
 trail=[];dots=[];clickAt=-9000
}
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(x,y,t)=>x+(y-x)*t;
function sparkle(x,y,r,col){
 const a=fg;
 a.beginPath();a.moveTo(x,y-r);a.quadraticCurveTo(x,y,x+r*.7,y);a.quadraticCurveTo(x,y,x,y+r);a.quadraticCurveTo(x,y,x-r*.7,y);a.quadraticCurveTo(x,y,x,y-r);fill(a,col)
}
function insect(x,y,size,t,b){
 fg.save();fg.translate(x,y);fg.rotate(.32*Math.sin(t*2)+.22);fg.scale(size,size);
 let wing=.28+.72*Math.abs(Math.sin(t*9.6));
 for(let i of [-1,1]){
 fg.save();fg.scale(i*wing,1);
 let hue=b?'#ffb42d':'#ff874a',ink='#402e34';
 for(let [x,y,r,l,a] of [[.58,-.52,.72,.40,-.7],[.43,.24,.47,.38,.65]]){
 oval(fg,x,y,r,l,ink,a);oval(fg,x*.87,y*.89,r*.8,l*.78,hue,a);oval(fg,x*.69,y*.93,r*.42,l*.5,'#fff1a9',a)}
 oval(fg,.9,-.98,.066,.06,'white');oval(fg,1.11,-.81,.065,.05,'white');
 fg.restore()}
 oval(fg,0,-.03,.089,.57,'#3a2724');fg.restore()
}
function flight(t){
 const q=V.mode,age=(date()-clickAt)/1000;
 let x=W*(small?.28:.56), y=H*(small?.59:.325);
 let k=V.reduce?0:clamp((t0+1700-date())/1700);
 let a=x+.05*S*Math.cos(t*2),b=y+.055*S*Math.sin(t*2.7);
 if(q===0){a+=k*W*.54;b+=k*(H*.34*Math.sin(k*5)-H*.1);if(!V.reduce){insect(X+S*(.51+.14*Math.cos(t)),Y-S*(.47+.16*Math.sin(t*1.6)),8,t+.7,false);insect(X-S*(1+.1*Math.sin(t)),Y-S*(.86+.1*Math.sin(t*2)),7,t+2,true)}}
 if(q===1){a+=W*(.1*Math.sin(t*.84)-k*.6);b+=H*.063*Math.sin(t*1.68)+k*H*.13}
 if(q===2){
 if(!V.reduce){
 let f=(t+.12)%8;
 if(f<1.25){
 const p=f/1.25,ax=W*(.98-.62*p),ay=H*((small?.26:.03)+.21*p);
 fg.save();fg.globalAlpha=Math.sin(p*Math.PI);
 let tail=fg.createLinearGradient(ax,ay,ax+.15*W,ay-.05*H);tail.addColorStop(0,'#fffde2');tail.addColorStop(1,'#bffcff00');
 line(fg,[ax,ay,ax+.15*W,ay-.05*H],tail,2);sparkle(ax,ay,6,'#fffde2');fg.restore()
 }
 }

 for(let i=0;i<34;i++){let p=(i*77.38%17)/17,l=i*7.25,r=(1.5+Math.cos(l+t*1.4))*(i%4===0?1:.51),cx=(small?.02:.41)*W+(small?.98:.58)*W*p+16*Math.sin(l+t*.7),cy=H*(.64+.33*((i*57)%53)/53)+12*Math.sin(l+t*.5);
 glow(fg,cx,cy,r*6,'#bbff8e9a');oval(fg,cx,cy,r,r,'#fffdaf')}
 if(dots.length){line(fg,dots.flatMap(p=>[p.x,p.y]),'#fffddcb5',1.45);
 for(let d of dots){glow(fg,d.x,d.y,17,'#ffda7399');sparkle(d.x,d.y,8,'#fffbea')}}
 else {glow(fg,a,b,28,'#ffe687ce');sparkle(a,b,14,'#fffce8')}
 }else{
 let approach=clamp(age*2.5)*clamp((3.2-age)*1.25);
 if(V.reduce)approach=age<3?1:0; if(approach>0){a=mix(a,goal.x,approach);b=mix(b,goal.y,approach)-Math.sin(approach*Math.PI)*S*.31}
 if(!V.reduce){trail.push([a,b]);if(trail.length>48)trail.shift()}
 if(q){fg.setLineDash([5,8]);if(trail.length>1)line(fg,trail.flat(),'#fffbed',2);fg.setLineDash([]);fg.save();fg.translate(a,b);
 fg.rotate(Math.sin(t*1.5)*.23-.23);let zoom=(small?.68:1)*(1+3*k*k);fg.scale(zoom,zoom);
 poly(fg,[-37,-23,43,-6,-21,7],'#fffdf3');poly(fg,[-21,7,43,-6,-22,22],'#c9845b');poly(fg,[-13,4,43,-6,-1,24],'#fff3d8');poly(fg,[-21,22,-13,4,-10,10],'#733d36');fg.restore()}
 else{for(let i=0;i<trail.length;i+=6){let [x,y]=trail[i];sparkle(x,y+Math.sin(i)*9,i*.075,'#fff7ac')}insect(a,b,(small?13:19)*(1+4*k*k),t,true)}
 }
 if(!V.reduce&&age<1&&age>=0){fg.save();fg.globalAlpha=1-age;for(let i=0;i<13;i++){let f=i*2.4,r=(16+6*(i%8))*(1-(1-age)**3);sparkle(goal.x+Math.cos(f)*r,goal.y+Math.sin(f)*r,6*(1-age),i%2?'#fffbe1':'#ffcd59')}fg.restore()}
}
function draw(ms){
 requestAnimationFrame(draw);
 if(last && bridge && window.frameElement?.style.opacity==='0.001')return;
 if(bridge?.leaving||document.hidden||ms-last<(V.reduce?125:25))return;
 last=ms;let t=V.reduce?0:(ms-t0)/1000;
 V.mx+=((V.reduce?0:hover.x||0)-V.mx)*.12;V.my+=((V.reduce?0:hover.y||0)-V.my)*.12;
 V.arc=!V.reduce&&V.mode===1?Math.max(0,1-t/1.6)**3*1.1:0;
 fg.clearRect(0,0,W,H);flight(t)
}
const hints=['Call a butterfly','Send the plane','Draw with stars'];
function invite(x,y){
 goal={x,y};clickAt=date();
 if(V.mode===2){dots.push(goal);if(dots.length>9)dots.shift()}
 if(V.reduce)clickAt-=450
}
function play(n,entering=false){
 V.mode=n;document.body.dataset.m=n;$('#hint span').textContent=hints[n];
 if(!entering)resize();t0=date();window.greet?.();
 if(V.reduce)return;
 const fly=n===1,night=n===2;
 const opts={duration:fly?1550:1200,easing:'cubic-bezier(.21,.72,.16,1)'};
 for(let target of [valley,$('#stage')]){
   target.getAnimations().forEach(a=>a.cancel());
   target.style.transformOrigin='72% 57%';
   target.animate([{transform:fly?'translateX(11%) scale(1.42)':night?'translateY(2%) scale(1.09)':'scale(1.08)'},{transform:'none'}],opts)}
 if(!entering)$('#veil').animate([{background:night?'#091334':'#fff6dc',opacity:.91},{opacity:0}],{duration:630,fill:'none'});
 all('#copy > *').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{...opts,duration:450,delay:45+i*48,fill:'backwards'}))
}
$('#again').onclick=()=>play(V.mode);
$('#hint').onclick=()=>{
 if(V.mode===2){dots=[];for(let [x,y] of [[.435,.39],[.49,.31],[.535,.39],[.615,.26],[.65,.31]])invite((small?x-.275:x)*W,(small?.26+y*.77:y)*H)}
 else invite(X-S*.465,Y-S*1.64)
};
$('main').addEventListener('pointermove',e=>{hover={x:e.clientX/W*2-1,y:e.clientY/H*2-1}});
$('main').addEventListener('click',e=>{if(e.target.closest('button,a'))return;let r=$('main').getBoundingClientRect(),x=e.clientX,y=e.clientY-r.top;
 if(Math.abs(x-X)<S*.29&&y>Y-S*2&&y<Y){window.greet?.();if(sound.paused&&!hear.disabled)hear.click();return}invite(x,y)});
const bridge=window.frameElement?.gardenBridge;
let sound=bridge?.voice||$('audio'),hear=$('#hear');
function label(text,on=false){
 $('#hear span').textContent=text;
 hear.setAttribute('aria-pressed',String(on))
}
let actorReady=false,still=false,abandoned=false,autoPending=true;
function available(){
 if(bridge?.leaving||abandoned)return;
 hear.disabled=false;
 if(!sound.paused)label('Pause voice',true);
 else label(sound.ended?'Hear again':sound.currentTime>0?'Resume voice':'Hear Woody');
}
window.guideUnavailable=(waiting=false)=>{paintValley();still=true;if(waiting!==true)autoPending=false;bridge?.painted?.();available()};
let modelPainted=false,sceneShown=!bridge;
function startWhenVisible(){
 if(!modelPainted||!sceneShown)return;
 if(actorReady||bridge?.leaving||abandoned)return;
 actorReady=true;
 available();
 if(autoPending&&!document.hidden){autoPending=false;speak(true)}
};
window.guideReady=()=>{paintValley();still=false;modelPainted=true;bridge?.painted?.();startWhenVisible()};
function revealed(){
 const stage=$('#stage');
 const animations=stage.getAnimations?.()||[];
 const show=()=>{sceneShown=true;startWhenVisible()};
 if(animations.length)Promise.allSettled(animations.map(a=>a.finished)).then(show);
 else show();
}
// Audio can still be decoding when a visitor changes tabs. A paused
// element alone cannot distinguish that request from a deliberate pause.
let resumeWhenVisible=false,startingVoice=null;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(startingVoice||(!sound.paused&&!sound.ended)){
   resumeWhenVisible=true;
   startingVoice=null;
   sound.pause();
  }
 }else if(!abandoned&&!bridge?.leaving&&(resumeWhenVisible||(actorReady&&autoPending))){
  resumeWhenVisible=false;speak(true)
 }
});
async function speak(auto=false){
 if(abandoned||bridge?.leaving||(!actorReady&&!still))return;
 autoPending=false;
 const request=startingVoice={};
 try{
  if(sound.error)sound.load();
  if(sound.ended)sound.currentTime=0;
  await sound.play()
 }catch(e){
  if(request!==startingVoice||e.name==='AbortError')return;
  label(auto?'Hear Woody':'Tap to retry')
 }finally{
  if(request===startingVoice)startingVoice=null;
 }
}
hear.onclick=()=>{
 resumeWhenVisible=false;
 if(sound.paused)speak();
 else{startingVoice=null;sound.pause()}
};
sound.onplaying=()=>{if(abandoned||bridge?.leaving){sound.pause();return}label('Pause voice',true)};
sound.onpause=()=>label(sound.currentTime>0&&!sound.ended?'Resume voice':'Hear Woody');
sound.onended=()=>label('Hear again');
window.addEventListener('pagehide',e=>{if(!e.persisted)abandoned=true;sound.pause()});
if(bridge){
 $('#start').onclick=e=>{
   e.preventDefault();
   if(e.currentTarget.hasAttribute('aria-busy'))return;
   e.currentTarget.setAttribute('aria-busy','true');
   const button=e.currentTarget;
   setTimeout(()=>{if(button.hasAttribute('aria-busy'))button.textContent='Preparing ride…'},600);
   hear.disabled=true;
   autoPending=false;bridge.ride();
 };
 $('.mark').onclick=e=>{e.preventDefault();bridge.tickets()};
}
let pendingResize=false;
window.addEventListener('resize',()=>{
 if(pendingResize)return;
 pendingResize=true;
 requestAnimationFrame(()=>{
   pendingResize=false;
   if(W!==$('main').clientWidth||H!==$('main').clientHeight)resize();
 });
});
function chooseGarden(){
 return Math.random()<.5?0:2;
}
const choice=chooseGarden();
function launch(){
 play(choice,true);
 requestAnimationFrame(draw);
}
function loadGuide(){
 if(!document.body.isConnected||bridge?.leaving)return;
 const tag=document.createElement('script');
 tag.onerror=()=>{
   if(bridge?.leaving||abandoned)return;
   if(navigator.onLine===false){window.guideUnavailable();return}
   setTimeout(()=>{
     if(bridge?.leaving||abandoned||!document.body.isConnected)return;
     const retry=document.createElement('script');
     retry.onerror=window.guideUnavailable;
     retry.src=tag.src+'&retry=1';
     document.body.append(retry);
   },350);
 };
 tag.src='/garden-intro/guide.js?v=190';
 document.body.append(tag);
}
hear.disabled=true;label('Getting ready…');
loadGuide();
if(bridge){
 if(!sound.paused)label('Pause voice',true);
 if(sound.ended)label('Hear again');
 V.mode=choice;
 document.body.dataset.m=choice;
 $('#hint span').textContent=hints[choice];
 // Layout feeds the camera immediately. Let the static painting overlap
 // the first GPU submission instead of blocking the start of model setup.
 resize(!navigator.maxTouchPoints);
 const picture=$('.standin');
 const decoded=picture.decode?picture.decode().catch(()=>{}):Promise.resolve();
 const fonts=document.fonts?.ready||Promise.resolve();
 Promise.race([Promise.all([decoded,fonts]),new Promise(resolve=>setTimeout(resolve,260))])
 .then(()=>requestAnimationFrame(()=>{
   if(!document.body.isConnected)return;
   launch();
   bridge.mounted(revealed,window.guideUnavailable);
 }));
}else{
 play(choice);requestAnimationFrame(draw);
}
