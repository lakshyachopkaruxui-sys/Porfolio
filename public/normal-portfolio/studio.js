import {mountNote} from './notes.js?v=f2a034b60c00';
import {demo} from './demos.js?v=029f268e2233';
const labels = {
  connectaid:'Try booking', syringe:'Rotate the grip', giggles:'Play one turn',
  'pixel-mania':'Draw a tile', 'workplace-mode':'Try the dashboard',
  'jan-aushadhi':'Follow a prescription', tear:'Open the seam', 'dhan-drishti':'Who decides when to water the field?'
};
// Keep distinct studies separate. The same person may have contributed to more than one method.
const results = {
  connectaid:['Design system and testing','6 participants · 11 tasks','9 usability findings','testing--review-doctor-search'],
  syringe:['Grip and scale redesign','25 survey responses · 3 practitioners','Compare 21 ratings','evaluation--review-grip-security-against-slipping'],
  giggles:['Electronics and game logic','1 adult and 3 children · 1 visit','The early sensor trigger','findings'],
  'pixel-mania':['Game design and prototype','Informal exhibition feedback','What visitors drew','exhibition'],
  'workplace-mode':['Driver research and prototypes','34 survey responses · 13 interviews','2 dashboard versions','states'],
  'jan-aushadhi':['App and card design','Team fieldwork · 60 survey responses','A caregiver’s medicine list','context'],
  tear:['Environments and gestures','1 recorded playtest · VR feedback','Where a visitor got stuck','first-feedback'],
  'dhan-drishti':['Independent futures study','Secondary research · 4 scenarios','Compare futures','futures']
};
function add(parent,tag,words,cls){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(words)el.textContent=words;
  parent.append(el);
  return el;
}
function button(parent,text,fn,cls){
  const el=add(parent,'button',text,cls);
  el.type='button';el.onclick=fn;
  return el;
}
// A single disclosure keeps the mobile masthead in one row.
const header = document.querySelector('.site-header');
const toggle = header.querySelector('.menu-trigger');
const small = matchMedia('(max-width:960px)');
const nav = header.querySelector('#studio-nav');
function menu(open) {
  toggle.hidden=!small.matches;
  toggle.setAttribute('aria-expanded',String(open));
  toggle.textContent=open?'Close':'Menu';
  nav.hidden=small.matches && !open;
  header.classList.toggle('menu-open',open);
}
toggle.onclick=()=>menu(nav.hidden);
nav.addEventListener('click',e=>{
  if(e.target.closest('a') && small.matches)menu(false);
});
document.addEventListener('pointerdown',e=>{
  if(!nav.hidden && small.matches && !header.contains(e.target))menu(false);
});
header.addEventListener('focusout',e=>{
  if(small.matches && e.relatedTarget && !header.contains(e.relatedTarget))menu(false);
});
header.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !nav.hidden && small.matches){menu(false);toggle.focus()}
});
small.addEventListener('change',()=>menu(false));
menu(false);

