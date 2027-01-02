import {isStudy,nightKit} from './afterglow.js';
import {mountGardenGuide} from './garden-guide.js';
import {createWelcomeAudioClass,sharedWelcomeContext} from './welcome-context-audio.js';
import {createCaptionClock} from './woody-caption.js';
import {sampleSpeechOpening} from './woody-speech.js';
import {createVisitorBoard,VISITOR_BOARD_LOCATION} from './visitor-board.js';
import {createVisitorBoardUI} from './visitor-board-ui.js';
import {createRideReviewProgress} from './ride-review-progress.js';
import {assistAcrossRamps,supportsDeck} from './river-hop/hop-sites.js';
import {createFullGardenHop} from './river-hop/full-garden-hop.js';
import {HOP} from './river-hop/trajectory.js';
import {planRampApproach} from './river-hop/approach-route.js';
import {destinationName} from './destination-names.js';
import {decorateModeSelectors} from './mode-selector.js';
import {bindRoomMapNavigation} from './room-map-navigation.js';
import {isKeyboardShortcutBlocked,consumeNavigationKey} from './keyboard-navigation.js';
import {mountPlayOverlayMotion} from './play-overlay-motion.js';
import * as THREE from 'three';
import {createSlipstream} from './slipstream.js';
import {createMeadowButterflies} from './meadow-butterflies.js';
import {createPaperFlight} from './paper-flight.js';
import {createRider} from './rider.js';
import {loadWoodyCharacter,disposeCharacterAsset} from './character-loader.js';
import {createWoodyWelcome} from './woody-welcome.js';
import {createWelcomeFlow} from './welcome-flow.js';
import {hasEnteredGarden} from './welcome-resume.js';
import {createCloudTransition} from './cloud-transition.js';
import {mountCloudCurtain} from './cloud-curtain.js';
import {createCloudVolume} from './cloud-volume.js';
import {createWelcomeRecordings} from './welcome-recordings.js';
import {createWoodyOnboarding} from './woody-onboarding.js';
import {createWoodyTour} from './woody-tour.js';
import {createWoodyTourAudio} from './woody-tour-audio.js';
import {mountWoodyTourUI} from './woody-tour-ui.js';
import {WOODY_TOUR_CLIPS} from './woody-tour-data.js';
import {WELCOME_AUDIO,WELCOME_TRANSCRIPTS} from './welcome-audio.js';
import {createWorld} from './foundation-world.js';
import {prepareInk} from './garden-signs.js';
import {createLandmarks} from './landmarks.js';
import {createBakedLandmarks,readEntranceMesh} from './baked-landmarks.js';
import {loadGarden} from './garden.js';
import {GARDEN_PALETTE} from './garden-palette.js';
import {createRenderQuality} from './render-quality.js';
import {newState,stepMotion,elevation,steeringAngle} from './motion.js';
import {createGuidedRide} from './guided-ride.js';
import {hybridUIState,createTouchRidingInput} from './hybrid-ui-state.js';
import {createDestinationUI} from './destination-ui.js';
import {STOPS,MAP_VERSION,RIDER_HALF_WHEELBASE,positionIsClear,nearbyStop} from './layout.js';
import {planRoute} from './navigation.js';
import {findRecoveryPoint} from './ride-recovery.js';
import {createMapUI} from './map-ui.js';
import {createLandmarkFramer} from './camera-framing.js';
import {createProjectUI} from './project-ui.js';
import {normalPortfolioURL} from './portfolio-route.js';
import {createRideFeedback} from './ride-feedback.js';
import {createRidingAudio} from './riding-audio.js';
import {createGardenBell} from './garden-bell.js';
import {createBicycleHeadlight} from './bicycle-headlight.js';
import {nearestRiderAccessory} from './rider-accessory-picking.js';
import {mountRidingAudioControl,isRidingAudioActivation} from './riding-audio-ui.js';
import {BICYCLE_SOUNDS} from './bicycle-sound-catalog.js';
import {mountPlayMusic} from './play-music-ui.js';
import {createFollowCamera,createCameraObstacles,ridingPickIsAllowed} from './follow-camera.js';
import {createRideObjectives} from './ride-objectives.js';
import {createTrailheadGuide} from './trailhead-guide.js';
import {createGardenLighting} from './garden-lighting.js';
import {createFollowSky} from './follow-sky.js';
import {createContactMarker} from './contact-marker.js';
import {WORLD_CAMERA_OFFSET,WORLD_CAMERA_NEAR,WORLD_CAMERA_FAR,WORLD_FOG_NEAR,WORLD_FOG_FAR} from './world-camera.js';
import {createPokemonAudio} from './pokemon-audio.js';
import {createPokemonProximity} from './pokemon-proximity.js';
import {mountPokemonControls} from './pokemon-ui.js';
import {runLoadingStages} from './loading.js';
import {createGuardedFrameLoop} from './startup-lifecycle.js';

// The tablet parser can link dependencies while the HTML and styles are
// arriving. The normal entry still owns routing, graphics and error recovery.
const entryGate=document.getElementById('play-boot')?.entryGate;
if(entryGate){
  performance.mark('garden-entry-linked');
  await entryGate;
}
const $=id=>document.getElementById(id);
// Local composition review never changes the visitor's saved journey.
const requestedWelcomeLayout=new URLSearchParams(location.search).get('welcome-layout');
const welcomeLayoutReview=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&['field-guide','gallery','panorama'].includes(requestedWelcomeLayout);
if(welcomeLayoutReview)document.body.dataset.welcomeLayout=requestedWelcomeLayout;
const requestedWelcomeCard=new URLSearchParams(location.search).get('welcome-card');
if(welcomeLayoutReview&&requestedWelcomeLayout==='panorama'&&['soft','raised','wide'].includes(requestedWelcomeCard))document.body.dataset.welcomeCard=requestedWelcomeCard;

const sceneHost=$('scene'), reader=$('reader'), help=$('help');
const state=newState(),keys=new Set(),physicalKeys=new Set();
let touchControlInput;
let renderer,scene,camera,rider,world,sun,contactMarker,bicycleLight;
let rideObjectives;
let decorationsStarted=false;
let overviewCamera,followView,trailheadGuide,hemisphere,gardenLighting,followSky,cameraObstacles=[],ridingView='follow';
let characterAsset,garden,companions;
let pokemonSoundPreference=null,rideSoundPreference=null,bicycleLightPreference=false;
const companionCallHistory=[];
let recordedCompanionCalls=0;
// On tablets the ticket has usually already unlocked Web Audio. Keep
// each volume bus independent and never dispose the parent-owned context.
const tabletMixer=window.portfolioTouchGarden===true?sharedWelcomeContext():null;
const sharedOutput=tabletMixer?{sharedContext:tabletMixer}:{};
const pokemonAudio=createPokemonAudio({...sharedOutput,onState(status){
  sceneHost.dataset.companionSound=status.enabled?'on':'off';
  sceneHost.dataset.companionVoice=status.playingId||'';
  sceneHost.dataset.companionCalls=String(status.playedCount);
  sceneHost.dataset.lastCompanionVoice=status.lastPlayedId||'';
  if(status.playedCount>recordedCompanionCalls){
    recordedCompanionCalls=status.playedCount;
    companionCallHistory.push({id:status.lastPlayedId,sourceKind:status.sourceKind});
    if(companionCallHistory.length>12)companionCallHistory.shift();
    sceneHost.dataset.companionHistory=JSON.stringify(companionCallHistory);
  }
}});
let quietGarden=false;
function syncCompanionNight(){
  const resting=Boolean(gardenLighting?.night||gardenLighting?.progress>=.5);
  if(quietGarden!==resting){
    quietGarden=resting;
    if(resting)pokemonAudio.stop();
    pokemonProximity.reset();
  }
  return resting;
}
async function greetCompanion(pal){
  if(!pal||syncCompanionNight()||companions?.isResting(pal.key)||pokemonSoundPreference===false)return;
  // A deliberate tap or bell can resume an interrupted Safari audio context.
  if(!pokemonAudio.enabled||pokemonAudio.needsResume)await pokemonAudio.setEnabled(true);
  if(!syncCompanionNight()&&!companions?.isResting(pal.key)&&running&&!document.hidden&&!cloudTransition.snapshot.active&&!hasOverlay()&&!inPortfolio&&pokemonSoundPreference!==false){
    return pokemonAudio.play(pal.id,{direct:true});
  }
}
const pokemonProximity=createPokemonProximity({play:(id,options)=>pokemonAudio.enabled&&!quietGarden?pokemonAudio.play(id,options):false});
const pokemonControls=mountPokemonControls(help,pokemonAudio,()=>notify('This browser could not enable Pokémon audio. The companions remain available.'),value=>{pokemonSoundPreference=value;pokemonProximity.reset();save();});
const pokemonListener={x:0,y:0,z:0,heading:0,speed:0};
const renderQuality=createRenderQuality();
let renderSettings=renderQuality.settings(innerWidth,innerHeight,devicePixelRatio);
let woodyWelcome,welcomeTime=0,guideRemaining=0,introRouteVisible=false,introRoutePoints=null,pendingWelcomeGuide=false;
let welcomeAudioPreference=null;
let welcomePainted=false;
let welcomeGreetingPlaying=false,entryGreetingNeedsGesture=false;
let welcomeCurrentKind=null,departureControlsPending=false,onboarding=null,entryGuideLine='controls-yes',entryGreetingAttempted=false;
let pendingWelcomeLine=null,entryGuideStopped=false;
let tour=null,tourUI=null,tourAudio=null,tourDestination=null,tourRoom=null,pendingTourIntro=false,tourJumped=false,tourAirborne=false,tourExplored=false;
let tourFocusOrigin=null;
let tourFocused=true;
let handoffAt=0, paperSky=false, firstPaintMs=0;
// Keep the tablet's visual curtain and input lock on the same clock.
const tabletEntry=window.portfolioTouchGarden===true;
// The ticket has its own visible, speaking guide. Only a standalone visit
// needs a second portrait, camera, shader compilation and welcome scene.
function ticketWelcomeActive(){
  const host=window.frameElement;
  return host?.dataset.gardenHost==='welcome' && host.ownerDocument.getElementById('garden-welcome')?.open;
}
let rideUnderCover=false;
let finalSamplePending=false;
let yieldUntil=0, lastGuidePaint=0;
function protectGreeting(now){
  if(!ticketWelcomeActive())return false;
  const panel=window.frameElement.ownerDocument.querySelector('#garden-welcome iframe');
  const bridge=panel?.gardenBridge;
  if(!bridge||bridge.leaving||bridge.voice?.paused||panel.inert)return false;
  if(lastGuidePaint && now-lastGuidePaint>52)yieldUntil=now+650;
  lastGuidePaint=now;
  return now<yieldUntil;
}
// The first camera also draws combinations of materials that individual
// mesh samples miss. Prepare those once after narration, without taking
// focus, running the simulation or retaining a stale frame for the ride.
function sampleOpeningView(){
  if(!finalSamplePending||running||enteredGarden||failed||abandoned||document.hidden||
     !ready||inPortfolio||hasOverlay()||cloudTransition.snapshot.active||
     navigator.scheduling?.isInputPending?.()||!ticketWelcomeActive())return;
  const panel=window.frameElement.ownerDocument.querySelector('#garden-welcome iframe');
  const bridge=panel?.gardenBridge;
  if(!bridge?.voice?.ended||bridge.leaving||panel.inert)return;
  finalSamplePending=false;
  const viewport=renderer.getViewport(new THREE.Vector4());
  const original=sun.shadow;
  let sample;
  try{
    sample=original.clone();
    sample.mapSize.setScalar(128);
    sun.shadow=sample;
    prepareRideBindings();
    renderer.setViewport(0,0,128,96);
    renderWorld(true);
    renderer.getContext().flush();
    performance.mark('garden-opening-sampled');
  }catch(error){console.warn('Optional opening sample skipped',error);}
  finally{sun.shadow=original;renderer.setViewport(viewport);sample?.dispose();}
}
// Program linking can leave expensive first-use GPU work. Prime visible
// programs in small batches on the hidden canvas. The first real draw still renders every mesh and the full shadows.
// Read the packing default from this build (the named export is omitted).
const {depthPacking:basicPacking,side:frontSide}=new THREE.MeshDepthMaterial();
// Three copies the diffuse map onto a shared depth material for every
// caster. A fully opaque BasicDepthPacking pass only uses depth. Avoid
// another map shader and bind, without touching alpha-cut leaves or ink.
function opaqueShadow(renderer,object,camera,shadowCamera,geometry,depth){
  if(depth?.isMeshDepthMaterial && depth.depthPacking===basicPacking &&
     !depth.alphaTest && !depth.alphaHash && !depth.alphaToCoverage &&
     !depth.displacementMap && !object.customDepthMaterial){
    depth.map=null;
    depth.alphaMap=null;
  }
}
function primeTicketView(nodes,lighting){
  const staged=!!window.frameElement?.gardenSlowDraw;
  function active(){
    return ready&&!running&&!enteredGarden&&!inPortfolio&&!abandoned&&!failed&&
      !document.hidden&&!hasOverlay()&&ticketWelcomeActive()&&
      !window.frameElement.ownerDocument.querySelector('#garden-welcome iframe')?.gardenBridge?.leaving&&
      !renderer.getContext().isContextLost();
  }
  if(!active()||navigator.connection?.saveData)return;
  // Preserve the real vertex layouts and caster combinations. Geometry
  // alone is not a unique key (different meshes can share a buffer).
  const samples=new Map(),queue=[];
  const costOf=n=>(n.geometry.index?.count??n.geometry.attributes.position?.count??0)*
    (n.isInstancedMesh?n.count:1);
  for(const node of nodes){
    const material=Array.isArray(node.material)?node.material[0]:node.material;
    if(!material||!node.geometry)continue;
    // A material used by a tree and a grove caches only its last program.
    // Warm both vertex layouts and include the depth pass with each where possible.
    const plain=staged && node.isMesh && !node.isSkinnedMesh &&
      material.isMeshStandardMaterial && !material.map && !material.normalMap &&
      !material.transparent && !material.vertexColors && material.side===frontSide &&
      !material.flatShading && !material.alphaTest && !node.instanceColor;
    const program=plain?(node.isInstancedMesh?'instanced':'solid'):
      (renderer.properties.get(material).currentProgram??material);
    const sample=samples.get(program);
    if(!sample || (plain && node.castShadow!==sample.castShadow ?
        node.castShadow : costOf(node)<costOf(sample)))samples.set(program,node);
  }
  // Warm each program with its least expensive visible mesh. The mixed
  // batches below cover the rest once, including the shadow casters.
  // Start the rider pipelines early. The first turn of the pedals
  // otherwise triggers the costliest skinned and textured programs.
  const riders=[...samples.values()].filter(mesh=>mesh.isSkinnedMesh);
  // Double-sided transparent material has two passes on first use.
  const passes=mesh=>Number(mesh.material?.transparent&&mesh.material?.side===THREE.DoubleSide);
  const cost=mesh=>passes(mesh)*4 + (mesh.material?.normalMap?1:0);
  // During narration start the private shadow pass with a simple opaque
  // shader. Both transparent sides can then reuse its depth pipeline.
  riders.sort((a,b)=>staged?cost(a)-cost(b):passes(b)-passes(a));
  const landscape=[...samples.values()].filter(mesh=>!mesh.isSkinnedMesh);
  const panel=window.frameElement.ownerDocument.querySelector('#garden-welcome iframe');
  // A covered desktop can prepare the rider and two common instanced
  // materials with a single shadow setup. Keep individual submissions
  // during narration, including if the cover lifts before warm() runs.
  const early=new Set(landscape.filter(n=>n.isInstancedMesh&&n.material?.isMeshStandardMaterial).slice(0,2));
  for(const key of ['instanced','solid']){
    const mesh=samples.get(key);
    if(mesh)early.add(mesh);
  }
  // The real draw uses both faces. While the greeting is visible,
  // submit those two driver programs separately, after the simple skin.
  const facePass=new Map();
  for(const mesh of riders){
    if(staged && passes(mesh) && !mesh.material.forceSinglePass && !panel?.inert){
      for(const side of [THREE.BackSide,frontSide]){
        const sample=[mesh];
        queue.push(sample);
        facePass.set(sample,side);
      }
    }else queue.push([mesh]);
  }
  for(const mesh of early)queue.push([mesh]);
  for(const mesh of landscape)if(!early.has(mesh))queue.push([mesh]);
  let first=true;
  const gl=renderer.getContext();
  // The hidden depth samples use a private, small attachment. Never
  // clear a full-size shadow map for every individual program.
  const preview=sun.shadow.clone();
  preview.mapSize.setScalar(128);
  // Slow desktops only prime representative layouts, never the entire
  // hidden scene. Let the visible portrait submit between small batches.
  let fence=null,layoutsPending=!staged;
  let nextSample=0;
  let previous=0;
  let uploadWindow=false;
  // Reuse compile's private lighting scene for one-leaf GPU draws. The
  // garden is stationary here and its world matrices are already current.
  // Keep the original parents, visibility and camera. Never render the
  // actual ride through this scratch scene.
  const scratch=staged && lighting!==scene ? lighting : null;
  if(scratch)scratch.matrixWorldAutoUpdate=false;
  const lightCount=scratch?.children.length;
  function settlePreview(){
    preview.dispose();
    if(sampleBuffer && active()){
      applyRenderQuality();
      performance.mark('garden-buffer-restored');
    }
  }
  // Allow the current portrait frame to be composited before the first
  // shadow allocation. The input, visibility and GPU checks run again
  // inside warm() if a visitor clicks between the frame and its task.
  function afterPortrait(){
    requestAnimationFrame(()=>setTimeout(warm,0));
  }
  function warm(){
    if(!active()){if(fence)gl.deleteSync(fence);preview.dispose();return;}
    const now=performance.now();
    const missed=previous&&now-previous>220;
    previous=missed?0:now; // one catch-up frame, never starve a slower renderer
    if(navigator.scheduling?.isInputPending?.() ||
       (fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)){
      requestAnimationFrame(warm);return;
    }
    if(fence){gl.deleteSync(fence);fence=null;}
    if(now<(staged?nextSample:yieldUntil)||missed){
      // At low frame rates the regular idle loop may never see a quiet
      // interval. Use at most one small upload between completed draws.
      if(staged && uploadWindow && !missed && entranceMaps.size){
        uploadWindow=false;
        prepareRideMaps(512*512);
      }
      requestAnimationFrame(warm);return;
    }
    if(!queue.length&&layoutsPending){
      // Revisit the scene in small mixed batches after linking. Include
      // late arrivals and off-camera shadows missed by the first pass.
      layoutsPending=false;
      const night=gardenLighting?.progress??0,lighter=!renderSettings.ambientMotion;
      try{
        followSky?.update({camera,focus,time,active:ridingView==='follow',reduced,lighter,night});
      }catch(error){console.warn('Skipping optional sky preparation',error);}
      let batch=[],indices=0;
      scene.traverseVisible(n=>{
        if(!(n.isMesh||n.isLine||n.isSprite||n.isPoints)||!n.geometry)return;
        const cost=costOf(n);
        // Keep a wheel assembly or several new skin textures from
        // entering the GPU queue together during a spoken sentence.
        const skinned=n.isSkinnedMesh;
        if(batch.length&&(batch.length>=16||indices+cost>60000||skinned||batch[0].isSkinnedMesh)){
          queue.push(batch);batch=[];indices=0;
        }
        batch.push(n);indices+=cost;
      });
      if(batch.length)queue.push(batch);
    }
    if(!queue.length){
      settlePreview();
      finalSamplePending=!staged;
      performance.mark('garden-prime-complete');
      return;
    }
    // Share the GPU with the speaking guide. Never queue consecutive
    // batches while the previous one is outstanding.
    if(staged){
      const mesh=queue[0][0];
      const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
      const program=renderer.properties.get(material).currentProgram;
      if(program?.isReady && !program.isReady()){
        requestAnimationFrame(warm);return;
      }
      nextSample=now+(mesh.isSkinnedMesh?110:225);
      uploadWindow=true;
      const voice=panel?.gardenBridge?.voice;
      // Keep the last second free for an immediate ride click.
      if(voice && !voice.paused && voice.duration-voice.currentTime<1){
        settlePreview();
        return;
      }
      performance.mark('garden-layout-prepared');
    }
    const take=first&&panel?.inert&&riders.length?riders.length+early.size:1;
    first=false;
    const side=take===1?facePass.get(queue[0]):undefined;
    const split=side===undefined?null:queue[0][0].material;
    const batch=new Set(queue.splice(0,take).flat());
    // The first full pass is the real ride. Avoid a second, hidden
    // all-material shadow pass while the greeting is speaking.
    const excluded=new Map(),viewport=renderer.getViewport(new THREE.Vector4());
    const shadows=renderer.shadowMap;
    const auto=shadows.autoUpdate;
    const fullShadow=sun.shadow;
    const clip=staged && renderer.getScissor(new THREE.Vector4());
    const clipped=staged && renderer.getScissorTest();
    const ranges=new Map(),counts=new Map();
    const isolated=scratch && [...batch].every(n=>!n.children.length && n.visible);
    try{
      if(isolated)scratch.children.push(...batch);
      else scene.traverseVisible(n=>{
        if((n.isMesh||n.isLine||n.isSprite||n.isPoints)&&!batch.has(n)){
          excluded.set(n,n.layers.mask);n.layers.mask=0;
        }
      });
      // Warm a caster's depth pipeline in the same batch as its material.
      // Batches without casters can use the existing shadow attachment.
      sun.shadow=preview;
      const skinOnly=staged && [...batch].every(node=>node.isSkinnedMesh &&
        !node.customDepthMaterial && !node.material.alphaTest &&
        node.material.side===THREE.DoubleSide);
      shadows.autoUpdate=auto&&(!preview.map||(!skinOnly&&[...batch].some(node=>node.castShadow)));
      if(split){
        split.side=side;
        split.needsUpdate=true;
      }
      renderer.setViewport(0,0,128,96);
      // Viewport alone leaves the full multisample clear on each hidden pass.
      if(staged){renderer.setScissor(0,0,128,96);renderer.setScissorTest(true);}
      // One small draw sets up the same vertex layout, textures and
      // shadow program as a full model. Keep all groups on multi-material
      // geometry and never trim the first visible ride or a later frame.
      for(const n of batch){
        const g=n.geometry;
        if(n.isInstancedMesh&&n.count>1){
          counts.set(n,n.count);
          n.count=1;
        }
        if(!n.isMesh||g.groups.length||Array.isArray(n.material)||ranges.has(g))continue;
        const {start,count}=g.drawRange;
        const limit=staged?96:1536;
        if(Math.min(count,(g.index?.count??g.attributes.position?.count??0)-start)>limit){
          ranges.set(g,count);
          g.setDrawRange(start,limit);
        }
      }
      renderer.render(isolated?scratch:scene,camera);
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
      if(staged && !panel?.inert)afterPortrait();
      else requestAnimationFrame(warm);
    }catch(error){preview.dispose();console.warn('Skipping optional warmup',error);}
    finally{
      if(isolated)scratch.children.length=lightCount;
      if(split){split.side=THREE.DoubleSide;split.needsUpdate=true;}
      if(staged){renderer.setScissor(clip);renderer.setScissorTest(clipped);}
      renderer.setViewport(viewport);
      for(const [g,count] of ranges)g.setDrawRange(g.drawRange.start,count);
      for(const [n,count] of counts)n.count=count;
      sun.shadow=fullShadow;
      shadows.autoUpdate=auto;
      for(const [n,mask] of excluded)n.layers.mask=mask;
    }
  }
  if(queue.length){
    // Overlap one driver submission with the opaque arrival, before
    // narration owns the frame budget. Keep input and painting ahead.
    if(panel?.inert)setTimeout(warm,0);
    else if(staged)afterPortrait();
    else requestAnimationFrame(warm);
  }else preview.dispose();
}

