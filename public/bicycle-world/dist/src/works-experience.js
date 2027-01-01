import {loadAssetBytes,withinDeadline} from './loading.js';
import {roomMapButton} from './room-map-navigation.js';
import * as THREE from 'three';
import {createWorksStudio,WORKS_DISPLAY_APERTURE} from './works-room-architecture.js';
import {fitWorkCover, worksPixelRatio} from './work-cover-frame.js';
import {PLAY_WORK_PROJECTS,PLAY_WORK_OVERVIEWS,PLAY_WORK_COVERS} from './play-work-catalog.js';
import {configureCaseStudyLink,CASE_STUDY_LINK_NOTE} from './portfolio-route.js';
import {personalRoomContent} from './personal-room-content.js';
import {getHorizontalNavigation,getBoundaryNavigation,isKeyboardShortcutBlocked,consumeNavigationKey} from './keyboard-navigation.js';

const processSamples={
  "connectaid": [
    [
      "../../normal-portfolio/assets/cases/connectaid/evidence/sketch-crazy8s-cropped.webp",
      "Early consultation sketches"
    ],
    [
      "../../normal-portfolio/assets/cases/connectaid/evidence/review-home.webp",
      "Home screen review"
    ]
  ],
  "giggles": [
    [
      "../../normal-portfolio/assets/cases/giggles/build-photos/IMG-20260816-WA0018.jpg",
      "Building the game board"
    ],
    [
      "../../normal-portfolio/assets/cases/giggles/field-visit/session-board-reader.jpg",
      "A player reaches for the card reader"
    ]
  ],
  "pixel-mania": [
    [
      "../../normal-portfolio/assets/cases/pixel-mania/figma-exports/sketch-layout.webp",
      "Drawing board layout sketch"
    ],
    [
      "../../normal-portfolio/assets/cases/pixel-mania/figma-exports/game-tutorial.webp",
      "In-game tutorial"
    ]
  ],
  "syringe": [
    [
      "../../normal-portfolio/assets/cases/syringe/evidence/lakshya-sketches-1600.webp",
      "Early grip sketches"
    ],
    [
      "../../normal-portfolio/assets/cases/syringe/evidence/prototype-in-hand.webp",
      "Holding the printed prototype"
    ]
  ],
  "workplace-mode": [
    [
      "../../normal-portfolio/assets/cases/workplace-mode/evidence/affinity-map-preview.webp",
      "Research affinity map"
    ],
    [
      "../../normal-portfolio/assets/cases/workplace-mode/audio-refinement/audio-comparison.svg",
      "Playback state comparison"
    ]
  ],
  "jan-aushadhi": [
    [
      "../../normal-portfolio/assets/cases/jan-aushadhi/evidence/purchase-sequence.webp",
      "Medicine purchase sequence"
    ],
    [
      "../../normal-portfolio/assets/cases/jan-aushadhi/presentation-20261108/card-app-original-v2.webp",
      "Health card and app concept"
    ]
  ],
  "tear": [
    [
      "../../normal-portfolio/assets/cases/tear/final-room-20261110.png",
      "Room prototype"
    ],
    [
      "../../normal-portfolio/assets/cases/tear/final-forest-20261110.png",
      "Forest prototype"
    ]
  ],
  "dhan-drishti": [
    [
      "../../normal-portfolio/assets/cases/dhan-drishti/visuals/era-green-revolution-v2.webp",
      "Green Revolution illustration"
    ],
    [
      "../../normal-portfolio/assets/cases/dhan-drishti/visuals/concept-aqua-rice-1024.webp",
      "Rice cultivation concept"
    ]
  ]
};

const viewport=()=>({width:Math.max(1,globalThis.innerWidth||1280),height:Math.max(1,globalThis.innerHeight||720)});
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const bounded=(index,count)=>Math.max(0,Math.min(Math.max(0,count-1),Math.round(Number(index)||0)));

/** Fixed exhibition coordinates: adding projects expands the data arc, not buildings. */
export function worksProjectPose(index,count,view={width:1280,height:720}){
  count=Math.max(1,count);index=Math.max(0,Math.min(count-1,Number(index)||0));
  const radius=Math.max(40,(count-1)*10.6/1.2),angle=0;
  const exhibit=new THREE.Vector3(Math.sin(angle)*radius,4.25,radius-Math.cos(angle)*radius-1.6);
  const normal=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
  // Keep the artwork in the region above the caption at short and narrow sizes.
  const width=Math.max(1,view.width),height=Math.max(1,view.height),fov=39;
  const top=height<520?65:width<760?135:100,bottom=height-(width<760?138:100);
  const available=Math.max(90,bottom-top);
  const tangent=2*Math.tan(THREE.MathUtils.degToRad(fov/2));
  const distance=Math.max(5.75*height/(available*tangent),(WORKS_DISPLAY_APERTURE.width+1)*height/(width*tangent),13);
  const target=exhibit.clone();target.y-=((height-top-bottom)/2)*distance*tangent/height;
  const position=target.clone().addScaledVector(normal,distance);
  return {exhibit,normal,angle,rotationY:-angle,position,target,distance,fov,radius};
}

