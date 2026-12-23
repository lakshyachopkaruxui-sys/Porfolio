import {mountGrip as grip} from './grip-study.js?v=f02d618b6bdd';
// All interactions stay on the visitor's device. No payments, records or patient data.
const asset='./assets/cases/';
function add(parent, tag, text, cls){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text)node.textContent=text;
 parent.append(node);
 return node;
}
function button(parent,label,run,cls){
 const node=add(parent,'button',label,cls);
 node.type='button';node.onclick=run;
 return node;
}
function selectOne(group,active){
 for(const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b===active));
}
function reveal(element){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  element.animate([{opacity:.3,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:250,easing:'ease-out'});
}
function scrub(stage,view,label,initial,fn){
 const slider=add(stage,'input');
 slider.type='range';slider.value=initial;slider.setAttribute('aria-label',label);
 slider.oninput=()=>fn(+slider.value);
 view.style.touchAction='pan-y';
 function update(e){
  const rect=view.getBoundingClientRect();
  slider.value=100*(e.clientX-rect.left)/rect.width;
  slider.oninput();
 }
 view.onpointerdown=e=>{
  if(e.button!==0 || e.target.closest('button'))return;
  view.setPointerCapture(e.pointerId);update(e)
 };
 view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId))update(e)};
 slider.oninput();
 return slider;
}
function crossing(stage,say,note){
 const scene=add(stage,'div',null,'seam');
 const portal=add(scene,'div');
 const rim=document.createElementNS('http://www.w3.org/2000/svg','svg');
 rim.setAttribute('viewBox','0 0 100 100');
 rim.setAttribute('preserveAspectRatio','none');
 rim.setAttribute('aria-hidden','true');
 rim.innerHTML='<polygon fill="none" stroke="#ffc969" stroke-width="5" vector-effect="non-scaling-stroke"/><polygon fill="none" stroke="#fffdfa" stroke-width="2" vector-effect="non-scaling-stroke"/>';
 scene.append(rim);
 const handle=add(scene,'span',null,'handle');
 handle.setAttribute('aria-hidden','true');
 handle.innerHTML='<svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5L2 10L7 15M21 5L26 10L21 15M13 2L15 7L12 12L14 18"/></svg>';
 const range=add(scene,'input');
 range.type='range';range.step='1';range.value=30;
 const nav=add(stage,'div',null,'worlds');
 const toggle=button(stage,'Open fully',()=>move(+range.value===100?0:100));
 let world='Ocean',frame=0;
 // Trace both edges of the same cut. The middle pulls apart before the corners.
 const edge=[[0,0],[7,.14],[13,.28],[15,.26],[19,.43],[23,.45],[28,.63],[32,.61],[35,.72],[40,.76],[45,.93],[47,.91],[50,1],[54,.91],[56,.92],[62,.71],[64,.74],[68,.6],[74,.55],[78,.37],[85,.31],[87,.24],[91,.21],[100,0]];
 function draw(n){
  const tail=Math.max(0,(n-54)/46)**1.5;
  const side=dir=>edge.map(([y,w],i)=>{
   const fold=Math.sin(i*2.4)*(.55+dir*.25)*(1-tail);
   const width=n*.50*(w+(1-w)*tail);
   return [(50+dir*width+fold).toFixed(2),y]
  });
  const path=side(1).concat(side(-1).reverse());
  portal.style.clipPath='polygon('+path.map(([x,y])=>x+'% '+y+'%').join(',')+')';
  for(const line of rim.children)line.setAttribute('points',path.join(' '));
  rim.style.opacity=n===100?0:1;
  handle.style.left='min('+(50+n/2)+'%,100% - 25px)';
  range.value=n;
  range.setAttribute('aria-valuetext',n===0?'Room, seam closed':world+' '+n+'% open');
  toggle.textContent=n===100?'Reset to room':'Open fully';
 }
 function narrate(){
  const n=+range.value;
  if(n===0){
   say('Back in the room. Pull the seam outwards to preview a world.');
   note('doorway','In VR a two-handed pinch opens a seam. Let go early and the room returns.','Opening gesture');
  }else if(n<55){
   say('Drag either edge or use the arrow keys. In VR you hold the seam open to cross.');
   note('first-feedback','One visitor needed a spoken cue on desktop, then repeated the gesture in later worlds. This slider previews the view.','First session');
  }else{
   const story={
    Ocean:['Look up. A school of fish drifts above the room’s footprint.','first-feedback','In headset feedback the visitor remembered the whale overhead. In the desktop session they needed a spoken cue to start.','First session'],
    Forest:['Look down. Grass and stones fill the space where the rug lay.','forest','Headset visitors noticed bare ground underfoot. I tried denser grass on a five-metre square before changing the whole forest.','Forest revisions'],
    Shadow:['Follow the red light up the ridge to the planets.','shadow','Shadow and Forest both began as woodland. I wanted visitors to recognise each place the moment they crossed.','Shadow revisions']
   }[world];
   say(story[0]);note(...story.slice(1));
  }
 }
 function move(to){
  cancelAnimationFrame(frame);
  const from=+range.value,start=performance.now();
  function tick(time){
   const t=Math.min(1,(time-start)/590);
   draw(Math.round(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))));
   if(t<1&&scene.isConnected)frame=requestAnimationFrame(tick);
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)draw(to);
  else frame=requestAnimationFrame(tick);
  // Announce only the destination while the cut opens.
  range.value=to;narrate();
 }
 function scrubTo(n){
  cancelAnimationFrame(frame);
  draw(Math.max(0,Math.min(100,Math.round(n))));narrate()
 }
 range.oninput=()=>scrubTo(+range.value);
 range.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle.click();return}
  const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];
  if(d){e.preventDefault();scrubTo(+range.value+d)}
 };
 function pull(e){
  const r=scene.getBoundingClientRect();
  const n=Math.abs(200*(e.clientX-r.left)/r.width-100);
  scrubTo(n>96?100:n)
 }
 scene.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  range.focus({preventScroll:true});
  scene.setPointerCapture(e.pointerId);pull(e)
 };
 scene.onpointermove=e=>{if(scene.hasPointerCapture(e.pointerId))pull(e)};
 for(const name of ['Ocean','Forest','Shadow']){
  const item=button(nav,name,()=>{
   world=name;selectOne(nav,item);
   portal.style.backgroundImage='url('+asset+'tear/final-'+name.toLowerCase()+'-20261110.png)';
   range.setAttribute('aria-label','Reveal '+name);
   if(+range.value===0)move(30);else scrubTo(+range.value);
   reveal(portal)
  });
  item.setAttribute('aria-pressed',String(name===world));
 }
 range.setAttribute('aria-label','Reveal Ocean');scrubTo(30);
}
function tile(stage,say,note){
 const goal=add(stage,'div',null,'pixel-goal');
 const task=add(goal,'span','Make both cheeks magenta');
 const count=add(goal,'span');
 const grid=add(stage,'div',null,'tile');
 grid.setAttribute('role','group');grid.setAttribute('aria-label','Pixel drawing, eight by eight. Arrow keys to move, Space to paint.');
 const colors=['cream','blue','orange','lime','magenta'];
 const palette=['#FFFAEE','#3300FF','#FF5200','#C2EF34','#FF00F5'];
 const swatches=add(stage,'div',null,'swatches');
 const cycle=button(swatches,'Cycle',()=>mode(-1));
 const cheeks=[25,30],history=[];
 let brush=-1,taps=0,focus=25,challenge=true;
 colors.forEach((color,i)=>{
  const chip=button(swatches,'',()=>mode(i));
  chip.setAttribute('aria-label','Paint '+color);
  chip.title='Paint '+color;
  chip.style.setProperty('--swatch',palette[i])
 });
 function mode(n){
  brush=n;selectOne(swatches,n<0?cycle:swatches.children[n+1]);
  update(n<0?'Each tap cycles one colour.':'Painting '+colors[n]+'.');
 }
 function update(message){
  const matched=cheeks.filter(i=>grid.children[i].dataset.n==='4').length;
  const done=challenge&&matched===2;
  count.textContent=taps+(taps===1?' tile tap':' tile taps');
  task.textContent=done?'Blush complete!':challenge?'Make both cheeks magenta':'Free drawing';
  grid.classList.toggle('blush',done);
  grid.classList.toggle('free',!challenge);
  if(done){
   say('Both cheeks are magenta. '+count.textContent+'. Restart to compare, or keep drawing.');
   note('iteration','From cream, cycling to magenta takes eight tile taps for two cheeks. Choosing magenta first takes one swatch tap and two tile taps.','Painting alternatives');
   return;
  }
  if(challenge){
   say(taps?message+' '+(matched?'One cheek left. ':'')+count.textContent+'.':brush<0?'Tap each dotted square to cycle colours.':message);
  }else say(message+' '+count.textContent+'.');
  if(brush>=0)note('iteration','The counter tracks tile taps only. If you choose magenta first, add one swatch tap. No visitor has tested this comparison.','Painting alternatives');
  else if(taps)note('exhibition','Exhibition visitors used the same rule on an iPad to draw letters and patterns. Select a swatch to skip repeated taps.','Exhibition work');
  else note('interaction','This sample has 64 squares. The full board has 504. Compare cycling each square with choosing a colour first.','Five colour states');
 }
 function paint(i,n){
  const b=grid.children[i];b.dataset.n=n;
  b.style.background=palette[n];
  b.setAttribute('aria-label','Row '+(1+Math.floor(i/8))+', column '+(i%8+1)+', '+colors[n]+(challenge&&cheeks.includes(i)?', cheek target':''));
 }
 function snapshot(){
  history.push({challenge,cells:[...grid.children].map(b=>+b.dataset.n)});
  if(history.length>100)history.shift();undo.disabled=false
 }
 for(let i=0;i<64;i++){
  const b=button(grid,'',()=>{
   taps++;
   const n=brush<0?(+b.dataset.n+1)%5:brush;
   if(n!==+b.dataset.n){snapshot();paint(i,n)}
   update(b.getAttribute('aria-label')+'.')
  });
  if(cheeks.includes(i))b.classList.add('cheek');
  b.tabIndex=i===focus?0:-1;
  b.onfocus=()=>{grid.children[focus].tabIndex=-1;b.tabIndex=0;focus=i};
  b.onkeydown=e=>{
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];
   if(!delta)return;
   e.preventDefault();
   if((delta===-1&&i%8===0)||(delta===1&&i%8===7))return;
   grid.children[i+delta]?.focus()
  };
 }
 const actions=add(stage,'div',null,'tile-actions');
 const undo=button(actions,'Undo',()=>{
  const previous=history.pop();challenge=previous.challenge;
  previous.cells.forEach((n,i)=>paint(i,n));undo.disabled=!history.length;update('Last change undone.')
 });
 button(actions,'Clear tile',()=>{snapshot();challenge=false;[...grid.children].forEach((_,i)=>paint(i,0));update('Blank tile. Tap any square to begin.')});
 function restart(){
  history.length=0;undo.disabled=true;challenge=true;taps=0;
  [...grid.children].forEach((b,i)=>{
   paint(i,[10,13,18,21,33,38,42,43,44,45].includes(i)?1:0);
   b.tabIndex=i===25?0:-1;
  });
  focus=25;mode(-1)
 }
 button(actions,'Restart',restart);restart()
}
function giggles(stage,say,note){
 // A sequence from the visit and a clearly separated sketch of one proposed fix.
 const phase=add(stage,'div',null,'pawn-phase');
 const board=miniature(stage,'',`
  <g stroke="#513322" stroke-width="3">
   <path d="M14 95Q15 83 25 82L516 82Q528 83 528 94L526 198Q526 210 515 210L26 208Q14 209 14 195Z" fill="#c4894b"/>
   <path d="M14 86Q14 76 25 76L516 76Q528 76 528 88L526 189Q526 199 515 199L26 198Q14 198 14 185Z" fill="#feedca"/>
   <path d="M29 103Q29 94 38 94L169 92L169 181L40 182Q29 182 29 171Z" fill="#bce3dc"/>
   <path d="M173 92L364 94L363 182L173 181Z" fill="#ffd342"/>
   <path d="M369 92L499 94Q513 94 512 106L511 169Q511 182 500 181L368 182Z" fill="#f699bb"/>
   <path d="M197 137L214 138M208 131L215 138L207 145M315 138L337 138M330 131L338 138L330 145" fill="none"/>
   <path d="M436 111L457 149L414 150Z" fill="#fff9ee"/>
   <ellipse cx="265" cy="147" rx="37" ry="14" fill="#ab6b10"/>
   <ellipse class="trigger-disc" cx="265" cy="140" rx="37" ry="13" fill="#eb7648"/>
   <g class="tiny-pawn">
    <ellipse cx="93" cy="149" rx="33" ry="10" fill="#173374"/>
    <path d="M60 146Q81 121 80 94L107 94Q109 125 126 146Q99 160 60 146Z" fill="#3665b6"/>
    <circle cx="93" cy="77" r="24" fill="#3665b6"/>
    <path d="M78 76Q80 65 89 63M86 110L80 130" fill="none" stroke="#c7e5ff" stroke-width="5"/>
   </g>
   <g class="counting-finger">
    <path d="M253 -10L251 124Q254 145 274 135Q280 131 280 115L280 67Q301 84 316 67Q335 72 341 57Q356 56 356 39L360 -10" fill="#f5b77f"/>
    <path d="M316 67L317 35M341 57L343 29M257 131L258 118Q264 112 272 117L272 132" fill="#ffdab7"/>
   </g>
   <path class="finger-spark" d="M234 115L218 99M244 98L237 77M296 114L310 99M288 98L291 89" fill="none" stroke-width="5"/>
  </g>`);
 const question=add(stage,'strong');
 const pads=add(stage,'div',null,'pads');
 // Show a recognisable shape even before the classroom photograph downloads.
 const shapes = [
  'M16 2 31 29H1Z', 'M3 3H29V29H3Z',
  'M16 2a14 14 0 1 0 0 28a14 14 0 1 0 0-28',
  'M16 1 20 11 31 12 23 19 25 30 16 24 7 30 9 19 1 12 12 11Z'
 ];
 const controlsPhoto = new Image();
 controlsPhoto.src=new URL(asset+'giggles/final-documentation/shape-controls.webp',import.meta.url).href;
 let attempts=0,step=0;
 const hints=['Try again.','Hint · The shape has no corners.','It’s the circle. Press it to finish the turn.'];
 for(const [i,name] of ['Triangle','Square','Circle','Star'].entries()){
  const b=button(pads,'',()=>{
   resetTurn.disabled=false;
   if(name==='Circle'){
    say('Circle! '+(attempts<3?'One point. ':'Answer revealed. No point this turn. ')+'Pass the turn to the next player.');
    [...pads.children].forEach(p=>p.disabled=true);
    compare.focus();
    if(step===0)note('findings','The shape was right, but the question began while the pawn was still at the start. What should count as arrival?','Classroom findings');
    else note('next','Would the new sensor start each question on time? That still needs a classroom test.','Next test')
   }else{
    say(hints[Math.min(2,attempts++)]);
    if(attempts===1)note('feedback','The question stays active. A second miss unlocks a hint specific to this shape.','Hint logic');
    else if(attempts===2)note('feedback','The hint gives a clue without moving on. One more miss reveals the shape.','Hint logic');
    else note('feedback','Even after the answer appears, the child finishes the turn by pressing the right shape. No point is added after a reveal.','Hint logic');
   }
   b.dataset.result=name==='Circle'?'correct':'retry'
  },'shape');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 32 32');
  svg.setAttribute('width','32');
  svg.setAttribute('height','32');
  svg.setAttribute('aria-hidden','true');
  const icon=document.createElementNS(svg.namespaceURI,'path');
  icon.setAttribute('d',shapes[i]);
  icon.setAttribute('fill','#134baf');
  svg.append(icon);
  b.append(svg);
  b.style.backgroundImage='none';
  b.dataset.working=String(name==='Square'||name==='Circle');
  b.title=b.dataset.working==='true'?name:name+' (inactive on the prototype)';
  b.setAttribute('aria-label',b.title);
 }
 controlsPhoto.decode().then(()=>{
  if(!pads.isConnected)return;
  for(const key of pads.children){
   key.style.removeProperty('background-image');
   key.querySelector('svg')?.remove();
  }
 }).catch(()=>{ /* Keep the inline controls if the photo is unavailable. */ });
 const compare=button(stage,'',()=>{step=(step+1)%3;reset()},'compare-pawn');
 const resetTurn=button(stage,'Restart turn',()=>{step=0;reset();pads.querySelector('button:enabled')?.focus()},'reset-turn');
 function reset(){
  attempts=0;stage.dataset.turn=step;resetTurn.disabled=step===0;
  [...pads.children].forEach(p=>{p.disabled=step===1||p.dataset.working!=='true';delete p.dataset.result});
  phase.textContent=['Touch sensor · Early start','Proposed · Pawn sensor','Proposed · Pawn sensor'][step];
  board.setAttribute('aria-label',['A counting finger triggers the question before the blue pawn moves.','The same finger touches the sensor while the pawn waits.','The blue pawn reaches the sensor.'][step]);
  question.textContent=step===1?'Waiting for the pawn…':'Which shape matches a ball?';
  compare.textContent=['Try pawn sensor','Move the pawn','Replay touch sensor'][step];
  say(['Only Square and Circle worked on the board. Try a shape or compare the proposed sensor.','The finger touches the same space. This time the board waits.','The pawn arrived. Choose Square or Circle to finish the turn.'][step]);
  if(!step)note('findings','A finger could start a question while counting spaces. This example uses the ball prompt from our question bank. We could not verify which prompts ran in class.','Classroom findings');
  else note('next','A magnet or tag could identify the pawn. Children have yet to try this change.','Next test')
 }
 reset()
}
function dashboard(stage,say,note){
 const options=add(stage,'div',null,'audio-options');
 const a=button(options,'A · Status',()=>{receiptMode=false;show()});
 const b=button(options,'B · Receipt',()=>{receiptMode=true;show()});
 const route=add(stage,'div',null,'route');
 add(route,'strong','500 m · Turn left');
 add(route,'span','18 min');
 const face=add(stage,'div',null,'screen');
 const map=add(face,'div',null,'route-map');
 map.setAttribute('role','img');map.setAttribute('aria-label','Route from the prototype with a left turn ahead');
 const player=add(face,'div');
 const cover=add(player,'div',null,'record-cover');
 const state=add(player,'small');
 const track=add(player,'strong');
 let receiptMode=false,playing=true,active=0,waiting=false,checked=false;
 const toggle=button(player,'Pause',()=>{playing=!playing;show();say(state.textContent+' · '+track.textContent)});
 const next=button(player,'Next track',()=>{
  if(waiting){active=1-active;waiting=false;checked=true}
  else{waiting=true;checked=false}
  show()
 });
 const receipt=add(stage,'div',null,'receipt');
 const status=add(receipt,'span');
 const extra=add(receipt,'span');
 function show(){
  selectOne(options,receiptMode?b:a);
  state.textContent=waiting?'Last confirmed':playing?'Now playing':'Paused';
  toggle.textContent=playing?'Pause':'Play';
  toggle.disabled=waiting;
  next.textContent=waiting?'Check playback state':'Next track';
  track.textContent=active?'Open coast':'City morning';
  cover.dataset.track=active;
  const target=active?'City morning':'Open coast';
  const prefix=receiptMode?'Receipt. ':'Status. ';
  receipt.dataset.status=waiting?'waiting':'confirmed';
  status.textContent=waiting?target+' · Playback unknown':track.textContent+' · '+(playing?'Playing':'Paused');
  extra.hidden=!receiptMode;
  extra.textContent=waiting?'Next reached this device. The player hasn’t confirmed the change.':checked?'The player confirmed the track. No second skip.':'The player confirmed the current track.';
  reveal(receipt);
  if(waiting){
   say(prefix+'Reply lost. Compare A and B, then check playback.');
   note('constraints','Checking playback asks what is playing without skipping again.','Lost response');
  }else if(checked){
   say(prefix+track.textContent+' confirmed. The route stayed in view.');
   note('reflection','A silent demo leaves one question for drivers. Is the receipt worth the extra reading?','Driver test plan');
  }else{
   say(prefix+'Try Next track to simulate a lost reply.');
   note('states','Compare A and B on the same track change. B also shows what the device received.','Compare playback states');
  }
 }
 show()
}
function booking(stage,say,note){
 const phone=add(stage,'div',null,'phone');
 let time,kind,specialty='',original=true,query='';
 function step(n){
  phone.replaceChildren();phone.dataset.step=n;
  if(n)add(phone,'small','ConnectAid · Step '+(n+1)+' of 4');
  const bar=add(phone,'div',null,'booking-bar');bar.style.setProperty('--progress',(n+1)*25+'%');
  if(n)add(phone,'strong',['','Choose a time','Review visit','Visit booked'][n]);
  if(!n){
   const versions=add(phone,'div',null,'search-versions');
   versions.setAttribute('role','group');
   versions.setAttribute('aria-label','Compare specialty selection');
   const earlier=button(versions,'Earlier',()=>compare(true));
   const revised=button(versions,'Revised',()=>compare(false));
   const prompt=add(phone,'div','Find a dermatologist','search-task');
   const search=add(phone,'input');search.type='search';search.placeholder='Try “dermatologist”';
   search.autocomplete='off';
   search.setAttribute('aria-label','Search specialties');
   const results=add(phone,'div',null,'care-options');
   const options=['Cardiology','General medicine','Dermatology'];
   function filter(){
    const term=original?'':search.value.trim().toLowerCase().replace(/ologist$/,'ology');
    results.replaceChildren();
    for(const name of options.filter(item=>item.toLowerCase().includes(term))){
     const option=button(results,name,()=>{
      specialty=name;
      selectOne(results,option);
      for(const visit of actions.children)visit.disabled=false;
      say('Choose a visit type for '+specialty+'.')
     });
     option.setAttribute('aria-pressed',String(name===specialty));
    }
    const found=results.childElementCount;
    // A search can resolve one specialty. Never choose by list position.
    if(!found)add(results,'span','No match in this sample.');
    if(term && found===1){
     results.firstChild.setAttribute('aria-pressed','true');
     specialty=results.firstChild.textContent;
    }
    const ready=!!results.querySelector('[aria-pressed="true"]');
    for(const item of actions.children)item.disabled=!ready;
    say(!found?'Try “dermatologist” or clear your search.':ready?'Choose a visit type for '+specialty+'.':'Choose a category or search by specialty.');
   }
   const actions=add(phone,'div',null,'visit-actions');
   for(const t of ['In clinic','Video call'])button(actions,t,()=>{kind=t;step(1)},'visit-action');
   function compare(previous,replay=true){
    if(original!==previous){specialty='';query='';}
    original=previous;
    selectOne(versions,original?earlier:revised);
    prompt.hidden=!original;search.hidden=original;
    search.value=query;
    filter();
    if(original){
     if(!specialty)say('Browse categories or try Revised for the same task.');
     note('testing--review-doctor-search','This demo shows the original category route. The search box also mentioned specialties, and people tried typing one.','Search finding');
    }else{
     note('testing--review-doctor-search','We connected specialty search to booking. The category route stayed available. We have yet to retest the change.','Search finding');
     if(!specialty&&!query)say('Find a dermatologist by typing a specialty.');
    }
    if(replay)reveal(original?prompt:search);
   }
   compare(original,false);
   search.oninput=()=>{specialty='';query=search.value;filter()};
  }
  if(n>=1)add(phone,'p',specialty+' · '+kind+(n>1?' · Tomorrow at '+time:''));
  if(n===1)for(const t of ['10:30 am','2:15 pm'])button(phone,t,()=>{time=t;step(2)});
  if(n===2)button(phone,'Confirm visit',()=>step(3));
  if(n)button(phone,n===3?'Start again':'Back',()=>{
   if(n===3){original=true;query='';specialty=''}
   step(n===3?0:n-1)
  });
  if(n)say(['','Choose an available slot for tomorrow.','Check the time and visit type.','Simulation complete. No appointment was made.'][n]);
  if(n===1||n===2)note('flow','The summary puts time and visit type together so a patient can check both before confirming.','Final screens');
  if(n===3)note('testing--findings','Six people took part in a study covering 11 tasks. The team made six changes that still need testing.','Usability findings');
  if(stage.closest('dialog')?.open)phone.querySelector('button:not([aria-pressed=false]),input:not([hidden])').focus({preventScroll:true})
 }
 step(0)
}
function stories(stage,say,note,rice){
 const rows=rice?[
  ['Probable','The operator holds the pump key'],
  ['Plausible','The grower needs sensor advice'],
  ['Possible','A provider controls the timer'],
  ['Preferred','The farmer controls the valve']
 ]:[
  ['Prescription','A card links to a prescription'],
  ['Stock','The app lists stock'],
  ['Pickup','The pharmacy checks the order']
 ];
 const nav=add(stage,'div',null,'steps');
 nav.setAttribute('role','group');
 nav.setAttribute('aria-label',rice?'Compare futures':'Explore a service step');
 const render=rice?irrigation(stage):collection(stage);
 const title=add(stage,'strong');
 nav.addEventListener('keydown',event=>{
  const buttons=Array.from(nav.children);
  const index=buttons.indexOf(event.target);
  if(index<0)return;
  const dest={Home:0,End:buttons.length-1,ArrowRight:(index+1)%buttons.length,ArrowLeft:(index+buttons.length-1)%buttons.length}[event.key];
  if(!Number.isInteger(dest))return;
  event.preventDefault();
  buttons[dest].focus();
  buttons[dest].click()
 });

 // The same decision can be replayed under a different allocation of control.
 // These are illustrative consequences of a scenario, never field results.
 let intent='', reply='', current=0;
 const choices=add(stage,'div',null,'scenario-actions');
 const first=button(choices,'',()=>choose(0)),second=button(choices,'',()=>choose(1));
 function choose(direction){
   if(rice){
     intent=direction?'later':'now';
   }else if(current===0){
     reply='';
     select(1);
     return;
   }else if(current===1){
     if(direction){reply='wait'}else{reply='';select(2);return}
   }else{
     reply=direction?'unavailable':'ready';
   }
   respond();
 }
 function respond(){
   render(current,rice?intent:reply);
   if(rice){
     first.textContent='Water now';second.textContent='Delay watering';
     for(const control of [first,second])control.setAttribute('aria-pressed',String(control===(intent==='now'?first:intent?second:null)));
     if(!intent)return;
     const now=intent==='now';
     const effect=[
       now?'The operator must unlock the shared pump first.':'The operator must agree to change the slot.',
       now?'The grower can use the sensor reading, if local advice is available.':'The grower needs a reliable reading before risking a delay.',
       now?'A remote provider must override the timer.':'The farmer asks the provider to pause the automatic cycle.',
       now?'The farmer opens the valve directly.':'The farmer keeps the valve closed and decides when to check again.'
     ][current];
     say((now?'Water now':'Delay')+' · '+effect);
     return;
   }
   first.textContent=['Check stock','Request pickup','Simulate confirmation'][current];
   second.hidden=current===0;
   second.textContent=current===1?'Wait for staff':'Simulate shortage';
   if(current!==2)title.textContent=rows[current][1];
   else if(reply==='ready')title.textContent='Staff confirm pickup';
   else if(reply==='unavailable')title.textContent='Staff report a shortage';
   else title.textContent=rows[current][1];
   first.removeAttribute('aria-pressed');second.removeAttribute('aria-pressed');
   if(current===2){
    first.setAttribute('aria-pressed',String(reply==='ready'));
    second.setAttribute('aria-pressed',String(reply==='unavailable'))
   }
   if(!reply)return;
   if(reply==='wait')say('No trip yet. Staff still need to check the prescription and stock.');
   if(reply==='ready')say('Staff confirmed the sample request. The caregiver can plan the trip.');
   if(reply==='unavailable')say('Staff found a shortage. The caregiver can avoid a wasted trip.');
 }
 function select(i){
  current=i;reply='';
  title.textContent=rows[i][1];
  selectOne(nav,nav.children[i]);
  if(rice){
   say('Choose when to irrigate. Switch futures to compare who can act.');
   const insights=[
    'Labour and water pressures can drive adoption before farmers have the support to make their own decisions.',
    'A sensor changes what a grower can see. Advice and training shape who can act on it.',
    'Remote services could change the farmer’s role. Who can retrieve or challenge the records?',
    'This is a value choice. Accessible tools, training and local repair support would all have to work together.'
   ];
   note(i===3?'values':'futures',insights[i],i===3?'Preferred values':'Scenario framework')
  }else{
   say(['Check stock before travelling to the pharmacy.','A listing cannot reserve medicine. Request pickup or wait for a staff check.','Sample request sent. Try either staff response.'][i]);
   if(i===0)note('context','Our caregiver persona keeps a list of medicine names and photos of the packs.','Field research');
   if(i===1)note('selected-service','In the proposed service, caregivers can see the prescription and request collection from the same account.','Service proposal');
   if(i===2)note('next','A collection request still needs a staff handoff. A field pilot would test wait times and whether orders are ready.','Pilot priorities')
  }
  respond();
 }
 rows.forEach(([label],i)=>button(nav,label,()=>select(i)));select(0)
}
const titles={connectaid:'ConnectAid',giggles:'Giggles',syringe:'20 cc syringe',tear:'TEAR','workplace-mode':'Workplace Mode','pixel-mania':'Pixel Mania','jan-aushadhi':'Jan Aushadhi','dhan-drishti':'Dhan Drishti'};
export function demo(root,id){
 root.classList.add('study-modal');
 const project=root.querySelector('small');
 project.textContent=titles[id];
 add(project,'span',id==='tear'?' · Visual preview':id==='giggles'?' · Sample turn':' · Studio demo',id==='tear'||id==='giggles'?'demo-kind':'demo-label');
 const layout=add(root,'div',null,'trial');
 const hands=add(layout,'div',null,'trial-object');
 const stage=add(hands,'div',null,'bench '+id);
 const feedback=add(hands,'p',null,'feedback');feedback.setAttribute('role','status');
 const say=t=>{if(feedback.textContent!==t)feedback.textContent=t};
 const aside=add(layout,'div',null,'trial-note');
 const annotation=add(aside,'div',null,'trial-observation');
 const link=add(aside,'a',null,'trial-source');
 link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button)return;
  event.preventDefault();
  const chapter=link.dataset.chapter;
  root.addEventListener('close',()=>{
   import('./reading.js').then(({openSource})=>openSource(id,chapter)).catch(()=>location.assign(link.href))
  },{once:true});
  root.close()
 });
 let last='';
 function note(chapter,copy,label,chart){
  if(copy===last)return;
  last=copy;
  const url=new URL(location.href);url.hash='project-'+id;url.searchParams.set('chapter',chapter);
  link.dataset.chapter=chapter;link.href=url;link.textContent='See evidence · '+label;
  annotation.replaceChildren();
  if(chart){
   add(annotation,'strong',chart.metric+' / 10');
   for(const [name,value] of [['Original',chart.standard],['Prototype',chart.prototype]]){
    const row=add(annotation,'div',null,'rating');
    add(row,'span',name);
    add(row,'i').style.setProperty('--value',10*value+'%');
    add(row,'b',value.toFixed(1));
   }
  }
  add(annotation,'p',copy);
  reveal(annotation)
 }
 const render={connectaid:booking,syringe:grip,giggles,'pixel-mania':tile,tear:crossing,'workplace-mode':dashboard};
 if(render[id])render[id](stage,say,note);
 else stories(stage,say,note,id==='dhan-drishti')
}