const coverDuration=tabletEntry ? .18 : .28,revealDuration=tabletEntry ? .22 : .32;
if(tabletEntry){
  const curtain=$('welcome-handoff');
  curtain.style.setProperty('--ride-cover',coverDuration+'s');
  curtain.style.setProperty('--ride-reveal',revealDuration+'s');
}
const welcomeFlow=createWelcomeFlow({departureDuration:coverDuration});
const cloudTransition=createCloudTransition({coverDuration,revealDuration}),cloudCurtain=mountCloudCurtain($('welcome-handoff'));
let cloudVolume;
const FIRST_STOP='about';
const PERSONAL_ROUTES=Object.freeze({about:'#meet-lakshya',work:'#hobbies',music:'#oak-lab',cloud:'#cloud-lookout'});
const syncCaptionClock=createCaptionClock(()=>{
  if(document.hidden)return Infinity;
  if(welcomeVoice.speaking){
    const speech=welcomeVoice.frame;
    const next=tourUI?.updateCaption(speech)??Infinity;
    return speech.playing?next:100;
  }
  const speech=tourAudio?.frame;
  if(!speech)return Infinity;
  const next=tourUI.updateCaption(speech);
  return speech.playing?next:100;
});
const welcomeVoice=createWelcomeRecordings({clips:WELCOME_AUDIO,AudioClass:createWelcomeAudioClass(),onState:syncWelcomeVoice,
  mountAudio(audio,kind){audio.hidden=true;audio.dataset.welcomeRecording=kind;document.body.append(audio);}});
// The heading and deck carry the first two spoken sentences; do not repeat them.
$('welcome-about').textContent=WELCOME_TRANSCRIPTS.welcome.split('world. ')[1] || '';
$('welcome-controls-question').textContent=WELCOME_TRANSCRIPTS['controls-offer'];
const startupController=new AbortController();
startupController.signal.addEventListener('abort',()=>$('play-boot')?.rideTransfer?.cancel(),{once:true});
let abandoned=false;
// Optional local QA only. Normal portfolio visits never fetch the profiler.
let rideProfile;
const showRideMeter=new URLSearchParams(location.search).get('rideProfile')==='1';
const profileRequested=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&showRideMeter;
const companionLoadTimings=[];
function recordCompanionLoad(event){
  if(companionLoadTimings.length>=160)companionLoadTimings.shift();
  companionLoadTimings.push(event);sceneHost.dataset.companionLoading=JSON.stringify(companionLoadTimings);
}
if(showRideMeter){
  import('./ride-profile.js').then(({createRideProfile})=>{if(!abandoned)rideProfile=createRideProfile();}).catch(error=>console.warn('Ride profiling is unavailable:',error));
}
let previousBicycleError=null;
const rideFeedback=createRideFeedback(),rideAudio=createRidingAudio({...sharedOutput,recordings:BICYCLE_SOUNDS,onState(status){
  sceneHost.dataset.bicyclePlayback=status.status;
  sceneHost.dataset.bicycleRoles=status.playingRoles.join(',');
  sceneHost.dataset.bicycleLoops=String(status.activeLoopCount);
  sceneHost.dataset.bicycleStarts=String(status.startedCount);
  sceneHost.dataset.bicycleBuffers=String(status.cachedBuffers);
  if(status.error!==previousBicycleError){
    previousBicycleError=status.error;
    if(status.error==='recording-unavailable')notify('The bicycle recording could not load. Short riding cues are still available.');
  }
}}),gardenBell=createGardenBell({onState(status){
  sceneHost.dataset.bellPlayback=status.status;
  sceneHost.dataset.bellVoices=String(status.activeVoices);
  sceneHost.dataset.bellBuffers=String(status.cachedBuffers);
  sceneHost.dataset.bellStarts=String(status.startedCount);
  sceneHost.dataset.bellSource=status.src;
  if(status.status==='unavailable')notify('The bell recording could not play. You can keep riding.');
}});
const rideSoundControl=mountRidingAudioControl($('ride-sounds'),rideAudio,{onPreference(value){rideSoundPreference=value;save();},onUnavailable(){notify('Sound is unavailable. All riding cues remain visible.');}});
let rideFeel={},startupComplete=false;
const rideAudioMotion={speed:0,pedaling:false,braking:false,moved:0,dt:0};
let landmarkFramer,cameraHeight=24;
let running=false,inPortfolio=false,ready=false,failed=false;
let visitorBoard=null,visitorUI=null;
const reviewProgress=createRideReviewProgress(()=>sessionStorage);
const visitedStops=new Set();
const trailKey='lc-garden-stops-v1';
try{for(const id of JSON.parse(sessionStorage.getItem(trailKey)||'[]'))if(Object.hasOwn(STOPS,id))visitedStops.add(id);}catch{}
let pauseForFeedbackAt=0,rodeThisVisit=false;
function openVisitorBoard(event){
  if(!visitorUI)return;
  const trigger=event?.currentTarget instanceof HTMLElement?event.currentTarget:document.activeElement;
  const origin=trigger?.closest('#quick-tips')?$('ride-help'):trigger;
  visitorUI.open({origin});
}
function pauseForVisitorBoard(){
  $('quick-tips').hidePopover?.();
  clearInput();pendingWelcomeLine=null;
  tour?.update({overlay:true});
  if(tourUI)renderGuidePanel(tour.snapshot);
  syncRideUI();
}
function askBeforeLeaving(onLeave,origin){
  observeReviewProgress();
  return Boolean(running&&reviewProgress.canInvite&&visitorUI?.invite({onLeave,origin}));
}
// The Play selector animates in its capturing listener. Ask first, then replay
// that same selector once so its normal motion, audio and destination are preserved.
document.addEventListener('click',event=>{
  const link=event.target.closest?.('[data-mode-link="portfolio"]');
  if(!link||link.closest('[data-mode-switch]')?.dataset.mode!=='play'||event.button>0||event.metaKey||event.altKey||event.shiftKey||event.ctrlKey)return;
  if(askBeforeLeaving(()=>link.click(),link)){event.preventDefault();event.stopImmediatePropagation();}
},true);
let enteredGarden=false,pendingRideAudio=false;
let riverHop=null,hopBoost=false,rampApproach=false;
sceneHost.setAttribute('aria-label',sceneHost.getAttribute('aria-label')+' Ride onto River Hop to jump automatically. Riding resumes after landing. Q toggles boost.');
const mainLoop=createGuardedFrameLoop({step:frame,onError(error){
  failed=true;startupController.abort();console.error('The 3D view could not continue',error);
  showWorldFailure('The 3D view stopped unexpectedly. Retry the world, or keep reading the projects.');
}});
window.addEventListener('play-startup-cancel',()=>{
  failed=true;startupController.abort();mainLoop.stop();
});
const playMusic=mountPlayMusic({notify});
let target=null,guidedRide=null,nearStop=null,lastTime=0,time=0,noticeTimer,saveTime=0,blockedTime=0;
let readerScroll=0,lastFocus=null,usedReader=false;
let pointerDown=null,brakePending=false;
const requestedControls=new URLSearchParams(location.search).get('controls');
const ridingControls=['compact','trail'].includes(requestedControls)?requestedControls:'split';
document.documentElement.dataset.controls=ridingControls;
let signCaption='';
let placeUI,mapUI,projectUI,personalRooms,worksExperience,oakLab,aboutExperience,pendingArrival=null,hoverPointer=null;
// World coordinates for the rider's planted shoe; reuse the same terrain as wheels.
const riderGroundHeight=(x,z)=>Math.max(elevation(z,x),riverHop?.rampHeight(x,z)??0);
let rideHintVisible=false;
const rideStartTip=$('ride-start-tip'), dismissRideTip=$('dismiss-ride-tip');
const quickTips=$('quick-tips');
// All garden variants use one instanced vertex stream and one material.
const meadowStyle=(()=>{
  try {const saved=localStorage.getItem('studio.meadow');if(['petal','kite','classic'].includes(saved))return saved;}catch{}
  return 'petal';
})();
let tipRemainingMs=0,tipLastVisibleAt=null,quickTipsOpen=false;
function beginRideTips(returning){
  tipRemainingMs=returning?0:12000;
  tipLastVisibleAt=null;
}
function updateRideTips(visible,now=performance.now()){
  if(!tipRemainingMs)return;
  if(tipLastVisibleAt!==null&&!rideStartTip.contains(document.activeElement))tipRemainingMs=Math.max(0,tipRemainingMs-(now-tipLastVisibleAt));
  const show=visible&&tipRemainingMs>0;
  setHidden(rideStartTip,!show);
  tipLastVisibleAt=show?now:null;
}
function retireRideTips(){
  if(!tipRemainingMs)return;
  tipRemainingMs=0;tipLastVisibleAt=null;rideStartTip.hidden=true;
}
dismissRideTip.addEventListener('click',()=>{
  retireRideTips();
  sceneHost.focus({preventScroll:true});
});
quickTips.addEventListener('beforetoggle',event=>{
  quickTipsOpen=event.newState==='open';
  $('ride-help').setAttribute('aria-expanded',String(quickTipsOpen));
  if(quickTipsOpen)retireRideTips();
});
quickTips.addEventListener('toggle',()=>syncRideUI());
$('quick-close').addEventListener('click',()=>sceneHost.focus({preventScroll:true}));
let recoveryHop=null;
let readingBackdropDrawn=false;
const coarsePreference=matchMedia('(pointer: coarse)');
let coarse=coarsePreference.matches;
document.documentElement.classList.toggle('touch-input',coarse);
coarsePreference.addEventListener('change',event=>{coarse=event.matches;document.documentElement.classList.toggle('touch-input',coarse);clearInput();syncRideUI();});
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionPreference.matches,reducedOverride=null;
// The calm camera is a temporary constraint, not a new camera selection.
let preferredRidingView='follow';
const overlayMotion=mountPlayOverlayMotion({isReduced:()=>reduced});
const focus=new THREE.Vector3(),desired=new THREE.Vector3(),cameraOffset=WORLD_CAMERA_OFFSET.clone();
const guideCameraUp=new THREE.Vector3().crossVectors(cameraOffset.clone().normalize(),new THREE.Vector3(cameraOffset.z,0,-cameraOffset.x).normalize()).normalize();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
// Leaving during preparation must not replace the last ride with startup defaults.
// Preferences and accessible reader progress can still be saved before 3D is ready.
const lightingStudy=new URLSearchParams(location.search).get('glow');
const comparing=isStudy(lightingStudy);
let bikeGlow;
function syncNightKit(){
  const t=gardenLighting?.progress??0;
  if(!t&&!bikeGlow)return;
  if(!t){bikeGlow.dispose();bikeGlow=null;return;}
  if(!bikeGlow&&!rider?.finish?.person)return;
  if(!bikeGlow)bikeGlow=nightKit(rider,comparing?lightingStudy:'meadow');
  bikeGlow.set(t,Boolean(riverHop?.active||recoveryHop));
}
const store={get(){try{return JSON.parse(localStorage.getItem('lakshya-bicycle-v1')||'null');}catch{return null;}},set(){if(welcomeLayoutReview||comparing)return;try{const previous=this.get();const checkpoint=!ready&&previous?{mapVersion:previous.mapVersion,x:previous.x,z:previous.z,heading:previous.heading,ridingView:previous.ridingView,preferredRidingView:previous.preferredRidingView,gardenNight:previous.gardenNight,automaticDaylight:previous.automaticDaylight}:{};localStorage.setItem('lakshya-bicycle-v1',JSON.stringify({enteredGarden:enteredGarden||previous?.enteredGarden===true,mapVersion:MAP_VERSION,x:state.x,z:state.z,heading:state.heading,ridingView,preferredRidingView,bicycleLight:bicycleLightPreference,gardenNight:gardenLighting?.targetNight??previous?.gardenNight??false,riverDaylight:gardenLighting?.automatic??previous?.riverDaylight??true,automaticDaylight:gardenLighting?.automatic??false,pokemonSounds:pokemonSoundPreference,rideSounds:rideSoundPreference,tourVoice:welcomeAudioPreference,readerScroll:reader.open?reader.scrollTop:readerScroll,reducedOverride,lighterGraphics:renderQuality.lighter,placeScrolls:placeUI?.scrolls,projectProgress:projectUI?.progress,...checkpoint}));}catch{}}};
function applyMotionPreference(value){
  if(reduced===value)return;
  reduced=value;stillPortrait=false;portraitTracking=reduced?0:2.5;
  $('calm-motion').checked=reduced;
  document.documentElement.classList.toggle('reduce-motion',reduced);
  setRidingView(preferredRidingView,{persist:false});
}
motionPreference.addEventListener('change',e=>{
  if(reducedOverride===null)applyMotionPreference(e.matches);
});

function cancelRoute(){
  if(guidedRide){rideLength=0;$('ride-status').style.removeProperty('--ridden');}
  tourDestination=null;rampApproach=false;target=null;guidedRide=null;pendingArrival=null;blockedTime=0;$('ride-status').hidden=true;if(world){world.ring.visible=false;world.setRoute(introRouteVisible?introRoutePoints:null);}}