/** Bounded async ownership. Stale images cannot re-enter a newly selected window. */
export function createWorksTexturePool({load,dispose=value=>value?.dispose?.(),onChange=()=>{},max=3}){
  const cache=new Map(),pending=new Map();let wanted=new Set(),dead=false,peak=0;
  function drop(key){const value=cache.get(key);if(!value)return;cache.delete(key);onChange(key,null,'evicted');dispose(value);}
  const failures=new Set();
  function schedule(){
    if(dead||pending.size)return;
    const key=[...wanted].find(key=>!cache.has(key)&&!failures.has(key));
    if(key===undefined)return;
    const controller=new AbortController();pending.set(key,controller);
    (async()=>{
      let value;
      try{value=await load(key,{signal:controller.signal});}
      catch{/* A retry stays available for the selected artwork. */}
      if(pending.get(key)===controller)pending.delete(key);
      if(dead||!wanted.has(key)||controller.signal.aborted){if(value)dispose(value);}
      else if(value){cache.set(key,value);peak=Math.max(peak,cache.size);onChange(key,value,'loaded');}
      else{failures.add(key);onChange(key,null,'error');}
      schedule();
    })();
  }
  return {
    select(keys){
      if(dead)return;
      wanted=new Set([...new Set(keys)].slice(0,max));
      const [first]=wanted;
      for(const key of cache.keys())if(!wanted.has(key))drop(key);
      for(const key of failures)if(!wanted.has(key))failures.delete(key);
      for(const [key,controller]of pending)if(!wanted.has(key)||(key!==first&&!cache.has(first))){
        pending.delete(key);controller.abort();
      }
      schedule();
    },
    retry(key){failures.delete(key);schedule();},
    get:key=>cache.get(key)||null,
    clear(){wanted=new Set();for(const controller of pending.values())controller.abort();pending.clear();failures.clear();for(const key of [...cache.keys()])drop(key);},
    dispose(){if(dead)return;this.clear();dead=true;},
    get stats(){return {cached:cache.size,pending:pending.size,wanted:wanted.size,peak,disposed:dead};}
  };
}

/** One independent room, three reusable exhibits, no additional renderer. */
export function createWorksRoomScene(count){return createWorksStudio(count,worksProjectPose);}

/** Reversible threshold trajectory in the selected exhibit's local coordinates. */
export function worksEntrancePose(index,count,view,progress){
  const pose=worksProjectPose(index,count,view),p=THREE.MathUtils.clamp(progress,0,1);
  // The door opens before the camera crosses its frame. The selected work stays ahead.
  const travel=ease(THREE.MathUtils.clamp((p-.12)/.88,0,1));
  const position=pose.position.clone().addScaledVector(pose.normal,(1-travel)*9.2);
  const target=pose.target.clone();
  position.y+=Math.sin(p*Math.PI)*.18;
  return {...pose,position,target,openness:ease(Math.min(1,p/.64)),progress:p};
}