// Both miniatures show the consequences of a choice. All paths and transforms
// come from this module. No user input or fetched text enters the SVG markup.
function miniature(stage, alt, drawing) {
 const frame=add(stage,'div',null,'story-miniature');
 frame.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 232" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+drawing+'</svg>';
 frame.setAttribute('role','img');
 frame.setAttribute('aria-label',alt);
 return frame;
}

function irrigation(stage) {
 // Rows recede with distance and follow the angle of the bund.
 let shoots='';
 for(let r=0;r<3;r++){
  for(let i=0;i<7;i++){
   const s=0.63+r*0.25;
   shoots+='<path transform="translate('+(321+i*35+r*18)+' '+(151+i*1.3+r*31)+') scale('+s+')" d="M-15 -17Q-5 -17 0 0Q3 -18 15 -20L4 -3L0 0L-5 -15L-6 -26L-1 -15L0 0Z" fill="#235238"/>';
  }
 }
 const art=miniature(stage,'A shared pump above a terraced rice field.',`
  <rect width="540" height="232" fill="#ffebbe"/>
  <circle cx="404" cy="62" r="36" fill="#ef8c47"/>
  <g fill="none" stroke="#4f6041" stroke-width="2.5"><path d="M299 44q7 -1 11 5q3 -8 10 -8M337 21q5 0 8 4q2 -6 9 -6M273 32q4 -1 7 3q2 -6 7 -5"/></g>
  <path fill="#e3b770" d="M0 64L97 53L122 59L165 55L256 90L295 86L358 60L398 74L481 34L540 53V135H0Z"/>
  <path fill="#8f9c63" d="M0 79Q70 53 176 76T343 77Q450 112 540 51V141H0Z"/>
  <path fill="#467652" d="M0 94Q108 67 224 95L370 106Q458 99 540 69V140H0Z"/>
  <path fill="#cfce76" d="M0 103Q160 87 337 107Q457 117 540 91V232H0Z"/>
  <path d="M0 114Q179 102 306 112T539 105M0 122Q93 110 343 123T540 117" stroke="#7c953b" fill="none" stroke-width="3"/>
  <g stroke="#183b2c" stroke-width="2.5"><path d="M457 103V77H499V103" fill="#f7dd94"/><path d="M449 80L459 65H496L508 80Z" fill="#c9663f"/><path d="M466 102V89H473V102M485 89H490V95H485Z" fill="#183b2c"/></g>
  <path fill="#97ae49" d="M0 121L176 118L307 232H0Z"/>
  <path fill="#244d30" d="M0 135Q99 119 210 139L321 232H0Z"/>
  <path fill="#759036" d="M0 171Q169 125 245 171L321 232H0Z"/>
  <path fill="#faf3ce" d="M231 125L540 134V232H275Z"/>
  <path class="river-bed" d="M235 129L540 137V232H310Z" fill="#dbcc88"/>
  <path fill="none" d="M264 154L539 164M278 181L540 194M309 214L540 227" stroke="#a89b55" stroke-width="4"/>
  <path class="field-water" d="M242 129L540 137V232H303Z" fill="#8fc6ad"/>
  <path fill="none" d="M270 164L388 167M455 179L495 180M364 189L451 191M360 221H380M451 210H511" stroke="#fff6c0" stroke-width="3"/>
  ${shoots}
  <path fill="#133f33" d="M0 201Q90 166 242 193L310 232H0Z"/>
  <path fill="#88a448" d="M0 217Q113 180 252 206L287 232H0Z"/>
  <g stroke="#133f33" stroke-width="4">
   <path d="M114 207V145Q114 120 141 120H244Q270 120 270 146V158H242V154Q242 147 233 147H153Q141 147 141 157V207Z" fill="#3e8c88"/>
   <path d="M124 194V146Q124 129 143 129H243Q259 129 260 144" stroke="#b7e2cc" stroke-width="5" fill="none"/>
   <path d="M168 111H217V158H168Z" fill="#f4ae4e"/>
   <path d="M181 110V76H203V110" fill="#a36131"/>
   <path d="M172 107V93H212V107Z" fill="#f9cd82"/>
   <path class="valve-arm" d="M143 79L144 67L241 64L243 78Z" fill="#e35c34"/>
   <circle cx="192" cy="73" r="8" fill="#fff4ca"/>
   <path d="M107 184H148V207H107ZM237 147H275V160H237Z" fill="#b7e2cc"/>
  </g>
  <g class="irrigation-stream">
   <path d="M249 162Q246 192 278 195L331 196" fill="none" stroke="#0d827c" stroke-width="15"/>
   <path class="irrigation-ripple" d="M250 162Q250 188 280 190L339 193" fill="none" stroke="#fffad9" stroke-width="4"/>
   <path d="M284 204Q309 211 343 204M287 182Q316 178 326 181" fill="none" stroke="#0d827c" stroke-width="3"/>
  </g>
  <g class="pump-control" stroke="#143f34" stroke-width="4" fill="#fff6d8">
   <path d="M81 101L96 133H110" fill="none" stroke-dasharray="4 6"/>
   <circle cx="62" cy="67" r="40"/>
   <g class="operator"><path d="M50 62V54A12 12 0 0 1 74 54V62" fill="none"/><rect x="44" y="59" width="36" height="27" rx="4" fill="#eca53a"/><path d="M62 70V76"/></g>
   <g class="sensor"><path d="M62 87V69M46 83H78M42 56Q62 35 82 56M51 63Q62 51 73 63" fill="none"/><circle cx="62" cy="69" r="4" fill="#c65432"/></g>
   <g class="provider"><rect x="40" y="49" width="44" height="30" rx="3" fill="#acd9c9"/><path d="M62 79V87M52 87H72M48 68L58 59L64 65L76 57" fill="none"/></g>
   <g class="grower"><path d="M43 77L49 86L70 83L83 67Q85 61 79 61L73 65L74 46Q72 42 68 45L66 58L64 42Q61 38 57 43L58 58L54 46Q49 41 47 49L50 61L45 55Q39 54 40 61Z" fill="#f4aa6f" stroke-width="3"/></g>
  </g>
  <g class="pump-request" stroke="#203622" stroke-width="3">
   <circle cx="264" cy="107" r="21" fill="#ffefb5"/>
   <path class="clock" d="M264 95V108L274 113" fill="none"/>
   <path class="request" d="M258 108L264 95L270 108Q273 117 264 118Q255 117 258 108Z" fill="#20837a"/>
  </g>`);
 return function render(i,intent){
  const flow=i===3 && intent==='now';
  art.dataset.owner=['operator','sensor','provider','grower'][i];
  art.dataset.request=flow?'open':intent||'idle';
  art.setAttribute('aria-label',[
   'A lock marks the shared pump. The operator holds the key.',
   'A sensor at the pump helps the grower assess water needs.',
   'A remote provider controls the irrigation schedule.',
   'The farmer controls the valve.'
  ][i]+' '+(flow?'Water flows across the paddy.':intent==='later'?'The clock shows a requested delay.':intent?'The drop marks a request for water.':'No irrigation chosen.'));
 }
}