function setRideBoost(enabled) {
  hopBoost=enabled;
  $('touch-boost').setAttribute('aria-pressed',String(enabled));
}
function toggleRideBoost() {
  setRideBoost(!hopBoost);
  notify(hopBoost?'Boost on.':'Normal riding speed.');
}
function clearInput({stop=true,keepBoost=false}={}){if(recoveryHop){Object.assign(state,recoveryHop.end);recoveryHop=null;}riverHop?.cancel();if(!keepBoost)setRideBoost(false);physicalKeys.clear();touchControlInput?.clear();keys.clear();brakePending=false;cancelRoute();pointerDown=null;if(stop){state.speed=0;state.steering=0;}rideFeedback.reset(state);rideFeel={};contactMarker?.reset();rideAudio.stop();gardenBell.stop();pokemonAudio.stop();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('pressed'));}
function notify(text){
  if(!target)setHidden($('ride-status-label'),true);
  $('notice').textContent=text;$('notice').classList.add('visible');
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),3200);
}
function save(){if(!riverHop?.active&&!recoveryHop)store.set();}
function restartJourney(){
  waitingRoom++;
  if(!ready||!rider){notify('The garden is still preparing. Restart is available once the ride is ready.');return;}
  clearInput();dismissWelcomeGuide();
  Object.assign(state,newState());pokemonProximity.reset();
  rideFeedback.reset(state);contactMarker?.reset();
  focus.set(state.x-Math.sin(state.heading),0,state.z-Math.cos(state.heading));
  desired.copy(focus);followView?.reset();
  if(ridingView==='follow')followView?.update(state,cameraObstacles,0,{snap:true});
  else if(camera){camera.position.copy(focus).add(cameraOffset);camera.lookAt(focus);}
  placeRider();setNearStop(nearbyStop(state,null));
  readingBackdropDrawn=false;save();syncRideUI();
  notify('Journey restarted at arrival. Your reading progress and preferences are kept.');
  syncTourContext();tour?.emit('action',{clipId:'restart'});
  if(running&&!hasOverlay())sceneHost.focus({preventScroll:true});
}
function setRidingView(value,{persist=true}={}){
  if(!overviewCamera||!followView)return;
  preferredRidingView=value==='overview'?'overview':'follow';
  ridingView=reduced?'overview':preferredRidingView;
  camera=ridingView==='follow'?followView.camera:overviewCamera;
  if(ridingView==='follow'){followView.reset();followView.update(state,cameraObstacles,0,{snap:true});}
  else{camera.position.copy(focus).add(cameraOffset);camera.lookAt(focus);}
  scene.fog.near=ridingView==='follow'?48:WORLD_FOG_NEAR;
  scene.fog.far=ridingView==='follow'?155:WORLD_FOG_FAR;
  gardenLighting?.setPerspective(ridingView==='follow');
  updateProjection();readingBackdropDrawn=false;
  sceneHost.dataset.ridingView=ridingView;
  $('riding-view').value=ridingView;
  syncPerspective();
  world?.wayfinding.update(camera,{night:gardenLighting?.night??false,follow:ridingView==='follow',time:performance.now()/1000,reduced});
  if(persist)save();
}
function syncPerspective(){
  $('ride-camera').dataset.view=ridingView;
  const current=ridingView==='follow'?'Rider view':'Sky view';
  const next=ridingView==='follow'?'sky view':'rider view';
  const toggle=$('ride-view');
  $('ride-view-label').textContent=current;
  toggle.title=reduced?'Sky view is fixed while reduced motion is on':'Switch to '+next+' (C)';
  toggle.setAttribute('aria-label',current+'. '+toggle.title);
  toggle.setAttribute('aria-disabled',String(reduced));
  $('ride-follow').setAttribute('aria-pressed',String(ridingView==='follow'));
  $('ride-overview').setAttribute('aria-pressed',String(ridingView==='overview'));
  $('ride-follow').setAttribute('aria-disabled',String(reduced));
  $('ride-follow').title=reduced?'Turn off Reduced motion in the riding guide to follow the rider':'Ride behind Woody (C)';
  $('riding-view').querySelector('[value="follow"]').disabled=reduced;
}
function choosePerspective(view){
  if(reduced&&view==='follow'){
    notify('Sky view is fixed. Turn off reduced motion in the guide to use Rider view.');
    return;
  }
  if(view===ridingView)return;
  setRidingView(view);
  const selected=ridingControls==='split'?$('ride-'+ridingView):$('ride-view');
  overlayMotion.feedback(selected);
  if($('ride-camera').contains(document.activeElement))selected.focus({preventScroll:true});
  notify(ridingView==='follow'?'Rider view · Behind the bike':'Sky view · Above the garden');
}
function nearTrailhead(){return trailheadGuide&&Math.hypot(state.x-trailheadGuide.position.x,state.z-trailheadGuide.position.z)<12;}
function setGardenNight(value){gardenLighting?.setNight(value,{immediate:reduced});syncCompanionNight();$('night-garden').checked=Boolean(value);$('automatic-daylight').checked=false;readingBackdropDrawn=false;save();}
function syncBicycleLight(){
  const enabled=Boolean(bicycleLight?.enabled);
  $('bicycle-light').checked=enabled;
  $('ride-light-label').textContent=enabled?'Light on':'Light off';
  $('ride-light').setAttribute('aria-pressed',String(enabled));
  $('ride-light').title=enabled?'Turn bicycle light off (L)':'Turn bicycle light on (L)';
  sceneHost.dataset.bicycleLight=enabled?'on':'off';
  sceneHost.dataset.bicycleLightOutput=(bicycleLight?.output??0).toFixed(2);
}
function setBicycleLight(value){
  if(!bicycleLight)return;
  bicycleLightPreference=Boolean(value);
  bicycleLight.setEnabled(value,{immediate:reduced||hasOverlay(),reduced});
  syncBicycleLight();readingBackdropDrawn=false;save();
  notify(value?'Bicycle light on.':'Bicycle light off.');
}
function hasOverlay(){return Boolean(visitorUI?.invitationHost||visitorUI?.isOpen||reader.open||help.open||placeUI?.isOpen||projectUI?.isOpen||mapUI?.isOpen||personalRooms?.isOpen||worksExperience?.isOpen||oakLab?.isOpen||aboutExperience?.isOpen);}
function ridingInputBlocked(){return failed||abandoned||document.hidden||cloudTransition.snapshot.active;}
function setHidden(element,hidden){if(element.hidden!==hidden)element.hidden=hidden;}
const perch=new THREE.Vector3();
function nearbyAction(){
  if(!reduced&&garden?.ballMotion?.nearby(state))return 'ball';
  if(!reduced&&meadow?.landed)return 'butterfly';
  if(nearTrailhead())return 'guide';
  for(const id in STOPS){
    const p=STOPS[id];
    if(Math.hypot(state.x-p.x,state.z-p.z)<p.radius+5)return id;
  }
  return '';
}
function syncRideUI(){
  playMusic.setActive(ready&&running&&!inPortfolio);
  const ui=hybridUIState({ready,inPortfolio,running,modalOpen:hasOverlay(),previewOpen:false,hasRoute:Boolean(target),speed:state.speed,nearStop,hintVisible:rideHintVisible,stopFocused:document.activeElement===$('stop-route'),coarse,inputBlocked:ridingInputBlocked()});
  document.body.classList.toggle('hybrid-world',!inPortfolio);
  document.body.classList.toggle('hybrid-intro',ui.intro&&$('failure').hidden);
  document.body.classList.toggle('hybrid-reading',ui.reading);
  if(!ui.controls||riverHop?.active||cloudTransition.snapshot.active)rideObjectives?.hide();
  setHidden($('world-controls'),!ui.controls);
  const pauseActions=!ui.controls||ridingInputBlocked()||!!riverHop?.active||!$('woody-guide').hidden;
  if($('ride-bell').disabled!==pauseActions)$('ride-bell').disabled=$('ride-light').disabled=pauseActions;
  if(tipRemainingMs)updateRideTips(ui.controls&&!nearStop&&!ui.status&&!ridingInputBlocked()&&!quickTipsOpen&&!target&&$('woody-guide').hidden&&(tourUI?.element.hidden??true));
  setHidden($('world-bottom'),!ui.controls||!$('woody-guide').hidden);
  setHidden($('ride-guide'),!ui.controls);setHidden($('ride-help'),!ui.controls);setHidden($('back'),!ui.controls);
  // Compute visibility once. Hiding and revealing this button on every frame
  // removes native focus and can cancel Enter, Space or a pointer activation.
  // Coalesce the three possible introductions into one readable prompt.
  // Keep real stop actions available and never hide a focused control.
  const offer=ui.controls&&rideStartTip.hidden&&!ridingInputBlocked()&&!ui.status&&!nearStop&&!target&&!visitorBoard?.near&&
    !recoveryHop&&!riverHop?.active&&!quickTipsOpen&&$('woody-guide').hidden&&(tourUI?.element.hidden??true);
  const action=offer?nearbyAction():'',button=$('interact');
  setHidden(button,!(ui.interact||action));setHidden($('route-hint'),!ui.hint||!!action);
  const key=nearStop?'enter-'+nearStop:action;
  if(button.dataset.action!==key){
    button.dataset.action=key;
    if(action){
      const [caption,label]=action==='guide'?['Garden guide','Open the riding guide']:
        action==='ball'?['On the trail','Nudge the ball']:
        action==='butterfly'?['On your bell','Let the butterfly fly']:
        ['Just ahead','Ride to '+destinationName(action)];
      button.querySelector('.stop-caption').textContent=caption;
      $('interact-label').innerHTML=label+' <kbd>Enter</kbd>';
    }
  }
  // Use the existing readout for distant lettering. Never cover a nearby
  // action, interrupt a guided ride, or replace a brake or ramp warning.
  const onward=signCaption||(ui.kind==='riding'&&!recoveryHop&&world?.wayfinding?.ahead);
  const readSign=onward&&ui.controls&&!target&&!nearStop&&!action&&!ui.hint&&!ridingInputBlocked()&&!riverHop?.active&&!quickTipsOpen&&!$('notice').classList.contains('visible');
  setHidden($('ride-status'),!ui.status&&!readSign);setHidden($('stop-route'),!ui.status||ui.touchControls);
  const touchControls=$('touch-controls');
  if(!ui.touchControls&&!touchControls.hidden)touchControlInput?.clear();
  setHidden(touchControls,!ui.touchControls);if(touchControls.inert!==!ui.touchControls)touchControls.inert=!ui.touchControls;
  document.body.classList.toggle('hybrid-touch-riding',ui.touchControls);
  const tabIndex=ready&&running&&!failed?0:-1;
  if(sceneHost.tabIndex!==tabIndex)sceneHost.tabIndex=tabIndex;
  const inert=!ready||failed||cloudTransition.snapshot.active;
  if(sceneHost.inert!==inert)sceneHost.inert=inert;
  const status=readSign?onward:ui.kind==='riding'?(Math.abs(state.speed)<=.05?'Stopped · Ready to explore':coarse?'Riding freely':'Riding freely · Space to brake'):null;
  if(status&&$('ride-status-label').textContent!==status)$('ride-status-label').textContent=status;
  setHidden($('ride-status-label'),ui.kind==='riding'&&$('notice').classList.contains('visible'));
  const stopLabel='Stop';
  if($('stop-route').textContent!==stopLabel)$('stop-route').textContent=stopLabel;
}
function rideEntry(){return !ready?(!$('failure').hidden?$('failure-retry'):$('loading-status')):running?sceneHost:$('start');}
function restoreRideUI(){clearInput();save();syncRideUI();if(hasOverlay()||inPortfolio)return;if(renderer)resize();if(running&&ready)sceneHost.focus({preventScroll:true});else if(lastFocus?.isConnected&&!lastFocus.closest('[hidden]')&&!lastFocus.closest('dialog')&&!lastFocus.disabled)lastFocus.focus({preventScroll:true});else rideEntry().focus({preventScroll:true});}
function prepareOverlay(kind){
  waitingRoom++;
  $('quick-tips').hidePopover?.();
  tourJumped=false;
  tour?.update({overlay:true});
  cancelWelcomeDeparture();dismissWelcomeGuide();
  const origin=document.activeElement;
  // A panel blocks new prompts. Let the current recording and its captions finish.
  if(kind==='map'||kind==='help')pendingWelcomeLine=null;
  if(kind!=='visitor'&&visitorUI?.isOpen)visitorUI.close();
  if(kind!=='reader'&&reader.open){readerScroll=reader.scrollTop;reader.close();}
  if(kind!=='help'&&help.open){help.close();help.inert=true;}
  if(kind!=='map')mapUI?.close();if(kind!=='place')placeUI?.close();if(kind!=='projects')projectUI?.close();
  if(kind!=='personal')personalRooms?.close({immediate:true,notify:false});
  if(kind!=='works')worksExperience?.close({immediate:true,notify:false});
  if(kind!=='oak')oakLab?.close({immediate:true,notify:false});
  if(kind!=='about')aboutExperience?.close({immediate:true,notify:false});
  lastFocus=origin;clearInput();$('interact').hidden=true;$('touch-controls').hidden=true;$('ride-guide').hidden=true;sceneHost.style.cursor='';sceneHost.removeAttribute('title');
}
function setNearStop(kind){
  if(nearStop===kind)return;
  nearStop=kind;if(kind==='projects')worksExperience?.prepareCover();primeDestinationVoice(kind);gardenLighting?.enterSection(kind);syncRideUI();
  const stop=STOPS[kind];
  if(stop){$('interact').querySelector('.stop-caption').textContent=destinationName(kind,stop.title);$('interact-label').innerHTML=`${kind==='cloud'?'Explore my photography':stop.action} <kbd>Enter</kbd>`;$('route-hint').hidden=true;}
}
function syncWelcomeVoice({enabled,supported,speaking,error,playback='idle',kind}={}){
  oakLab?.syncGuideVoice();
  const greetingPlaying=kind==='welcome'&&playback==='playing'&&!running;
  // Greeting pose samples the active recording clock in renderWelcome.
  welcomeGreetingPlaying=greetingPlaying;
  if(greetingPlaying)entryGreetingNeedsGesture=false;
  else if(error&&!running&&!enteredGarden&&welcomeAudioPreference!==false)entryGreetingNeedsGesture=true;
  welcomeCurrentKind=kind||null;
  if(tourUI&&tour)renderGuidePanel(tour.snapshot);
  $('welcome-dialogue').setAttribute('aria-live',enabled?'off':'polite');
  const inEntryGuide=onboarding?.snapshot.phase==='guide';
  $('help-welcome-intro').hidden=!inEntryGuide;
  $('help-welcome-caption').setAttribute('aria-live',enabled?'off':'polite');
  $('help-welcome-caption').textContent=WELCOME_TRANSCRIPTS[entryGuideLine];
  $('help-welcome-stop').hidden=!(inEntryGuide&&speaking);
  $('help-welcome-error').textContent=inEntryGuide&&error?'Voice unavailable. The instructions stay here to read.':'';
  playMusic.suspend('woody-welcome',playback==='playing');
  $('welcome-audio').hidden=!WELCOME_AUDIO.welcome?.src;
  for(const id of ['woody-guide-voice']){
    const clip='controls',supplied=Boolean(WELCOME_AUDIO[clip]?.src),available=supported&&supplied;
    const button=$(id);button.textContent=!supplied?'Voice pending':!supported?'Audio unavailable':enabled?'Tour voice on':'Tour voice off';button.setAttribute('aria-pressed',String(Boolean(enabled&&available)));button.disabled=!available;
    if(id==='woody-guide-voice')button.hidden=!supplied;
  }
  $('welcome-replay').hidden=!welcomeVoice.available('welcome');
  $('welcome-replay').disabled=!supported||!ready;
  $('welcome-replay').textContent=speaking?'Mute Woody':onboarding?.snapshot.phase==='choice'?'Hear Woody’s question':'Hear Woody';
  $('welcome-replay').dataset.playback=playback;
  $('woody-guide-replay').hidden=onboarding?.snapshot.phase==='choice'||!WELCOME_AUDIO.controls?.src;$('woody-guide-replay').disabled=!supported;$('woody-guide-replay').textContent=speaking?'Stop voice':'Hear controls';
  $('woody-guide-controls').hidden=Boolean(onboarding?.snapshot.answer||onboarding?.snapshot.phase==='choice');
  syncCaptionClock();
  if(running&&onboarding?.snapshot.answer==='no'&&!speaking&&!$('woody-guide').hidden)dismissWelcomeGuide();
}
function paintClouds(){
  const snapshot=cloudTransition.snapshot;cloudCurtain.render(snapshot);
  document.body.classList.toggle('cloud-handoff',snapshot.active);
  sceneHost.inert=!ready||failed||snapshot.active;
}
function clearWelcomeHandoff(){cloudTransition.cancel();pendingWelcomeGuide=false;paintClouds();}
function cancelWelcomeDeparture(){
  if(welcomeFlow.snapshot.phase==='departing')onboarding?.cancelDeparture();
  welcomeFlow.cancelDeparture();clearWelcomeHandoff();
  $('welcome').dataset.phase=welcomeFlow.snapshot.phase;
  if(welcomeFlow.snapshot.phase==='welcome'){$('welcome-dialogue').textContent='Ready to explore?';$('start').disabled=!ready;}
}
function dismissWelcomeGuide(){
  if(onboarding?.snapshot.phase==='choice')onboarding.markRiding();
  $('welcome-controls-choice').hidden=true;
  departureControlsPending=false;
  const ownedFocus=$('woody-guide').contains(document.activeElement);
  guideRemaining=0;$('woody-guide').hidden=true;
  if(introRouteVisible&&!target)world?.setRoute(null);introRouteVisible=false;introRoutePoints=null;
  if(ownedFocus&&running&&ready&&!inPortfolio&&!hasOverlay())sceneHost.focus({preventScroll:true});
}
function showWelcomeGuidance(){
  if(!welcomeFlow.consumeGuidance()||entryGuideStopped)return;
  requestWelcomeLine('arrival-guide');
}
const pendingBindings=new Set();
// Share the real renderer and the maps selected by the first camera's
// frustum. No offscreen world draw, extra scene, or new network requests.
const entranceMaps=new Set();
function queueRideMaps(material){
  if(!tabletEntry&&!window.frameElement?.gardenSlowDraw)return;
  for(const texture of [material.map,material.normalMap,material.alphaMap]){
    if(!texture?.isTexture || texture.isRenderTargetTexture || texture.isVideoTexture ||
       texture.isCompressedTexture || texture.isCubeTexture || !texture.version)continue;
    const image=texture.image;
    if(image?.width && image.height && image.complete!==false)entranceMaps.add(texture);
  }
}
// Compile materials and upload visible maps while the welcome card is idle.
// A scissored render would still draw the full shadow pass, then redraw it
// on entry. Reserve the first complete garden render for the real camera.
function prepareRideMaps(maxPixels=Infinity){
  if(!entranceMaps.size || document.hidden || inPortfolio || abandoned || failed ||
     running || enteredGarden || cloudTransition.snapshot.active)return;
  // Limit uploads to one per visible welcome frame. Already resident maps
  // need no work. A late tap simply leaves the rest to the normal draw.
  for(const texture of entranceMaps){
    if(maxPixels!==Infinity && !(texture.image?.width*texture.image?.height<=maxPixels))continue;
    entranceMaps.delete(texture);
    try{
      if(renderer.properties.get(texture).__version===texture.version)continue;
      prepareInk(texture);
      renderer.initTexture(texture);
      performance.mark('garden-map-prepared');
    }catch{ /* An unsupported map stays on the standard draw path. */ }
    break;
  }
}
let portraitFence=null;
function releasePortraitFence(){
  if(!portraitFence)return;
  renderer.getContext().deleteSync(portraitFence);
  portraitFence=null;
}
function nextPortrait(){
  if(!portraitFence)return true;
  const gl=renderer.getContext();
  if(gl.clientWaitSync(portraitFence,0,0)===gl.TIMEOUT_EXPIRED)return false;
  releasePortraitFence();
  return true;
}
// A driver without parallel compile cannot answer isReady() usefully.
// Wait for its post-compile fence without blocking the main thread. Only
// then resolve one program per greeting frame, stopping on any ride intent.
let bindingFence=null,linkedSerially=false;
function clearBindingFence(){
  if(bindingFence)renderer.getContext().deleteSync(bindingFence);
  bindingFence=null;
  linkedSerially=false;
}
function stageBindings(){
  if(!tabletEntry || !pendingBindings.size || renderer.extensions.has('KHR_parallel_shader_compile'))return;
  clearBindingFence();
  const gl=renderer.getContext();
  bindingFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
}
function prepareLinkedBindings(){
  if(!pendingBindings.size)return;
  const parallel=renderer.extensions.has('KHR_parallel_shader_compile');
  if(!parallel){
    if(!tabletEntry || navigator.scheduling?.isInputPending?.())return;
    if(bindingFence){
      const gl=renderer.getContext();
      const status=gl.clientWaitSync(bindingFence,0,0);
      if(status===gl.TIMEOUT_EXPIRED)return;
      clearBindingFence();
      linkedSerially=status===gl.ALREADY_SIGNALED || status===gl.CONDITION_SATISFIED;
    }
    if(!linkedSerially)return;
  }
  const until=performance.now()+1.5;
  for(const program of pendingBindings){
    try{
      if(!program.program){pendingBindings.delete(program);continue;}
      if(linkedSerially || program.isReady?.()){
        program.getUniforms();program.getAttributes();
        pendingBindings.delete(program);
        if(!pendingBindings.size && tabletEntry)performance.mark('garden-bindings-ready');
      }
    }catch{pendingBindings.delete(program);} // Draw handles a failed hint.
    if(!parallel||performance.now()>=until)break;
  }
}
function prepareRideBindings(){
  // Resolve cached uniform and attribute locations together before the
  // first scene draw. Otherwise the driver has to wait on preceding draws.
  for(const program of pendingBindings){
    try{program.getUniforms?.();program.getAttributes?.();}
    catch{/* A lost context is handled by the renderer. */}
  }
  pendingBindings.clear();
}
function finishRideReveal(){
  if(!running||!pendingWelcomeGuide)return;
  pendingWelcomeGuide=false;
  showWelcomeGuidance();
  sceneHost.focus({preventScroll:true});
}
// A busy WebKit compositor may finish the CSS reveal between two widely
// spaced simulation frames. React to its actual completion if the GPU
// has finished the garden too. The frame loop remains the fallback for
// cancelled animations, lost contexts and drivers without a ready fence.
let presentedBetweenFrames=false;
function finishPaperSky(event){
  if(event.target!==$('welcome-handoff') || event.animationName!=='cloud-away' ||
     !paperSky || !running || !ready || reduced || inPortfolio || document.hidden ||
     failed || abandoned || hasOverlay() || cloudTransition.snapshot.phase!=='revealing' ||
     event.elapsedTime+1e-5<revealDuration || !pendingDraw)return;
  const gl=renderer.getContext();
  if(gl.isContextLost())return;
  const status=gl.clientWaitSync(pendingDraw,0,0);
  if(status!==gl.ALREADY_SIGNALED && status!==gl.CONDITION_SATISFIED)return;
  cloudTransition.cancel();
  paintClouds();
  finishRideReveal();
  syncRideUI();
  syncTourContext();
  presentedBetweenFrames=true;
  performance.mark('garden-curtain-complete');
}
if(tabletEntry)$('welcome-handoff').addEventListener('animationend',finishPaperSky);
function completeWelcome(showGuidance=true){
  finalSamplePending=false;
  releasePortraitFence();
  clearBindingFence();
  entranceMaps.clear();
  if(tabletEntry){
    // Three resolves any missing bindings on demand. Avoid a blocking
    // getUniforms() for every warmed program, including the offscreen ones.
    pendingBindings.clear();
  }else prepareRideBindings();
  // Only adjust the drawing buffer under cover, never over a visible portrait.
  if(!enteredGarden&&(renderQuality.observeFirstPaint(firstPaintMs)||paperSky||sampleBuffer))applyRenderQuality();
  beginRideTips(enteredGarden);
  onboarding?.markRiding();
  running=true;inPortfolio=false;$('welcome').hidden=true;rideHintVisible=false;
  enteredGarden=true;save();
  $('game').hidden=false;
  pendingWelcomeGuide=showGuidance;
  if(cloudTransition.snapshot.active){
    // Render the prepared garden under an opaque cover before opening it.
    if(tabletEntry)performance.mark('garden-first-ride-start');
    renderWorld();
    if(tabletEntry){
      renderer.getContext().flush();
      performance.mark('garden-first-ride-submitted');
    }
    cloudTransition.reveal({reduced});handoffAt=performance.now();paintClouds();
  }
  if(ticketWelcomeActive()&&!cloudTransition.snapshot.active){
    // Paint the first ride before the parent can uncover its iframe.
    // Avoid drawing the world on every covered frame during the cloud sweep.
    const submit=performance.now();
    renderWorld();
    renderer.getContext().flush();
    // Without a portrait, use the real garden submission for the existing
    // slow-driver guard. Network and narration delays cannot lower quality.
    if(!paperSky && performance.now()-submit>120){
      paperSky=true;
      applyShadowQuality();
    }
    rideUnderCover=true;
    performance.mark('garden-hosted-ride-submitted');
  }else if(tabletEntry&&reduced&&!cloudTransition.snapshot.active&&renderer.domElement.parentElement===$('welcome-portrait')){
    // There is no transition frame in reduced motion. Draw the initial
    // garden synchronously before exposing controls or starting guidance.
    performance.mark('garden-first-ride-start');
    renderWorld();
    renderer.getContext().flush();
    performance.mark('garden-first-ride-submitted');
  }
  if(!cloudTransition.snapshot.active&&pendingWelcomeGuide){pendingWelcomeGuide=false;showWelcomeGuidance();}
  if(welcomeVoice.speaking)syncWelcomeVoice({enabled:welcomeVoice.enabled,supported:welcomeVoice.supported,speaking:true,playback:welcomeVoice.playback,kind:welcomeCurrentKind});
  syncRideUI();if(!hasOverlay())sceneHost.focus({preventScroll:true});
}
function unlockRideAudio({resumeMusic=true}={}){
  if(welcomeAudioPreference)tourAudio.unlockStunt(WOODY_TOUR_CLIPS['ramp-airborne']);
  if(resumeMusic)playMusic.resumePreference();
  if(pokemonSoundPreference!==false)void pokemonAudio.setEnabled(true);
  if(rideSoundPreference!==false)void rideAudio.setEnabled(true).catch(()=>{});
  pendingRideAudio=false;
}
function start({skipWelcome=false,resuming=false}={}){
  if(!ready||running||welcomeFlow.snapshot.phase==='departing')return;
  clearInput();
  // The explicit start gesture unlocks nearby calls. A saved mute is respected;
  // loading the page alone never requests or plays any companion recording.
  if(welcomeAudioPreference){tourAudio.prime(WOODY_TOUR_CLIPS['arrival-guide']);tourAudio.prime(WOODY_TOUR_CLIPS['ramp-airborne']);}
  const next=skipWelcome?welcomeFlow.skip():welcomeFlow.begin({reduced});
  if(tabletEntry)performance.mark('garden-start-intent');
  if(!skipWelcome&&next.phase==='departing'){
    handoffAt=performance.now();cloudTransition.cover({reduced});paintClouds();
    // Use the first opaque cloud sweep for reflection on a slow driver.
    // Only the compositor is moving. Never delay the user gesture or
    // wait for shader work before the sweep has actually started.
    if(!tabletEntry&&paperSky&&pendingBindings.size)requestAnimationFrame(()=>setTimeout(()=>{
      if(ready&&!inPortfolio&&!abandoned&&!failed&&!running&&welcomeFlow.snapshot.phase==='departing')
        prepareRideBindings();
    },0));
  }
  if(resuming)pendingRideAudio=true;else {playMusic.setActive(true);unlockRideAudio();pendingRideAudio=true;}
  if(tabletEntry)performance.mark('garden-audio-resumed');
  if(skipWelcome){welcomeFlow.consumeGuidance();completeWelcome(false);return;}
  $('welcome').dataset.phase=next.phase;$('welcome-dialogue').textContent='See you in the garden.';$('start').disabled=true;
  // Elevate a transparent, already-composited frame in this same task. An old
  // opaque welcome framebuffer must not briefly hide the HTML introduction.
  if(!paperSky&&next.phase==='departing')renderWelcome();
  // The cloud handoff is shorter than the departure recording. Starting that
  // line here cuts it off when the garden guide question begins. Keep the
  // transition quiet and let the invitation speak once the garden is visible.
  if(next.phase==='riding')completeWelcome();
}
function greetAtEntry(){if(window.frameElement?.dataset.gardenHost)return;
  if(!ready||!welcomePainted||entryGreetingAttempted||document.hidden||enteredGarden||running||inPortfolio||hasOverlay()||welcomeAudioPreference===false||onboarding?.snapshot.phase!=='hello')return;
  // A Play-mode entry can retain the preceding user gesture. Browsers may
  // still reject autoplay; the written greeting and explicit replay survive.
  entryGreetingAttempted=true;setTourEnabled(true,{announce:false});welcomeVoice.play('welcome');
}
function openReader(){if(ready)openLandmark('music');else projectUI.open('portfolio-world');usedReader=true;}
function closeReader(){readerScroll=reader.scrollTop;reader.close();history.replaceState(null,'',location.pathname+location.search);restoreRideUI();}
function syncModeSwitches(){decorateModeSelectors(document,{mode:'play',pageURL:location.href,navigationHandled:true});}
// A same-origin shell can pause a settled ride while the portfolio is in
// front. Do not retain a partially loaded scene or a modal transition.
let parkedView=null,rideRevision=0;
let drawnGardenFrame=-1,parkedSun=null;
function sunState(){
  const light=sun.shadow, map=light.map;
  if(!map||!sun.visible||!sun.castShadow||
     drawnGardenFrame!==renderer.info.render.frame||renderer.getRenderTarget()||
     !renderer.shadowMap.enabled||!renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate||
     renderer.shadowMap.type!==THREE.PCFShadowMap||!light.autoUpdate||light.needsUpdate||
     sceneHost.hasAttribute('data-flight')||renderer.getContext().isContextLost())return null;
  // Include the inputs to the garden's foliage depth shader and the
  // actual poses and instance buffers of the active shadow casters.
  const key=[map,map.depthTexture,light.mapSize.x,light.mapSize.y,time,reduced,
    renderSettings.ambientMotion,camera.layers.mask,...light.camera.projectionMatrix.elements,
    ...light.matrix.elements,...sun.matrixWorld.elements,...sun.target.matrixWorld.elements];
  const material=m=>key.push(m,m.version,m.visible,m.side,m.shadowSide,m.alphaTest,
    m.alphaMap,m.alphaMap?.version,m.map,m.map?.version,m.displacementMap,m.displacementMap?.version);
  scene.traverseVisible(node=>{
    if(!node.castShadow||node.isLight||!node.geometry)return;
    const g=node.geometry;
    key.push(node,node.layers.mask,...node.matrixWorld.elements,g,g.index,g.index?.version,
      g.attributes.position,g.attributes.position?.version,g.drawRange.start,g.drawRange.count,
      node.instanceMatrix,node.instanceMatrix?.version,node.count);
    if(node.customDepthMaterial)material(node.customDepthMaterial);
    if(node.morphTargetInfluences)key.push(...node.morphTargetInfluences);
    if(node.skeleton)for(const bone of node.skeleton.bones)key.push(...bone.matrixWorld.elements);
    if(Array.isArray(node.material))node.material.forEach(material);
    else if(node.material)material(node.material);
  });
  return key;
}
function rememberSun(){
  try{return sunState();}catch{return null;}
}
function redrawParkedGarden(saved){
  // Compare the matrices as drawn with newly resolved transforms.
  // The canvas still gets a real color pass even on a match.
  const light=sun.shadow;
  const previous=light.autoUpdate;
  try{
    scene.updateMatrixWorld();
    const current=sunState();
    if(current&&current.length===saved.length&&current.every((v,i)=>v===saved[i]))
      light.autoUpdate=false;
  }catch{light.autoUpdate=previous;}
  try{renderer.render(scene,camera);}
  finally{light.autoUpdate=previous;}
}
function usableRide(){
  return !abandoned && ready && !failed && running && !cloudTransition.snapshot.active &&
    !riverHop?.active && !recoveryHop && !hasOverlay() && renderer?.domElement?.isConnected &&
    !renderer.getContext().isContextLost();
}
window.portfolioRide={
  sleep(){
    if(inPortfolio||!usableRide())return false;
    ++rideRevision;
    parkedView=[innerWidth,innerHeight,devicePixelRatio];
    parkedSun=rememberSun();
    inPortfolio=true;
    mainLoop.stop();
    playMusic.suspend('normal-portfolio',true);
    pendingWelcomeLine=null;pendingWelcomeGuide=false;
    welcomeVoice.stop();tour?.stop();tour?.update({hidden:true});
    clearInput();flight?.stop();dismissWelcomeGuide();
    pendingRideAudio=true;
    retireRideTips();
    save();
    return true;
  },
  valid(){return Boolean(inPortfolio&&parkedView&&usableRide());},
  wake(){
    if(!this.valid())return false;
    const [w,h,scale]=parkedView;
    inPortfolio=false;
    parkedView=null;
    renderQuality.resetSamples();
    handoffAt=0;
    const resized=w!==innerWidth||h!==innerHeight||scale!==devicePixelRatio;
    const savedSun=resized?null:parkedSun;
    parkedSun=null;
    if(resized)resize(false);
    tourFocused=true;
    syncRideUI();
    sceneHost.focus({preventScroll:true});
    syncTourContext();
    playMusic.suspend('normal-portfolio',false);
    // Reuse the actual scene and its canvas. Present the travel ticket
    // before a slow driver starts repainting the saved pose. Audio and input
    // were resumed in the user gesture. No new context, download or intro.
    const ticket=window.frameElement?.ownerDocument?.querySelector('#portfolio-handoff[data-bridge]');
    const revision=++rideRevision;
    const current=()=>revision===rideRevision&&!inPortfolio&&ready&&!failed&&!abandoned&&running;
    const continueRide=()=>{
      if(!current())return;
      lastTime=performance.now();
      mainLoop.start();
    };
    const redraw=()=>{
      if(!current())return;
      lastTime=performance.now();
      try{
        renderWorld(true,savedSun);
      }catch(error){
        console.error('Garden resume interrupted',error);
        showWorldFailure('The garden was interrupted. Retry the ride or explore the projects.');
        return;
      }
      requestAnimationFrame(()=>{
        if(!current())return;
        const fade=ticket?.isConnected&&ticket.getAnimations?.().find(a=>a.playState==='running'||a.pending);
        // Leave a presentation frame between the restored scene and the
        // next simulation frame, even on a tile-based touch GPU.
        const afterFade=()=>requestAnimationFrame(continueRide);
        if(fade)fade.finished.then(afterFade,afterFade);
        else continueRide();
      });
    };
    if(ticket&&paperSky&&!coarse&&!document.hidden)requestAnimationFrame(()=>setTimeout(redraw,0));
    else redraw();
    return true;
  }
};
function showPortfolio(hash='',skipFeedback=false){
  tourJumped=false;
  tour?.update({riding:false,overlay:true});
  if(hash?.preventDefault){hash.preventDefault();hash='';}
  if(!skipFeedback&&askBeforeLeaving(()=>showPortfolio(hash,true),document.activeElement))return;
  visitorUI?.close();
  playMusic.suspend('normal-portfolio',true);
  // Capture the return URL before reader cleanup changes its hash or query.
  const returnPath=location.pathname+location.search;
  const destination=normalPortfolioURL(location.href,typeof hash==='string'?hash:'');
  aboutExperience?.close({immediate:true,notify:false});oakLab?.close({immediate:true,notify:false});worksExperience?.close({immediate:true,notify:false});personalRooms?.close({immediate:true,notify:false});
  cancelWelcomeDeparture();dismissWelcomeGuide();
  if(reader.open){readerScroll=reader.scrollTop;reader.close();}if(help.open){help.close();help.inert=true;}
  mapUI?.close();placeUI?.close();projectUI?.close();clearInput();syncRideUI();
  history.replaceState(null,'',returnPath);save();
  if (globalThis.portfolioShellNavigate) {
    globalThis.portfolioShellNavigate(destination);
  } else {
    location.assign(destination);
  }
}
// Allocate the practice canvas on the first full guide visit.
let guideReset;
function resetGuidePage(){
  guideReset??=mountGardenGuide(help,()=>reduced);
  guideReset();
}
$('tip-open-guide').addEventListener('click',showHelp);
function showHelp(){if(hasOverlay()||inPortfolio)return;if(running)rideObjectives?.readBoard();prepareOverlay('help');$('calm-motion').checked=reduced;$('lighter-graphics').checked=renderQuality.lighter;rideSoundControl.sync();pokemonControls.sync();$('help-resume').textContent=!running&&onboarding?.snapshot.phase==='guide'?'Start the ride':running?'Back to the ride':'Back to Woody';resetGuidePage();help.inert=false;help.showModal();help.scrollTop=0;$('help-close').focus({preventScroll:true});}
function closeHelp(){if(running){dismissWelcomeGuide();onboarding?.markRiding();}else onboarding?.leaveGuide();help.close();help.inert=true;restoreRideUI();}
// A ring is visible even with the sound turned off. It stays where the bell sounded.
let breeze,meadow,bellEcho,flight,rideLength=0,ridePercent=-1;
function launchPlane(){
  retireRideTips();
  if(reduced||!scene||!rider||!running||inPortfolio||riverHop?.active)return;
  flight??=createPaperFlight(scene,riderGroundHeight,sceneHost);
  flight.toss(state,guidedRide);
}
function routeProgress(){
  if(!guidedRide||!rideLength)return;
  const percent=Math.min(100,Math.max(0,Math.round(100*(1-guidedRide.remaining/rideLength))));
  if(percent<=ridePercent)return;
  ridePercent=percent;
  $('ride-status').style.setProperty('--ridden',percent/100);
}
function showBellEcho(){
  if(reduced||!rider||!scene||!running||inPortfolio)return;
  if(!bellEcho){
    const geometry=new THREE.RingGeometry(.96,1,56);
    const circles=[0,1].map(()=>{
      const ring=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xfff3ad,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
      ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);return ring;
    });
    bellEcho={circles,dispose(){geometry.dispose();for(const circle of circles){scene.remove(circle);circle.material.dispose();}}};
  }
  for(const ring of bellEcho.circles){ring.position.copy(rider.group.position);ring.position.y+=.13;}
  bellEcho.started=performance.now();
}
function updateBellEcho(){
  if(!bellEcho?.started)return;
  const t=(performance.now()-bellEcho.started)/790;
  bellEcho.circles.forEach((ring,index)=>{
    const k=t-index*.2;
    ring.visible=!reduced&&k>=0&&k<1;
    if(!ring.visible)return;
    ring.scale.setScalar(.7+3.8*(1-(1-k)**2));
    ring.material.opacity=.91*(1-k);
  });
  if(t>=1.2||reduced)bellEcho.started=0;
}
let bellIndicatorTimer;
function bell(){
  clearTimeout(bellIndicatorTimer);
  $('ride-bell').classList.add('ringing');
  bellIndicatorTimer=setTimeout(()=>$('ride-bell').classList.remove('ringing'),520);
  meadow?.release();
  showBellEcho();
  launchPlane();
  if(!reduced)$('ride-bell').querySelector('svg')?.animate?.([
    {transform:'rotate(0)'},{transform:'rotate(24deg)'},{transform:'rotate(-21deg)'},
    {transform:'rotate(10deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(0)'}
  ],{duration:495,easing:'ease-out'});
  overlayMotion.feedback($('ride-bell'));
  rider?.bell?.ring({reduced});
  syncCompanionNight();
  const pal=companions?.reactNearby(state);
  if(pal)void greetCompanion(pal);
  void gardenBell.play();
  if(pal&&(quietGarden||companions.isResting(pal.key))){
    if(reduced||!renderSettings.ambientMotion)notify(pal.name+' is sleeping.');
  }else if(pal||reduced)notify(pal?.kind==='sleep'?'Snorlax keeps snoozing.':pal?pal.name+' noticed your bell.':'A little hello.');
}
// Load indoor experiences in one shared request. A deep link or a very
// fast tap can consume that request before the idle warmup. An unavailable
// module always leaves the existing readable route available.
let roomsTask=null,roomAPI=null,roomFailed=false,waitingRoom=0;
function loadRooms(){
  return roomsTask??=import('./ride-rooms.js').then(api=>{roomAPI=api;return api;},error=>{
    roomFailed=true;
    console.warn('Room download unavailable. Opening the readable pages.',error);
    return null;
  });
}
function prepareRoom(id,open){
  const ticket=++waitingRoom;
  if(!ready||inPortfolio||roomFailed)return true;
  if(!roomAPI){
    notify('Opening '+destinationName(id,STOPS[id]?.title)+'…');
    loadRooms().then(()=>{
      if(ticket===waitingRoom&&ready&&!inPortfolio&&!failed&&!abandoned&&!hasOverlay())open();
    });
    return false;
  }
  const {createAboutExperience,createPersonalRooms,createOakLab,createWorksExperience}=roomAPI;
  try{
    if((id==='work'||id==='cloud')&&!personalRooms){
      cloudVolume??=createCloudVolume();
      personalRooms=createPersonalRooms({renderer,cloudVolume,isReduced:()=>reduced,onPortfolio:showPortfolio,onWorks:()=>rideFromRoom('projects'),onPlace:rideFromRoom,onOakLab:()=>rideFromRoom('music'),onSoundState:playing=>{playMusic.suspend('sound-sketch',playing);},
        onOpen(kind){collectVisit(kind);prepareOverlay('personal');history.replaceState(null,'',location.pathname+location.search+(PERSONAL_ROUTES[kind]||PERSONAL_ROUTES.work));},
        onClose(){updateProjection();readingBackdropDrawn=false;history.replaceState(null,'',location.pathname+location.search);restoreRideUI();}
      });
      decorateModeSwitches();
    }
    if(id==='projects'&&!worksExperience){
      worksExperience=createWorksExperience({renderer,isReduced:()=>reduced,onPortfolio:showPortfolio,onPlace:rideFromRoom,
        onOpen(){collectVisit('projects');prepareOverlay('works');history.replaceState(null,'',location.pathname+location.search+'#works-room');},
        onClose(){updateProjection();readingBackdropDrawn=false;history.replaceState(null,'',location.pathname+location.search);restoreRideUI();}
      });
      decorateModeSwitches();
    }
    if(id==='music'&&!oakLab){
      oakLab=createOakLab({renderer,guideSpeaking:()=>Boolean(welcomeVoice.speaking||tour?.snapshot.speaking),isReduced:()=>reduced,onPortfolio:showPortfolio,onPlace:rideFromRoom,
        onOpen(){collectVisit('music');prepareOverlay('oak');tourRoom='music';history.replaceState(null,'',location.pathname+location.search+'#oak-lab');},
        onClose(){updateProjection();readingBackdropDrawn=false;history.replaceState(null,'',location.pathname+location.search);restoreRideUI();}
      });
      decorateModeSwitches();
    }
    if(id==='about'&&!aboutExperience){
      aboutExperience=createAboutExperience({renderer,isReduced:()=>reduced,onPortfolio:showPortfolio,onPlace:rideFromRoom,onProject:id=>rideFromRoom('projects',id),
        onOpen(){collectVisit('about');prepareOverlay('about');history.replaceState(null,'',location.pathname+location.search+PERSONAL_ROUTES.about);},
        onClose(){updateProjection();readingBackdropDrawn=false;history.replaceState(null,'',location.pathname+location.search);restoreRideUI();}
      });
      decorateModeSwitches();
    }
  }catch(error){console.warn('Unable to initialise this room, using its reading view.',error);}
  return true;
}
function openWorks(projectId){
  if(!prepareRoom('projects',()=>openWorks(projectId)))return;
  gardenLighting?.enterSection('projects');
  if(ready&&welcomeAudioPreference)tourAudio.prime(WOODY_TOUR_CLIPS['room:projects']);
  if(worksExperience&&ready&&!inPortfolio){
    if(!running)start({skipWelcome:true});
    try{worksExperience.open(projectId);}
    catch(error){
      worksExperience.close({immediate:true,notify:false});
      console.warn('The Works room could not open; the readable catalogue remains available.',error);
      projectUI.open(projectId);
    }
  }else projectUI.open(projectId);
  if(worksExperience?.isOpen||projectUI?.isOpen)tour?.emit('works-opened');
}
function openLandmark(kind){
  if(kind!=='projects'&&PERSONAL_ROUTES[kind]&&!prepareRoom(kind,()=>openLandmark(kind)))return;
  if(ready&&welcomeAudioPreference&&kind!=='music')tourAudio.prime(WOODY_TOUR_CLIPS['room:'+kind]);
  gardenLighting?.enterSection(kind);
  // A destination change transfers narration to the room. Map previews,
  // selecting an item and ordinary riding leave the current line intact.
  if(mappedRoom()!==kind){
    pendingWelcomeLine=null;
    if(welcomeVoice.speaking)welcomeVoice.stop();
    tour?.leaveRoom();
  }
  if(kind==='about'){
    if(aboutExperience&&ready&&!inPortfolio){
      if(aboutExperience.isOpen)return;
      if(!running)start({skipWelcome:true});
      try{if(aboutExperience.open())return;}catch(error){aboutExperience.close({immediate:true,notify:false});console.warn('The studio could not open; the readable biography remains available.',error);}
    }
    placeUI.open('about');return;
  }
  if(kind==='projects'){openWorks();return;}
  if(kind==='music'){
    if(oakLab&&ready&&!inPortfolio){
    if(!running)start({skipWelcome:true});
    try{if(oakLab.open())return;}catch(error){oakLab.close({immediate:true,notify:false});console.warn('The lab could not open; its readable story remains available.',error);}
    }
    placeUI.open('music');return;
  }
  if(PERSONAL_ROUTES[kind]&&personalRooms&&ready&&!inPortfolio){
    if(!running)start({skipWelcome:true});
    try{personalRooms.open(kind);return;}
    catch(error){personalRooms.close({immediate:true,notify:false});console.warn('The personal room could not open; its readable story remains available.',error);}
  }
  if(kind==='work')placeUI.open('collection');else if(STOPS[kind]?.content)placeUI.open(STOPS[kind].content);
}
function interact(){
  if(nearStop&&!$('interact').hidden)return openLandmark(nearStop);
  if(visitorBoard?.near)return openVisitorBoard();
  const button=$('interact'),action=button.dataset.action;
  if(button.hidden||!action||action!==nearbyAction()||target||hasOverlay())return;
  if(action==='guide')return showHelp();
  if(action==='ball')garden.ballMotion.nudge(state);
  else if(action==='butterfly')meadow.release();
  else if(STOPS[action])visitPlace(action);
  sceneHost.focus({preventScroll:true});syncRideUI();
}
function beginRoute(destination,preferPaths=false,onArrival=null){
  tourJumped=false;
  if(recoveryHop||riverHop?.active){notify("Let the jump finish before choosing a destination.");return false;}
  dismissWelcomeGuide();
  const route=planRoute(state,destination,world.colliders,{preferPaths});
  if(!route){notify('Choose clear ground. The river is crossed at either bridge.');syncTourContext();tour?.emit('action',{clipId:'route-unavailable'});return false;}
  const boosting=keys.has('shift');
  clearInput({stop:false,keepBoost:true});if(boosting){physicalKeys.add('shift');keys.add('shift');}pendingArrival=onArrival;target={...destination};
  guidedRide=createGuidedRide(state,route,world.colliders,{preferPaths});
  launchPlane();
  rideLength=guidedRide.remaining;ridePercent=-1;routeProgress();
  world.ring.position.set(destination.x,elevation(destination.z,destination.x)+.05,destination.z);world.ring.visible=true;
  world.setRoute([{x:state.x,z:state.z},...guidedRide.points]);$('ride-status-label').textContent=reduced?'Following your route':'Following the glider';syncRideUI();return true;
}
function primeDestinationVoice(kind){
  if(!welcomeAudioPreference||!kind)return;
  for(const key of [`approach:${kind}`,`room:${kind}`])tourAudio.prime(WOODY_TOUR_CLIPS[key]);
  if(kind==='cloud')tourAudio.prime(WOODY_TOUR_CLIPS['feedback-nearby']);
}
function visitPlace(kind,onArrival=null){const stop=STOPS[kind];if(!stop)return;if(!ready){notify('The world is still preparing. You can read every story directly.');return;}if(help.open){help.close();help.inert=true;}if(!running)start({skipWelcome:true});if(beginRoute(stop.arrival,true,onArrival)){tourDestination=kind;primeDestinationVoice(kind);syncTourContext();$('ride-status-label').textContent=world?.wayfinding.targets.find(item=>item.userData.stop===kind)?.userData.itinerary??`Riding to ${destinationName(kind,stop.title)}`;}sceneHost.focus({preventScroll:true});}
function rideFromRoom(kind,projectId){
  const destination=kind==='collection'||kind==='memory'?'work':kind;
  if(!STOPS[destination])return false;
  // Direct reading remains available when the 3D world cannot support a ride.
  if(!ready||inPortfolio){if(projectId)openWorks(projectId);else openLandmark(destination);return false;}
  prepareOverlay('ride');
  history.replaceState(null,'',location.pathname+location.search);
  readingBackdropDrawn=false;updateProjection();restoreRideUI();
  // A named project is an explicit reading request: keep that selection after
  // the visible ride. General destination choices stop outside for Enter.
  visitPlace(destination,projectId?()=>openWorks(projectId):null);return true;
}
function showMap(){if(inPortfolio||reader.open||placeUI?.isOpen||projectUI?.isOpen||personalRooms?.isOpen||worksExperience?.isOpen||oakLab?.isOpen||aboutExperience?.isOpen)return;mapUI.open(state);}
function activateLandmark(kind){const stop=STOPS[kind];if(!stop)return;if(Math.hypot(state.x-stop.x,state.z-stop.z)<=stop.radius+4)openLandmark(kind);else visitPlace(kind);}
placeUI=createDestinationUI({
  onOpen(){prepareOverlay('place');},onClose:restoreRideUI,
  onContinue(){if(!running&&ready)start({skipWelcome:true});},onPortfolio:showPortfolio,onVisit:visitPlace,onRead:openLandmark,onProject:openWorks,isReduced:()=>reduced,enableRichCloud:false
});
projectUI=createProjectUI({onOpen(){prepareOverlay('projects');queueMicrotask(()=>{if(projectUI?.isOpen)tour?.emit('works-opened');});},onClose:restoreRideUI,onPortfolio:showPortfolio,onContinue(){if(!running&&ready)start({skipWelcome:true});}});
bindRoomMapNavigation(document,()=>mapUI.open(state));
mapUI=createMapUI({
  getVisited:()=>visitedStops,
  getRoute(id){
    if(!world||!STOPS[id])return null;
    const path=planRoute(state,STOPS[id].arrival,world.colliders,{preferPaths:true});
    return path?[{x:state.x,z:state.z},...path]:null;
  },
  onOpen(){
    retireRideTips();
    // A map preview shouldn't unmount a room, drop its audio controls
    // or announce a return to the garden. Commit only on destination choice.
    if(mappedRoom())clearInput();
    else prepareOverlay('map');
    $('ride-guide').setAttribute('aria-expanded','true');
    // No new WebGL pass behind a modal. Keep the composited scene.
    // An actual resize still updates the backing store and projection.
    queueMicrotask(()=>{if(mapUI?.isOpen){syncRideUI();moveGuidePanel();}});
    return mappedRoom();
  },onClose(){
    $('ride-guide').setAttribute('aria-expanded','false');
    clearInput();save();syncRideUI();moveGuidePanel();
    if(!inPortfolio&&!hasOverlay())rideEntry()?.focus({preventScroll:true});
  },
  onRide(id){leaveMappedRoom();visitPlace(id);},
  onRead(id){
    if(id===mappedRoom())return;
    leaveMappedRoom();openLandmark(id);
  },
  onPortfolio:showPortfolio,
  onHelp(){leaveMappedRoom();showHelp();},
  getView:()=>ridingView,
  onReset(){leaveMappedRoom();restartJourney();}
});
function mappedRoom(){
  if(oakLab?.isOpen)return 'music';
  if(worksExperience?.isOpen)return 'projects';
  if(aboutExperience?.isOpen)return 'about';
  if(personalRooms?.isOpen)return personalRooms.tourContext.kind;
  return null;
}
function leaveMappedRoom(){
  const room=[oakLab,worksExperience,aboutExperience,personalRooms].find(item=>item?.isOpen);
  room?.close({immediate:true});
}
// One optional guide, separate from music and from Oak's existing voice owner.
const tourPreference=document.createElement('label');tourPreference.className='check';
tourPreference.innerHTML='<input type="checkbox" id="tour-narration"> Woody’s tour narration';
$('guide-voice-options').append(tourPreference);
const tourHelp=document.createElement('div');tourHelp.className='woody-tour-help';
const tourTopicLabel=document.createElement('label');tourTopicLabel.className='music-choice';tourTopicLabel.textContent='Guide topic';
const tourTopic=document.createElement('select');tourTopic.id='tour-topic';
for(const [id,label]of [['welcome','Welcome to the garden'],['controls','Riding controls'],['controls-takeover','Taking over a guided ride'],['arrival-guide','The garden guide board'],['free-explore','Choosing your own route']]){
  const option=document.createElement('option');option.value=id;option.textContent=label;tourTopic.append(option);
}
tourTopicLabel.append(tourTopic);tourHelp.append(tourTopicLabel);
const hearTourTopic=document.createElement('button');hearTourTopic.type='button';hearTourTopic.textContent='Hear guide';
hearTourTopic.addEventListener('click',()=>{
  if(!running){entryGuideLine=tourTopic.value;setTourEnabled(true,{announce:false});welcomeVoice.play(entryGuideLine);replayTourLine.disabled=false;return;}
  closeHelp();stopGuideVoice();setTourEnabled(true,{announce:false});syncTourContext();tour.emit('manual',{clipId:tourTopic.value});sceneHost.focus({preventScroll:true});
});
const replayTourLine=document.createElement('button');replayTourLine.type='button';replayTourLine.textContent='Replay last guide line';replayTourLine.disabled=true;
replayTourLine.addEventListener('click',()=>{
  if(!running){setTourEnabled(true,{announce:false});welcomeVoice.play(entryGuideLine);return;}
  closeHelp();setTourEnabled(true,{announce:false});replayGuideVoice();sceneHost.focus({preventScroll:true});
});
tourHelp.append(hearTourTopic,replayTourLine);
tourPreference.after(tourHelp);
const tourTranscript=document.createElement('section'),tourSummary=document.createElement('h4'),tourLines=document.createElement('dl');
tourTranscript.className='woody-tour-transcript';tourSummary.textContent='Read the tour lines';tourTranscript.append(tourSummary,tourLines);tourHelp.after(tourTranscript);
const tourPlaces={about:'Meet Lakshya',projects:'Works',work:'Hobbies',music:'Oak’s lab',cloud:'The Viewfinder',visitor:'the visitor board'};
const entryTourLabels={'controls-offer':'Inside the garden: choosing the guide','controls-yes':'Choosing to read controls','controls-no':'Choosing to ride straight away'};
const tourStages={approach:'On the way to',arrive:'Arriving at',room:'Inside',return:'Returning from'};
const transcriptLabel=document.createElement('label'),transcriptSelect=document.createElement('select');
transcriptLabel.className='music-choice';transcriptLabel.textContent='Choose a line';
transcriptLabel.append(transcriptSelect);tourSummary.after(transcriptLabel);
const transcriptPairs=[];
for(const clip of Object.values(WOODY_TOUR_CLIPS)){
  const [stage,id]=clip.id.split(':'),title=document.createElement('dt'),text=document.createElement('dd');
  title.textContent=entryTourLabels[clip.id]||(tourStages[stage]?`${tourStages[stage]} ${tourPlaces[id]}`:clip.id==='feedback-nearby'?'Passing the visitor board':clip.id==='works-skipped'?'Choosing whether to visit Works':clip.id==='ramp-airborne'?'In the air':clip.id==='ramp-landed'?'After a safe landing':clip.id==='welcome'?'Welcome':clip.id==='departure'?'Setting off':clip.id==='controls'?'Riding controls':clip.id==='controls-takeover'?'Taking over':clip.id==='arrival-guide'?'The garden guide':clip.id==='route-unavailable'?'When a route is unavailable':clip.id==='route-cancelled'?'Stopping a ride':clip.id==='restart'?'Restarting':clip.id==='mute'?'Turning narration off':'Choosing your own route');
  text.textContent=clip.text;tourLines.append(title,text);
  transcriptSelect.add(new Option(title.textContent,clip.id));
  title.hidden=text.hidden=transcriptPairs.length>0;transcriptPairs.push([title,text]);
}
transcriptSelect.addEventListener('change',()=>transcriptPairs.forEach(([title,line],i)=>{
  title.hidden=line.hidden=i!==transcriptSelect.selectedIndex;
}));
tourAudio=createWoodyTourAudio({onPlaying:playing=>{playMusic.suspend('woody-tour',playing);syncCaptionClock();},mountAudio(audio){document.body.append(audio);}});
tour=createWoodyTour({clips:WOODY_TOUR_CLIPS,feedbackAlreadyInvited:reviewProgress.offered,play(clip,callbacks){return tourAudio.play(clip,callbacks);},onState(snapshot){
  const ownedFocus=tourUI?.element.contains(document.activeElement);
  renderGuidePanel(snapshot);syncCaptionClock();$('tour-narration').checked=snapshot.enabled;
  if(ownedFocus&&(tourUI.element.hidden||document.activeElement.hidden))returnTourFocus();
  replayTourLine.disabled=running?!snapshot.clip:!welcomeVoice.available(entryGuideLine);
  sceneHost.dataset.tourPlayback=snapshot.status;sceneHost.dataset.tourClip=snapshot.clip?.id||'';
}});
tourUI=mountWoodyTourUI({onEnable:value=>setTourEnabled(value),onReplay:replayGuideVoice,onStop:stopGuideVoice,
  onVisitWorks(){tour.emit('visit-works');if(tourRoom)openLandmark('projects');else visitPlace('projects');},onStay(){tour.emit('stay');sceneHost.focus({preventScroll:true});}});
