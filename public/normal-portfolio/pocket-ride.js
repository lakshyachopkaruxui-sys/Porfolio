const shelves=[null, {"title": "From my studio", "items": [{"label": "Jan Aushadhi", "alt": "Two green phones showing the prescription on Home and a comparison of two Jan Aushadhi pharmacies.", "src": "/normal-portfolio/assets/cases/jan-aushadhi/patient-app/android/green-tile.webp", "id": "jan-aushadhi"}, {"label": "20 cc Syringe", "alt": "A 3D view of the 20 cc syringe with four curved finger rests around the black plunger.", "src": "/normal-portfolio/assets/project-covers/evidence/syringe-studio-v2-editorial.webp", "id": "syringe"}, {"label": "Giggles", "alt": "Giggles board with four raised shape buttons, a phone, a die and four communication cards.", "src": "/normal-portfolio/assets/android-mockup/giggles-landscape.webp", "id": "giggles"}, {"label": "ConnectAid", "alt": "The ConnectAid home screen on a Google Pixel 8, with options to book care, order medicines and book lab tests.", "src": "/normal-portfolio/assets/android-mockup/connectaid-home.webp", "id": "connectaid"}, {"label": "Pixel Mania", "alt": "A graphite iPad displays the Pixel Mania drawing board with a blue, pink and orange pixel heart.", "src": "/normal-portfolio/assets/project-covers/evidence/pixel-mania-editorial.webp", "id": "pixel-mania"}, {"label": "Workplace Mode", "alt": "From the back seat, the road ahead and the illuminated stereo are visible together.", "src": "/normal-portfolio/assets/project-covers/evidence/workplace-drive-editorial.webp", "id": "workplace-mode"}, {"label": "TEAR", "alt": "Two hands pull apart a room like paper, revealing a sunlit forest.", "src": "/normal-portfolio/assets/project-covers/evidence/tear-hands-editorial.webp", "id": "tear"}, {"label": "Dhan Drishti", "alt": "Rice panicles bend above green leaves in a paddy field.", "src": "/normal-portfolio/assets/project-covers/evidence/dhan-drishti-paddy-editorial.webp", "id": "dhan-drishti"}]}, {"title": "My cloud photographs", "items": [{"label": "Clouds over the fields", "src": "/bicycle-world/dist/assets/personal/photography-library/clouds-over-fields.webp", "alt": "White clouds gathering above fields beneath a broad blue sky."}, {"label": "Above the palms", "src": "/bicycle-world/dist/assets/personal/photography-library/above-the-palms.webp", "alt": "Tall palm trees silhouetted beneath large white clouds and patches of blue sky."}, {"label": "A break in the clouds", "src": "/bicycle-world/dist/assets/personal/photography-library/a-break-in-the-clouds.webp", "alt": "Light breaking through dark clouds above a green landscape and scattered buildings."}, {"label": "Clouds and rooftops", "src": "/bicycle-world/dist/assets/personal/photography-library/clouds-and-rooftops.webp", "alt": "Grey and white clouds over distant rooftops and fields."}, {"label": "A quieter sky", "src": "/bicycle-world/dist/assets/personal/photography-library/a-quieter-sky.webp", "alt": "Grey cloud cover above palm trees and white buildings, viewed from a covered balcony."}]}, {"title": "Music and Garba", "items": [{"label": "At Junoon", "src": "/bicycle-world/dist/assets/personal/stories/singing-at-junoon.webp", "alt": "Lakshya singing into a handheld microphone on stage at Junoon."}, {"label": "Singing at a family function", "src": "/bicycle-world/dist/assets/personal/stories/singing-at-a-family-function.webp", "alt": "Lakshya singing into a handheld microphone in front of dark curtains at a family function."}, {"label": "Together under the lights", "src": "/bicycle-world/dist/assets/personal/garba/friends-under-the-lights-r001.webp", "alt": "Five people posing together in traditional clothing on a grassy Garba ground at night, with lights and a decorated pavilion behind them."}]}];
const find=selector=>document.querySelector(selector);
const road=find('#panorama'), lane=find('#lane'), hills=find('#ridge'), cycle=find('#pedals');
const stopRow=find('#ride-stops'), stops=Array.from(stopRow.children);
const wheels=cycle.querySelectorAll('.trail-wheel');
const album=find('#albums'), bridge=find('#bridge-clip');
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce-motion');
const saved=history.state?.gardenStop;
let station=Number.isInteger(saved)&&stops[saved]?saved:0, distance=station, frame=0, swipe=null;
const bounds=x=>Math.max(0,Math.min(3,x));
const hints=['Tap to jump!','Tap to fly!','Tap for rain!','Tap to light up!'];
const actions=['Jump on the bridge','Launch the glider','Make a sunshower','Light up the stage'];
const ticketKey='lc-pocket-stars-v1';
let stampBits=0, trickFrame=0, linger=0;
try{stampBits=Number(sessionStorage.getItem(ticketKey))&15;}catch{}
const tally=find('.stamp-tally'),cardButton=find('.postcard-link'),result=find('#garden-result');
const parts=Object.fromEntries([...road.querySelectorAll('[id]')].map(node=>[node.id,node]));
const planePath=parts.airpath, airLength=planePath.getTotalLength();
function updateNote(){
  find('.ink-tip').textContent='Swipe to ride. '+hints[station];
  road.setAttribute('aria-label',actions[station]);
  [...tally.children].forEach((star,i)=>star.classList.toggle('found',!!(stampBits&(1<<i))));
  cardButton.hidden=!(stampBits&(1<<station));
  const total=stampBits.toString(2).replaceAll('0','').length;
  cardButton.textContent='Card '+total+'/4 ↗';
  cardButton.setAttribute('aria-label','Open '+stops[station].textContent.trim()+' postcard, '+total+' of 4 collected');
  find('.ink-tip').setAttribute('aria-label',actions[station]);
  tally.hidden=!cardButton.hidden;
}
// Carry a first discovery from the drawing into the visitor's star tally.
// This temporary copy never becomes part of the downloadable artwork.
let travellingStar,stampAnimation;
function clearDelivery(){
  travellingStar?.remove();
  travellingStar=null;
  stampAnimation?.cancel();
  stampAnimation=null;
}
function deliverStar(earned){
  clearDelivery();
  if(quiet()||!earned.animate)return;
  const from=road.getBoundingClientRect(),to=earned.getBoundingClientRect();
  if(!from.width||!to.width||to.top<0||from.top<0||from.bottom>innerHeight)return;
  const x=from.left+from.width*.55,y=from.top+from.height*.37;
  const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y;
  const star=travellingStar=tally.firstElementChild.cloneNode(true);
  star.setAttribute('aria-hidden','true');
  star.style.cssText='position:fixed;pointer-events:none;z-index:9;fill:#ffd370;stroke:#81411f;stroke-width:1.65;width:23px;height:23px;';
  star.style.left=x-11.5+'px';star.style.top=y-11.5+'px';
  document.body.append(star);
  const path=star.animate([
    {transform:'rotate(-30deg) scale(.15)',opacity:0},
    {transform:'translate(0,-8px) rotate(-14deg) scale(1.18)',opacity:1,offset:.22},
    {transform:'translate('+dx*.47+'px,'+(dy*.74-10)+'px) rotate(19deg)',opacity:1,offset:.59},
    {transform:'translate('+dx+'px,'+dy+'px) rotate(58deg) scale(.72)',opacity:1}
  ],{duration:560,easing:'cubic-bezier(.23,.46,.47,.98)'});
  path.onfinish=()=>{star.remove();if(travellingStar===star)travellingStar=null;};
  stampAnimation=earned.animate([
    {transform:'scale(.92)'},{transform:'scale(1.25) rotate(6deg)',offset:.44},{transform:'none'}
  ],{delay:490,duration:265,easing:'ease-out'});
}
window.addEventListener('resize',clearDelivery);
window.addEventListener('scroll',clearDelivery,{passive:true});