const frame=document.querySelector('.proof-frame');
const sketch=document.querySelector('.paper-sliver');
sketch.onclick=()=>showDemo('syringe',sketch);
const photoNames={portrait:'Lakshya Chopkar',connectaid:'ConnectAid',syringe:'20 cc syringe'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const triggers=[...document.querySelectorAll('[data-sample]')];
const reset=document.querySelector('[data-pick=portrait]');
let lastSample;
function backToPhoto(){
  select('portrait');
  lastSample?.focus({preventScroll:true});
  display('portrait');
}
reset.onclick=backToPhoto;
reset.hidden=true;
reset.addEventListener('keydown',e=>{ if(e.key==='Escape') backToPhoto() });
const clip='./assets/cases/syringe/evidence/syringe-studio-v2.webp';
let pinned='portrait', playTimer, stopTimer, video;
let inView=true, previewed=false;
function stopFilm(){
  clearTimeout(playTimer);
  clearTimeout(stopTimer);
  video?.pause();
}
function canPreview(){
  return frame.dataset.show==='syringe' && inView && !reduced.matches &&
    !document.hidden && !navigator.connection?.saveData && !document.querySelector('dialog[open]');
}
function startFilm(){
  if(previewed||!canPreview())return;
  playTimer=setTimeout(()=>{
    if(!canPreview())return;
    previewed=true;
    if(!video.src)video.src='./grip-motion.mp4';
    else if(video.readyState)video.currentTime=0;
    video.play().then(()=>{
      if(!canPreview())return stopFilm();
      stopTimer=setTimeout(stopFilm,4400);
    }).catch(()=>{});
  },280);
}
window.addEventListener('blur',stopFilm);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFilm()});
new MutationObserver(()=>{
  if(document.querySelector('dialog[open]'))stopFilm();
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
const launch=button(document.querySelector('.proof-caption'),'',()=>showDemo(pinned,launch),'hero-demo');
launch.hidden=true;
launch.setAttribute('aria-haspopup','dialog');
const names={connectaid:'ConnectAid',syringe:'20 cc syringe'};
const help=add(document.querySelector('#studio-frame'),'span','Select a sample, then use the demo button below the photograph.','visually-hidden');
help.id='sample-hint';
const nudge=add(document.querySelector('.proof-caption'),'span','','sample-tip');
nudge.setAttribute('aria-hidden','true');
nudge.hidden=true;
// The pinned sample and its caption share one keyboard action.
frame.addEventListener('click',()=>{
  if(!launch.hidden && frame.dataset.show===pinned)launch.click();
});
function select(id){
  pinned=id;
  launch.hidden=id==='portrait';
  if(!launch.hidden){
    launch.textContent=labels[id];
    launch.setAttribute('aria-label',labels[id]+' · '+names[id]+' demo');
  }
  display(pinned);
}
launch.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    backToPhoto()
  }
});
function display(id,via){
  if(id!==frame.dataset.show){
    stopFilm();
    previewed=false;
  }
  const panel=frame.querySelector('[data-view="'+id+'"]');
  if(id==='connectaid' && !panel.firstChild){
    const img=add(panel,'img');
    img.alt='ConnectAid patient home screen on an Android phone';
    img.src='./assets/android-mockup/connectaid-home.webp';
  }
  if(id==='syringe'){
    if(!video){
      video=add(panel,'video');video.playsInline=true;video.muted=true;video.poster=clip;
      video.setAttribute('aria-label','Turntable view of the syringe with a shaped thumb rest and finger flange');
      video.preload='none';
    }
  }
  const sameView=frame.dataset.show===id;
  frame.dataset.show=id;
  if(!sameView && id==='syringe')startFilm();
  nudge.hidden=!via||pinned===id||id==='portrait';
  if(!nudge.hidden)nudge.textContent=via==='key'?'Enter to select demo':'Click to pin the demo';
  sketch.inert=pinned!=='portrait';
  reset.hidden=pinned==='portrait'||pinned!==id;
  launch.hidden=pinned==='portrait'||pinned!==id;
  frame.classList.toggle('try-sample',!launch.hidden);
  for(const box of frame.children)box.setAttribute('aria-hidden',String(box!==panel));
  document.querySelector('#proof-title').textContent=photoNames[id];
  for(const el of triggers)el.setAttribute('aria-pressed',String(el.dataset.sample===pinned));
}
for(const el of triggers){
  const id=el.dataset.sample;
  el.setAttribute('aria-controls','studio-frame');
  if(id!=='portrait')el.setAttribute('aria-describedby','sample-hint');
  el.setAttribute('aria-pressed',String(id===pinned));
  el.onpointerenter=e=>{if(e.pointerType==='mouse')display(id,'mouse')};
  el.onpointerleave=e=>{if(e.pointerType==='mouse' && pinned!==id)display(pinned)};
  el.onfocus=()=>{if(el.matches(':focus-visible')) display(id,'key')};
  el.onblur=()=>display(pinned);
  el.onclick=e=>{
    lastSample=el;
    select(pinned===id?'portrait':id);
    if(e.detail===0 && pinned===id)launch.focus({preventScroll:true});
  };
  el.onkeydown=e=>{if(e.key==='Escape')select('portrait')};
}
reduced.addEventListener('change',stopFilm);
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;
  if(!inView)stopFilm();
}).observe(frame);
const grid=document.querySelector('#project-grid');
const formats=document.querySelector('.work-format');
formats.hidden=false;
const choices=formats.querySelectorAll('button');
for(const b of choices)b.onclick=()=>{
  if(b.dataset.format==='notes') grid.querySelectorAll('.project-card').forEach(mountNote);
  grid.dataset.format=b.dataset.format;
  const total=grid.querySelectorAll('.project-card').length;
  document.querySelector('#result-count').textContent=b.textContent+' · '+total+(total===1?' project':' projects');
  for(const other of choices)other.setAttribute('aria-pressed',String(other===b));
};
export function installDemo(copy,id){
  const card=copy.classList.contains('project-copy');
  let controls=copy;
  if(card){
    if(grid.dataset.format==='notes')mountNote(copy.closest('.project-card'));
    const [role,method,evidence,chapter]=results[id];
    const proof=add(copy,'p',null,'card-proof');
    const heading=copy.querySelector('.project-heading');
    const byline=add(heading,'span',null,'my-part');
    add(byline,'span','My contribution: ','visually-hidden');
    byline.append(role);
    const scope=add(proof,'span',null,'study-scope');
    add(scope,'span','Research: ','visually-hidden');
    scope.append(method.replace(/(\d+) (participants|tasks|survey|practitioners|adult|children|visit|interviews|recorded|scenarios)/g,'$1\u00a0$2'));
    const entry=add(proof,'a',evidence,'quick-evidence');
    entry.dataset.chapter=chapter;
    entry.setAttribute('aria-label',evidence+' · '+heading.querySelector('h3').textContent.trim());
    entry.href='./?view=index&chapter='+chapter+'#project-'+id;
    entry.addEventListener('click',event=>{
      if(event.button!==0||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
      event.preventDefault();
      document.dispatchEvent(new CustomEvent('portfolio:open-study',{detail:{id,chapter,launcher:entry}}));
    });
    heading.after(proof);
    controls=add(copy,'div',null,'studio-controls');
    const link=copy.querySelector('.project-link');
    controls.prepend(link);
    const figure=copy.closest('.project-card').querySelector('.project-art');
    figure?.addEventListener('click',event=>{
      if(event.target.closest('button,a,input,video[controls]'))return;
      if(event.ctrlKey||event.metaKey)window.open(link.href,'_blank','noopener');
      else link.click();
    });
  }
  const action={'workplace-mode':'Try dashboard','jan-aushadhi':'Explore app','dhan-drishti':'Try irrigation'}[id] || labels[id];
  const opener=button(controls,action,()=>{
    if(id==='jan-aushadhi'){
      document.dispatchEvent(new CustomEvent('portfolio:open-study',{detail:{id,chapter:'patient-app',launcher:opener}}));
    }else showDemo(id,opener);
  },'demo-open');
  opener.setAttribute('aria-haspopup','dialog');
  if(card){
    const name=copy.querySelector('h3').textContent;
    opener.setAttribute('aria-label',action+' · '+name);
    copy.querySelector('.project-link').setAttribute('aria-label','Read case study · '+name);
  }
}
function showDemo(id,opener){
    const modal=add(document.body,'dialog',null,'studio-modal');
    modal.setAttribute('aria-label',labels[id]);
    button(modal,'Close',()=>modal.close(),'exit');
    add(modal,'small',document.querySelector('[data-project="'+id+'"] h3')?.textContent||'Studio demo');
    add(modal,'h2',labels[id]);
    demo(modal,id);
    modal.onclose=()=>{
      for(const media of modal.querySelectorAll('video,audio'))media.pause();
      modal.remove();if(opener.isConnected)opener.focus({preventScroll:true});
    };
    modal.addEventListener('click',e=>{
      if(e.target!==modal)return;
      const rect=modal.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close();
    });
    modal.showModal();
}
