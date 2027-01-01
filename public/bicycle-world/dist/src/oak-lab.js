import {roomMapButton} from './room-map-navigation.js';
import * as THREE from 'three';
import {OAK_DIALOGUE,OAK_MAKING_STEPS,OAK_COLLECTION_COUNT} from './oak-lab-content.js';
import {createOakRecordedNarration as createOakNarration} from './oak-recorded-narration.js';
import {OAK_RECORDED_VOICE} from './oak-voice-clips.js';
import {createOakLabScene} from './oak-lab-scene.js';
import {createPokemonRoom} from './pokemon-room.js';
import {POKEMON_COLLECTION} from './pokemon-collection-data.js';
import {decorateModeSelectors} from './mode-selector.js';
import {getHorizontalNavigation,getBoundaryNavigation,isKeyboardShortcutBlocked,consumeNavigationKey} from './keyboard-navigation.js';

export {OAK_DIALOGUE} from './oak-lab-content.js';

const MAP_PLACES=[
  {id:'about',label:'About',text:'Here, you can meet Lakshya before looking through his work: his personality, how he connects with people, and the way he approaches design.'},
  {id:'work',label:'Work',text:'This is the Works Room. You can browse his projects here, then open a full case study in Portfolio mode when you want the details.'},
  {id:'hobbies',label:'Hobbies',text:'Here, you’ll find Lakshya singing and dancing Garba. His own photographs and recordings give you a different side of the person behind the projects.'},
  {id:'oak',label:'Oak’s lab',text:'We’re here. I’ll show you his Pokémon GO collection and the choices behind this garden, from the childhood wish to the way it was built.'},
  {id:'cloud',label:'The Viewfinder',text:'The Viewfinder holds cloud and mobile photographs by Lakshya. Choose a roll, find an image that catches your eye, and take a closer look.'}
];
const NARRATION_PREFERENCE='lakshya-oak-narration-v1';
function narrationPreferences(){
  try{const value=JSON.parse(globalThis.localStorage?.getItem(NARRATION_PREFERENCE)||'null');return {enabled:typeof value?.enabled==='boolean'?value.enabled:true};}
  catch{return {enabled:true};}
}