function collection(stage){
 const art=miniature(stage,'A clinic, a health card and a pharmacy.',`
  <rect width="540" height="232" fill="#dcebf9"/>
  <circle cx="452" cy="48" r="30" fill="#ffe29c"/>
  <path d="M0 80L70 60L139 94L173 85L253 99L315 88L385 93L540 64V205H0Z" fill="#adcce9"/>
  <path d="M0 161L136 155Q343 172 540 147V232H0Z" fill="#90c4af"/>
  <path d="M0 181L540 166V232H0Z" fill="#f9dcac"/>
  <g stroke="#163961" stroke-width="3" fill="#2d896c">
   <path d="M18 176V144M513 169V128"/>
   <path d="M20 149Q-2 148 4 127Q-4 107 12 99Q19 87 27 100Q40 110 33 126Q46 145 20 149ZM517 143Q488 138 504 109Q495 87 513 84Q527 69 532 100Q550 126 517 143Z"/>
   <path d="M18 138V118M516 138V105M517 126L524 118" fill="none"/>
  </g>
  <g class="clinic" stroke="#163961" stroke-width="3.5" fill="#fbf6e4">
   <path d="M36 174V80H156V174Z"/>
   <path d="M51 118H139V174H51Z" fill="#8dc4ea"/>
   <path d="M82 119V174M110 119V174M96 119V174"/>
   <path d="M69 85V46H124V85" fill="#fff8e8"/>
   <path d="M89 54H103V64H113V77H103V87H89V77H79V64H89Z" fill="#ea725c" stroke-width="2.5"/>
   <path d="M34 98H158V112H34Z" fill="#3566ae"/>
   <path d="M43 166H148V177H43Z"/>
  </g>
  <g class="pharmacy" stroke="#163961" stroke-width="3.5" fill="#fff9e7">
   <path d="M381 164V76H501V164Z"/>
   <path d="M389 132V106H449V132Z" fill="#a1c9dd"/>
   <path d="M460 163V105H489V163ZM389 146H449V153H389Z" fill="#47877c"/>
   <path d="M378 65L501 64L512 98H370Z" fill="#f6734c"/>
   <path d="M394 67L390 96M424 67L423 95M455 67L456 95M485 67L492 95" stroke="#ffefd9" stroke-linecap="butt" stroke-width="15"/>
   <path d="M391 65V42H488V65Z" fill="#fcf1cb"/>
   <path d="M397 119H405V131H397ZM412 113H422V131H412ZM431 117H439V131H431Z" stroke-width="2" fill="#fff7d7"/>
   <path d="M414 53H465"/>
  </g>
  <g stroke="#15345e" stroke-width="3.5" fill="#fff9e4">
   <rect x="211" y="27" width="112" height="151" rx="15" fill="#3a699b" transform="rotate(-4 267 102)"/>
   <rect x="219" y="30" width="109" height="146" rx="13"/>
   <path d="M261 40H286M268 166H278M239 131H309M239 142H292"/>
   <rect x="239" y="55" width="69" height="62" rx="8" fill="#e6f1f9" stroke-width="2"/>
   <g class="rx-paper"><path d="M256 65H284L292 75V107H256Z" fill="#fff"/><path d="M284 65V75H292M264 81H282M264 90H279M264 99H272" stroke-width="2.5"/></g>
   <g class="rx-stock"><rect x="256" y="74" width="34" height="31" rx="4" fill="#69b393"/><path d="M254 68H292V75H254ZM268 81H278V94H268Z" stroke-width="2"/></g>
   <g class="rx-wait"><circle cx="274" cy="86" r="19" fill="#f8c759"/><path d="M274 73V86L283 91" fill="none"/></g>
   <g class="rx-check"><circle cx="274" cy="86" r="20" fill="#117156"/><path d="M264 85L272 92L285 78" stroke="white" stroke-width="5" fill="none"/></g>
   <g class="rx-short"><path d="M274 65L297 104H251Z" fill="#f7b062"/><path d="M274 80V90M274 97V98"/></g>
  </g>
  <path d="M94 194Q185 212 273 199T449 187" stroke="#a88f6e" stroke-width="4" stroke-dasharray="4 9" fill="none"/>
  <path class="delivery-line" d="M94 194Q185 212 273 199T449 187" pathLength="100" stroke="#225292" stroke-width="6" stroke-dasharray="100" fill="none"/>
  <g stroke="#15345e" stroke-width="3" fill="#fff6df"><circle cx="94" cy="194" r="6"/><circle cx="273" cy="199" r="6"/><circle cx="449" cy="187" r="6"/></g>
  <g class="request-token" stroke="#173863" stroke-width="3" fill="#fffbec">
   <g class="envelope"><rect x="-19" y="-13" width="38" height="26" rx="4"/><path d="M-17 -10L0 2L17 -10" fill="none"/></g>
   <g class="package"><path d="M-15 12V-9H15V12Z" fill="#2b8669"/><path d="M-6 -7Q-6 -23 0 -23Q6 -23 6 -7" fill="none"/><path d="M-5 1H5M0 -4V6" stroke="#fff"/></g>
  </g>`);
 return function render(i,reply){
  art.dataset.location=['clinic','phone','shop'][i];
  art.dataset.status=reply||['paper','stock','wait'][i];
  art.setAttribute('aria-label',({
   paper:'The clinic issues a prescription linked to the health card.',
   stock:'The phone shows a stock listing. A pharmacy has not confirmed the supply.',
   wait:i===1?'The caregiver waits for a staff check.':'The request reached the pharmacy. The phone shows a pending reply.',
   ready:'The pharmacy sends confirmation. The phone shows a check mark.',
   unavailable:'A shortage alert arrives. The caregiver can stay home.'
  })[art.dataset.status])
 }
}