tourUI.render(tour.snapshot);
$('tour-narration').addEventListener('change',event=>setTourEnabled(event.target.checked));
document.addEventListener('focusin',event=>{
  const previous=event.relatedTarget instanceof Element?event.relatedTarget:null;
  if(tourUI.element.contains(event.target)&&!tourUI.element.contains(previous))tourFocusOrigin=previous;
});
function returnTourFocus(){
  const visible=node=>node?.nodeType===1&&node.isConnected&&!node.closest('[hidden],[inert]')&&node.getClientRects().length;
  const modal=renderer?.domElement?.closest('dialog[open]');
  if(visible(tourFocusOrigin)&&(!modal||modal.contains(tourFocusOrigin))){tourFocusOrigin.focus({preventScroll:true});return;}
  const host=renderer?.domElement?.closest('[tabindex="0"]');
  if(visible(host)){host.focus({preventScroll:true});return;}
  const control=modal&&[...modal.querySelectorAll('button,a[href],input,select')].find(node=>!tourUI.element.contains(node)&&!node.disabled&&visible(node));
  (control||sceneHost).focus({preventScroll:true});
}
function setTourEnabled(value,{announce=true}={}){
  if(!value){pendingWelcomeLine=null;tourAudio.clearPrimed();}
  else if(running&&!welcomeAudioPreference)tourAudio.unlockStunt(WOODY_TOUR_CLIPS['ramp-airborne']);
  welcomeAudioPreference=Boolean(value);welcomeVoice.setEnabled(value);tour.setEnabled(value,{announce:false});
  pendingTourIntro=Boolean(value&&announce);syncTourContext();if(ready)save();
}
function requestWelcomeLine(name){
  if(!welcomeVoice.enabled)return;
  if(welcomeVoice.speaking||tour?.snapshot.speaking)pendingWelcomeLine=name;
  else welcomeVoice.play(name);
}
function stopGuideVoice(){
  entryGuideStopped=true;pendingWelcomeLine=null;
  welcomeVoice.stop();
  tour?.stop({quiet:true});
}
function replayGuideVoice(){
  const kind=welcomeCurrentKind;
  pendingWelcomeLine=null;
  if(kind)welcomeVoice.play(kind);
  else tour?.replay();
}
function renderGuidePanel(state){
  oakLab?.syncGuideVoice();
  // The welcome card already contains the greeting in full.
  if(!$('welcome').hidden||oakLab?.isOpen||visitorUI?.isOpen||visitorUI?.invitationHost){
    tourUI?.render({...state,suspended:true});
    return;
  }
  if(tourUI)moveGuidePanel();
  if(welcomeVoice.speaking&&welcomeCurrentKind){
    tourUI?.render({...state,enabled:true,speaking:true,suspended:false,clip:WOODY_TOUR_CLIPS[welcomeCurrentKind],error:null});
  }else tourUI?.render(state);
  // A voice can start between two paints. Clear only competing guidance in
  // the same task so even slow WebKit frames never show a flash of all three.
  if(tourUI&&!tourUI.element.hidden){
    if(!rideStartTip.contains(document.activeElement))updateRideTips(false);
    const nearby=$('interact');
    if(nearby.dataset.action==='guide'&&nearby!==document.activeElement)setHidden(nearby,true);
  }
}
function moveGuidePanel(){
  if(visitorUI?.isOpen||visitorUI?.invitationHost)return;
  const modal=document.querySelector('#world-map[open]')||document.activeElement?.closest('dialog:modal')||[...document.querySelectorAll('dialog:modal')].at(-1);
  const narrationHost=modal||document.body;
  if(tourUI.element.parentElement!==narrationHost)narrationHost.append(tourUI.element);
}
function activeTourRoom(){
  const personal=personalRooms?.tourContext;
  return aboutExperience?.phase==='studio'?'about':worksExperience?.phase==='viewing'?'projects':personal?.ready?personal.kind:null;
}
function observeReviewProgress(room=activeTourRoom()){
  if(!running||inPortfolio)return;
  const id=room??(oakLab?.isOpen?'music':null);
  reviewProgress.visit(id);
  collectVisit(id);
}
function collectVisit(id){
  if(id&&Object.hasOwn(STOPS,id)&&!visitedStops.has(id)){
    visitedStops.add(id);
    try{sessionStorage.setItem(trailKey,JSON.stringify([...visitedStops]));}catch{}
  }
}
function syncTourContext(){
  if(!tour||inPortfolio)return;
  if(visitorUI?.isOpen||visitorUI?.invitationHost){tour.update({overlay:true});return;}
  const inAir=Boolean(riverHop?.active&&riverHop.pose?.air);
  const takeoff=inAir&&!tourAirborne;
  if(takeoff&&welcomeVoice.speaking&&!hasOverlay())welcomeVoice.stop();
  if(!inAir&&pendingWelcomeLine&&!hasOverlay()&&!welcomeVoice.speaking&&!tour.snapshot.speaking&&!document.hidden){
    const next=pendingWelcomeLine;
    pendingWelcomeLine=null;
    welcomeVoice.play(next);
  }
  const roomId=activeTourRoom();
  observeReviewProgress(roomId);
  const overlay=(hasOverlay()&&!roomId)||Boolean(personalRooms?.ownsPlayback);
  // Entering a room, opening a gallery or switching its view is silent.
  // Only yield to a recording the visitor has actually chosen to play.
  if(personalRooms?.ownsPlayback){
    pendingWelcomeLine=null;
    if(welcomeVoice.speaking)welcomeVoice.stop();
    if(tour.snapshot.speaking)tour.stop();
  }
  if(roomId&&roomId!=='visitor'||state.distance>35)tourExplored=true;
  if(running&&onboarding?.snapshot.phase==='choice'&&(roomId||overlay||target||Math.abs(state.speed)>.3)){dismissWelcomeGuide();}
  tour.update({stopId:nearStop,destinationId:tourDestination,roomId,stopped:Math.abs(state.speed)<.3,
    riding:Boolean(ready&&running&&!inPortfolio),overlay:overlay||welcomeVoice.speaking,hidden:document.hidden||!tourFocused,jumping:inAir,explorationStarted:tourExplored});
  if(sceneHost.dataset.tourExplored!==String(tourExplored))sceneHost.dataset.tourExplored=String(tourExplored);
  if(!tourUI.element.hidden)moveGuidePanel();
  if(roomId){tourRoom=roomId;
    if(roomId==='projects')tour.emit('works-opened');tour.emit('room-enter',{stopId:roomId});
  }else if(!roomId&&tourRoom&&!hasOverlay()&&tourFocused&&!document.hidden&&!welcomeVoice.speaking){const previous=tourRoom;tourRoom=null;
    if(rodeThisVisit){
      reviewProgress.returnedFromStop();
      if(reviewProgress.canSuggest)pauseForFeedbackAt=performance.now()+3200;
    }
    if(previous!=='visitor'&&previous!=='cloud')tour.emit('room-return',{stopId:previous});
  }
  if(pauseForFeedbackAt&&performance.now()>=pauseForFeedbackAt&&!overlay&&!roomId&&running&&!inPortfolio&&!document.hidden&&tourFocused&&!target&&!riverHop?.active&&Math.abs(state.speed)<.1&&!welcomeVoice.speaking&&!tour.snapshot.speaking){
    if(!reviewProgress.canSuggest||visitorUI?.suggest())pauseForFeedbackAt=0;
  }
  if(oakLab?.isOpen)pendingTourIntro=false;
  if(pendingTourIntro&&!overlay&&running&&!welcomeVoice.speaking&&tour.emit('enable-intro'))pendingTourIntro=false;
  if(!roomId&&!overlay&&nearStop&&!target)tour.emit('arrive',{stopId:nearStop});
  if(tourDestination){const arrival=STOPS[tourDestination]?.arrival;
    const distance=arrival?Math.hypot(state.x-arrival.x,state.z-arrival.z):Infinity;
    if(distance<=18&&distance>5){
      if(tourDestination==='cloud')gardenLighting?.enterSection('cloud');
      tour.emit('approach',{stopId:tourDestination});
    }
  }
  // Landing is a moment, never a queued speech waiting behind a room or guide.
  if(tourJumped&&!riverHop?.active)tourJumped=false;
  if(takeoff){sceneHost.dataset.riverHopAirborneAt=String(performance.now());if(!overlay)tour.emit('ramp-airborne');}
  tourAirborne=inAir;
  if(ready&&running&&welcomeAudioPreference&&!riverHop?.active)tourAudio.prime(WOODY_TOUR_CLIPS['ramp-airborne']);
}
function decorateModeSwitches(){syncModeSwitches();}
decorateModeSwitches();
// Dialogs also work before WebGL is ready, so their layout cannot depend on RAF.
const overlayObserver=new MutationObserver(()=>{readingBackdropDrawn=false;syncRideUI();});
document.querySelectorAll('dialog').forEach(dialog=>overlayObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
window.addEventListener('pagehide',event=>{if(!event.persisted)overlayObserver.disconnect();});
document.querySelectorAll('[data-visit]').forEach(button=>button.addEventListener('click',()=>visitPlace(button.dataset.visit)));
document.querySelectorAll('[data-read-place]').forEach(button=>button.addEventListener('click',()=>placeUI.open(button.dataset.readPlace)));
document.querySelectorAll('[data-open-landmark]').forEach(button=>button.addEventListener('click',()=>openLandmark(button.dataset.openLandmark)));
function renderEntryChoice(snapshot){
  const choosing=snapshot.phase==='choice';
  $('welcome-controls-choice').hidden=!choosing;
  $('woody-guide-dismiss').hidden=choosing;
  $('woody-guide-replay').hidden=choosing;
  $('welcome-controls-back').hidden=choosing;
  document.querySelector('#welcome .welcome-actions').hidden=choosing;
  $('start').hidden=choosing;
  if(snapshot.phase==='ready')$('start').textContent='Let’s ride';
}
onboarding=createWoodyOnboarding({onState:renderEntryChoice,
  onQuestion(){
    const choice=$('welcome-controls-choice');$('woody-guide').append(choice);
    $('woody-guide').hidden=false;guideRemaining=0;
    $('woody-guide-destination').textContent="Click Lakshya's Garden board, or press ? anytime, for shortcuts and the guide.";
    $('woody-guide-controls').hidden=true;
    requestWelcomeLine('controls-offer');
    // A held Enter that opened the question must not also answer it.
    $('welcome-controls-question').focus({preventScroll:true});
  },
  onGuide(){
    entryGuideLine='controls-yes';
    showHelp();
    $('help-welcome-intro').hidden=false;
    $('help-welcome-caption').textContent=WELCOME_TRANSCRIPTS['controls-yes'];
    replayTourLine.disabled=false;
    requestWelcomeLine('controls-yes');
  },
  onDepart(){
    if(running){
      dismissWelcomeGuide();onboarding.markRiding();
      if(onboarding.snapshot.answer==='no'&&welcomeVoice.enabled){
        requestWelcomeLine('controls-no');
      }
      syncRideUI();
    }else start();
  }
});
renderEntryChoice(onboarding.snapshot);
function requestEntryRide(){if(ready&&!running){if(welcomeAudioPreference!==false)setTourEnabled(true,{announce:false});start({skipWelcome:!!window.frameElement?.dataset.gardenHost});}}
$('start').addEventListener('click',requestEntryRide);$('back').addEventListener('click',showPortfolio);$('reader-back').addEventListener('click',showPortfolio);
$('welcome-controls-yes').addEventListener('click',()=>onboarding.choose('yes'));
$('welcome-controls-no').addEventListener('click',()=>{retireRideTips();onboarding.choose('no');});
$('welcome-controls-back').textContent='Keep exploring';
$('welcome-controls-back').addEventListener('click',()=>{dismissWelcomeGuide();sceneHost.focus({preventScroll:true});});
$('help-welcome-stop').addEventListener('click',stopGuideVoice);
$('welcome-portfolio').addEventListener('click',showPortfolio);
$('welcome').addEventListener('pointermove',event=>{
  if(!woodyWelcome||running||reduced)return;
  const x=event.clientX/Math.max(1,innerWidth)*2-1;
  const y=event.clientY/Math.max(1,innerHeight)*2-1;
  portraitTracking=2.5;
  woodyWelcome.setPointer(x,y);
},{passive:true,signal:startupController.signal});
$('welcome').addEventListener('pointerleave',()=>{
  if(!reduced)portraitTracking=2.5;
  woodyWelcome?.setPointer(0,0);
},{signal:startupController.signal});
function toggleWelcomeVoice(){
  setTourEnabled(!welcomeVoice.enabled,{announce:false});
  if(welcomeVoice.enabled&&ready){tour.stop();welcomeVoice.play(running?'controls':onboarding.snapshot.phase==='choice'?'controls-offer':'welcome');}
}
$('woody-guide-voice').addEventListener('click',toggleWelcomeVoice);
$('welcome-replay').addEventListener('click',()=>{if(welcomeVoice.speaking)setTourEnabled(false,{announce:false});else{setTourEnabled(true,{announce:false});tour.stop();welcomeVoice.play(onboarding.snapshot.phase==='choice'?'controls-offer':'welcome');}});
$('woody-guide-replay').addEventListener('click',()=>{if(welcomeVoice.speaking)stopGuideVoice();else{setTourEnabled(true,{announce:false});tour.stop();welcomeVoice.play('controls');}});
$('woody-guide-dismiss').addEventListener('click',()=>{dismissWelcomeGuide();syncRideUI();sceneHost.focus({preventScroll:true});});
syncWelcomeVoice({enabled:welcomeVoice.enabled,supported:welcomeVoice.supported,speaking:false});
function recoverBike(){
  if(!running||hasOverlay()||ridingInputBlocked()||riverHop?.active||recoveryHop)return;
  const end=findRecoveryPoint(state,world.colliders);
  if(!end){notify('No clear landing nearby. Open the garden map to restart the ride.');return;}
  clearInput();
  recoveryHop={x:state.x,z:state.z,heading:state.heading,end,elapsed:0,lift:0};
  sceneHost.focus({preventScroll:true});
}
function advanceRecovery(dt){
  const hop=recoveryHop;
  hop.elapsed+=dt;
  const t=reduced?1:Math.min(1,hop.elapsed/.55);
  const blend=t*t*(3-2*t);
  state.x=hop.x+(hop.end.x-hop.x)*blend;
  state.z=hop.z+(hop.end.z-hop.z)*blend;
  const angle=hop.end.heading-hop.heading;
  state.heading=hop.heading+Math.atan2(Math.sin(angle),Math.cos(angle))*blend;
  hop.lift=2.4*4*t*(1-t);
  if(t===1){
    Object.assign(state,hop.end);
    recoveryHop=null;state.contact={blocked:false,kind:null,impactSpeed:0};
    rideFeedback.reset(state);setNearStop(nearbyStop(state,null));save();
    notify('Back on track. Ready to ride.');
  }
}
$('recover-bike').addEventListener('click',()=>{$('quick-tips').hidePopover?.();recoverBike();});
function stopRide(){clearInput();syncRideUI();syncTourContext();tour?.emit('action',{clipId:'route-cancelled'});notify('Stopped. Pedal or choose another place to continue.');sceneHost.focus({preventScroll:true});}
$('stop-route').addEventListener('click',stopRide);
$('touch-controls').querySelector('button[data-key=" "]').addEventListener('click',event=>{
  if(event.detail===0&&coarse&&running&&!hasOverlay()&&!ridingInputBlocked())stopRide();
});
// Give a real pointer or keyboard approach priority over a new draw.
let mapInputUntil=0;
const allowMapInput=()=>{
  if(Math.abs(state.speed)<.05&&!target&&!riverHop?.active&&!keys.size)
    mapInputUntil=performance.now()+280;
};
for(const e of ['pointerenter','pointerdown','focus'])$('ride-guide').addEventListener(e,allowMapInput,{passive:true});
$('open-map')?.addEventListener('click',showMap);$('help-map').addEventListener('click',showMap);$('ride-guide').addEventListener('click',showMap);
$('quick-full-guide').addEventListener('click',()=>{ $('quick-tips').hidePopover(); showHelp(); });
function resumePointerRide(event){
  if(event.detail&&running&&!hasOverlay())sceneHost.focus({preventScroll:true});
}
$('ride-view').addEventListener('click',event=>{
  choosePerspective(ridingView==='overview'?'follow':'overview');
  resumePointerRide(event);
});
for(const view of ['follow','overview']){
  $('ride-'+view).addEventListener('click',event=>{choosePerspective(view);resumePointerRide(event);});
}
$('ride-tools').addEventListener('click',event=>{
  if(event.target.closest('[data-play-music]'))resumePointerRide(event);
});
$('ride-bell').addEventListener('click',event=>{bell();resumePointerRide(event);});
$('ride-light').addEventListener('click',event=>{setBicycleLight(!bicycleLight?.enabled);resumePointerRide(event);});
$('bicycle-light').addEventListener('change',event=>setBicycleLight(event.target.checked));
$('riding-view').addEventListener('change',event=>setRidingView(event.target.value));
$('night-garden').addEventListener('change',event=>setGardenNight(event.target.checked));
$('automatic-daylight').addEventListener('change',event=>{gardenLighting?.setAutomatic(event.target.checked);save();});
$('read-direct').addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();showPortfolio();});$('close-reader').addEventListener('click',closeReader);$('reader-continue').addEventListener('click',()=>{closeReader();if(!running&&ready)start({skipWelcome:true});});$('interact').addEventListener('click',interact);
$('lighter-graphics').addEventListener('change',e=>{renderQuality.setLighter(e.target.checked);applyRenderQuality();garden?.update({time,reduced,rider:state,lighter:!renderSettings.ambientMotion,camera,sun,night:gardenLighting?.progress??0});readingBackdropDrawn=false;save();});
$('help-close').addEventListener('click',closeHelp);$('help-resume').addEventListener('click',()=>{
  if(onboarding.snapshot.phase==='guide'){
    help.close();help.inert=true;restoreRideUI();onboarding.continueFromGuide();
  }else closeHelp();
});$('help-back').addEventListener('click',showPortfolio);$('calm-motion').addEventListener('change',e=>{reducedOverride=e.target.checked;applyMotionPreference(reducedOverride);save();});
$('help-read').addEventListener('click',openReader);$('skip-read').addEventListener('click',()=>projectUI.open());$('help-reset').addEventListener('click',()=>{closeHelp();restartJourney();});$('help-bell').addEventListener('click',bell);
reader.addEventListener('cancel',e=>{e.preventDefault();closeReader();});help.addEventListener('cancel',e=>{e.preventDefault();closeHelp();});
reader.querySelectorAll('.case-sections a').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();reader.querySelector(link.getAttribute('href')).scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}));
const workbench={
  route:{title:'A route with something around the bend.',body:'The first circular track felt repetitive. A winding circuit now alternates long sweeps, tighter bends and two bridge crossings. Short pull-offs lead to five personal stops.',tradeoff:'Trade-off: a longer route asks for more time. The map can take you to a stop, or open its story immediately.'},
  landmarks:{title:'Know a place by its silhouette.',body:'One Works garden atelier, an open sky ring, a hobbies courtyard, a bandshell and an introduction studio give each stop a different shape. Their approaches stay clear, and the bicycle was enlarged with its rider.',tradeoff:'Trade-off: recognisable structures need space. The camera frames the local landmark and bicycle together instead of showing the whole map at once.'},
  reading:{title:'Park the bicycle. Keep your place.',body:'A native HTML reader pauses the world. Projects have short sections, visible evidence limits and a shared chooser. Closing a story restores the same riding position; project reading progress is remembered.',tradeoff:'Trade-off: reading covers the scene. That separation keeps motion from competing with the work. The map also opens every story without a ride.'}
};
document.querySelectorAll('[data-workbench]').forEach(button=>button.addEventListener('click',()=>{const choice=workbench[button.dataset.workbench];document.querySelectorAll('[data-workbench]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));$('workbench-title').textContent=choice.title;$('workbench-body').textContent=choice.body;$('workbench-tradeoff').textContent=choice.tradeoff;}));
document.addEventListener('keydown',e=>{
  if(hasOverlay()||inPortfolio||!ready||isKeyboardShortcutBlocked(e,{allowShift:true}))return;
  const key=e.key.toLowerCase();
  if(cloudTransition.snapshot.active){if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' ','shift'].includes(key))e.preventDefault();return;}
  if(!running){if(key==='enter'&&document.activeElement===sceneHost){e.preventDefault();requestEntryRide();}return;}
  const ridingFocus=document.activeElement===sceneHost||document.activeElement?.closest('#touch-controls');
  const toolbarFocus=document.activeElement?.closest('#ride-tools,#ride-actions,#quick-tips');
  // Dismiss the tips first. The same Escape key must never also stop the bike.
  if(quickTipsOpen&&(key==='escape'||key==='?')){
    consumeNavigationKey(e);
    if(!e.repeat){quickTips.hidePopover();sceneHost.focus({preventScroll:true});}
    return;
  }
  if((ridingFocus||toolbarFocus)&&!e.repeat&&(!e.shiftKey||key==='?')&&!ridingInputBlocked()){
    if(key==='?'){consumeNavigationKey(e);$('ride-help').click();return;}
    if(key==='m'){consumeNavigationKey(e);showMap();return;}
    if(key==='h'){consumeNavigationKey(e);showHelp();return;}
    if(key==='p'){consumeNavigationKey(e);quickTips.hidePopover?.();showPortfolio();return;}
    if(!quickTipsOpen){
      if(key==='c'){consumeNavigationKey(e);choosePerspective(ridingView==='overview'?'follow':'overview');return;}
      if(!$('ride-bell').disabled){
        if(key==='r'||key==='b'){consumeNavigationKey(e);bell();return;}
        if(key==='l'){consumeNavigationKey(e);overlayMotion.feedback($('ride-light'));setBicycleLight(!bicycleLight?.enabled);return;}
      }
    }
  }
  if(quickTipsOpen)return;
  // The stunt owns its full trajectory; Escape resumes its normal role after landing.
  if(key==='escape'&&riverHop?.active){consumeNavigationKey(e);return;}
  if(key==='escape'&&!e.repeat){consumeNavigationKey(e);stopRide();return;}
  // Keep native button/keyboard activation. Riding input belongs to the canvas.
  if(!ridingFocus)return;
  if(document.activeElement===$('touch-boost')&&(key==='enter'||key===' '))return;
  if(key==='u'&&!e.repeat){e.preventDefault();recoverBike();return;}
  if(key==='q'&&!e.repeat){e.preventDefault();toggleRideBoost();return;}
  // Shift changes pace without cancelling a click-to-ride route. Its keyup and
  // the existing blur/overlay cleanup release it just like the riding keys.
  if(key==='shift'){e.preventDefault();if(!e.repeat){physicalKeys.add(key);keys.add(key);}return;}
  if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' '].includes(key)){
    e.preventDefault();
    // Movement is held in keys. OS repeats after a blur or map route must
    // not take control back until the rider deliberately presses again.
    if(e.repeat)return;
    const takingOver=Boolean(guidedRide);cancelRoute();
    if(key===' '&&!riverHop?.active&&!recoveryHop)brakePending=true;
    if(takingOver){syncTourContext();tour.emit('route-cancelled');}
    physicalKeys.add(key);keys.add(key);if(e.shiftKey){physicalKeys.add('shift');keys.add('shift');}else{physicalKeys.delete('shift');keys.delete('shift');}
  }
  if(e.repeat)return;
  if(key==='enter'){e.preventDefault();interact();}
  if(key==='n')setGardenNight(!gardenLighting?.night);
});
function unlockResumedAudio(event){
  if(!isRidingAudioActivation(event)||!ready||!running)return;
  if(!pendingRideAudio){
    if(welcomeAudioPreference)tourAudio.unlockStunt(WOODY_TOUR_CLIPS['ramp-airborne']);
    if(rideAudio.needsResume && rideSoundPreference!==false)void rideAudio.setEnabled(true);
    if(pokemonAudio.needsResume && pokemonSoundPreference!==false)void pokemonAudio.setEnabled(true);
    return;
  }
  unlockRideAudio({resumeMusic:!event.target?.closest?.('[data-play-music]')});
}
document.addEventListener('keydown',unlockResumedAudio,{capture:true});
document.addEventListener('pointerdown',unlockResumedAudio,{capture:true});
document.addEventListener('pointerup',unlockResumedAudio,{capture:true});
document.addEventListener('click',unlockResumedAudio,{capture:true});
document.addEventListener('keyup',e=>{const key=e.key.toLowerCase();physicalKeys.delete(key);keys.delete(key);touchControlInput?.sync();});
help.addEventListener('keydown',event=>{
  if(!help.open||isKeyboardShortcutBlocked(event)||event.repeat)return;
  if(event.key.toLowerCase()==='m'){consumeNavigationKey(event);showMap();}
});
matchMedia('(orientation: landscape)').addEventListener('change',()=>{if(coarse&&running)clearInput();});
window.addEventListener('blur',()=>{tourFocused=false;departureControlsPending=false;clearInput();tour?.update({hidden:true});save();});
window.addEventListener('focus',()=>{tourFocused=true;syncTourContext();});
document.addEventListener('pointerdown',event=>{
  tourFocused=true;
  if(event.pointerType==='touch'&&!event.target.closest?.('button,a,[role="button"]')){
    document.documentElement.classList.remove('keyboard-hints');
  }
}, {capture:true});
// A tap on a button already has a target when click is dispatched. Changing
// key labels before that could rewrap the toolbar under a rider's finger.
document.addEventListener('click',event=>{
  if(coarse&&event.detail>0)document.documentElement.classList.remove('keyboard-hints');
}, {capture:true});
document.addEventListener('keydown',event=>{
  tourFocused=true;
  // Typing into a form can come from an onscreen keyboard.
  if(coarse&&!event.isComposing&&!event.target?.closest?.('input,textarea,select,[contenteditable="true"]')){
    document.documentElement.classList.add('keyboard-hints');
  }
}, {capture:true});
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  lastTime=0;stillPortrait=false;
  tourFocused=document.hasFocus();
  if(running)beginRideTips(true);
  syncRideUI();syncTourContext();
});
sceneHost.addEventListener('blur',e=>{if(!coarse&&!e.relatedTarget?.closest('#ride-status,#ride-tools,#ride-actions,.woody-tour')&&!(rideProfile&&e.relatedTarget?.closest('#ride-performance')))clearInput();});
$('stop-route').addEventListener('blur',e=>{if(e.relatedTarget!==sceneHost)clearInput();});
document.addEventListener('visibilitychange',()=>{
  handoffAt=0;lastTime=0;stillPortrait=false;
  if(document.hidden)updateRideTips(false);
  syncCaptionClock();
  renderQuality.resetSamples();
  if(document.hidden){
    const deferredGuide=running&&pendingWelcomeGuide;
    departureControlsPending=false;clearInput();cancelWelcomeDeparture();pendingWelcomeGuide=deferredGuide;tour?.update({hidden:true});save();
  }else if(pendingWelcomeGuide&&running&&!inPortfolio&&!hasOverlay()){
    pendingWelcomeGuide=false;showWelcomeGuidance();syncRideUI();sceneHost.focus({preventScroll:true});
  }else if(!running)greetAtEntry();
});
window.addEventListener('pagehide',save);
window.addEventListener('pagehide',event=>{
  updateRideTips(false);
  const deferredGuide=running&&pendingWelcomeGuide;
  departureControlsPending=false;pendingWelcomeLine=null;welcomeVoice.stop();tour?.stop();tour?.update({hidden:true});clearInput();clearWelcomeHandoff();
  if(event.persisted){pendingWelcomeGuide=deferredGuide;return;}
  abandoned=true;bikeGlow?.dispose();bikeGlow=null;releasePortraitFence();clearBindingFence();breeze?.dispose();meadow?.dispose();flight?.dispose();bellEcho?.dispose();tour?.dispose();tourAudio?.dispose();tourUI?.dispose();visitorBoard?.dispose();visitorUI?.dispose();riverHop?.dispose();overlayMotion.dispose();touchControlInput?.dispose();mainLoop.stop();bicycleLight?.dispose();rider?.bell?.dispose();aboutExperience?.dispose();oakLab?.dispose();worksExperience?.dispose();personalRooms?.dispose();rideObjectives?.dispose();trailheadGuide?.dispose();gardenLighting?.dispose();followSky?.dispose();world?.wayfinding.dispose();cloudVolume?.dispose();cloudCurtain.dispose();rideProfile?.dispose();startupController.abort();pokemonControls.dispose();pokemonAudio.dispose();rideSoundControl.dispose();gardenBell.dispose();rideAudio.dispose();companions?.dispose();welcomeVoice.dispose();garden?.dispose();world?.studioDisplays.dispose();world?.landmarks.dispose();woodyWelcome?.dispose();disposeCharacterAsset(characterAsset);characterAsset=null;
  renderer?.dispose();renderer?.domElement.remove();
});
touchControlInput=createTouchRidingInput({buttons:$('touch-controls').querySelectorAll('[data-key]'),keys,physicalKeys,releaseTarget:window,onStart:key=>{
  cancelRoute();
  // A tap can end between animation frames. Stop immediately even on a quick tap.
  if(key===' '){state.speed=0;state.steering=0;}
},isActive:()=>coarse&&ready&&running&&!inPortfolio&&!hasOverlay()&&!ridingInputBlocked()});
$('touch-boost').addEventListener('click',()=>{
  if(coarse&&ready&&running&&!inPortfolio&&!hasOverlay()&&!ridingInputBlocked())toggleRideBoost();
});
function selectGround(e){
  // The guided jump owns movement until landing or explicit cancellation.
  // In-world companion picking must not silently reset an airborne rider.
  if(!ready||!running||riverHop?.active||cloudTransition.snapshot.active||hasOverlay()||inPortfolio)return;
  sceneHost.focus({preventScroll:true});const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
  if(visitorBoard?.pick(raycaster)){openVisitorBoard();return;}
  const landmarkHit=raycaster.intersectObjects([...world.landmarks.roots.values(),...world.wayfinding.targets,...world.doorSigns],true)[0],companionHit=companions?.pick(raycaster.ray);
  const guideHit=trailheadGuide&&raycaster.intersectObjects(trailheadGuide.hitMeshes,true)[0];
  const bellHit=rider.bell?.pick(raycaster.ray,camera,rect.height);
  const lightHit=bicycleLight?.pick(raycaster.ray,camera,rect.height);
  const nearestWorld=Math.min(landmarkHit?.distance??Infinity,companionHit?.distance??Infinity,guideHit?.distance??Infinity);
  const accessoryHit=nearestRiderAccessory(bellHit,lightHit);
  if(accessoryHit&&accessoryHit.distance<nearestWorld){
    if(accessoryHit.object.userData.bicycleLight)setBicycleLight(!bicycleLight.enabled);else bell();
    return;
  }
  if(guideHit&&(!landmarkHit||guideHit.distance<landmarkHit.distance)&&(!companionHit||guideHit.distance<companionHit.distance)){showHelp();return;}
  const picked=companionHit&&(!landmarkHit||companionHit.distance<landmarkHit.distance)?companionHit:landmarkHit;
  if(picked){let object=picked.object;while(object&&!object.userData.stop&&!object.userData.pokemon)object=object.parent;if(object){if(object.userData.pokemon){clearInput();const pal=companions.react(object.userData.pokemon);if(pal){void greetCompanion(pal);notify(quietGarden||companions.isResting(pal.key)||pal.kind==='sleep'?`${pal.name} is sound asleep.`:`${pal.name} says hello.`);}}else {world.wayfinding.accent(object);activateLandmark(object.userData.stop);}return;}}
  if(raycaster.ray.intersectPlane(groundPlane,hit)){
    if(!ridingPickIsAllowed(hit,state,{perspective:ridingView==='follow'})){notify('Choose a nearby part of the garden path, or use Map for a distant stop.');return;}
    if(beginRoute({x:hit.x,z:hit.z})){if(e.shiftKey){physicalKeys.add('shift');keys.add('shift');}else{physicalKeys.delete('shift');keys.delete('shift');}}
  }
}
sceneHost.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;sceneHost.focus({preventScroll:true});pointerDown={x:e.clientX,y:e.clientY,id:e.pointerId};});
sceneHost.addEventListener('pointerup',e=>{if(!pointerDown||e.pointerId!==pointerDown.id)return;const travel=Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y);pointerDown=null;if(travel<=8)selectGround(e);});
sceneHost.addEventListener('pointercancel',()=>pointerDown=null);
let nextHoverCheck=0;
const HOVER_INTERVAL_MS=80;
sceneHost.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')hoverPointer={x:e.clientX,y:e.clientY};});
sceneHost.addEventListener('pointerleave',()=>{world?.wayfinding?.hover(null);hoverPointer=null;if(signCaption){signCaption='';syncRideUI();}nextHoverCheck=0;sceneHost.style.cursor='';sceneHost.removeAttribute('title');});