function stamp(){
  const bit=1<<station;
  if(stampBits&bit)return;
  stampBits|=bit;
  try{sessionStorage.setItem(ticketKey,String(stampBits));}catch{}
  updateNote();
  const count=[...tally.children].filter(n=>n.classList.contains('found')).length;
  result.textContent=count===4?'All four stars found. Your postcard is ready.':count+' of 4 stars found. Postcard ready.';
  const earned=cardButton;
  deliverStar(earned);
}
const set=(node,k,v)=>node.setAttribute(k,v);
const move=(node,t)=>set(node,'transform',t);
const sin=Math.sin, cos=Math.cos, PI=Math.PI;
// Three sketched butterflies sit in the verge of the little illustrated
// garden. A single visitor rests on the handlebar between rides.
const meadow=parts.meadow;
const wingPairs=[...meadow.querySelectorAll('[data-wing-pair]')].map((body,index)=>{
  const [x,y,size,angle]=[[355,176,.98,-21],[402,190,.77,12],[118,184,.86,19]][index];
  return {body,x,y,size,angle,halves:[...body.querySelectorAll('[data-half]')]};
});
let flutterFrame=0,visitTimer;
function invite(wait=4600){
  clearTimeout(visitTimer);
  if(quiet()||document.hidden||window.frameElement?.inert)return;
  visitTimer=setTimeout(()=>{
    if(quiet()||document.hidden||restingGarden||postcard.open||window.frameElement?.inert)return;
    if(swipe||flutterFrame||Math.abs(distance-station)>.01)return invite();
    const b=wingPairs[0],start=performance.now(),handle=station?95:86;
    function visit(now){
      const t=(now-start)/1000;
      if(t>=6.3||quiet()||document.hidden||swipe||restingGarden)return roost();
      const a=Math.min(1,t/1.65,(6.3-t)/1.4),k=a*a*(3-2*a),arch=sin(k*PI);
      const mode=a>=1?'perched':'landing';
      if(meadow.dataset.flight!==mode)meadow.dataset.flight=mode;
      positionWings(b,b.x+(287-b.x)*k+arch*(t<2?13:-27),b.y+(handle-b.y)*k-54*arch,
        b.angle+36*k+14*arch,.82+arch*.38*sin(27*t)-k*(.33+.16*cos(4*t)));
      flutterFrame=requestAnimationFrame(visit);
    }
    flutterFrame=requestAnimationFrame(visit);
  },wait);
}
function positionWings(b,x,y,angle,spread){
  move(b.body,'translate('+x+' '+y+') rotate('+angle+') scale('+b.size+')');
  b.halves.forEach((wing,i)=>move(wing,'scale('+(i?-spread:spread)+' 1)'));
}
function roost(again=true){
  clearTimeout(visitTimer);if(again)invite(13500);
  cancelAnimationFrame(flutterFrame);
  flutterFrame=0;
  meadow.removeAttribute('data-flight');
  for(const b of wingPairs)positionWings(b,b.x,b.y,b.angle,.82);
}
function scatter(){
  if(['perched','landing'].includes(meadow.dataset.flight))roost(false);
  clearTimeout(visitTimer);
  if(flutterFrame||quiet()||document.hidden||window.frameElement?.inert)return;
  const start=performance.now(),span=1650;
  meadow.setAttribute('data-flight','scatter');
  function tick(now){
    if(now-start>=span||document.hidden||quiet())return roost();
    wingPairs.forEach((b,i)=>{
      const t=Math.max(0,Math.min(1,(now-start-i*94)/(span-i*94)));
      const lift=sin(Math.PI*t),sign=i===2?-1:1;
      const x=b.x+sign*lift*(43+21*cos(2*PI*t+i)+22*sin(2*PI*t));
      const y=b.y-lift*([98,64,83][i]+7*sin(5*PI*t+i));
      const bank=b.angle+lift*(19*sin(3*PI*t+i)-16*sign);
      const spread=.82+lift*(.39*cos((13+i)*PI*t)-.21);
      positionWings(b,x,y,bank,spread);
    });
    flutterFrame=requestAnimationFrame(tick);
  }
  flutterFrame=requestAnimationFrame(tick);
}
roost(false);
invite();
const verge=parts.verge,leaves=parts['paper-leaves'];
let windFrame=0,lastDraw=0;
function stillAir(){
  cancelAnimationFrame(windFrame);windFrame=0;
  verge.removeAttribute('transform');leaves.setAttribute('opacity','0');
}
function breeze(delta){
  const time=performance.now(),power=Math.max(-1,Math.min(1,delta*210/Math.max(10,time-lastDraw)));
  lastDraw=time;
  if(!delta||quiet())return;
  cancelAnimationFrame(windFrame);
  function sweep(now){
    const u=Math.max(0,(now-time)/680);
    if(u>=1||document.hidden||quiet())return stillAir();
    const gust=power*(1-u)**2;
    move(verge,'translate(0 203) skewX('+(32*gust*cos(u*8))+') translate(0 -203)');
    set(leaves,'opacity',Math.min(1,Math.abs(gust)*4));
    [...leaves.children].forEach((leaf,i)=>{
      const q=distance*2.3+i*2+u*2;
      move(leaf,'translate('+(250-Math.sign(power)*(42+27*i+37*u)+sin(q)*16)+' '+(140+i*10+u*29+11*cos(q))+') rotate('+(q*77)+')');
    });
    windFrame=requestAnimationFrame(sweep);
  }
  sweep(time);
}
function draw(x,jump=0,lean=0,roll=0){
  breeze(x-distance);
  distance=x;
  const phase=x%1, arc=4*phase*(1-phase);
  const y=x<1?141+Math.min(1,phase*3)*9+arc*5:150+arc*3;
  const tilt=lean+arc*2.8;
  move(lane,'translate('+(-520*x)+' 0)');
  move(hills,'translate('+(-252*x)+' 0)');
  const center=258-arc*15+roll;
  move(cycle,'translate('+center+' '+(y-jump)+') rotate('+tilt+' 0 -20) scale(1.08)');
  move(parts['tire-shadow'],'translate('+center+' '+(y+1)+') scale('+(1-jump/128)+' 1)');
  const angle=(x*520+roll+jump*1.6)/17.8;
  for(const wheel of wheels)move(wheel,'rotate('+(angle*180/PI)+')');
  const cadence=angle*.4+1.12;
  move(parts['rider-body'],'rotate('+(sin(cadence*2)*1.8-tilt*.2)+' -10 -47)');
  move(parts.scarf,'rotate('+(5*sin(cadence*3)+lean*.22)+' 5 -73)');
  // Solve a two-link leg for each pedal position, with opposite crank angles.
  for(let side=0;side<2;side++){
    const a=cadence+side*PI,px=-2+7*cos(a),py=-18+7*sin(a);
    const dx=px+11,dy=py+48,d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,400-d*d/4));
    const line='M-11 -48L'+(-11+dx/2+dy*h/d)+' '+(-48+dy/2-dx*h/d)+'L'+px+' '+py;
    set(parts[side?'far-leg':'near-leg'],'d',line);
    if(!side){
      set(parts['leg-line'],'d',line);
      set(parts.shoe,'d','M'+(px-3)+' '+py+'h10');
      set(parts.crank,'d','M-2 -18L'+px+' '+py);
    }
  }
}
// A new gesture cancels the effect without interrupting vertical scrolling.
function clearTrick(){
  cancelAnimationFrame(trickFrame);
  clearTimeout(linger);

  parts.flecks.replaceChildren();
  for(const id of ['weather','fly','jump-lines','lights','scout'])set(parts[id],'opacity',0);
  draw(distance);
}
function playScene(){
  scatter();
  clearTrick();travel(station,true);
  stamp();
  const still=quiet(),which=station;
  const ttl=[910,1840,2390,1980][which];
  const bits=[];
  const paint=['#2355ac','#ffd676','#a73b24','#158167','#ffd876','#faf7ef'];
  for(let i=0,n=[16,0,36,39][which];i<n;i++){
    const e=document.createElementNS('http://www.w3.org/2000/svg','path');
    set(e,'d',which===0?'M0 0q-5 5 0 7q5-2 0-7':which===2?'M0 0l-4 10':i%4?'M-2-4h4v9h-4z':'M0-8l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z');
    if(which===2){set(e,'stroke','#4c8da5');set(e,'stroke-width',2.4)}
    else set(e,'fill',which?paint[i%6]:'#56a6ae');
    parts.flecks.append(e);
    bits.push(e);
  }
  const start=performance.now();
  if(which===3)set(parts.lights,'opacity',1);
  function tick(now){
    const t=still ? .54:Math.max(0,Math.min(1,(now-start)/ttl)),fade=Math.min(1,t*9,(1-t)*5);
    if(which===0){
      const k=Math.max(0,Math.min(1,(t-.08)/.73));
      const height=4*k*(1-k),tilt=-14*sin(2*PI*k);
      draw(station,height*41,tilt,Math.sin(PI*t)*17);
      set(parts['jump-lines'],'opacity',height*.87);
      move(parts['jump-lines'],'translate('+(258+sin(PI*t)*17)+' '+(119-height*38)+')');
      bits.forEach((e,i)=>{
        const q=(t-(i%4)*.05)/.83;
        move(e,'translate('+(265+(i%2?-1:1)*(62+112*q+i%3*7))+' '+(177-4*q*(1-q)*(24+i%5*10))+') rotate('+(i%2?-20:20)+')');
        set(e,'opacity',q<0||q>1?0:fade);
      });
    }else if(which===1){
      const at=airLength*(.5-.5*cos(t*PI)),pt=planePath.getPointAtLength(at),last=planePath.getPointAtLength(Math.max(0,at-2));
      set(parts.fly,'opacity',fade);
      set(planePath,'stroke-dasharray','6 6');
      set(planePath,'stroke-dashoffset',-at%12);
      move(parts.glider,'translate('+pt.x+' '+pt.y+') rotate('+(Math.atan2(pt.y-last.y,pt.x-last.x)*180/PI)+')');
    }else if(which===2){
      set(parts.weather,'opacity',Math.min(fade,t*2));
      bits.forEach((e,i)=>{
        const u=(i*.618+t*2.45)%1;
        move(e,'translate('+(i*97%550-48*u)+' '+(-20+u*198)+')');
        set(e,'opacity',fade*.86);
      });
    }else{
      bits.forEach((e,i)=>{
        const k=(t-(i%6)*.03)*1.25;
        const y=131-4*k*(1-k)*(70+i%5*17)+k*k*68;
        move(e,'translate('+(255+(i%2?-1:1)*(120+k*(i%7-3)*53)+10*cos(k*14+i))+' '+y+') rotate('+(510*k+i*20)+')');
        set(e,'opacity',k<=0?0:fade);
      });
    }
    if(which===3)set(parts.lights,'opacity',fade);
    if(still)linger=setTimeout(clearTrick,1450);
    else if(t<1)trickFrame=requestAnimationFrame(tick);
    else clearTrick();
  }
  tick(start);
}