export function createWorksExperience({renderer,onOpen=()=>{},onClose=()=>{},onPortfolio=()=>{},onPlace=()=>{},isReduced=()=>false}={}){
  if(!renderer?.domElement)throw new Error('Works Room requires the existing renderer.');
  const projects=PLAY_WORK_PROJECTS,dialog=document.createElement('dialog');dialog.id='works-experience';dialog.setAttribute('aria-labelledby','works-room-title');
  dialog.innerHTML=`<div class="works-shell"><div class="works-canvas" tabindex="0" role="region" aria-label="Works Room. A and D or Left and Right browse projects. Home and End jump to the first or last. Enter opens the selected project summary."></div><div class="works-entry-curtain" aria-hidden="true"></div><header class="works-header"><div><h1 id="works-room-title">The Works Room</h1></div><nav aria-label="Works Room navigation"><button type="button" data-works-index>All projects</button><button type="button" data-works-index-close hidden>3D room</button><button type="button" data-works-places>Other places</button><span class="mode-switch" data-mode-switch data-works-portfolio>Portfolio / Play</span><button data-room-return type="button" data-works-back>Back to garden</button>${roomMapButton}</nav></header><section class="works-caption" aria-labelledby="works-selected-title"><p class="works-eyebrow" data-works-number></p><h2 id="works-selected-title" class="works-assistive"></h2><p class="works-project-type" data-works-category></p><div class="works-actions"><button type="button" data-works-prev>Previous</button><button type="button" class="works-primary" data-works-summary>Project summary</button><button type="button" data-works-next>Next</button></div></section><p class="works-status" role="status" aria-live="polite" data-works-status></p><button type="button" class="works-retry" data-works-retry hidden>Retry cover</button><section class="works-places" aria-labelledby="works-places-title" hidden><header><h2 id="works-places-title">A different side of Lakshya.</h2><nav class="room-action-bar" aria-label="Room navigation"><button data-room-return type="button" data-works-places-close>Back to the room</button>${roomMapButton}</nav></header><div data-works-place-list></div></section><section class="works-index" aria-labelledby="works-index-title" hidden><header><div><p class="works-eyebrow">THE WORKS ROOM</p><h2 id="works-index-title" tabindex="-1">Projects</h2></div></header><p data-works-count></p><div data-works-list></div></section><section class="works-reading" aria-labelledby="works-overview-title" hidden><header><p class="works-eyebrow" data-works-reading-kind>PROJECT OVERVIEW</p><nav class="room-action-bar" aria-label="Room navigation"><button data-room-return type="button" data-works-read-close>Back to projects</button>${roomMapButton}</nav></header><article data-works-article></article></section></div>`;
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),host=q('.works-canvas'),curtain=q('.works-entry-curtain'),shell=q('.works-shell'),caption=q('.works-caption'),header=q('.works-header'),reading=q('.works-reading'),indexView=q('.works-index'),places=q('.works-places');
  const events=[];function listen(element,type,handler){element.addEventListener(type,handler);events.push(()=>element.removeEventListener(type,handler));}
  let curtainOpen=0;
  let room=null,dead=false,phase='closed',selected=0,queuedSelection=null,arcIndex=0,transition=null,thresholdProgress=1,dirty=true,previousFocus=null,previousHost=null,previousSibling=null,previousCanvasStyle='',rendererState=null,renderedFrames=0,lastSubFocus=null,hover=null,drag=null,errors=new Set();
  let profile=null,profileClock=0,summaryReturn=null,placesReturn=null;
  const heldNavigationKeys=new Set();
  if(globalThis.location&&new URLSearchParams(globalThis.location.search).get('worksProfile')==='1'){
    profile=document.createElement('details');profile.className='works-profile';profile.innerHTML='<summary>Works diagnostics</summary><pre></pre>';shell.append(profile);
  }
  const coverTimings=profile?new Map():null;
  function stampCover(index,stage){
    if(!coverTimings)return;
    if(stage==='request'||!coverTimings.has(index))coverTimings.set(index,{});
    coverTimings.get(index)[stage]=Math.round(performance.now());
  }
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const pool=createWorksTexturePool({
    async load(index,{signal}){
      const artifact=PLAY_WORK_COVERS[projects[index]?.id];if(!artifact)return null;
      const url=new URL('../'+artifact.src.replace(/^\.\//,''),import.meta.url);
      stampCover(index,'request');
      const bytes=await loadAssetBytes(url,{signal});stampCover(index,'received');
      signal.throwIfAborted();
      const image=new Image(),localURL=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
      try{
        image.src=localURL;
        await withinDeadline(image.decode(),30000,{signal});
        signal.throwIfAborted();stampCover(index,'decoded');
        const texture=new THREE.Texture(image);
        texture.colorSpace=THREE.SRGBColorSpace;
        texture.needsUpdate=true;
        if(coverTimings)texture.onUpdate=()=>{stampCover(index,'uploaded');texture.onUpdate=null;};
        return texture;
      }finally{URL.revokeObjectURL(localURL);}
    },
    onChange(index,texture,reason){if(reason==='error')errors.add(index);else if(texture)errors.delete(index);if(room)for(const slot of room.slots)if(slot.index===index){setPrint(slot,texture);}dirty=true;if(phase!=='closed')updateStatus();}
  });
  function node(tag,text,parent,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;parent.append(el);return el;}
  function ensureRoom(){if(!room)room=createWorksRoomScene(projects.length);return room;}
  function setPrint(slot,texture){
    const cover=PLAY_WORK_COVERS[projects[slot.index].id];
    fitWorkCover(slot.image,texture?.image||cover,WORKS_DISPLAY_APERTURE);
    slot.image.material.map=texture;
    slot.image.material.color.set(texture?'#ffffff':'#e9e5d7');
    slot.image.material.needsUpdate=true;
  }
  function windowIndexes(){return [selected,selected-1,selected+1].filter(value=>value>=0&&value<projects.length);}
  function assignSlots(outgoing=null){
    const neighbours=windowIndexes();
    const desired=[...new Set([selected,outgoing,...neighbours].filter(i=>i!==null))].slice(0,3),available=room.slots.filter(slot=>!desired.includes(slot.index));
    for(const index of desired){let slot=room.slots.find(item=>item.index===index);if(!slot)slot=available.shift();slot.index=index;const pose=worksProjectPose(index,projects.length,viewport());slot.root.visible=index===selected;slot.root.position.copy(pose.exhibit);slot.root.rotation.y=pose.rotationY;slot.root.userData.worksIndex=index;slot.image.userData.worksIndex=index;setPrint(slot,pool.get(index));}
    for(const slot of available){slot.root.visible=false;slot.index=null;slot.image.material.map=null;slot.image.material.needsUpdate=true;}
    pool.select(desired);dirty=true;
  }
  function updateStatus(){const project=projects[selected],artifact=PLAY_WORK_COVERS[project.id];let message='';if(!artifact)message='The project cover has not been added yet. The project overview is available.';else if(errors.has(selected))message='The project cover could not load. You can still read the overview.';else if(!pool.get(selected))message='Loading project cover…';q('[data-works-status]').textContent=message;q('[data-works-retry]').hidden=!errors.has(selected);}
  function setCaption(){
    const project=projects[selected];
    try{sessionStorage.setItem('studio.selectedWork',project.id);}catch{}
    const focused=document.activeElement;q('[data-works-number]').textContent=`${String(selected+1).padStart(2,'0')} / ${String(projects.length).padStart(2,'0')}`;q('#works-selected-title').textContent=project.title;q('[data-works-prev]').disabled=selected===0;q('[data-works-next]').disabled=selected===projects.length-1;q('[data-works-category]').textContent=project.title+' · '+(project.subtitle||project.status);
    if(focused?.disabled&&focused.matches?.('[data-works-prev],[data-works-next]'))host.focus({preventScroll:true});
    dialog.querySelectorAll('[data-works-project]').forEach(button=>button.setAttribute('aria-current',button.dataset.worksProject===project.id?'true':'false'));updateStatus();
  }
  function applyView(index,{approach=0,arc=0}={}){
    const view=worksProjectPose(index,projects.length,viewport());room.camera.fov=view.fov;room.camera.aspect=viewport().width/viewport().height;room.camera.position.copy(view.position).addScaledVector(view.normal,approach);room.camera.position.y+=Math.sin(arc*Math.PI)*.14;room.camera.lookAt(view.target);room.camera.updateProjectionMatrix();room.camera.updateMatrixWorld(true);room.sun.position.copy(view.exhibit).add(new THREE.Vector3(-9,13,13));room.sun.target.position.copy(view.exhibit);room.focusLight.position.copy(view.exhibit).addScaledVector(view.normal,4.2);room.focusLight.position.y=7.4;room.setEntrance(view,1,false);dirty=true;
  }
  function applyEntrance(index,progress){
    const view=worksEntrancePose(index,projects.length,viewport(),progress);thresholdProgress=view.progress;
    room.camera.fov=view.fov;room.camera.aspect=viewport().width/viewport().height;room.camera.position.copy(view.position);room.camera.lookAt(view.target);room.camera.updateProjectionMatrix();room.camera.updateMatrixWorld(true);
    room.sun.position.copy(view.exhibit).add(new THREE.Vector3(-9,13,13));room.sun.target.position.copy(view.exhibit);room.focusLight.position.copy(view.exhibit).addScaledVector(view.normal,4.2);room.focusLight.position.y=7.4;
    room.setEntrance(view,view.openness,true);dirty=true;
  }
  function setPhase(value){
    phase=value;dialog.dataset.phase=value;
    q('[data-works-index]').hidden=value==='index';
    q('[data-works-index-close]').hidden=value!=='index';
  }
  function revealCurtain(openness){
    curtainOpen=THREE.MathUtils.clamp(openness,0,1);
    curtain.style.setProperty('--room-reveal',String(curtainOpen));
  }
  function clearDissolve(){
    if(!room)return;
    room.previous.visible=false;room.previous.material.map=null;
  }
  function settleView(){clearDissolve();transition=null;queuedSelection=null;thresholdProgress=1;arcIndex=selected;applyView(selected);revealCurtain(1);setPhase('viewing');shell.classList.remove('works-transitioning');caption.hidden=false;}
  function selectProject(value){
    if(dead||phase==='closed'||phase==='returning')return false;
    const index=typeof value==='string'?projects.findIndex(project=>project.id===value):bounded(value,projects.length);if(index<0)return false;
    if(phase==='entering'||phase==='focusing'){queuedSelection=index;return true;}
    closeSubView(false);
    if(index===selected)return true;
    const from=selected,previousTexture=pool.get(from);
    selected=index;assignSlots(from);setCaption();arcIndex=selected;
    if(!previousTexture){settleView();return true;}
    fitWorkCover(room.previous,previousTexture.image,WORKS_DISPLAY_APERTURE);
    room.previous.material.map=previousTexture;
    room.previous.material.needsUpdate=true;room.previous.material.opacity=1;
    room.previous.visible=true;
    transition={kind:'focus',elapsed:0,duration:.38};
    setPhase('focusing');dirty=true;return true;
  }
  function saveRenderer(){
    const canvas=renderer.domElement;previousHost=canvas.parentElement;previousSibling=canvas.nextSibling;previousCanvasStyle=canvas.getAttribute?.('style')||'';
    rendererState={size:renderer.getSize?.(new THREE.Vector2()),window:viewport(),ratio:renderer.getPixelRatio?.(),target:renderer.getRenderTarget?.(),viewport:renderer.getViewport?.(new THREE.Vector4()),scissor:renderer.getScissor?.(new THREE.Vector4()),scissorTest:renderer.getScissorTest?.(),autoClear:renderer.autoClear};
  }
  function restoreRenderer(){
    const saved=rendererState;rendererState=null;
    if(previousHost){if(previousSibling?.parentElement===previousHost)previousHost.insertBefore(renderer.domElement,previousSibling);else previousHost.append(renderer.domElement);}else renderer.domElement.remove();
    renderer.domElement.setAttribute?.('style',previousCanvasStyle);
    if(saved){
      const current=viewport(),changed=current.width!==saved.window.width||current.height!==saved.window.height;
      if(saved.ratio!==undefined)renderer.setPixelRatio?.(saved.ratio);
      if(changed)renderer.setSize?.(current.width,current.height,false);else if(saved.size)renderer.setSize?.(saved.size.x,saved.size.y,false);
      renderer.setRenderTarget?.(saved.target??null);
      if(changed){renderer.setViewport?.(0,0,current.width,current.height);renderer.setScissor?.(0,0,current.width,current.height);}else{if(saved.viewport)renderer.setViewport?.(saved.viewport);if(saved.scissor)renderer.setScissor?.(saved.scissor);}
      if(saved.scissorTest!==undefined)renderer.setScissorTest?.(saved.scissorTest);renderer.autoClear=saved.autoClear;
    }
    previousHost=null;previousSibling=null;
  }
  function hideSubViews(){reading.hidden=true;indexView.hidden=true;places.hidden=true;host.inert=false;header.inert=false;caption.inert=false;q('[data-works-retry]').inert=false;}
  function showCatalogue({restore=false,focus=true}={}){
    if(['closed','returning','entering'].includes(phase))return false;
    const fromScene=['viewing','focusing'].includes(phase),state=restore?summaryReturn:null,scroll=state?.scroll??indexView.scrollTop;
    subView('index',indexView,q('#works-index-title'));indexView.scrollTop=scroll;
    for(const image of indexView.querySelectorAll('[data-works-cover]'))if(!image.getAttribute('src'))image.src=image.dataset.worksCover;
    if(focus&&state?.focus?.isConnected)state.focus.focus({preventScroll:true});
    else if(focus&&fromScene&&selected===0){indexView.scrollTop=0;}
    else if(focus&&(restore||fromScene)){
      const target=q(`[data-works-case="${projects[selected].id}"]`);
      target?.focus({preventScroll:true});target?.closest('.works-project-card')?.scrollIntoView?.({block:'start',inline:'nearest',behavior:'instant'});
    }
    return true;
  }
  function enterScene(){if(phase!=='index')return false;hideSubViews();settleView();host.focus({preventScroll:true});return true;}
  function closeSubView(focus=true){
    if(phase==='reading'){
      if(summaryReturn?.phase==='index')showCatalogue({restore:true,focus});
      else{hideSubViews();settleView();if(focus)host.focus({preventScroll:true});}
      return true;
    }
    if(phase!=='places')return false;
    const origin=placesReturn;placesReturn=null;
    if(origin?.phase==='index')showCatalogue({focus:false});else{hideSubViews();settleView();}
    if(focus)(origin?.focus?.isConnected?origin.focus:q('[data-works-index]')).focus({preventScroll:true});
    return true;
  }
  function showPlaces(){
    if(['closed','returning','entering'].includes(phase))return;
    placesReturn={phase,focus:document.activeElement};
    q('[data-works-places-close]').textContent=phase==='index'?'Back to projects':'Back to 3D room';
    subView('places',places,q('[data-works-places-close]'));
  }
  function subView(kind,element,focusTarget){
    if(phase==='closed'||phase==='returning'||phase==='entering')return;lastSubFocus=document.activeElement;settleView();hideSubViews();element.hidden=false;host.inert=true;header.inert=kind!=='index';caption.inert=true;q('[data-works-retry]').inert=true;setPhase(kind);focusTarget.focus({preventScroll:true});
  }
  function overview(id=projects[selected].id){
    const project=PLAY_WORK_OVERVIEWS.find(item=>item.id===id);if(!project||['closed','returning','entering'].includes(phase))return;
    summaryReturn={phase,scroll:indexView.scrollTop,focus:phase==='index'?document.activeElement:null};
    q('[data-works-read-close]').textContent=phase==='index'?'Back to projects':'Back to 3D room';
    const at=projects.findIndex(item=>item.id===id);if(at>=0&&at!==selected){selected=at;assignSlots();setCaption();}
    const article=q('[data-works-article]');article.replaceChildren();
    article.classList.toggle('works-project-overview',!project.nativeProcess);
    q('[data-works-reading-kind]').textContent=project.nativeProcess?'PORTFOLIO PROCESS':'PROJECT SUMMARY';
    const hero=node('div',undefined,article,'works-overview-hero');
    const intro=node('div',undefined,hero,'works-overview-intro');
    node('p',project.status,intro,'works-meta works-project-status');
    const title=node('h1',project.title,intro);title.id='works-overview-title';
    node('p',project.overviewLead||project.summary,intro,'works-deck');
    if(!project.nativeProcess){
      const actions=node('div',undefined,intro,'works-case-action');
      const link=node('a','Read full case study',actions,'works-primary works-local-case-link');
      configureCaseStudyLink(link,project,location.href);
      node('p',CASE_STUDY_LINK_NOTE,actions,'works-meta');
    }
    const artifact=PLAY_WORK_COVERS[id];
    if(artifact){
      const figure=node('figure',undefined,hero,'works-overview-cover'),image=node('img',undefined,figure);
      image.src=new URL('../'+artifact.src.replace(/^\.\//,''),import.meta.url).href;
      image.width=artifact.width;image.height=artifact.height;image.alt=project.coverAlt||artifact.alt;image.decoding='async';
      const caption=project.coverCaption??artifact.caption;if(caption)node('figcaption',caption,figure);
    }
    const facts=node('dl',undefined,article,'works-overview-facts');
    if(project.role){const role=node('div',undefined,facts);node('dt','My contribution',role);node('dd',project.role,role);}
    if(project.timeline){const duration=node('div',undefined,facts);node('dt','Timeframe',duration);node('dd',project.timeline,duration);}
    if(project.contributionNote)node('p',project.contributionNote,article,'works-meta');
    if(project.id==='syringe'){
      const strip=node('section',undefined,article,'works-process-samples');
      node('h2','From my sketch to the printed grip',strip);
      const pair=node('div',undefined,strip,'works-sample-pair');
      for(const [file,description] of [['final-concept','Four supports around the barrel in my sketch.'],['prototype-in-hand','The printed grip in hand. Dose accuracy was unmeasured.']]){
        const paper=node('figure',undefined,pair);
        const photo=node('img',undefined,paper);
        photo.src='/normal-portfolio/assets/cases/syringe/evidence/'+file+'.webp';
        photo.alt=description;photo.loading='lazy';photo.style.objectFit='contain';
        node('figcaption',description,paper);
      }
    }else if(processSamples[project.id]){
      const section=node('section',undefined,article,'works-process-samples');
      node('h2','Inside the project',section);
      const pair=node('div',undefined,section,'works-sample-pair');
      for(const [path,label] of processSamples[project.id]){
        const figure=node('figure',undefined,pair);
        const image=node('img',undefined,figure);
        image.src=path;image.alt=label;image.loading='lazy';image.decoding='async';
        node('figcaption',label,figure);
      }
    }
    const details=node('div',undefined,article,'works-overview-details');
    for(const section of project.sections){
      const block=node('section',undefined,details);node('h2',section.title,block);
      section.body.forEach(text=>node('p',text,block));
      if(project.nativeProcess&&section.limitation)node('p',section.limitation,block,'works-meta');
      for(const credit of section.links||[]){const link=node('a',credit.label,block,'works-credit');link.href=new URL('../'+credit.href.replace(/^\.\//,''),import.meta.url).href;}
    }
    subView('reading',reading,q('[data-works-read-close]'));reading.scrollTop=0;
    if(phase==='reading'&&!reading.hidden){try{document.dispatchEvent(new CustomEvent('portfolio:project-open',{detail:{id:project.id}}));}catch{/* Analytics is optional. */}}
  }
  const placeList=q('[data-works-place-list]');
  for(const id of ['about','projects','work','music','cloud']){
    const title=id==='projects'?'The Works Room':id==='music'?'Professor Oak’s lab':personalRoomContent(id==='work'?'memory':id).title;
    const button=node('button',id==='projects'?title:'Ride to '+title,placeList);button.type='button';button.dataset.worksPlace=id;
    if(id==='projects'){button.setAttribute('aria-current','page');listen(button,'click',()=>closeSubView());}
    else listen(button,'click',()=>{if(phase!=='places')return;close({immediate:true,notify:false});onPlace(id);});
  }
  const list=q('[data-works-list]');q('[data-works-count]').textContent=`${projects.length} projects. Summaries open here. Full case studies open in a new tab.`;
  for(const [index,project]of projects.entries()){
    const card=node('article',undefined,list,'works-project-card');card.dataset.worksProject=project.id;
    const artifact=PLAY_WORK_COVERS[project.id];
    if(artifact){const image=node('img',undefined,card,'works-project-cover');image.dataset.worksCover=new URL('../'+artifact.src.replace(/^\.\//,''),import.meta.url).href;image.width=artifact.width;image.height=artifact.height;image.alt=project.coverAlt||artifact.alt;image.loading=index<2?'eager':'lazy';image.decoding='async';}
    node('h3',project.title,card);node('p',project.subtitle||project.status,card,'works-project-type');node('p',project.summary||project.subtitle,card,'works-project-summary');
    const actions=node('div',undefined,card,'works-study-actions');
    const link=node('a','Read case study ↗',actions,'works-project-link');link.dataset.worksCase=project.id;configureCaseStudyLink(link,project,location.href);
    listen(link,'click',()=>{if(phase!=='index')return;selected=index;assignSlots();setCaption();});
    const summary=node('button','Project summary',actions,'works-project-summary-action');summary.type='button';summary.setAttribute('aria-label',`Project summary: ${project.title}`);listen(summary,'click',()=>overview(project.id));
  }
  const process=node('button','How this portfolio was made',list,'works-process-link');process.type='button';listen(process,'click',()=>{close({immediate:true,notify:false});onPlace('music');});
  function completeClose(notify=true){
    clearDissolve();
    if(phase==='closed')return;transition=null;queuedSelection=null;heldNavigationKeys.clear();hideSubViews();setPhase('closed');restoreRenderer();if(dialog.open)dialog.close();pool.clear();errors.clear();for(const image of dialog.querySelectorAll('img'))image.removeAttribute('src');summaryReturn=null;placesReturn=null;hover=null;drag=null;host.style.cursor='';shell.classList.remove('works-transitioning');if(notify){onClose();const parentDialog=previousFocus?.closest?.('dialog');if(previousFocus?.isConnected&&!previousFocus.closest?.('[hidden],[inert]')&&(!parentDialog||parentDialog.open))previousFocus.focus({preventScroll:true});}previousFocus=null;
  }
  function close({immediate=false,notify=true}={}){
    if(phase==='closed')return false;clearDissolve();if(immediate||isReduced()){completeClose(notify);return true;}if(phase==='returning')return false;const start=phase==='entering'?thresholdProgress:1;hideSubViews();caption.hidden=true;shell.classList.add('works-transitioning');transition={kind:'exit',elapsed:0,duration:.12+.92*start,from:arcIndex,start,notify,curtainFrom:curtainOpen};setPhase('returning');return true;
  }
  function resize(){if(!room||phase==='closed')return;const view=viewport();
    const ratio=worksPixelRatio(view);
    if(rendererState?.ratio!==undefined && renderer.getPixelRatio()!==ratio)renderer.setPixelRatio?.(ratio);
    renderer.setSize?.(view.width,view.height,false);renderer.setViewport?.(0,0,view.width,view.height);renderer.setScissorTest?.(false);if(transition?.kind==='entry'||transition?.kind==='exit')applyEntrance(arcIndex,thresholdProgress);else applyView(arcIndex);dirty=true;}
  function open(id){
    if(dead)return false;if(phase!=='closed'){if(id){const at=projects.findIndex(project=>project.id===id);if(phase==='index'&&at>=0){selected=at;assignSlots();setCaption();}else if(phase==='reading')overview(id);else selectProject(id);}return false;}
    previousFocus=document.activeElement;
    try{
    if(!id)try{id=sessionStorage.getItem('studio.selectedWork')}catch{}
    const index=projects.findIndex(project=>project.id===id);if(index>=0)selected=index;
    pool.select([selected]);onOpen();ensureRoom();saveRenderer();host.append(renderer.domElement);renderer.setRenderTarget?.(null);renderer.setScissorTest?.(false);renderer.autoClear=true;
    queuedSelection=null;arcIndex=selected;thresholdProgress=0;errors.clear();assignSlots();setCaption();hideSubViews();caption.hidden=true;revealCurtain(0);dialog.showModal();setPhase('entering');shell.classList.add('works-transitioning');resize();applyEntrance(selected,0);
    transition={kind:'entry',elapsed:0,duration:isReduced()?0:1.42};host.focus({preventScroll:true});update(0);return true;
    }catch(error){transition=null;if(rendererState)restoreRenderer();if(dialog.open)dialog.close();setPhase('closed');pool.clear();onClose();throw error;}
  }
  function pick(event){const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return null;pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);raycaster.setFromCamera(pointer,room.camera);let object=raycaster.intersectObjects(room.slots.filter(slot=>slot.root.visible).map(slot=>slot.root),true)[0]?.object??null;while(object&&object.userData.worksIndex===undefined)object=object.parent;return object;}
  listen(q('[data-works-back]'),'click',()=>close());listen(q('[data-works-portfolio]'),'click',()=>{const target=projects[selected].id;close({immediate:true,notify:false});onPortfolio('#project-'+target);});listen(q('[data-works-prev]'),'click',()=>selectProject(selected-1));listen(q('[data-works-next]'),'click',()=>selectProject(selected+1));listen(q('button[data-works-summary]'),'click',()=>overview());
  listen(q('[data-works-retry]'),'click',()=>{errors.delete(selected);pool.retry(selected);updateStatus();host.focus({preventScroll:true});});
  listen(q('[data-works-places]'),'click',showPlaces);
  listen(q('[data-works-index]'),'click',()=>showCatalogue());
  listen(q('[data-works-index-close]'),'click',enterScene);
  for(const selector of ['[data-works-read-close]','[data-works-places-close]'])listen(q(selector),'click',()=>closeSubView());
  listen(dialog,'cancel',event=>{event.preventDefault();if(closeSubView())return;if(['viewing','focusing'].includes(phase))showCatalogue();else close();});
  listen(dialog,'close',()=>{if(!dialog.open&&phase!=='closed')completeClose(true);});
  listen(dialog,'keydown',event=>{
    if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    if(event.key==='Escape'){consumeNavigationKey(event);if(event.repeat)return;if(closeSubView())return;if(['viewing','focusing'].includes(phase))showCatalogue();else close();return;}
    if(isKeyboardShortcutBlocked(event))return;
    const direction=getHorizontalNavigation(event),boundary=getBoundaryNavigation(event);
    if(phase==='index'||phase==='places'){
      if(!direction&&!boundary)return;const container=phase==='index'?q('[data-works-list]'):q('[data-works-place-list]'),buttons=[...container.querySelectorAll('a,button')].filter(button=>!button.disabled);if(!buttons.length)return;
      consumeNavigationKey(event);if(event.repeat)return;const current=buttons.indexOf(document.activeElement),next=boundary==='first'?0:boundary==='last'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,current<0?(direction>0?0:buttons.length-1):current+direction));buttons[next].focus({preventScroll:false});return;
    }
    if(!['viewing','focusing','entering'].includes(phase))return;
    if(direction||boundary){
      consumeNavigationKey(event);
      const key=event.key.toLowerCase();
      if(event.repeat||heldNavigationKeys.has(key))return;
      heldNavigationKeys.add(key);
      selectProject(boundary==='first'?0:boundary==='last'?projects.length-1:(queuedSelection??selected)+direction);
    }
    else if((event.key==='Enter'||event.key===' ')&&event.target===host){consumeNavigationKey(event);if(!event.repeat)overview();}
  });
  listen(dialog,'keyup',event=>heldNavigationKeys.delete(event.key.toLowerCase()));
  if(typeof globalThis.addEventListener==='function')listen(globalThis,'blur',()=>heldNavigationKeys.clear());
  listen(host,'pointermove',event=>{if(!['viewing','focusing'].includes(phase))return;hover={clientX:event.clientX,clientY:event.clientY};});listen(host,'pointerleave',()=>{hover=null;host.style.cursor='';});
  listen(host,'pointerdown',event=>{if(event.button===0)drag={x:event.clientX,y:event.clientY};});listen(host,'pointercancel',()=>{drag=null;});
  listen(host,'click',event=>{if(!['viewing','focusing'].includes(phase))return;const moved=drag&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>8;drag=null;if(moved)return;const object=pick(event);if(!object)return;const index=object.userData.worksIndex;if(index===selected)overview();else selectProject(index);});
  listen(renderer.domElement,'webglcontextlost',()=>close({immediate:true,notify:true}));
  function update(dt){
    if(dead||phase==='closed'||!room)return;
    profileClock+=Math.max(0,Number(dt)||0);
    if(profile&&(profileClock>=.5||renderedFrames===0)){
      profileClock=0;profile.querySelector('pre').textContent=`Phase: ${phase}\nRendered frames: ${renderedFrames}\nLast draw: ${renderer.info?.render?.calls??'—'} calls · ${renderer.info?.render?.triangles??'—'} triangles\nImage cache: ${pool.stats.cached}/3 · Loading: ${pool.stats.pending}\nRoom display slots: ${room.slots.length}\nRenderer resources: ${renderer.info?.memory?.geometries??'—'} geometries / ${renderer.info?.memory?.textures??'—'} textures\n${transition?'Camera moving':'Idle · render on change'}`;
    }
    if(['reading','index','places'].includes(phase)||globalThis.document.hidden)return;
    dt=Math.max(0,Number(dt)||0);
    if(transition){const t=transition;
      if(t.kind!=='focus'||pool.get(selected)||errors.has(selected))t.elapsed+=dt;const p=isReduced()||t.duration===0?1:Math.min(1,t.elapsed/t.duration),blend=ease(p);
      if(t.kind==='entry'){applyEntrance(selected,p);revealCurtain(ease(Math.min(1,p*3)));if(p===1){const queued=queuedSelection;settleView();if(queued!==null&&queued!==selected){selected=queued;assignSlots();setCaption();settleView();}}}
      else if(t.kind==='focus'){
        const ready=pool.get(selected)||errors.has(selected);
        if(ready){
          room.previous.material.opacity=1-blend;dirty=true;
          if(p===1){const next=queuedSelection;settleView();assignSlots();if(next!==null&&next!==selected)selectProject(next);}
        }
      }
      else{applyEntrance(t.from,t.start*(1-blend));revealCurtain(t.curtainFrom*(1-ease(THREE.MathUtils.clamp((p-.7)/.3,0,1))));if(p===1){completeClose(t.notify);return;}}
    }
    if(hover){const object=pick(hover);host.style.cursor=object?'pointer':'';hover=null;}
    if(dirty){
      renderer.render(room.scene,room.camera);renderedFrames++;dirty=false;
      const timing=coverTimings?.get(selected);
      if(timing?.uploaded&&!timing.frame&&curtainOpen>=.99&&phase==='viewing'){
        const index=selected;
        timing.frame=Math.round(performance.now());
        // A frame boundary after the selected textured exhibit was drawn.
        requestAnimationFrame(()=>{
          if(phase==='viewing'&&selected===index&&pool.get(index))dialog.dataset.coverTiming=JSON.stringify({...timing,project:projects[index].id,presented:Math.round(performance.now())});
        });
      }
    }
  }
  return {open,close,update,resize,
    prepareCover(){if(!dead&&phase==='closed')pool.select([selected]);},
    dispose(){if(dead)return;close({immediate:true,notify:false});dead=true;pool.dispose();events.forEach(off=>off());room?.dispose();room=null;dialog.remove();},
    get isOpen(){return phase!=='closed';},get phase(){return phase;},
    diagnostics(){return {phase,selected:projects[selected]?.id,thresholdProgress,renderedFrames,textures:pool.stats,resources:room?.resourceCounts||null,camera:room?{position:room.camera.position.toArray(),quaternion:room.camera.quaternion.toArray()}:null};}
  };
}