function updateProjection(){const aspect=innerWidth/innerHeight;if(camera.isPerspectiveCamera)camera.aspect=aspect;else{camera.left=-cameraHeight*aspect/2;camera.right=cameraHeight*aspect/2;camera.top=cameraHeight/2;camera.bottom=-cameraHeight/2;}camera.updateProjectionMatrix();}
let portraitWidth=0,portraitHeight=0,stillPortrait=false,portraitLeft=0,portraitTop=0;
let portraitTracking=0;
function renderCloudEntry(){
  if(paperSky || !cloudTransition.snapshot.active)return;
  cloudVolume??=createCloudVolume();
  cloudVolume.render(renderer,cloudTransition.snapshot,innerWidth,innerHeight);
}
function renderWelcome(dt=0){
  if(!renderer||!woodyWelcome)return;
  const rect=$('welcome-portrait').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const cloudActive=cloudTransition.snapshot.active;
  // Reuse the single renderer as a transparent layer above the HTML lettering.
  // During the cloud handoff it returns to the full-screen world layer.
  const canvasParent=cloudActive&&!paperSky?sceneHost:$('welcome-portrait');
  if(renderer.domElement.parentElement!==canvasParent){canvasParent.append(renderer.domElement);stillPortrait=false;}
  // The pointer eases at 4/s. Allow ten time constants before reusing the
  // completed image. Speech and the transition always submit new poses.
  portraitTracking=reduced?0:Math.max(0,portraitTracking-dt);
  const quiet=!portraitTracking&&!cloudActive&&!welcomeVoice.speaking&&welcomeFlow.snapshot.phase==='welcome';
  if(quiet&&stillPortrait&&dt&&welcomePainted&&portraitLeft===rect.left&&portraitTop===rect.top&&
     portraitWidth===rect.width&&portraitHeight===rect.height)return;
  stillPortrait=false;
  const submit=!paperSky||!dt||nextPortrait();
  if(submit){
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.setClearColor('#ffffff',0);renderer.clear();
  }
  const left=Math.max(0,rect.left),right=Math.min(w,rect.right),top=Math.max(0,rect.top),bottom=Math.min(h,rect.bottom);
  if(rect.width<1||rect.height<1||right<=left||bottom<=top){renderCloudEntry();return;}
  if(rect.width!==portraitWidth||rect.height!==portraitHeight){portraitWidth=rect.width;portraitHeight=rect.height;woodyWelcome.resize(rect.width,rect.height,{framing:'entrance'});}
  welcomeTime+=dt;woodyWelcome.update({dt,time:welcomeTime,reduced,phase:welcomeFlow.snapshot.phase==='departing'?'departure':'welcome',speaking:welcomeVoice.playback==='playing',speech:welcomeVoice.frame,mouthOpen:sampleSpeechOpening(welcomeVoice.frame)});
  const greetingMetrics=woodyWelcome.speechFrame,greetingTime=greetingMetrics.elapsed;
  $('welcome').dataset.gesturePhase=greetingMetrics.reduced?'rest':greetingTime<.12?'rest':greetingTime<.62?'raise':greetingTime<1.87?(greetingMetrics.sweep>=0?'sweep-left':'sweep-right'):greetingTime<2.05?'hold':greetingTime<2.6?'lower':'rest';
  $('welcome').dataset.greetingTime=greetingTime.toFixed(3);$('welcome').dataset.mouthOpen=greetingMetrics.mouthOpen.toFixed(3);$('welcome').dataset.blink=greetingMetrics.blink.toFixed(3);$('welcome').dataset.explain=greetingMetrics.explain.toFixed(3);
  if(!submit)return;
  renderer.setViewport(rect.left,h-rect.bottom,rect.width,rect.height);renderer.setScissor(left,h-bottom,right-left,bottom-top);renderer.setScissorTest(true);
  const background=woodyWelcome.scene.background;
  woodyWelcome.scene.background=null;
  // The full transparent buffer (including the margins) is already clear.
  const autoClear=renderer.autoClear;
  renderer.autoClear=false;
  try{renderer.render(woodyWelcome.scene,woodyWelcome.camera);}
  finally{
    renderer.autoClear=autoClear;
    woodyWelcome.scene.background=background;
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
  }
  if(paperSky){
    releasePortraitFence();
    const gl=renderer.getContext();
    portraitFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  }
  if(quiet&&greetingMetrics.mouthOpen<.001){
    stillPortrait=true;portraitLeft=rect.left;portraitTop=rect.top;
  }
  if(!welcomePainted&&ready){welcomePainted=true;requestAnimationFrame(greetAtEntry);}
  renderCloudEntry();
}
function syncRiverHopUI(){
 document.body.classList.toggle('river-hop-near',Boolean(riverHop&&(riverHop.active||riverHop.near())));
 if(riverHop?.active)$('ride-status').hidden=true;
 const phase=riverHop?.phase||'preparing';if(sceneHost.dataset.riverHop!==phase)sceneHost.dataset.riverHop=phase;
}
function renderWorld(restoringRide=false,savedSun=null){
  syncNightKit();
  flight?.update(guidedRide,reduced||!running||inPortfolio||riverHop?.active||cloudTransition.snapshot.active,gardenLighting?.progress??0);
  if(guidedRide)routeProgress();
  updateBellEcho();syncRiverHopUI();if(renderer.domElement.parentElement!==sceneHost)sceneHost.append(renderer.domElement);gardenLighting?.update(0,{paused:true,reduced,focus});followSky?.update({camera,focus,time,active:ridingView==='follow',reduced,lighter:!renderSettings.ambientMotion,night:gardenLighting?.progress??0});garden?.update({time,reduced,rider:state,lighter:!renderSettings.ambientMotion,camera,sun,night:gardenLighting?.progress??0});companions?.update({time,reduced,night:gardenLighting?.progress??0,lighter:!renderSettings.ambientMotion,camera,player:state,active:!restoringRide&&running&&!hasOverlay()&&!inPortfolio&&!cloudTransition.snapshot.active});
  if(savedSun)redrawParkedGarden(savedSun);
  else renderer.render(scene,camera);
  drawnGardenFrame=running&&!sceneHost.hasAttribute('data-flight')?renderer.info.render.frame:-1;
  if(paperSky){
    const gl=renderer.getContext();
    if(pendingDraw)gl.deleteSync(pendingDraw);
    pendingDraw=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  }
  renderCloudEntry();}