function travel(end,now=false){
  cancelAnimationFrame(frame);
  set(parts.scout,'opacity',0);
  if(now||quiet()||Math.abs(end-distance)<.001){draw(end);return;}
  const from=distance, start=performance.now(),duration=300+Math.min(380,Math.abs(end-from)*185);
  function move(t){
    const a=Math.max(0,Math.min(1,(t-start)/duration));
    const fraction=a*a*(3-2*a), direction=end>from?1:-1;
    draw(from+(end-from)*fraction);
    // A small glider points towards the next stop. Only a tap earns its stamp.
    const x=258+direction*(43+121*fraction),y=64-42*sin(PI*fraction)-17*fraction;
    set(parts.scout,'opacity',Math.min(1,a*5,(1-a)*4));
    set(parts.scout,'transform','translate('+x+' '+y+') scale('+(direction*.82)+' .82) rotate('+(-28*cos(PI*fraction))+')');
    if(a<1)frame=requestAnimationFrame(move);
  }
  frame=requestAnimationFrame(move);
}
function el(parent,tag,cls,text){
  const n=document.createElement(tag);
  n.className=cls;
  if(text)n.textContent=text;
  parent.append(n);
  return n;
}
// A shelf keeps its place even when another stop temporarily hides it.
const pages=new Map(), positions=stops.map((_,i)=>{
  const pos=history.state?.gardenPositions?.[i]??(saved===i?history.state?.photo:0);
  return Number.isInteger(pos)&&shelves[i]?.items[pos]?pos:0;
});
function makeShelf(index){
  const data=shelves[index];
  const page=el(album,'section','ride-page');
  page.dataset.stop=String(index);
  const studio=index===1;
  const title=el(page,'h2','shelf-title',studio?'':data.title);
  const project=studio?el(title,'button','current-project'):null;
  if(project){
    project.type='button';
    project.addEventListener('click',()=>list.children[positions[index]].click());
  }
  const list=el(page,'div','ride-shelf');
  list.setAttribute('aria-label',data.title);
  list.setAttribute('role','group');
  if(index!==1)list.tabIndex=0;
  data.items.forEach((item,i)=>{
    const print=el(list,item.id?'a':'figure','ride-print');
    if(item.id){
      print.href='/normal-portfolio/work/'+item.id+'/';
      print.addEventListener('click',()=>remember(index,i));
    }
    const photo=el(print,'img','ride-photo');
    photo.alt=item.alt;
    photo.loading=i>1?'lazy':'eager';
    photo.decoding='async';photo.src=item.src;
    if(item.id)print.setAttribute('aria-label','Open '+item.label+' case study');
    else el(print,'figcaption','ride-caption',item.label);
  });
  const count=el(title,'span','ride-count');
  let width=0,step=0,last=-1,write=0;
  function display(at){
    if(last===at)return;
    if(last>=0)list.children[last].removeAttribute('data-current');
    last=positions[index]=at;
    list.children[at].dataset.current='';
    count.textContent=(at+1)+' / '+data.items.length;
    if(project){
      project.textContent=data.items[at].label;
      el(project,'span','ride-arrow','↗').setAttribute('aria-hidden','true');
      project.setAttribute('aria-label','Open '+data.items[at].label+' case study');
    }
  }
  function restore(){
    // On orientation changes Safari may dispatch scroll before resize. Rebase
    // from the selected photograph, never from a stale pixel offset.
    if(page.hidden||!list.clientWidth)return;
    width=list.clientWidth;step=list.children[1].offsetLeft;
    const at=positions[index];
    display(at);
    list.scrollTo({left:list.children[at].offsetLeft,behavior:'instant'});
  }
  function sync(){
    if(page.hidden||!step||width!==list.clientWidth)return;
    const at=Math.max(0,Math.min(data.items.length-1,Math.round(list.scrollLeft/step)));
    if(last===at)return;
    display(at);
    clearTimeout(write);
    write=setTimeout(()=>{if(index===station)remember(index)},180);
  }
  list.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(()=>{if(width!==list.clientWidth)restore()}).observe(list);
  list.addEventListener('keydown',e=>{
    const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(!step)return;
    e.preventDefault();
    const pos=positions[index];
    const card=list.children[pos+step];
    if(card){if(card.href)card.focus({preventScroll:true});list.scrollTo({left:card.offsetLeft,behavior:quiet()?'instant':'smooth'})}
  });
  pages.set(index,{page,restore});
}
function remember(stop,photo=positions[stop]){
  positions[stop]=photo;
  try {history.replaceState({...history.state,gardenStop:stop,photo,gardenPositions:[...positions]},'',location.href)}catch{}
}
function show(stop,initial=false){
  clearDelivery();
  const next=bounds(stop);
  if(swipe)abandonSwipe();
  clearTrick();
  if(!initial&&next!==station)scatter();
  travel(next,initial);
  if(!initial && next===station)return;
  station=next;
  updateNote();
  stops.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===station)));
  if(station)bridge.querySelector('video').pause();
  bridge.hidden=station!==0;
  for(const [i,{page}] of pages)page.hidden=i!==station;
  if(station&&!pages.has(station))makeShelf(station);
  if(station)pages.get(station).restore();
  if(!initial){
    remember(station);
    const target=station?pages.get(station).page:bridge;
    if(!quiet()&&target.animate)target.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:275,easing:'ease-out'});
  }
}
stops.forEach((button,i)=>{
  button.addEventListener('click',()=>show(i));
  button.addEventListener('keydown',e=>{
    const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(step){e.preventDefault();show(i+step);stops[station].focus();}
  });
});
// Leave vertical scroll and pinch zoom to the browser. Only a deliberate
// horizontal gesture can move the bicycle to the next stop.
let dragged=false,paint=0;
function abandonSwipe(){
  if(!swipe)return;
  const {id}=swipe;
  swipe=null;dragged=true;
  cancelAnimationFrame(paint);paint=0;
  if(road.hasPointerCapture(id))road.releasePointerCapture(id);
  travel(station);
}
road.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){abandonSwipe();return;}
  if(e.button!==0)return;
  dragged=false;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,width:road.clientWidth,axis:''};
});
road.addEventListener('pointermove',e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=swipe.x-e.clientX, dy=swipe.y-e.clientY;
  if(!swipe.axis){
    if(Math.hypot(dx,dy)<9)return;
    dragged=true;
    swipe.axis=Math.abs(dx)>1.25*Math.abs(dy)?'x':'y';
    if(swipe.axis==='x'){
      scatter();
      clearTrick();
      cancelAnimationFrame(frame);
      swipe.from=distance;
      road.setPointerCapture(e.pointerId);
    }
  }
  if(swipe.axis!=='x'||quiet())return;
  swipe.next=bounds(swipe.from+dx/swipe.width);
  if(!paint)paint=requestAnimationFrame(()=>{paint=0;if(swipe)draw(swipe.next)});
});
road.addEventListener('pointerup',e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=swipe.x-e.clientX,dy=swipe.y-e.clientY;
  const horizontal=swipe.axis!=='y'&&Math.abs(dx)>1.25*Math.abs(dy);
  const moving=swipe.axis==='x';
  dragged=dragged||Math.hypot(dx,dy)>8;
  swipe=null;
  cancelAnimationFrame(paint);paint=0;
  if(horizontal&&Math.abs(dx)>28)show(station+Math.sign(dx));
  else if(moving)travel(station);
});
for(const type of ['pointercancel','lostpointercapture'])road.addEventListener(type,e=>{
  if(swipe?.id===e.pointerId)abandonSwipe();
});
road.addEventListener('pointerleave',e=>{
  if(swipe?.id===e.pointerId&&!road.hasPointerCapture(e.pointerId))abandonSwipe();
});
window.addEventListener('resize',abandonSwipe);
road.addEventListener('click',e=>{
  if(!dragged||(e.detail===0&&!e.pointerType))playScene();
  dragged=false;
});
road.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    show(station+(e.key==='ArrowRight'?1:-1));
  }
});
const postcard=find('#postcard'),printImage=postcard.querySelector('img'),save=find('#save-print');
let printFile,job=0;
postcard.addEventListener('close',()=>{
  job++;printFile=null;
  const src=save.href;
  if(src.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(src),30000);
  save.removeAttribute('href');
});
save.addEventListener('click',async e=>{
  if(!printFile){
    // The embedded document cannot navigate a subframe to a blob under the
    // site's CSP. Initiate the same download in its own portfolio shell.
    if(window.frameElement?.id==='portfolio-app'&&save.href.startsWith('blob:')){
      const link=parent.document.createElement('a');
      link.href=save.href;link.download=save.download;link.hidden=true;
      parent.document.body.append(link);
      e.preventDefault();
      try{link.click()}finally{link.remove()}
    }
    return;
  }
  e.preventDefault();
  try{await navigator.share({files:[printFile]})}
  catch(error){
    if(error.name==='AbortError')return;
    printFile=null;save.textContent='Save postcard';
    result.textContent='Sharing is unavailable. Tap Save postcard to download it.';
  }
});
find('#postcard-close').addEventListener('click',()=>postcard.close());
postcard.addEventListener('click',e=>{if(e.target===postcard)postcard.close()});
cardButton.addEventListener('click',async()=>{
  roost(false);
  clearTrick();travel(station,true);stillAir();
  bridge.querySelector('video').pause();
  const version=++job;
  printFile=null;save.textContent='Save postcard';
  const view=station;
  const drawing=road.querySelector('svg').cloneNode(true);
  drawing.setAttribute('width','1560');drawing.setAttribute('height','747');
  const ink='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(drawing));
  save.hidden=true;
  printImage.alt=stops[station].textContent.trim()+' postcard from Lakshya’s garden';
  printImage.src=ink;
  postcard.showModal();
  try{
    const image=new Image();
    image.src=ink;
    await Promise.all([image.decode(),document.fonts.ready]);
    if(!postcard.open||version!==job)return;
    const sheet=document.createElement('canvas');
    sheet.width=1680;sheet.height=1200;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,1680,1200);
    const sky=ctx.createLinearGradient(0,90,0,872);
    sky.addColorStop(0,'#d5eef3');sky.addColorStop(.65,'#fff4da');sky.addColorStop(1,'#cde1be');
    ctx.fillStyle=sky;ctx.fillRect(61,61,1558,746);
    ctx.drawImage(image,60,60,1560,747);
    ctx.strokeStyle='#1b4338';ctx.lineWidth=3;
    ctx.strokeRect(59,59,1562,750);
    ctx.fillStyle='#1b4338';ctx.font='500 54px "DM Sans",sans-serif';
    ctx.fillText('Lakshya’s bicycle garden',75,1105);
    ctx.fillStyle='#1854b2';ctx.font='600 104px Caveat,cursive';
    ctx.rotate(-.025);ctx.fillText(['Over the red bridge','A little flight of fancy','After the rain','One last encore'][view],45,995,1190);
    ctx.translate(1438,1027);ctx.rotate(-.17);ctx.strokeStyle='#b44727';ctx.fillStyle='#b44727';
    for(const r of [124,115]){ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke()}
    ctx.textAlign='center';ctx.font='600 76px Caveat,cursive';
    ctx.fillText('LC',0,2);
    for(const [index,x] of [-57,-19,19,57].entries()){
      ctx.beginPath();
      for(let i=0;i<10;i++){const a=PI/5*i,r=i%2?8:17;ctx.lineTo(x+Math.sin(a)*r,42-Math.cos(a)*r);}
      ctx.closePath();if(stampBits&(1<<index))ctx.fill();else ctx.stroke();
    }
    // A downloadable Blob URL also works inside the same-origin WebKit
    // frame. A data URL with target=_blank is blocked on some iOS versions.
    const blob=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'));
    if(!postcard.open||version!==job)return;
    if(!blob)throw new Error('Image export failed');
    printImage.src=URL.createObjectURL(blob);
    save.download='Lakshya-'+['Bridge','Studio','Clouds','Stage'][view]+'.png';save.href=printImage.src;save.hidden=false;
    if(navigator.canShare&&navigator.share){
      try{
        const file=new File([blob],save.download,{type:'image/png'});
        if(navigator.canShare({files:[file]})){
          printFile=file;save.textContent='Share or save postcard';
        }
      }catch{} // Keep the ordinary download link if sharing is restricted.
    }
  }catch{
    if(!postcard.open||version!==job)return;
    const vector=new Blob([new XMLSerializer().serializeToString(drawing)],{type:'image/svg+xml'});
    save.download='Lakshya-garden.svg';save.href=URL.createObjectURL(vector);save.hidden=false;
  }
});
road.hidden=stopRow.hidden=find('.garden-line').hidden=false;
show(station,true);