/** Owns one modal and its scene. The garden retains the renderer and loop. */
export function createOakLab({renderer,renderLabScene=true,guideSpeaking=()=>false,onOpen=()=>{},onClose=()=>{},onPortfolio=()=>{},onPlace=()=>{},isReduced}={}){
  if(!renderer?.domElement)throw new Error('Oak’s lab requires the existing renderer.');
  const dialog=document.createElement('dialog');dialog.id='oak-lab';dialog.setAttribute('aria-labelledby','oak-lab-title');
  dialog.innerHTML=`<div class="oak-shell"><div class="oak-canvas" aria-hidden="true"></div><div class="oak-shade" aria-hidden="true"></div>
    <header class="oak-header"><div><p>CHILDHOOD MEMORIES. A WORLD OF HIS OWN.</p><h1 id="oak-lab-title">Professor Oak’s lab</h1></div><nav aria-label="Lab navigation"><span class="room-places-slot"><button type="button" data-oak-places aria-expanded="false" aria-controls="oak-places">Other places</button></span><span class="mode-switch" data-oak-portfolio data-mode-switch>Portfolio / Play</span><button data-room-return type="button" data-oak-close>Back to garden</button>${roomMapButton}</nav></header>
    <nav class="oak-zones" aria-label="Explore the lab"><button type="button" data-oak-zone="welcome"><span>01</span> Meet Oak</button><button type="button" data-oak-zone="collection"><span>02</span> His Pokémon collection</button><button type="button" data-oak-zone="making"><span>03</span> How he built this</button></nav>
    <section class="oak-comic" aria-labelledby="oak-speech-title"><p class="oak-speaker">PROFESSOR OAK <span data-oak-count></span></p><h2 id="oak-speech-title"></h2><p class="oak-speech" data-oak-speech aria-live="off"></p>
      <div class="oak-collection" hidden><div class="oak-previews" aria-label="A few captures from the collection"></div><button type="button" data-oak-collection>Explore the collection</button></div>
      <nav class="oak-dialogue-nav" aria-label="Your reply to Oak"><button type="button" data-oak-prev>Previous reply</button><button type="button" data-oak-next>Let’s begin</button></nav><p class="oak-key-hint">Previous / next reply: A / D or Left / Right</p>
    </section>
    <section class="oak-making" aria-labelledby="oak-making-title" hidden><p class="oak-build-eyebrow">HOW HE BUILT THIS <span data-oak-build-count></span></p><nav class="oak-build-steps" aria-label="Sections of the build story"></nav><label class="oak-section-choice">Section<select data-oak-build-select aria-label="Choose a section of the build story"></select></label><div class="oak-build-copy" tabindex="0" role="region" aria-labelledby="oak-making-title"><h2 id="oak-making-title"></h2><p data-oak-build-body></p><section data-oak-more hidden><h4 data-oak-more-label>More about this</h4><p data-oak-build-detail></p></section><nav class="oak-place-picks" aria-label="Learn about a place on the garden model" hidden></nav><button class="oak-map-action" type="button" data-oak-map hidden>Show the garden model</button></div><nav class="oak-build-actions" aria-label="Your reply to Oak"><button type="button" data-oak-build-prev>Previous section</button><button type="button" data-oak-build-next>Next section</button><button type="button" data-oak-work hidden>Take me to his work</button></nav><p class="oak-key-hint" data-oak-build-hint>Previous / next section: A / D or Left / Right</p></section>
    <p class="oak-status" role="status" aria-live="polite"></p><p class="oak-response-announcement" data-oak-response-announcement aria-live="polite" aria-atomic="true"></p><button class="oak-retry" type="button" data-oak-retry hidden>Retry Oak model</button>
    <section id="oak-places" class="oak-places" aria-labelledby="oak-places-title" hidden><header><h2 id="oak-places-title">A different side of Lakshya.</h2><nav class="room-action-bar" aria-label="Room navigation"><button data-room-return type="button" data-oak-places-close>Back to the lab</button>${roomMapButton}</nav></header><div data-oak-destinations></div></section>
    <footer class="oak-tools"><a href="./pokemon-credits.html" target="_blank" rel="noopener">Model credits</a><div class="oak-narration-controls" role="group" aria-label="Oak’s narration"><p data-oak-narration-status role="status" aria-live="polite"></p><button type="button" data-oak-read aria-pressed="true">Voice on</button><button type="button" data-oak-pause disabled>Pause voice</button><button type="button" data-oak-replay>Replay line</button></div><button type="button" data-oak-motion aria-pressed="true">Pause displays</button></footer><div class="oak-veil" aria-hidden="true"></div></div>`;
  document.body.append(dialog);
  decorateModeSelectors(dialog,{mode:'play',navigationHandled:true});
  const $=selector=>dialog.querySelector(selector),shell=$('.oak-shell'),host=$('.oak-canvas'),veil=$('.oak-veil');
  // A supplied callback already resolves the app override and OS preference.
  const listeners=[],query=window.matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>typeof isReduced==='function'?Boolean(isReduced()):query.matches;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let buildIndex=0,ambientMotion=true,collectionVisited=false,placesOpen=false,placeSiblings=[];
  const preference=narrationPreferences();let narrationEnabled=preference.enabled,narrationPending=null,currentSpeech='',selectedMapPlace=null;
  let room=null,child=null,saved=null,focus=null,phase='closed',dead=false,dirty=false,index=0,selectedZone='welcome',transition=null,renderedFrames=0,press=null,childSiblings=[],lastCollectionFocus=null;
  const listen=(element,type,fn,options)=>{element.addEventListener(type,fn,options);listeners.push(()=>element.removeEventListener(type,fn,options));};
  const destinations=$('.oak-places'),placesButton=$('[data-oak-places]');
  const destinationItems=[['about','Meet Lakshya'],['projects','The Works Room'],['work','The Hobbies Courtyard'],['music','Professor Oak’s lab'],['cloud','The Viewfinder']];
  function hidePlaces({restoreFocus=true}={}){
    if(!placesOpen)return false;
    placesOpen=false;destinations.hidden=true;
    placeSiblings.forEach(([element,inert])=>{element.inert=inert;});placeSiblings=[];
    placesButton.setAttribute('aria-expanded','false');dialog.setAttribute('aria-labelledby','oak-lab-title');dirty=true;
    if(restoreFocus)placesButton.focus({preventScroll:true});
    return true;
  }
  function showPlaces(){
    if(phase!=='viewing'||child?.isOpen||placesOpen)return false;
    press=null;placesOpen=true;destinations.hidden=false;destinations.scrollTop=0;
    placeSiblings=[...shell.children].filter(element=>element!==destinations).map(element=>[element,element.inert]);
    placeSiblings.forEach(([element])=>{element.inert=true;});
    placesButton.setAttribute('aria-expanded','true');dialog.setAttribute('aria-labelledby','oak-places-title');
    $('[data-oak-places-close]').focus({preventScroll:true});return true;
  }
  destinationItems.forEach(([id,title])=>{
    const button=document.createElement('button');button.type='button';button.dataset.oakDestination=id;button.textContent=id==='music'?title:'Ride to '+title;
    if(id==='music')button.setAttribute('aria-current','page');
    $('[data-oak-destinations]').append(button);
    listen(button,'click',()=>{if(!placesOpen)return;if(id==='music'){hidePlaces();return;}close({immediate:true,notify:false});onPlace(id);});
  });
  listen(placesButton,'click',showPlaces);listen($('[data-oak-places-close]'),'click',()=>hidePlaces());
  function snapshot(){const canvas=renderer.domElement;return {parent:canvas.parentNode,sibling:canvas.nextSibling,style:canvas.getAttribute('style'),size:renderer.getSize(new THREE.Vector2()),ratio:renderer.getPixelRatio(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),target:renderer.getRenderTarget(),clearColor:renderer.getClearColor(new THREE.Color()),clearAlpha:renderer.getClearAlpha(),toneMapping:renderer.toneMapping,exposure:renderer.toneMappingExposure,output:renderer.outputColorSpace,autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil,shadowEnabled:renderer.shadowMap.enabled,shadowType:renderer.shadowMap.type,shadowAutoUpdate:renderer.shadowMap.autoUpdate,shadowNeedsUpdate:renderer.shadowMap.needsUpdate};}
  function borrow(){saved=snapshot();host.append(renderer.domElement);Object.assign(renderer.domElement.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',touchAction:'manipulation'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;renderer.autoClear=renderer.autoClearColor=renderer.autoClearDepth=renderer.autoClearStencil=true;renderer.shadowMap.enabled=false;renderer.setRenderTarget(null);renderer.setScissorTest(false);}
  function restore(){if(!saved)return;const s=saved,canvas=renderer.domElement;saved=null;if(s.parent){if(s.sibling?.parentNode===s.parent)s.parent.insertBefore(canvas,s.sibling);else s.parent.append(canvas);}else canvas.remove();renderer.setPixelRatio(s.ratio);renderer.setSize(s.size.x,s.size.y,false);renderer.setRenderTarget(s.target);renderer.setViewport(s.viewport);renderer.setScissor(s.scissor);renderer.setScissorTest(s.scissorTest);renderer.setClearColor(s.clearColor,s.clearAlpha);Object.assign(renderer,{toneMapping:s.toneMapping,toneMappingExposure:s.exposure,outputColorSpace:s.output,autoClear:s.autoClear,autoClearColor:s.autoClearColor,autoClearDepth:s.autoClearDepth,autoClearStencil:s.autoClearStencil});Object.assign(renderer.shadowMap,{enabled:s.shadowEnabled,type:s.shadowType,autoUpdate:s.shadowAutoUpdate,needsUpdate:s.shadowNeedsUpdate});if(s.style===null)canvas.removeAttribute('style');else canvas.setAttribute('style',s.style);}
  function setPhase(value){phase=value;dialog.dataset.phase=value;}
  function rememberNarration(){try{globalThis.localStorage?.setItem(NARRATION_PREFERENCE,JSON.stringify({enabled:narrationEnabled,voiceId:OAK_RECORDED_VOICE.id,voiceVersion:3}));}catch{/* Reading and narration remain usable without storage. */}}
  function highlightSentence(sentence,active){
    const paragraph=selectedZone==='making'?$('[data-oak-build-body]'):$('[data-oak-speech]');
    const start=active&&sentence?currentSpeech.indexOf(sentence):-1;
    if(start<0){paragraph.replaceChildren();paragraph.textContent=currentSpeech;return;}
    const before=document.createElement('span'),mark=document.createElement('mark'),after=document.createElement('span');
    before.textContent=currentSpeech.slice(0,start);mark.textContent=sentence;mark.className='oak-current-sentence';after.textContent=currentSpeech.slice(start+sentence.length);
    paragraph.replaceChildren(before,mark,after);
  }
  const narration=createOakNarration({audioParent:dialog,onState(active,error,details={}){
    dialog.dataset.narrating=String(active);dialog.dataset.narrationState=details.status||'idle';
    $('[data-oak-pause]').disabled=!active;$('[data-oak-pause]').textContent=details.paused?'Resume voice':'Pause voice';
    const message=error||(!narrationEnabled?'Voice is off.':!narration.available?'Read Oak’s words below.':details.paused?'Paused.':details.status==='loading'?'Loading Oak’s voice…':details.status==='starting'?'Starting Oak’s voice…':active?'Oak is speaking.':details.status==='complete'?'Your turn.':'Ready when you are.');
    const status=$('[data-oak-narration-status]');if(status.textContent!==message)status.textContent=message;
    highlightSentence(details.sentence,active&&['speaking','gap'].includes(details.status));
  }});
  function syncNarrationControls(){
    $('[data-oak-read]').setAttribute('aria-pressed',String(narrationEnabled));$('[data-oak-read]').textContent=narrationEnabled?'Voice on':'Voice off';
    $('[data-oak-read]').disabled=!narration.available;$('[data-oak-replay]').disabled=!narration.available||!narrationEnabled;
    if(!narration.available)$('[data-oak-narration-status]').textContent='Read Oak’s words below.';
    else if(!narrationEnabled)$('[data-oak-narration-status]').textContent='Voice is off.';
  }
  // Remember only automatic pauses. A manual pause must survive focus,
  // guide changes and a round trip through the map.
  let autoPaused=false;
  function syncGuideVoice(){
    if(document.hidden||guideSpeaking()){
      if(narration.speaking&&!narration.paused)autoPaused=narration.pause();
    }else if(autoPaused && narrationEnabled){
      autoPaused=false;
      narration.resume();
    }
  }
  function stopNarration(){autoPaused=false;narrationPending=null;narration.stop();}
  function queueNarration(delay=.45){
    stopNarration();
    // Visual sentence highlights must not repeatedly announce the whole line.
    $('[data-oak-response-announcement]').textContent=!narrationEnabled||!narration.available?currentSpeech:'';
    if(!narrationEnabled||!narration.available||!['entering','viewing'].includes(phase)||placesOpen||child?.isOpen)return;
    // A queued reply owns the channel while the camera settles, including
    // transitions between two Oak lines and the handoff from Woody.
    dialog.dataset.narrating='true';
    narrationPending={text:currentSpeech,remaining:reduced()?0:delay,modelDeadline:(globalThis.performance?.now?.()??Date.now())+2500};
    $('[data-oak-narration-status]').textContent='Oak will speak when the view settles.';
  }
  function replayLine(){
    stopNarration();if(!narrationEnabled)room?.react?.({reduced:reduced()||!ambientMotion});
    if(!narrationEnabled||document.hidden||!['viewing','entering'].includes(phase)||placesOpen||child?.isOpen)return false;
    if(guideSpeaking()){queueNarration(0);return true;}
    return narration.read(currentSpeech);
  }
  function updateNarration(dt){
    if(!narrationPending||guideSpeaking())return;
    narrationPending.remaining-=Math.max(0,Math.min(.1,Number(dt)||0));
    const sceneState=room?.stats;
    if(narrationPending.remaining>0||phase!=='viewing'||sceneState?.moving)return;
    // The optional character download must not silence an otherwise ready room.
    if(sceneState?.assetState==='loading'&&(globalThis.performance?.now?.()??Date.now())<narrationPending.modelDeadline)return;
    const {text}=narrationPending;narrationPending=null;narration.read(text);
  }
  // Legacy device choices no longer select a different narrator; keep explicit mute.
  rememberNarration();
  dialog.dataset.narrating='false';syncNarrationControls();
  const stageNav=$('.oak-build-steps');
  const shortStages=['Memories','Movement','The map','The build','Details','Access'];
  OAK_MAKING_STEPS.forEach((step,i)=>{const button=document.createElement('button');button.type='button';button.dataset.oakBuild=String(i);const number=document.createElement('span'),label=document.createElement('span');number.textContent=String(i+1).padStart(2,'0');label.textContent=shortStages[i];button.append(number,label);button.title=step.title;button.setAttribute('aria-label',(i+1)+'. '+shortStages[i]+': '+step.title);stageNav.append(button);});
  const sectionSelect=$('[data-oak-build-select]');
  OAK_MAKING_STEPS.forEach((step,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=(i+1)+'. '+shortStages[i]+': '+step.title;sectionSelect.append(option);});
  const placeNav=$('.oak-place-picks');
  MAP_PLACES.forEach(place=>{const button=document.createElement('button');button.type='button';button.dataset.oakPlace=place.id;button.textContent=place.label;button.setAttribute('aria-pressed','false');placeNav.append(button);});
  function setBuildStep(value,{narrate=true}={}){
    if(!['viewing','entering'].includes(phase))return false;
    const next=THREE.MathUtils.clamp(Math.round(value),0,OAK_MAKING_STEPS.length-1);
    if(narrate&&next===buildIndex&&!selectedMapPlace&&(narration.speaking||narrationPending))return true;
    stopNarration();buildIndex=next;selectedMapPlace=null;
    sectionSelect.value=String(buildIndex);
    const step=OAK_MAKING_STEPS[buildIndex];room?.setBuildStage?.(step.mapFocus);shell.dataset.buildStage=step.id;
    currentSpeech=step.body;$('#oak-making-title').textContent=step.title;$('[data-oak-build-body]').textContent=step.body;$('[data-oak-build-detail]').textContent=step.detail;
    $('[data-oak-more]').hidden=!step.detail;$('[data-oak-more-label]').textContent=step.detailLabel||'More about this';
    $('[data-oak-build-count]').textContent=(buildIndex+1)+' of '+OAK_MAKING_STEPS.length;
    stageNav.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===buildIndex)));
    $('[data-oak-build-prev]').textContent=buildIndex===0?'Back to collection':'Previous section';$('[data-oak-build-next]').textContent=step.nextLabel;
    $('[data-oak-map]').hidden=true;$('[data-oak-work]').hidden=buildIndex!==OAK_MAKING_STEPS.length-1;
    placeNav.hidden=selectedZone!=='making'||buildIndex!==2;placeNav.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed','false'));
    $('[data-oak-build-hint]').textContent=buildIndex===2?'Choose a place to hear why it belongs here.':'Previous / next section: A / D or Left / Right';
    $('.oak-build-copy').scrollTop=0;$('.oak-build-copy').removeAttribute('aria-label');dirty=true;
    if(narrate)queueNarration();return true;
  }
  function inspectBuildPlace(id){
    const place=MAP_PLACES.find(item=>item.id===id);if(!place||selectedZone!=='making'||buildIndex!==2||!['viewing','entering'].includes(phase))return false;
    if(id===selectedMapPlace&&(narration.speaking||narrationPending))return true;
    setBuildStep(2,{narrate:false});selectedMapPlace=id;room?.setBuildStage?.(id);currentSpeech=place.text;
    $('#oak-making-title').textContent=place.label;$('[data-oak-build-body]').textContent=place.text;$('[data-oak-more]').hidden=true;$('[data-oak-map]').hidden=false;
    placeNav.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.oakPlace===id)));queueNarration();return true;
  }
  function content({animate=true,narrate=true,delay=.45}={}){
    stopNarration();const entry=OAK_DIALOGUE[index],previous=selectedZone;selectedZone=entry.zone;currentSpeech=entry.text;
    const beats=OAK_DIALOGUE.filter(beat=>beat.zone===selectedZone),zoneIndex=beats.indexOf(entry);
    $('#oak-speech-title').textContent=entry.title;$('[data-oak-speech]').textContent=entry.text;$('[data-oak-count]').textContent=(selectedZone==='welcome'?'Meet Oak':'Collection')+' · '+(zoneIndex+1)+' of '+beats.length;
    $('[data-oak-prev]').disabled=index===0;$('[data-oak-next]').textContent=entry.nextLabel;
    dialog.querySelectorAll('[data-oak-zone]').forEach(button=>{const selected=button.dataset.oakZone===selectedZone;button.setAttribute('aria-pressed',String(selected));if(selected)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
    shell.dataset.zone=selectedZone;dialog.dataset.zone=selectedZone;dialog.dataset.collectionVisited=String(collectionVisited);
    if(selectedZone==='collection')$('.oak-previews').querySelectorAll('img').forEach(image=>{if(!image.getAttribute('src'))image.src=new URL('../'+image.dataset.oakSource.replace(/^\.\//,''),import.meta.url).href;});
    $('.oak-comic').hidden=selectedZone==='making';$('.oak-collection').hidden=selectedZone!=='collection';$('.oak-making').hidden=selectedZone!=='making';
    $('[data-oak-collection]').textContent=collectionVisited?'Revisit the exhibition':'Walk with Pikachu';
    $('[data-oak-collection]').setAttribute('aria-label',$('[data-oak-collection]').textContent+' · '+OAK_COLLECTION_COUNT+' screenshots');
    if(selectedZone==='making')setBuildStep(buildIndex,{narrate:false});else{$('[data-oak-map]').hidden=true;placeNav.hidden=true;}
    if(previous!==selectedZone||!animate)resize(animate);dirty=true;
    const active=document.activeElement;
    if(active?.closest?.('[hidden],[inert]')||previous!==selectedZone&&!active?.closest?.('[data-oak-zone]')){
      const target=selectedZone==='making'?$('.oak-build-copy'):selectedZone==='collection'?$('[data-oak-collection]'):$('[data-oak-next]');target.focus({preventScroll:true});
    }
    if(animate&&!reduced()){
      const copy=selectedZone==='making'?$('.oak-build-copy'):$('[data-oak-speech]');
      copy.getAnimations().forEach(animation=>animation.cancel());
      copy.animate([{opacity:.55},{opacity:1}],{duration:180,easing:'ease-out'});
    }
    if(narrate)queueNarration(delay);
  }
  function advanceBuild(direction=1){if(selectedZone!=='making')return false;if(direction<0&&buildIndex===0)return selectZone('collection');if(direction>0&&buildIndex===OAK_MAKING_STEPS.length-1)return close();setBuildStep(buildIndex+direction);return true;}
  function advance(direction=1){
    if(!['viewing','entering'].includes(phase))return false;
    if(selectedZone==='making')return advanceBuild(direction);
    if(direction>0&&selectedZone==='collection')return startMaking();
    const next=THREE.MathUtils.clamp(index+direction,0,OAK_DIALOGUE.length-1);
    if(next===index)return false;
    index=next;content();room?.react?.({reduced:reduced()||!ambientMotion});
    if(document.activeElement?.disabled)$('[data-oak-next]').focus({preventScroll:true});return true;
  }
  function selectZone(zone){
    if(!['welcome','collection','making'].includes(zone)||!['viewing','entering'].includes(phase))return false;
    if(zone===selectedZone&&(narration.speaking||narrationPending))return true;
    index=zone==='collection'&&collectionVisited?OAK_DIALOGUE.findIndex(entry=>entry.id==='collection-connection'):OAK_DIALOGUE.findIndex(entry=>entry.zone===zone);content();room?.react?.({reduced:reduced()||!ambientMotion});return true;
  }
  function openModelMap(){
    if(selectedZone!=='making'){buildIndex=2;selectZone('making');}
    else setBuildStep(2);
    $('.oak-build-copy').focus({preventScroll:true});
  }
  function startMaking(){buildIndex=0;return selectZone('making');}
  function restoreChild(){childSiblings.forEach(([element,inert])=>{element.inert=inert;});childSiblings=[];shell.classList.remove('oak-has-collection');dialog.setAttribute('aria-labelledby','oak-lab-title');dialog.removeAttribute('aria-label');if(phase!=='closed'&&phase!=='returning'){setPhase('viewing');prepareLabScene();if(collectionVisited)index=OAK_DIALOGUE.findIndex(entry=>entry.id==='collection-connection');content({animate:false});resize();dirty=true;}}
  function openCollection(returnFocus){
    if(!['viewing','entering'].includes(phase)||child?.isOpen)return false;if(narrationPending)stopNarration();transition=null;veil.style.opacity='0';lastCollectionFocus=returnFocus instanceof HTMLElement?returnFocus:document.activeElement;
    try{child??=createPokemonRoom({renderer,container:shell,isReduced,returnLabel:'Back to Oak’s lab',onClose:restoreChild,onNextSection(){restoreChild();startMaking();},onPortfolio(){close({immediate:true,notify:false});onPortfolio();}});child.open({returnFocus:lastCollectionFocus,initialIndex:false});childSiblings=[...shell.children].filter(element=>element.id!=='pokemon-experience').map(element=>[element,element.inert]);childSiblings.forEach(([element])=>{element.inert=true;});shell.classList.add('oak-has-collection');dialog.removeAttribute('aria-labelledby');dialog.setAttribute('aria-label','Lakshya’s Pokémon GO collection');collectionVisited=true;dialog.dataset.collectionVisited='true';setPhase('collection');return true;}
    catch{restoreChild();$('.oak-status').textContent='The collection could not open. Please try again.';return false;}
  }
  function resize(animate=false,entry=false){
    if(child?.isOpen){child.resize();return;}if(!room||phase==='closed')return;
    const rect=host.getBoundingClientRect(),width=Math.max(1,rect.width||window.innerWidth),height=Math.max(1,rect.height||window.innerHeight);
    renderer.setPixelRatio(Math.min(saved?.ratio||1,1.6));renderer.setSize(width,height,false);renderer.setViewport(0,0,width,height);renderer.setScissorTest(false);
    const compact=width<=760;room.frame(selectedZone,width/height,compact,{animate:animate===true&&!reduced(),entry});
    // Keep the subject beside the left reading panel without changing the room.
    if(compact)room.camera.clearViewOffset();else room.camera.setViewOffset(width,height,-width*.32,0,width,height);
    dirty=true;
  }
  const stageObserver=new ResizeObserver(()=>{if(room&&!child?.isOpen)resize();});
  stageObserver.observe(host);
  let motionControlState='';
  function syncMotionControl(){
    const still=reduced(),state=String(still)+String(ambientMotion);
    if(state===motionControlState)return;motionControlState=state;
    const control=$('[data-oak-motion]');control.disabled=still;control.textContent=still?'Displays still':ambientMotion?'Pause displays':'Resume displays';control.setAttribute('aria-pressed',String(ambientMotion&&!still));
  }
  function prepareLabScene(){
    if(room||!renderLabScene)return;
    borrow();
    room=createOakLabScene({onChange(){dirty=true;},onAssetState(state){
      $('.oak-status').textContent=state==='loading'?'Oak is arriving…':state==='error'?'Oak’s model could not load. His dialogue and the collection are still available.':'';
      $('[data-oak-retry]').hidden=state!=='error';
    }});
    room.setPreviews(POKEMON_COLLECTION);
    room.loadOak();
  }
  function open({returnFocus,exhibitionFirst=false}={}){
    if(dead)throw new Error('Oak’s lab has been disposed.');
    if(phase!=='closed')return false;
    focus=returnFocus||document.activeElement;index=0;buildIndex=0;collectionVisited=false;renderedFrames=0;setPhase('entering');dirty=true;
    syncMotionControl();
    try{
      onOpen();dialog.showModal();
      if(exhibitionFirst && openCollection($('[data-oak-collection]')))return true;
      prepareLabScene();
      content({animate:false,delay:1.05});resize(true,true);
      veil.style.opacity=reduced()?'0':'1';transition=reduced()?null:{kind:'entry',elapsed:0,duration:.32};
      if(!transition)setPhase('viewing');
      $('[data-oak-next]').focus({preventScroll:true});return true;
    }catch(error){finishClose(false);throw error;}
  }
  function finishClose(notify){if(phase==='closed')return;setPhase('returning');hidePlaces({restoreFocus:false});stopNarration();child?.close({immediate:true,notify:false});restoreChild();room?.dispose();room=null;transition=null;setPhase('closed');dirty=false;restore();dialog.close();const previous=focus;focus=null;if(notify){try{onClose();}finally{if(previous?.isConnected&&!previous.disabled)previous.focus({preventScroll:true});}}}
  function close({immediate=false,notify=true}={}){if(phase==='closed')return false;stopNarration();hidePlaces({restoreFocus:false});if(phase==='returning'&&!immediate)return false;setPhase('returning');if(child?.isOpen){child.close({immediate:true,notify:false});restoreChild();}if(immediate||reduced()){finishClose(notify);return true;}room?.beginExit();transition={kind:'exit',elapsed:0,duration:.45,notify};dirty=true;return true;}
  function update(dt=0){if(phase==='closed'||document.hidden||placesOpen)return false;syncMotionControl();if(child?.isOpen)return child.update(dt);if(transition){const t=transition;const progress=reduced()?1:Math.min(1,(t.elapsed+=Math.max(0,Math.min(.1,Number(dt)||0)))/t.duration);veil.style.opacity=String(t.kind==='entry'?1-progress:Math.max(0,(progress-.35)/.65));dirty=true;if(progress===1){transition=null;if(t.kind==='exit'){finishClose(t.notify);return false;}setPhase('viewing');}}if(room?.update(dt,reduced(),{active:ambientMotion,playback:narration.playback})){dirty=true;}updateNarration(dt);if(!dirty||!room)return false;renderer.render(room.scene,room.camera);renderedFrames++;dirty=false;return true;}
  listen($('[data-oak-close]'),'click',()=>close());listen($('[data-oak-portfolio]'),'click',event=>{if(event.target.closest?.('[data-mode-link]')?.dataset.modeLink!=='portfolio')return;close({immediate:true,notify:false});onPortfolio();});listen($('[data-oak-prev]'),'click',()=>advance(-1));listen($('[data-oak-next]'),'click',()=>advance());listen($('[data-oak-collection]'),'click',openCollection);listen($('[data-oak-retry]'),'click',()=>room?.loadOak());dialog.querySelectorAll('[data-oak-zone]').forEach(button=>listen(button,'click',()=>selectZone(button.dataset.oakZone)));
  listen(dialog,'cancel',event=>{event.preventDefault();if(placesOpen)hidePlaces();else if(child?.isOpen)child.cancel({fromKeyboard:true});else close();});
  listen(dialog,'close',()=>{if(phase!=='closed'&&!dialog.open)finishClose(true);});
  listen(dialog,'keydown',event=>{
    if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    if(event.key==='Escape'){consumeNavigationKey(event);if(event.repeat)return;if(placesOpen)hidePlaces();else if(child?.isOpen)child.cancel({fromKeyboard:true});else close();return;}
    if(placesOpen){
      if(isKeyboardShortcutBlocked(event))return;
      const key=event.key.toLowerCase(),direction=key==='arrowup'||key==='w'?-1:key==='arrowdown'||key==='s'?1:getHorizontalNavigation(event),boundary=getBoundaryNavigation(event);
      if(!direction&&!boundary)return;consumeNavigationKey(event);if(event.repeat)return;
      const buttons=[...destinations.querySelectorAll('[data-oak-destination]')],current=buttons.indexOf(document.activeElement);
      const next=boundary==='first'?0:boundary==='last'?buttons.length-1:THREE.MathUtils.clamp(current+direction,0,buttons.length-1);
      buttons[next]?.focus({preventScroll:true});buttons[next]?.scrollIntoView?.({block:'nearest'});return;
    }
    if(child?.isOpen||!['viewing','entering'].includes(phase)||isKeyboardShortcutBlocked(event))return;
    const direction=getHorizontalNavigation(event),boundary=event.target.closest?.('.oak-build-copy')?null:getBoundaryNavigation(event);if(!direction&&!boundary)return;
    consumeNavigationKey(event);if(event.repeat)return;
    const zoneButton=event.target.closest?.('[data-oak-zone]');
    if(zoneButton){const zones=['welcome','collection','making'],current=zones.indexOf(zoneButton.dataset.oakZone),next=boundary==='first'?0:boundary==='last'?zones.length-1:THREE.MathUtils.clamp(current+direction,0,zones.length-1);selectZone(zones[next]);$(`[data-oak-zone="${zones[next]}"]`).focus({preventScroll:true});}
    else if(event.target.closest?.('[data-oak-place]')){const current=MAP_PLACES.findIndex(place=>place.id===event.target.closest('[data-oak-place]').dataset.oakPlace),next=boundary==='first'?0:boundary==='last'?MAP_PLACES.length-1:THREE.MathUtils.clamp(current+direction,0,MAP_PLACES.length-1);inspectBuildPlace(MAP_PLACES[next].id);placeNav.querySelectorAll('button')[next]?.focus({preventScroll:true});}
    else if(selectedZone==='making'){if(boundary)setBuildStep(boundary==='first'?0:OAK_MAKING_STEPS.length-1);else advanceBuild(direction);if(event.target.closest?.('.oak-build-steps'))stageNav.querySelectorAll('button')[buildIndex]?.focus({preventScroll:true});}
    else{if(boundary){const indices=OAK_DIALOGUE.map((entry,i)=>entry.zone===selectedZone?i:-1).filter(i=>i>=0);const next=boundary==='first'?indices[0]:indices.at(-1);if(next!==index){index=next;content();}}else advance(direction);if(document.activeElement?.disabled)$('[data-oak-next]').focus({preventScroll:true});}
  });
  listen(renderer.domElement,'pointerdown',event=>{if(!placesOpen&&phase!=='collection'&&event.button===0)press={x:event.clientX,y:event.clientY};});
  listen(renderer.domElement,'pointerup',event=>{const down=press;press=null;if(!down||placesOpen||event.button!==0||!room||!['viewing','entering'].includes(phase)||Math.hypot(event.clientX-down.x,event.clientY-down.y)>7)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,room.camera);const place=selectedZone==='making'&&buildIndex===2?room.pickBuildStop?.(raycaster.ray):null;if(place){inspectBuildPlace(place);return;}const zone=room.pick(raycaster.ray);if(zone==='welcome'){if(!narration.speaking&&!narrationPending)replayLine();}else if(zone==='collection'){selectZone(zone);openCollection();}else if(zone==='making'&&(selectedZone!=='making'||buildIndex!==2))openModelMap();});
  listen(renderer.domElement,'pointercancel',()=>{press=null;});listen(window,'resize',resize);listen(document,'visibilitychange',()=>{syncGuideVoice();if(!document.hidden)dirty=true;});listen(window,'pagehide',stopNarration);listen(query,'change',()=>{syncMotionControl();if(reduced()&&transition){const t=transition;transition=null;veil.style.opacity=t.kind==='entry'?'0':'1';if(t.kind==='exit')finishClose(t.notify);else setPhase('viewing');}dirty=true;});
  listen($('[data-oak-read]'),'click',()=>{narrationEnabled=!narrationEnabled;rememberNarration();stopNarration();syncNarrationControls();if(narrationEnabled)replayLine();});
  listen($('[data-oak-pause]'),'click',()=>{if(!guideSpeaking()){autoPaused=false;narration.togglePause();}});listen($('[data-oak-replay]'),'click',replayLine);
  listen($('[data-oak-motion]'),'click',()=>{ambientMotion=!ambientMotion;syncMotionControl();dirty=true;});
  listen(placeNav,'click',event=>{const button=event.target.closest?.('[data-oak-place]');if(button)inspectBuildPlace(button.dataset.oakPlace);});
  listen(stageNav,'click',event=>{const button=event.target.closest?.('[data-oak-build]');if(button)setBuildStep(Number(button.dataset.oakBuild));});
  listen(sectionSelect,'change',()=>setBuildStep(Number(sectionSelect.value)));
  listen($('[data-oak-build-prev]'),'click',()=>advanceBuild(-1));listen($('[data-oak-build-next]'),'click',()=>advanceBuild());listen($('[data-oak-map]'),'click',()=>{if(selectedZone==='making'&&buildIndex===2)setBuildStep(2);});
  listen($('[data-oak-work]'),'click',()=>{if(selectedZone!=='making'||buildIndex!==OAK_MAKING_STEPS.length-1||!['viewing','entering'].includes(phase))return;close({immediate:true,notify:false});onPlace('projects');});
  const previewHost=$('.oak-previews');POKEMON_COLLECTION.slice(0,3).forEach(entry=>{const image=document.createElement('img');image.dataset.oakSource=entry.thumbnail;image.alt=entry.name;image.width=66;image.height=88;image.loading='lazy';previewHost.append(image);});$('[data-oak-collection]').textContent='Walk with Pikachu';
  return {open,close,update,resize,syncGuideVoice,openCollection,selectZone,advance,
    dispose(){if(dead)return;close({immediate:true,notify:false});child?.dispose();child=null;stageObserver.disconnect();narration.dispose();listeners.splice(0).forEach(remove=>remove());dialog.remove();dead=true;},
    diagnostics(){return {phase,placesOpen,isOpen:phase!=='closed',dialogueIndex:index,zone:selectedZone,buildIndex,selectedMapPlace,ambientMotion,narrating:narration.speaking,narrationEnabled,narrationPaused:narration.paused,narrationPending:Boolean(narrationPending),narrationText:currentSpeech,renderedFrames,resources:room?.stats||null,collection:child?.isOpen?child.diagnostics():null,ownsRenderer:false};},
    get isOpen(){return phase!=='closed';},get phase(){return phase;}
  };
}