function renderBackdrop(){if(aboutExperience?.isOpen){aboutExperience.update(0);return;}if(oakLab?.isOpen){oakLab.update(0);return;}if(personalRooms?.isOpen){personalRooms.update(0);return;}if(worksExperience?.isOpen){worksExperience.update(0);return;}if(!running&&!inPortfolio&&!enteredGarden&&!$('welcome').hidden&&woodyWelcome)renderWelcome();else renderWorld();}
const canvasSize=new THREE.Vector2();
let sampleBuffer=false;
function applyRenderQuality(sampleOnly=false){
  renderSettings=renderQuality.settings(innerWidth,innerHeight,devicePixelRatio);
  document.documentElement.dataset.graphics=renderSettings.level;
  if(!renderer)return;
  // Both setSize and setPixelRatio allocate the full drawing buffer. Avoid
  // resetting the WebGL canvas twice, especially on a high-DPI tablet.
  // A clipped viewport still leaves a full multisampled canvas to resolve
  // and composite for every driver sample, underneath the visible portrait.
  // Use the sample's actual backing size only during the hidden desktop pass.
  sampleBuffer=sampleOnly;
  const w=sampleOnly?128:innerWidth,h=sampleOnly?96:innerHeight;
  const dpr=sampleOnly?1:renderSettings.pixelRatio;
  renderer.getSize(canvasSize);
  if(canvasSize.x!==w||canvasSize.y!==h||renderer.getPixelRatio()!==dpr){
    stillPortrait=false;
    renderer.setDrawingBufferSize(w,h,dpr);
    renderer.domElement.style.width=innerWidth+'px';
    renderer.domElement.style.height=innerHeight+'px';
  }
  applyShadowQuality();
}
function applyShadowQuality(){
  const shadowSize=paperSky?Math.min(1024,renderSettings.shadowSize):renderSettings.shadowSize;
  if(sun&&sun.shadow.mapSize.x!==shadowSize){
    sun.shadow.map?.dispose();sun.shadow.map=null;
    sun.shadow.mapPass?.dispose();sun.shadow.mapPass=null;
    sun.shadow.radius*=shadowSize/sun.shadow.mapSize.x;
    sun.shadow.mapSize.setScalar(shadowSize);sun.shadow.needsUpdate=true;
  }
}
function resize(repaint=true,sampleOnly=false){if(!renderer||inPortfolio)return;readingBackdropDrawn=false;const w=innerWidth,h=innerHeight;applyRenderQuality(sampleOnly);if(aboutExperience?.isOpen){aboutExperience.resize();return;}if(oakLab?.isOpen){oakLab.resize();return;}if(worksExperience?.isOpen){worksExperience.resize();return;}if(personalRooms?.isOpen){personalRooms.resize();return;}cameraHeight=Math.max(24,16*h/w);updateProjection();if(ready&&repaint!==false)renderBackdrop();}
function showWorldFailure(message){
  $('departing-loading-cloud')?.remove();
  departureControlsPending=false;tour?.update({riding:false,overlay:true});
  mainLoop.stop();window.__playStartup?.finish('failed');
  for(const owner of [aboutExperience,oakLab,worksExperience,personalRooms]){
    try{owner?.close({immediate:true,notify:false});}
    catch(error){console.warn('A destination could not finish closing after the 3D view stopped.',error);}
  }
  if([...Object.values(PERSONAL_ROUTES),'#works-room'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search);
  cancelWelcomeDeparture();dismissWelcomeGuide();
  
  readingBackdropDrawn=false;
  ready=false;clearInput();syncRideUI();$('start').disabled=true;
  $('route-hint').hidden=true;$('failure').querySelector('h1').textContent=startupComplete?'The garden paused':'The garden couldn’t start';
  $('loading-state').setAttribute('aria-busy','false');$('loading-status').textContent='The world needs another try.';
  $('failure-message').textContent=message;$('failure').hidden=false;$('welcome').hidden=true;
  syncRideUI();
  
  if(!inPortfolio&&!hasOverlay())$('failure-retry').focus({preventScroll:true});
}
function placeRider(){
  const half=RIDER_HALF_WHEELBASE;
  const front=riderGroundHeight(state.x-Math.sin(state.heading)*half,state.z-Math.cos(state.heading)*half);
  const rear=riderGroundHeight(state.x+Math.sin(state.heading)*half,state.z+Math.cos(state.heading)*half);
  rider.group.position.set(state.x,(front+rear)/2+(recoveryHop?.lift||0),state.z);
  rider.group.rotation.set(Math.atan2(front-rear,half*2),state.heading,0,'YXZ');
}
async function initialize(){
  try{
  if(document.body.dataset.startupState==='failed'){$('play-boot')?.rideTransfer?.cancel();return;}
  const saved=comparing?{...store.get(),...newState(),mapVersion:MAP_VERSION,gardenNight:true,
    riverDaylight:false,ridingView:'follow',preferredRidingView:'follow',tourVoice:false}:store.get();
  enteredGarden=comparing||(!welcomeLayoutReview&&hasEnteredGarden(saved,{mapVersion:MAP_VERSION,spawn:newState()}));
  document.body.dataset.gardenEntry=enteredGarden?'resume':'preparing';
  if(enteredGarden){
    $('welcome').removeAttribute('aria-labelledby');$('welcome').setAttribute('aria-label','Returning to your ride');
  }
  bicycleLightPreference=saved?.bicycleLight===true;
  pokemonSoundPreference=typeof saved?.pokemonSounds==='boolean'?saved.pokemonSounds:null;
  rideSoundPreference=typeof saved?.rideSounds==='boolean'?saved.rideSounds:null;
  welcomeAudioPreference=typeof saved?.tourVoice==='boolean'?saved.tourVoice:true;
  setTourEnabled(welcomeAudioPreference,{announce:false});
  if(saved){renderQuality.setLighter(saved.lighterGraphics===true);readerScroll=Number.isFinite(saved.readerScroll)?Math.max(0,saved.readerScroll):0;reducedOverride=typeof saved.reducedOverride==='boolean'?saved.reducedOverride:null;reduced=reducedOverride??motionPreference.matches;placeUI.restoreScrolls(saved.placeScrolls);projectUI.restoreProgress(saved.projectProgress);}
  document.documentElement.classList.toggle('reduce-motion',reduced);
  const initialHash=location.hash;
  const inside=[...Object.values(PERSONAL_ROUTES),'#works-room','#memory-pavilion','#music-corner','#making-of'].includes(initialHash);
  if(inside)void loadRooms();
  if(location.hash.startsWith('#project-'))projectUI.open(location.hash.slice(9));
  
    const touchTablet=window.portfolioTouchGarden===true;
    if(touchTablet)performance.mark('garden-tablet-path');
    let gardenJob,sceneryProgress,portraitFrame,stagedMaps,lateCompanions,sceneryReady=false;
    // On touch WebKit, yield to outstanding input and decode tasks without
    // making every stage wait for a fresh frame or a throttled background timer.
    const waitForPaint=()=>new Promise(resolve=>{
      const timer=setTimeout(resolve,120);
      requestAnimationFrame(()=>{clearTimeout(timer);setTimeout(resolve,0)});
    });
    const duringGuide=()=>window.frameElement?.gardenSlowDraw && ticketWelcomeActive() &&
      !window.frameElement.ownerDocument.querySelector('#garden-welcome iframe')?.gardenBridge?.leaving;
    const yieldStage=touchTablet && typeof MessageChannel==='function' ? ()=>new Promise(resolve=>{
      const {port1,port2}=new MessageChannel();
      port1.onmessage=()=>{port1.close();port2.close();resolve();};
      port2.postMessage(null);
    }) : ()=>duringGuide()?waitForPaint():new Promise(resolve=>setTimeout(resolve,0));
    // Boot has already acquired the WebGL context on eligible tablets.
    // Begin adoption without a timer even when the decoder task hasn't
    // prepared the wrapper yet. Keep the later input and recovery yields.
    const graphics=$('play-boot')?.playContext;
    let adoptNow=touchTablet && graphics && !graphics.isContextLost();
    let viewStarted;
    await runLoadingStages([
      {id:'view',label:'Preparing the 3D view…',timeoutMs:10000,run(){
        const owner=$('play-boot');
        const context=owner?.playContext;
        const warmed=owner?.preparedRenderer;
        stagedMaps=owner?.stagedMaps;
        if(owner)delete owner.stagedMaps;
        owner?.releasePreparedRenderer?.(false);
        if(touchTablet){viewStarted=performance.now();performance.mark('garden-renderer-start');}
        if(owner){
          clearTimeout(owner.contextTask);
          delete owner.contextTask;delete owner.playContext;
        }
        if(warmed && context && warmed.getContext()===context && !context.isContextLost()){
          renderer=warmed;
          performance.mark('garden-renderer-reused');
        }else{
          warmed?.dispose();
          renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',...(context&&!context.isContextLost()?{context,canvas:context.canvas}:{})});
        }
        // Avoid serial GPU readbacks after linking each material in the release path.
        renderer.debug.checkShaderErrors=profileRequested;
        renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;sceneHost.append(renderer.domElement);
        // Tablet shader compilation and texture uploads need a context,
        // not a full-screen multisample buffer. The mandatory resize right
        // before the portrait sets the final size, including any rotation.
        // A staged ride is resized at the real camera placement below.
        // Avoid a full-size allocation in the middle of a spoken frame.
        if(!touchTablet&&!duringGuide())applyRenderQuality();
        renderer.setClearColor('#ffffff',1);
        if(!touchTablet)cloudVolume=createCloudVolume();
        renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();finalSamplePending=false;stillPortrait=false;parkedSun=null;drawnGardenFrame=-1;pendingDraw=null;portraitFence=null;bindingFence=null;linkedSerially=false;pendingBindings.clear();if(!startupComplete){failed=true;startupController.abort();}showWorldFailure('The 3D view was interrupted. Retry the world, or keep reading the projects.');});
        renderer.domElement.addEventListener('webglcontextrestored',()=>{
          if(!startupComplete||failed)return;
          ready=true;window.__playStartup?.finish('ready');if(!inPortfolio)mainLoop.start();$('failure').hidden=true;$('start').disabled=false;if(!running){if(enteredGarden)start({skipWelcome:true,resuming:true});else $('welcome').hidden=false;}
          $('loading-status').textContent='Ready to ride.';
          syncRideUI();notify('The view is back. Continue when you are ready.');
          if(!inPortfolio&&!hasOverlay())(running?sceneHost:$('start')).focus({preventScroll:true});
        });
        scene=new THREE.Scene();scene.background=new THREE.Color(GARDEN_PALETTE.outer);scene.fog=new THREE.Fog(GARDEN_PALETTE.outer,WORLD_FOG_NEAR,WORLD_FOG_FAR);
        camera=overviewCamera=new THREE.OrthographicCamera(-15,15,10,-10,WORLD_CAMERA_NEAR,WORLD_CAMERA_FAR);
        hemisphere=new THREE.HemisphereLight('#fff6df','#a5b390',1.8);scene.add(hemisphere);
        sun=new THREE.DirectionalLight('#fff1d5',2.5);sun.position.set(-12,25,14);sun.castShadow=true;sun.shadow.mapSize.setScalar(renderSettings.shadowSize);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:80});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;sun.shadow.radius=4;scene.add(sun,sun.target);
      }},
      {id:'world',label:'Preparing Woody and the bicycle…',async run(report){
        // Start decoding the transferred rider before building the garden.
        // If its bytes are ready, the browser can decode its images while
        // we construct geometry. A slower connection can keep downloading.
        const signal=startupController.signal;
        const characterJob=loadWoodyCharacter({signal,onProgress:report,requestRetry:window.__playStartup?.requestRetry});
        let adopted=false,portraitMaps,entranceBuffer;
        characterJob.then(asset=>{
          if(signal.aborted)disposeCharacterAsset(asset);
          else if(!adopted)signal.addEventListener('abort',()=>{
            if(!adopted)disposeCharacterAsset(asset);
          },{once:true});
        },()=>{}); // The normal await below still reports loading failures.
        // Start the portrait programs at the first decode opportunity.
        // Only clones go into the portrait. The rig stays with the ride.
        const portraitJob=characterJob.then(asset=>{
          signal.throwIfAborted();
          if(enteredGarden||ticketWelcomeActive())return asset;
          woodyWelcome=createWoodyWelcome(THREE,asset,()=>{
            // World assembly can finish before the character decoder. takeLandmarks()
            // removes the hint, so retain the shared bytes until the portrait has read them.
            const entry=readEntranceMesh(entranceBuffer ?? $('play-boot')?.entranceBytes?.());
            entranceBuffer=undefined;
            if(entry)performance.mark('garden-reused-entrance');
            return entry;
          });
          if(!enteredGarden&&!inPortfolio){
            woodyWelcome.resize(420,580,{framing:'entrance'});
            const portraitStart=performance.now();
            performance.mark('garden-portrait-compile');
            const portraitMaterials=renderer.compile(woodyWelcome.scene,woodyWelcome.camera);
            const gl=renderer.getContext();
            gl.flush();
            performance.mark('garden-programs-submitted');
            // Let the driver work on the programs while the trail is being
            // built. Submitting texture copies immediately after compilation
            // can serialize both operations on WebKit.
            const maps=new Set();
            for(const material of portraitMaterials){
              if(material.map)maps.add(material.map);
              if(material.normalMap)maps.add(material.normalMap);
            }
            // A failed warm-up, replaced renderer, changed texture or slow
            // download retains the standard path, including WebGL recovery.
            let stagedMs=0;
            if(stagedMaps?.renderer===renderer){
              const count=maps.size;
              for(const texture of maps)if(stagedMaps.versions.get(texture)===texture.version)maps.delete(texture);
              if(maps.size<count){
                performance.mark('garden-maps-reused',{detail:count-maps.size});
                stagedMs=stagedMaps.elapsed;
              }
            }
            stagedMaps=null;
            // A still opening has no moving crossfade. Keep its uploads
            // ahead of the world build, leaving more time for the driver
            // to finish before the very first visible frame.
            if(touchTablet&&!reduced)portraitMaps=maps;
            else{
              performance.mark('garden-uploads-start');
              for(const texture of maps)renderer.initTexture(texture);
              if(maps.size)gl.flush();
              performance.mark('garden-uploads-end');
            }
            performance.mark('garden-portrait-submitted');
            firstPaintMs=stagedMs+performance.now()-portraitStart;
          }
          return asset;
        });
        // The stage awaits the job below, including any compilation error.
        portraitJob.catch(()=>{});
        // On tablet the portrait job is already queued. Assemble the scene
        // while the driver and image decoder work, without a second round
        // trip through WebKit's task queue. The asset await still yields.
        if(!touchTablet)await yieldStage();
        signal.throwIfAborted();
        aboutExperience?.dispose();aboutExperience=null;personalRooms?.dispose();personalRooms=null;worksExperience?.dispose();worksExperience=null;oakLab?.dispose();oakLab=null;
        bicycleLight?.dispose();rider?.bell?.dispose();
        visitorBoard?.dispose();visitorUI?.dispose();document.querySelectorAll('[data-visitor-feedback]').forEach(button=>button.remove());
        // Consume a fully decoded snapshot only if it is already here. This
        // optional optimization cannot hold up riding, recovery or a deep link.
        const owner=$('play-boot');
        let model=owner?.takeLandmarks?.();
        const planting=model;
        if(!ticketWelcomeActive()&&!enteredGarden&&!woodyWelcome)entranceBuffer=model;
        const landmarkFactory=(target,colors)=>{
          if(model){
            try{
              const places=createBakedLandmarks(target,colors,model);
              performance.mark('garden-reused-buildings');
              return places;
            }catch{ /* Keep the exact procedural model as the recovery path. */ }
            finally{model=null;}
          }
          performance.mark('garden-built-on-device');
          return createLandmarks(target,colors);
        };
        world=createWorld(scene,{fallbackCrossing:false,landmarkFactory});
        if(duringGuide()){await waitForPaint();signal.throwIfAborted();}
        visitorUI=createVisitorBoardUI({
          onOpen:pauseForVisitorBoard,onClose:restoreRideUI,onChange(reviews){visitorBoard?.setReviews(reviews);},
          onOffer(){reviewProgress.record('offered');tour?.emit('feedback-invited');},
          onDismissInvitation(){reviewProgress.record('dismissed');},onSubmitted(){reviewProgress.record('submitted');}
        });
        visitorBoard=null;
        // The visitor sign has no place in the portrait. Keep the collider
        // from frame one. Resume and direct arrivals need the board at once.
        if(enteredGarden||inside)visitorBoard=createVisitorBoard(scene,{onOpen:openVisitorBoard});
        world.colliders.push({...VISITOR_BOARD_LOCATION.pole,radius:.65,height:9.4});const feedbackLink=document.createElement('button');feedbackLink.type='button';feedbackLink.dataset.visitorFeedback='';feedbackLink.textContent='Leave ride feedback';feedbackLink.addEventListener('click',openVisitorBoard);$('guide-page-places').querySelector('.help-actions').append(feedbackLink);
        const quickFeedback=feedbackLink.cloneNode(true);quickFeedback.addEventListener('click',openVisitorBoard);$('quick-tips').append(quickFeedback);
        trailheadGuide=createTrailheadGuide(scene);world.colliders.push(...trailheadGuide.colliders);rider=createRider(THREE);
        gardenLighting=createGardenLighting({scene,sun,hemisphere,world});gardenLighting.setNight(saved?.gardenNight===true,{immediate:true});gardenLighting.setAutomatic((saved?.riverDaylight ?? true));
        if(duringGuide()){await waitForPaint();signal.throwIfAborted();}
        bicycleLight=createBicycleHeadlight(rider.group,{enabled:bicycleLightPreference});
        bicycleLight.update(0,{night:gardenLighting.progress,reduced});syncBicycleLight();
        followSky=createFollowSky(scene);
        // Decode and instance scenery during the larger rider request. Keep one
        // progress message at a time and transfer ownership on the assets stage.
        gardenJob=loadGarden(scene,world,{planting,signal,onProgress:detail=>sceneryProgress?.(detail),requestRetry:window.__playStartup?.requestRetry});
        gardenJob.then(candidate=>{
          sceneryReady=true;
          if(signal.aborted)candidate.dispose();
          else signal.addEventListener('abort',()=>{if(garden!==candidate)candidate.dispose();},{once:true});
        },()=>{}); // The assets stage below handles the error and retry UI.
        const loadedCharacter=await portraitJob;
        stagedMaps=null;
        signal.throwIfAborted();
        if(portraitMaps){
          const uploadStart=performance.now();
          performance.mark('garden-uploads-start');
          for(const texture of portraitMaps)renderer.initTexture(texture);
          if(portraitMaps.size)renderer.getContext().flush();
          portraitMaps.clear();
          firstPaintMs+=performance.now()-uploadStart;
          performance.mark('garden-uploads-end');
        }
        adopted=true;
        if(abandoned){disposeCharacterAsset(loadedCharacter);throw new DOMException('World loading cancelled','AbortError');}
        characterAsset=loadedCharacter;
        rider.attachCharacter(characterAsset);
        scene.add(rider.group);contactMarker=createContactMarker(scene,'#29433e');
        landmarkFramer=createLandmarkFramer(world.landmarks.roots,cameraOffset,{localMinHeights:{projects:18}});
        if(saved?.mapVersion===MAP_VERSION&&Number.isFinite(saved.heading)&&positionIsClear(saved,world.colliders,supportsDeck))Object.assign(state,{x:saved.x,z:saved.z,heading:saved.heading});
        rideFeedback.reset(state);focus.set(state.x-5,0,state.z+1);placeRider();
        // Use only measured CPU/driver time. A slow connection must never
        // reduce quality. If setup alone already exceeds the usual first
        // paint budget, avoid allocating a second, short-lived full buffer.
        if(touchTablet){
          if(renderQuality.observeFirstPaint(firstPaintMs))performance.mark('garden-early-balanced');
          performance.mark('garden-buffer-start');
        }
        // Keep camera aspect and framing tied to the real viewport.
        resize(true,!touchTablet && !inside && duringGuide());window.addEventListener('resize',resize);
        if(touchTablet)performance.mark('garden-buffer-sized');
        camera.position.copy(focus).add(cameraOffset);camera.lookAt(focus);scene.updateMatrixWorld(true); // First paint follows final placement below.
        // Let the GPU link the portrait while the CPU builds the trail.
        // Draw after placement and resize, with the real asset gate below.
        if(touchTablet && woodyWelcome && !inside && !enteredGarden && !running &&
           !inPortfolio && !document.hidden && !$('welcome').hidden &&
           location.hash===initialHash && !cloudTransition.snapshot.active){
          signal.throwIfAborted();
          const gl=renderer.getContext();
          if(!gl.isContextLost()){
            const start=performance.now();
            renderWelcome(0);
            gl.flush();
            const box=$('welcome-portrait').getBoundingClientRect();
            if(portraitWidth>0 && portraitHeight>0)
              portraitFrame={x:box.left,y:box.top,w:box.width,h:box.height,
                width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
                frame:renderer.info.render.frame,ratio:renderer.getPixelRatio()};
            firstPaintMs+=performance.now()-start;
            performance.mark('garden-portrait-drawn');
          }
        }
      }},
      {id:'assets',label:'Preparing the garden…',async run(report){
        sceneryProgress=report;
        garden=await gardenJob;
        startupController.signal.throwIfAborted();
        riverHop=createFullGardenHop({scene,world,garden,rider,state,notify,onFinish(){if(!riverHop.manual){keys.clear();physicalKeys.clear();}rideFeedback.reset(state);contactMarker.reset();world.setRoute(null);save();tourJumped=Boolean(riverHop.pose?.done);sceneHost.dataset.riverHopResult=tourJumped?'landed':'cancelled';if(tourJumped){rideObjectives?.landed();sceneHost.dataset.riverHopLandedAt=String(performance.now());}}});
        startupController.signal.throwIfAborted();
        if(duringGuide()){await waitForPaint();startupController.signal.throwIfAborted();}
        rideObjectives=createRideObjectives(scene,trailheadGuide);
        followView=createFollowCamera(garden.nature.placements);
        cameraObstacles=createCameraObstacles(world,[trailheadGuide.root]);setRidingView(saved?.preferredRidingView??saved?.ridingView,{persist:false});
        // These optional controllers first run in the garden. Start the
        // import after the core scene is assembled, without making the
        // welcome depend on an additional download or an abandoned visit.
        const ownerScene=scene,ownerGarden=garden,signal=startupController.signal;
        function prepareCompanions(){
          if(signal.aborted||abandoned||failed||ownerScene!==scene||ownerGarden!==garden||companions)return;
          void import('./pokemon-world.js').then(({createPokemonWorld})=>{
          if(signal.aborted||abandoned||failed||scene!==ownerScene||garden!==ownerGarden||companions)return;
          companions=createPokemonWorld({scene,obstacles:world.colliders,trees:garden.nature.placements,
            onLoadTiming:profileRequested?recordCompanionLoad:undefined});
          performance.mark('garden-companions-ready');
          }).catch(error=>{if(!signal.aborted)console.warn('Optional garden companions unavailable:',error);});
        }
        // The opening card contains no companions. Keep the optional module
        // off its first paint, but retain immediate setup for direct arrivals.
        if((touchTablet||window.frameElement?.gardenSlowDraw)&&!enteredGarden&&!inside)lateCompanions=prepareCompanions;
        else prepareCompanions();
        if(!positionIsClear(state,world.colliders,supportsDeck)){Object.assign(state,newState());focus.set(state.x-5,0,state.z+1);placeRider();}
        startupController.signal.throwIfAborted();
        void world.studioDisplays.ready.catch(error=>console.warn('Optional displays unavailable:',error));
        if(renderer.getContext().isContextLost())throw new Error('The 3D context was lost during preparation');
        if(ticketWelcomeActive()&&!inside&&!enteredGarden&&!running&&!inPortfolio){
          // The shell owns the portrait and will ask for the ride only once
          // the clouds meet. Leave the shader warmup and real asset gate intact.
          // The guide already timed a real GPU fence. Start slow desktops
          // at the existing slow-driver shadow size before the first draw,
          // avoiding a throwaway shadow pass. Keep all ambient animation.
          paperSky=!renderSettings.ambientMotion||(touchTablet&&reduced)||
            (!touchTablet&&window.frameElement?.gardenSlowDraw===true);
          if(!touchTablet && window.frameElement?.gardenSlowDraw){
            // As in the portrait, a neutral texel lets plain UV-mapped
            // rider parts use the already-needed textured skin shader.
            let white;
            rider.group.traverse(part=>{
              const mat=part.material;
              if(!part.isSkinnedMesh || !part.geometry?.attributes.uv ||
                 !mat?.isMeshStandardMaterial || mat.map || mat.transparent ||
                 mat.alphaTest || mat.alphaHash || mat.vertexColors || mat.normalMap)return;
              if(!white){
                white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
                white.needsUpdate=true;
              }
              mat.map=white;
              mat.needsUpdate=true;
            });
            scene.traverse(node=>{
              if(node.isMesh && node.castShadow && !node.customDepthMaterial &&
                 node.onBeforeShadow===THREE.Object3D.prototype.onBeforeShadow)
                node.onBeforeShadow=opaqueShadow;
            });
          }
          performance.mark('garden-hosted-intro');
          return;
        }
        const firstPaint=performance.now();
        // A resize, route change or intervening draw invalidates the first
        // render. Keep the real readiness gate after all scenery and controls.
        const gl=renderer.getContext(),rect=portraitFrame && $('welcome-portrait').getBoundingClientRect();
        if(!portraitFrame || enteredGarden || inPortfolio || running || $('welcome').hidden ||
           document.hidden || cloudTransition.snapshot.active || location.hash!==initialHash ||
           renderer.domElement.parentElement!==$('welcome-portrait') ||
           gl.drawingBufferWidth!==portraitFrame.width || gl.drawingBufferHeight!==portraitFrame.height ||
           portraitFrame.ratio!==renderer.getPixelRatio() || portraitFrame.frame!==renderer.info.render.frame ||
           rect.left!==portraitFrame.x || rect.top!==portraitFrame.y ||
           rect.width!==portraitFrame.w || rect.height!==portraitFrame.h)renderBackdrop();
        // Include the work moved into portrait setup when selecting the
        // existing shadow budget. Exclude time spent fetching the garden.
        firstPaintMs+=performance.now()-firstPaint;
        paperSky=firstPaintMs>120||!renderSettings.ambientMotion||(touchTablet&&reduced);
        $('welcome-handoff').classList.toggle('paper-sky',paperSky);
      }}
    ],{
      signal:startupController.signal,onTimeout:()=>startupController.abort(),
      onStage(id,state,label){
        performance.mark('garden-'+id+'-'+state);
        if(state==='working')window.__playStartup?.progress(label);
      },
      onProgress(id,detail){
        const woody=id==='world';
        const message=detail.retrying?'Reconnecting to the garden…'
          :woody?(detail.decoding?'Woody’s getting ready…':'Woody’s getting his bike ready…')
          :(detail.decoding?'Putting the finishing touches on the garden…':'Getting the trail ready…');
        window.__playStartup?.progress(message);
      },
      // Yield a paint opportunity between real tasks, without an artificial delay.
      yieldControl(){
        if(adoptNow){adoptNow=false;return;}
        if(touchTablet && viewStarted && !gardenJob && performance.now()-viewStarted<8)return;
        // A completed scene and a submitted portrait need only the final
        // validation and control bindings. Avoid queuing another WebKit task
        // behind noncritical fonts. The assets stage still awaits the garden.
        if(touchTablet && sceneryReady && portraitFrame && !startupController.signal.aborted && !document.hidden && !navigator.scheduling?.isInputPending?.()){
          performance.mark('garden-ready-in-turn');
          return;
        }
        return yieldStage();
      },
    });
    // Carry the painted cloud across the handoff without obscuring the card or
    // the first garden frame on browsers that composite WebGL on a later tick.
    let departingCloud;
    if(!reduced&&!document.hidden&&!$('loading-state').hasAttribute('data-covered')&&typeof Element.prototype.animate==='function'){
      const clouds=$('loading-state').querySelector('.loading-clouds');
      const rect=clouds.getBoundingClientRect();
      if(rect.width&&rect.height){
        departingCloud=clouds.cloneNode(true);departingCloud.id='departing-loading-cloud';
        Object.assign(departingCloud.style,{position:'fixed',zIndex:'9',margin:'0',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
        document.body.append(departingCloud);
      }
    }
    startupComplete=true;ready=true;$('failure').hidden=true;if(!running)$('welcome').hidden=false;$('start').disabled=false;$('start').textContent='Let’s start';
    window.__playStartup?.finish('ready');
    if(!enteredGarden){
      document.body.dataset.gardenEntry='welcome';
      $('welcome').removeAttribute('aria-label');
      $('welcome').setAttribute('aria-labelledby','welcome-title');
    }
    $('loading-state').setAttribute('aria-busy','false');$('loading-state').dataset.ready='true';
    $('loading-status').textContent='Ready to ride.';
    if(enteredGarden&&!running&&!inPortfolio)start({skipWelcome:true,resuming:true});
    syncRideUI();
    // A mode change during loading cancels a stale immersive deep link.
    if(location.hash===initialHash&&!inPortfolio){const personal=Object.keys(PERSONAL_ROUTES).find(kind=>PERSONAL_ROUTES[kind]===initialHash||(kind==='work'&&initialHash==='#memory-pavilion')||(kind==='music'&&['#music-corner','#making-of'].includes(initialHash)));if(personal)openLandmark(personal);else if(initialHash==='#works-room')openWorks();}
    // Starting the garden shader batch on the first animation
    // frame can hold the final crossfade under heavy driver load.
    // Let the existing paper handoff finish, then send optional jobs
    // in separate tasks. Input and explicit room requests never wait.
    function afterOpeningPaint(job){
      const embed=window.frameElement;
      function check(){
        if(!ready||failed||abandoned)return;
        if(embed?.inert||embed?.ownerDocument.getElementById('portfolio-loading')||
           embed?.ownerDocument.getElementById('portfolio-handoff')){
          requestAnimationFrame(check);return;
        }
        if(touchTablet && !ticketWelcomeActive() && !welcomePainted && paperSky && !enteredGarden && !inPortfolio && !running && !inside){
          requestAnimationFrame(check);return;
        }
        if('requestIdleCallback' in window)window.requestIdleCallback(job,{timeout:850});
        else setTimeout(job,0);
      }
      requestAnimationFrame(check);
    }
    if(lateCompanions)afterOpeningPaint(lateCompanions);
    if(!visitorBoard)afterOpeningPaint(()=>{
      if(!visitorBoard&&ready&&!abandoned&&!failed)visitorBoard=createVisitorBoard(scene,{onOpen:openVisitorBoard});
    });
    // Preload code after the opening frame, creating each room only on entry.
    // A saved-data connection waits for explicit interest instead.
    if(touchTablet&&!inside&&!navigator.connection?.saveData){
      const hintRooms=()=>{
        const prime=()=>{if(ready&&!inPortfolio&&!abandoned&&!failed)void loadRooms();};
        if(window.requestIdleCallback)window.requestIdleCallback(prime);
        else requestAnimationFrame(()=>setTimeout(prime,0));
      };
      $('ride-guide')?.addEventListener('click',hintRooms,{once:true,passive:true,signal:startupController.signal});
    }
    if(!inside&&!touchTablet&&!navigator.connection?.saveData){
      const warmRooms=()=>{if(!abandoned&&!failed&&!inPortfolio&&ready)void loadRooms();};
      // Rooms are never needed behind the introduction. On ride intent
      // the map can request them immediately, even before the idle callback.
      if(ticketWelcomeActive()){
        $('ride-guide')?.addEventListener('pointerenter',warmRooms,{once:true,signal:startupController.signal});
        $('ride-guide')?.addEventListener('focus',warmRooms,{once:true,signal:startupController.signal});
      }else afterOpeningPaint(warmRooms);
    }
    // Link after a paint opportunity when the visible portrait is busy.
    // The ride gesture always starts normally, even if the hint is skipped.
    const schedulePrograms=duringGuide()?job=>waitForPaint().then(job)
      :!touchTablet&&ticketWelcomeActive()?queueMicrotask:afterOpeningPaint;
    schedulePrograms(async()=>{
      // Start linking only the shaders in view while the portrait is on
      // screen. The warmup pass only submits shader work to the driver.
      if(ready&&!running&&!enteredGarden&&welcomeFlow.snapshot.phase==='welcome'&&!document.hidden&&!failed&&!inPortfolio&&!abandoned&&!hasOverlay()){
          try{
            camera.updateMatrixWorld();
            scene.updateMatrixWorld();
            const view=new THREE.Frustum().setFromProjectionMatrix(
              new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
              camera.coordinateSystem,camera.reversedDepth);
            // The opening butterfly flock uses a single extra program. Make it
            // part of this batch instead of compiling after the clouds clear.
            if(!reduced){
              meadow??=createMeadowButterflies(scene,meadowStyle);
              meadow.update(state,0);
            }
            const visible=new THREE.Group(),candidates=[];
            // compile() traverses descendants recursively, including invisible
            // children. Use a shallow view for non-leaves. The real scene and
            // all parent links are untouched. Only visible meshes are submitted.
            function warm(node){
              candidates.push(node);
              const view=node.children.length?Object.create(node):node;
              if(view!==node)view.children=[];
              visible.children.push(view);
            }
            scene.traverseVisible(node=>{
              if(!(node.isMesh||node.isLine||node.isPoints||node.isSprite)||
                  !node.layers.test(camera.layers)||node.material?.visible===false)return;
              if(node.frustumCulled && !(node.isSprite?view.intersectsSprite(node):view.intersectsObject(node)))return;
              warm(node);
            });
            // The guide marker and follow camera clouds stay hidden during the
            // greeting and turn on at the first pedal. Include their programs
            // here so the first control input doesn't have to compile them.
            for(const node of scene.children){
              if(node.isSprite && node.userData.gardenGuide && !node.visible){
                // Compile the marker without queuing a draw of an invisible sprite.
                if(duringGuide())visible.children.push(node);
                else warm(node);
              }
            }
            if(ridingView==='follow' && followSky && !followSky.root.visible){
              visible.children.push(followSky.root);
              if(duringGuide())for(const cloud of followSky.root.children){
                if(cloud.visible && cloud.isInstancedMesh && !cloud.children.length)candidates.push(cloud);
              }
            }
            // compile() scans its target for lights on every call. Give
            // these short lived batches just the same visible lights, fog
            // and environment. Pushing references does not reparent nodes.
            let lighting=scene;
            if(duringGuide() && !scene.overrideMaterial){
              lighting=new THREE.Scene();
              lighting.fog=scene.fog;
              lighting.environment=scene.environment;
              lighting.background=scene.background;
              scene.traverseVisible(node=>{if(node.isLight)lighting.children.push(node);});
            }
            // Three draws shadows before updating the scene's light counts.
            // Seed the real scene once, so its first depth pass uses the same
            // program keys as the isolated samples. No geometry is submitted.
            if(lighting!==scene)renderer.compile(new THREE.Group(),camera,scene);
            function link(group){
              const materials=renderer.compile(group,camera,lighting);
              for(const material of materials){
                const program=renderer.properties.get(material).currentProgram;
                if(program)pendingBindings.add(program);
                queueRideMaps(material);
              }
            }
            if(duringGuide()){
              // Bound actual program creation per slice. Many garden meshes
              // share one shader, whereas a single rider can use several.
              const batch=new THREE.Group();
              while(visible.children.length){
                if(!ready||running||enteredGarden||abandoned||failed||inPortfolio||
                   document.hidden||!ticketWelcomeActive()||hasOverlay())return;
                if(!duringGuide()){link(visible);renderer.getContext().flush();break;}
                const n=pendingBindings.size;
                do{
                  batch.children=visible.children.splice(0,4);
                  link(batch);
                }while(visible.children.length && pendingBindings.size<n+4);
                renderer.getContext().flush();
                if(visible.children.length)await waitForPaint();
              }
            }else{link(visible);renderer.getContext().flush();}
            stageBindings();
            // Resolve linked uniforms only in idle slices between spoken
            // frames. A busy GPU never has to answer a synchronous link query.
            if(duringGuide() && renderer.extensions.has('KHR_parallel_shader_compile') &&
               typeof requestIdleCallback==='function'){
              function reflect(deadline){
                if(!pendingBindings.size||running||failed||abandoned||!duringGuide()||document.hidden)return;
                if(deadline.timeRemaining()>8 && !navigator.scheduling?.isInputPending?.())prepareLinkedBindings();
                if(pendingBindings.size)setTimeout(()=>requestIdleCallback(reflect),110);
              }
              requestIdleCallback(reflect);
            }
            // If the visitor has already left the guide, use the cloud
            // cover to upload any maps that were still waiting.
            if(!tabletEntry && window.frameElement?.gardenSlowDraw && ticketWelcomeActive() &&
               window.frameElement.ownerDocument.querySelector('#garden-welcome iframe')?.gardenBridge?.leaving){
              const until=performance.now()+40;
              while(entranceMaps.size && performance.now()<until){
                const count=entranceMaps.size;
                prepareRideMaps();
                if(entranceMaps.size>=count)break;
              }
            }
            if(!touchTablet&&ticketWelcomeActive())primeTicketView(candidates,lighting);
            if(tabletEntry)performance.mark('garden-programs-warmed');
          }catch(error){console.warn('Optional scene warmup unavailable',error);}
      }
    });
    mainLoop.start();
    if(departingCloud){
      const fade=departingCloud.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-8px)'}],{duration:320,easing:'ease-out',fill:'forwards'});
      fade.finished.then(()=>departingCloud.remove(),()=>departingCloud.remove());
    }
    greetAtEntry();
  }catch(error){if(abandoned)return;failed=true;startupController.abort();companions?.dispose();console.error('World could not initialize',error);showWorldFailure(error.message.includes('WebGL')?'The browser lost access to 3D graphics. You can still browse the projects or try the ride again.':'The ride couldn’t finish preparing. You can open the projects now or try the ride again.');}
}
function frame(now){
  if(abandoned||inPortfolio)return;
  drawnGardenFrame=-1;
  // Never integrate background time or a negative timestamp on a restored frame.
  const frameMs=lastTime&&now>lastTime?now-lastTime:1000/60;
  const dt=Math.min(frameMs/1000,.12);lastTime=now;
  // Reads the preceding completed frame's counters, aligned with its RAF interval.
  rideProfile?.sample({now,frameMs,renderer,settings:renderSettings,riding:running&&ready&&!cloudTransition.snapshot.active&&!document.hidden&&!inPortfolio&&!hasOverlay(),player:state,companions});
  if(renderQuality.sample({frameMs,active:running&&ready&&!cloudTransition.snapshot.active&&!document.hidden&&!inPortfolio&&!hasOverlay()}))applyRenderQuality();
  if(document.hidden||inPortfolio||!ready)return;
  if(rideUnderCover){
    if(ticketWelcomeActive())return;
    rideUnderCover=false;
  }
  // The map drives its own SVG updates. Suspend simulation and postprocessing
  // until the map closes. No polling of the raycaster, audio cues or HUD.
  if(mapUI?.isOpen)return;
  // Only the visual cover follows elapsed time. Keep riding physics bounded.
  const nowVisual=performance.now();
  const handoffStep=handoffAt?Math.max(0,(nowVisual-handoffAt)/1000):dt;
  handoffAt=nowVisual;
  const wasCloudActive=cloudTransition.snapshot.active;
  if(wasCloudActive){
    if(reduced)cloudTransition.cancel();else cloudTransition.advance(handoffStep);
    paintClouds();
    if(!cloudTransition.snapshot.active)finishRideReveal();
  }
  syncRideUI();
  syncTourContext();
  // The compositor animates the paper sky on its own. Keep the first garden
  // frame intact while covered. Give the uncovered frame a paint before the
  // next simulation step so it cannot wait behind another world draw.
  const alreadyShown=presentedBetweenFrames;
  presentedBetweenFrames=false;
  if(paperSky&&(wasCloudActive||alreadyShown)&&running&&!reduced&&!hasOverlay())return;
  // The review panels use the already-painted garden or room as their backdrop.
  if(visitorUI?.isOpen||visitorUI?.invitationHost){visitorBoard?.update(state,false,gardenLighting?.night);return;}
  if(aboutExperience?.isOpen){aboutExperience.update(dt);return;}
  if(oakLab?.isOpen){oakLab.update(dt);return;}
  if(worksExperience?.isOpen){worksExperience.update(Math.max(0,frameMs)/1000);return;}
  if(personalRooms?.isOpen){personalRooms.update(dt);return;}
  visitorBoard?.update(state,running&&!inPortfolio&&!hasOverlay()&&!riverHop?.active,gardenLighting?.night);
  gardenLighting?.update(dt,{paused:hasOverlay()||!running,reduced,focus});syncCompanionNight();
  if(gardenLighting){
    const night=$('night-garden'),automatic=$('automatic-daylight'),level=gardenLighting.progress.toFixed(2);
    if(night.checked!==gardenLighting.night)night.checked=gardenLighting.night;
    if(automatic.checked!==gardenLighting.automatic)automatic.checked=gardenLighting.automatic;
    if(sceneHost.dataset.daylight!==level)sceneHost.dataset.daylight=level;
  }
  if(!running&&!hasOverlay()){
    if(protectGreeting(performance.now()))return;
    if(welcomeFlow.snapshot.phase==='welcome' && !window.frameElement?.inert){
      // Both actions can make synchronous driver calls. After a costly
      // shader reflection, leave the frame free for touch input and paint.
      const bindingStart=performance.now();
      prepareLinkedBindings();
      if(!tabletEntry || (performance.now()-bindingStart<2 && !navigator.scheduling?.isInputPending?.()))
        prepareRideMaps();
    }
    // The portrait was already drawn by the final load step. Use that
    // frame to start the greeting before submitting another on slow GPUs.
    if(portraitWidth>0&&welcomeFlow.snapshot.phase==='welcome'&&
        (window.frameElement?.inert||window.frameElement?.ownerDocument?.getElementById('portfolio-loading')))return;
    if(ticketWelcomeActive() && welcomeFlow.snapshot.phase==='welcome'){sampleOpeningView();return;}
    if(paperSky&&!welcomePainted&&portraitWidth>0&&welcomeFlow.snapshot.phase==='welcome'){
      welcomePainted=true;requestAnimationFrame(greetAtEntry);return;
    }
    if(reduced&&welcomeFlow.snapshot.phase==='departing'){welcomeFlow.skip();clearWelcomeHandoff();}
    const phase=welcomeFlow.advance(handoffStep);
    if(phase.phase==='riding'){completeWelcome();return;}
    else{
      if(!paperSky||phase.phase!=='departing')renderWelcome(dt);return;
    }
  }
  if(guideRemaining>0&&!hasOverlay()){
    guideRemaining=Math.max(0,guideRemaining-dt);
    if(!guideRemaining&&!welcomeVoice.speaking){dismissWelcomeGuide();syncRideUI();}
  }
  const paused=hasOverlay();
  // Remove the physical preview from the paused backdrop before reading HTML.
  if(paused){if(!readingBackdropDrawn){renderBackdrop();readingBackdropDrawn=true;}return;}
  readingBackdropDrawn=false;
  if(!paused){time+=dt;
    let pedaling=false,movingIntent=false,turnIntent=0;
    if(recoveryHop){advanceRecovery(dt);}
    else if(riverHop?.active){riverHop.step(dt,reduced);pedaling=riverHop.active&&!riverHop.pose?.air;movingIntent=riverHop.active;}
    else if(running){let input=cloudTransition.snapshot.active?{brake:true,turn:0}:{forward:keys.has('w')||keys.has('arrowup'),reverse:keys.has('s')||keys.has('arrowdown'),brake:brakePending||keys.has(' '),boost:keys.has('shift')||hopBoost,turn:(keys.has('a')||keys.has('arrowleft')?1:0)-(keys.has('d')||keys.has('arrowright')?1:0)};
      // A short Space press between two RAF callbacks still gets a brake step.
      brakePending=false;
      if(guidedRide){
        input=guidedRide.update(state,dt,{boost:keys.has('shift')||hopBoost});
        if(input.blocked){cancelRoute();input={brake:true};notify('There isn’t room for this turn. Press U to hop back onto the track.');}
        else if(input.arrived){const callback=pendingArrival;cancelRoute();input={brake:true};callback?.();if(hasOverlay())return;}
      }
      if(!guidedRide)input=assistAcrossRamps(state,input);
      movingIntent=Boolean(input.forward)!==Boolean(input.reverse);
      movingIntent=movingIntent&&!input.brake;
      turnIntent=input.turnIntent??input.turn??0;
      if(tipRemainingMs&&(movingIntent||turnIntent||keys.has(' ')))retireRideTips();
      // Lift the planted foot before starting either direction. This handoff
      // happens only at rest and never changes braking or a rolling trajectory.
      if(movingIntent&&Math.abs(state.speed)<.025&&!rider.readyToRide)input={...input,forward:false,reverse:false,brake:true};
      const previousDistance=state.distance;let launched=false;
      stepMotion(state,input,dt,world.colliders,previous=>{const intercepted=riverHop?.automatic(previous,reduced)??false;launched=Boolean(riverHop?.active);return intercepted;},supportsDeck);
      if(launched){cancelRoute();world.setRoute(null);sceneHost.dataset.riverHopResult='running';sceneHost.dataset.riverHopStunt=riverHop.stunt;}

      pedaling=Boolean((input.forward||input.reverse)&&!input.brake&&!state.contact?.blocked);
      rideFeel=rideFeedback.update({state,input,dt,reduced});if(rideFeel.notice)notify(rideFeel.notice);
      rideAudioMotion.speed=state.speed;rideAudioMotion.pedaling=pedaling;rideAudioMotion.braking=Boolean(input.brake);rideAudioMotion.moved=Math.max(0,state.distance-previousDistance);rideAudioMotion.dt=dt;
      rideAudio.update(rideFeel,rideAudioMotion);contactMarker.update(state,rideFeel,input,dt,reduced);
      if(target&&(input.forward||input.reverse)&&state.contact?.blocked&&state.distance-previousDistance<.001){blockedTime+=dt;if(blockedTime>1.2){cancelRoute();state.speed=0;notify('The route is blocked. Press U to hop back onto the track.');}}else blockedTime=0;
      if(state.distance>previousDistance+.001)rodeThisVisit=true;
      if(state.distance>7)rideHintVisible=false;
      setNearStop(nearbyStop(state,nearStop));
    }
    // The regular tour update precedes physics. Match takeoff and landing
    // to the first rendered frame, including a fast crossing at low frame rates.
    if(Boolean(riverHop?.active&&riverHop.pose?.air)!==tourAirborne)syncTourContext();
    if(running&&!reduced&&!cloudTransition.snapshot.active)meadow??=createMeadowButterflies(scene,meadowStyle);

    garden?.rollProps?.(state,dt,reduced,running&&!recoveryHop&&!riverHop?.active&&!cloudTransition.snapshot.active);
    if(riverHop?.active)riverHop.prepareRider();else placeRider();rider.update({mouthOpen:sampleSpeechOpening(welcomeVoice.frame.playing?welcomeVoice.frame:tourAudio?.frame),speed:state.speed,steering:state.steering,wheelSteering:steeringAngle(state.steering,state.speed),movingIntent,turnIntent,groundHeight:riderGroundHeight,time,dt,pedaling,reduced,feedback:rideFeel,navigationActive:Boolean(target),poseModifier:riverHop?.active?riverHop.modifyRiderPose:undefined});riverHop?.finishRider();
    const sheltered=reduced||!running||cloudTransition.snapshot.active||!!riverHop?.active||!!recoveryHop;
    const still=!sheltered&&!target&&Math.abs(state.speed)<.05;
    meadow?.update(state,dt,sheltered,still||meadow?.visiting?rider.bell?.getWorldPosition(perch):null,gardenLighting?.night??false,camera);
    if(running&&!breeze&&garden)breeze=createSlipstream(scene);
    breeze?.update(state,dt,false,sheltered,gardenLighting?.progress??0);
    if(running)desired.set(state.x-Math.sin(state.heading)*1.0,0,state.z-Math.cos(state.heading)*1.0);else if(innerWidth<700)desired.set(state.x+.4,0,state.z+7.5);else desired.set(state.x-5,0,state.z+1);
    // Keep the complete local landmark and enlarged rider in view, even in a narrow pane.
    let framing=running?landmarkFramer(state,innerWidth,innerHeight,desired):{target:desired,height:Math.max(24,16*innerHeight/innerWidth)};
    // Keep the bicycle above the one-time guide on a narrow screen, retaining
    // its scale and the same viewing angle instead of covering it with text.
    if(innerWidth<700&&!$('woody-guide').hidden){const guide=$('woody-guide').getBoundingClientRect();framing.target.addScaledVector(guideCameraUp,-Math.min(guide.height*.4,innerHeight*.22)/innerHeight*framing.height);}
    desired.copy(framing.target);
    const nextHeight=reduced?framing.height:THREE.MathUtils.lerp(cameraHeight,framing.height,1-Math.exp(-3.5*dt));
    if(Math.abs(nextHeight-cameraHeight)>.001){cameraHeight=nextHeight;updateProjection();}
    if(reduced)focus.copy(desired);else focus.lerp(desired,1-Math.exp(-4.4*dt));
    if(ridingView==='follow'){followView.update(state,cameraObstacles,dt);focus.copy(followView.target);}
    else{camera.position.copy(focus).add(cameraOffset);camera.lookAt(focus.x,focus.y,focus.z);}
    riverHop?.updateCamera(camera,dt);
    if(!decorationsStarted&&running&&!paused&&!cloudTransition.snapshot.active&&garden){
      decorationsStarted=true;
      void garden.loadDecorations();
    }
    if(running&&!riverHop?.active&&!cloudTransition.snapshot.active)rideObjectives?.update(state,camera,innerHeight,time,dt,reduced);
    else rideObjectives?.hide();
    world.wayfinding.update(camera,{night:gardenLighting?.night??false,follow:ridingView==='follow',time:now/1000,reduced,rider:state});
    // Pointer activation still performs an immediate, independent hit test.
    if(hoverPointer&&running&&now>=nextHoverCheck){
      nextHoverCheck=now+HOVER_INTERVAL_MS;
      const rect=renderer.domElement.getBoundingClientRect();
      if(rect.width&&rect.height){
        pointer.set((hoverPointer.x-rect.left)/rect.width*2-1,-(hoverPointer.y-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
        const landmarkPick=raycaster.intersectObjects([...world.landmarks.roots.values(),...world.wayfinding.targets,...world.doorSigns,...trailheadGuide.hitMeshes],true)[0],palPick=companions?.pick(raycaster.ray);
        let pick=palPick&&(!landmarkPick||palPick.distance<landmarkPick.distance)?palPick:landmarkPick;
        const bellPick=rider.bell?.pick(raycaster.ray,camera,rect.height);
        const lightPick=bicycleLight?.pick(raycaster.ray,camera,rect.height);
        const accessoryPick=nearestRiderAccessory(bellPick,lightPick);
        if(accessoryPick&&accessoryPick.distance<(pick?.distance??Infinity))pick=accessoryPick;
        let object=pick?.object;
        while(object&&!object.userData.stop&&!object.userData.pokemon&&!object.userData.gardenGuide&&!object.userData.bicycleBell&&!object.userData.bicycleLight)object=object.parent;
        world.wayfinding.hover(object);
        const caption=object?.userData.itinerary||'';
        if(caption!==signCaption){signCaption=caption;syncRideUI();}
        sceneHost.style.cursor=object?'pointer':'';
        if(object&&!(signCaption&&!$('ride-status').hidden&&!target))sceneHost.title=object.userData.bicycleLight?(bicycleLight.enabled?'Turn bicycle light off (L)':'Turn bicycle light on (L)'):object.userData.bicycleBell?'Ring bicycle bell (R)':object.userData.gardenGuide?'Open the garden riding guide':object.userData.pokemon?(companions?.isResting(object.userData.pokemon)?object.name+' is asleep':'Say hello to '+object.name):object.userData.routeTip??`Open ${destinationName(object.userData.stop,STOPS[object.userData.stop].title)}`;
        else sceneHost.removeAttribute('title');
      }
    }
    world.update(time,reduced,dt);
    saveTime+=dt;if(saveTime>3){save();saveTime=0;}
  }
  bicycleLight?.update(dt,{night:gardenLighting?.progress??0,reduced});
  if(bicycleLight){
    const output=bicycleLight.output.toFixed(2);
    if(sceneHost.dataset.bicycleLightOutput!==output)sceneHost.dataset.bicycleLightOutput=output;
  }
  if(performance.now()>=mapInputUntil&&canSubmitScene())renderWorld();
  if(running&&!quietGarden&&!welcomeVoice.speaking&&!tour?.snapshot.speaking&&pokemonAudio.enabled&&!pokemonAudio.needsResume&&!hasOverlay()&&!inPortfolio&&!cloudTransition.snapshot.active){
    Object.assign(pokemonListener,{x:state.x,y:elevation(state.z,state.x),z:state.z,heading:state.heading,speed:state.speed});
    pokemonProximity.update({time,player:pokemonListener,sources:companions?.audioSources??[],active:true});
  }
}
let pendingDraw=null;
function canSubmitScene(){
  // Avoid building up a queue of stale camera frames on a slow GPU.
  if(!paperSky)return true;
  const gl=renderer.getContext();
  if(pendingDraw){
    if(gl.clientWaitSync(pendingDraw,0,0)===gl.TIMEOUT_EXPIRED)return false;
    gl.deleteSync(pendingDraw);
    pendingDraw=null;
  }
  return true;
}
initialize();