const watch=find('#watch-ride'), film=bridge.querySelector('video');
watch.hidden=false;
function offerReplay(){
  film.controls=false;watch.hidden=false;
  result.textContent='The clip could not load. Tap to try again.';
}
film.addEventListener('error',offerReplay);
watch.addEventListener('click',()=>{
  watch.hidden=true;
  film.controls=true;
  if(!film.hasAttribute('src')||film.error)film.src=film.dataset.clip;
  film.play().catch(error=>{if(error.name!=='AbortError')offerReplay()});
});
function pauseRide(){
  roost(false);
  clearDelivery();
  abandonSwipe();film.pause();
  clearTrick();travel(station,true);stillAir();
}
find('.ink-tip').addEventListener('click',playScene);
postcard.addEventListener('close',()=>invite());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRide();else invite()});
window.addEventListener('pagehide',pauseRide);
window.addEventListener('pageshow',()=>pages.get(station)?.restore());

// Keep a visitor's stop and selected project across a short reading break.
let restingGarden=false;
window.portfolioRide={
  sleep(){
    if(postcard.open||restingGarden)return false;
    pauseRide();restingGarden=true;
    return true;
  },
  valid(){return restingGarden&&road.isConnected;},
  wake(snapshot){
    if(!this.valid())return false;
    restingGarden=false;invite();
    if(snapshot && Number.isInteger(snapshot.gardenStop)&&stops[snapshot.gardenStop]){
      const restore=snapshot.gardenStop;
      if(Number.isInteger(snapshot.photo)&&shelves[restore]?.items[snapshot.photo])positions[restore]=snapshot.photo;
      show(restore,true);
      remember(restore);
    }
    pages.get(station)?.restore();
    stops[station].focus({preventScroll:true});
    return true;
  }
};
