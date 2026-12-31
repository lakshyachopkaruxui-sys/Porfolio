import {loadAssetBytes} from './loading.js';
import {createBufferedWelcomeAudio,sharedWelcomeContext} from './welcome-context-audio.js';
import {watchMediaProgress} from './media-progress.js';

/** Fresh audio element per line; stale native events never affect the current owner. */
export function createWoodyTourAudio({AudioClass = globalThis.Audio, onPlaying = () => {}, mountAudio = () => {},
  setTimeout: setTimer = globalThis.setTimeout, clearTimeout: clearTimer = globalThis.clearTimeout, startDeadlineMs = 12000} = {}) {
  let current = null, disposed = false, generation = 0;
  const primed=new Map();
  // Decode the short, repeatable cheer once. On iPad a trusted touch can resume
  // Web Audio, while a fresh media element requested later at takeoff may be blocked.
  let stuntContext=null, ownsContext=false, stuntBuffer=null, stuntRequest=null;
  // User activation, media startup and decoding can finish in any order.
  // Only an unstarted owner can take the decoded recording.
  function offerStuntBuffer(){
    if(!disposed&&stuntBuffer&&stuntContext?.state==='running')current?.acceptStunt?.(stuntBuffer);
  }
  function unlockStunt(clip){
    if(disposed||!clip?.src)return;
    try{
      // Chrome can close a shared context while this ride is still open.
      // AudioBuffers can be reused with a new context on the next gesture.
      if(!stuntContext||stuntContext.state==='closed'){
        stuntContext?.removeEventListener?.('statechange',offerStuntBuffer);
        ownsContext=false;
        stuntContext=sharedWelcomeContext();
        if(!stuntContext){
          const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
          if(!Context)return;
          stuntContext=new Context();ownsContext=true;
        }
        stuntContext.addEventListener?.('statechange',offerStuntBuffer);
      }
      if(stuntContext.state!=='running'){
        void Promise.resolve(stuntContext.resume()).then(offerStuntBuffer,()=>{});
      }
      if(stuntBuffer){offerStuntBuffer();return;}
      if(stuntRequest)return;
      stuntRequest=new AbortController();
      const context=stuntContext;
      void loadAssetBytes(clip.src,{signal:stuntRequest.signal,retries:0})
        .then(bytes=>new Promise((resolve,reject)=>{
          // Older WebKit uses callbacks. Modern engines also return a promise.
          context.decodeAudioData(bytes,resolve,reject)?.then(resolve,reject);
        }))
        .then(buffer=>{if(!disposed){stuntBuffer=buffer;offerStuntBuffer();}})
        .catch(()=>{}).finally(()=>{stuntRequest=null;});
    }catch{/* The native recording remains available when Web Audio is unavailable. */}
  }
  function releasePrime(src){
    const audio=primed.get(src);if(!audio)return;
    primed.delete(src);
    try{audio.removeAttribute('src');audio.load?.();}catch{}
  }
  function clearPrimed(){for(const src of primed.keys())releasePrime(src);}
  function prime(clip){
    // Keep the short recording ready for native playback even after decoding.
    // A suspended context or failed source must not cost the rider a jump.
    if(disposed||!clip?.src||clip.captionOnly||primed.has(clip.src)||current?.src===clip.src||typeof AudioClass!=='function')return;
    if(primed.size>=5)releasePrime(primed.keys().next().value);
    try{const audio=new AudioClass();audio.preload='auto';audio.src=clip.src;audio.load?.();primed.set(clip.src,audio);}catch{}
  }
  function stopCurrent() { current?.stop(); }
  function play(clip, {onPlaying: onLinePlaying = () => {}, onEnded = () => {}, onError = () => {}} = {}) {
    stopCurrent();
    if (disposed) return {stop() {}};
    const token = ++generation;
    let audio, detached, stopped = false, sounding = false, buffering = false, watchdog, started = false;
    const listeners = [];
    let retryTimer;
    function cancelStuntWait(){
      owner.acceptStunt=null;
      if(retryTimer!==undefined){clearTimer(retryTimer);retryTimer=undefined;}
    }
    const valid = () => !disposed && !stopped && generation === token;
    function releasePlayer() {
      watchdog?.stop();
      watchdog = null;
      listeners.splice(0).forEach(([type,handler]) => audio?.removeEventListener(type,handler));
      try { audio?.pause(); } catch {}
      if (sounding) { sounding = false; onPlaying(false); }
      try { audio?.removeAttribute('src'); audio?.load(); } catch {}
      if (typeof detached === 'function') detached(); else audio?.remove?.();
      detached = audio = null;
      buffering = false;
    }
    function stop() {
      if (stopped) return;
      stopped = true;
      cancelStuntWait();
      releasePlayer();
      if (current?.token === token) current = null;
    }
    const owner = {stop,token,src:clip?.src,get frame(){return {kind:clip?.id,time:audio?.currentTime||0,playing:sounding&&!buffering&&!audio?.paused&&!stopped};}}; current = owner;
    function finish(failure) { if (!valid()) return; stop(); failure ? onError() : onEnded(); }
    const stunt = clip?.id === 'ramp-airborne';
    function attempt(buffer, canRetry) {
      if (!valid()) return;
      let retired = false;
      if (stunt && !buffer && canRetry) {
        owner.acceptStunt = ready => {
          if (!valid() || started) return;
          // A stalled play() need not reject before the recording is usable.
          // Retire that request first, including any late playing/error event.
          retired = true;
          cancelStuntWait();
          releasePlayer();
          attempt(ready, false);
        };
      }
      function failed() {
        // A media error and a rejected play() can describe the same failure.
        if (retired || !valid()) return;
        retired = true;
        if (started || !canRetry) return finish(true);
        releasePlayer();
        if (buffer) return attempt(null, false);
        // A rejected native attempt can precede a trusted resume or decode.
        // The tour cancels an unstarted cue on landing. Bound manual replay too.
        if (!stuntContext && !globalThis.AudioContext && !globalThis.webkitAudioContext) return finish(true);
        retryTimer=setTimer(()=>finish(true),startDeadlineMs);
        offerStuntBuffer();
      }
      try {
        if (typeof AudioClass !== 'function' || !clip?.src) throw Error('Voice unavailable');
        if (buffer) {
          audio = createBufferedWelcomeAudio(stuntContext,{AudioClass,preparedBuffer:buffer});
          audio.preload = 'none';
        } else {
          audio = primed.get(clip.src) || new AudioClass();
          primed.delete(clip.src);
          audio.preload = 'auto';
          if (audio.src !== clip.src) audio.src = clip.src;
        }
        audio.hidden = true;
        if (audio.dataset) audio.dataset.woodyTour = clip.id||'';
        detached = mountAudio(audio);
        const listen = (type,handler) => {audio.addEventListener(type,handler); listeners.push([type,handler]);};
        const latestStartMs=clip.id==='feedback-nearby'?1500:null;
        watchdog=watchMediaProgress(audio,{stallMs:startDeadlineMs,latestStartMs,setTimer,clearTimer,expire:failed});
        listen('progress',watchdog.progress);
        listen('loadedmetadata',watchdog.progress);
        listen('playing', () => {
          if (!valid()) return;
          buffering = false;
          watchdog.playing();
          if (!started) {
            started = true;
            if(stunt)cancelStuntWait();
            if(audio.dataset)audio.dataset.playingAt=String(globalThis.performance?.now?.()||0);
          }
          if (!sounding) {sounding=true; onPlaying(true);} onLinePlaying();
        });
        // `paused` stays false during native buffering. Freeze speech gestures
        // until media really resumes, without restarting its clock or allowing
        // short music bursts between buffered fragments.
        listen('waiting', () => { if (valid()&&!buffering){buffering=true;watchdog.progress();} });
        listen('ended', () => finish(false)); listen('error', failed);
        // Native media pauses at natural completion before dispatching `ended`.
        // That pause is successful completion in progress, not a playback error.
        listen('pause', () => {if (valid() && !audio.ended) failed();});
        Promise.resolve(audio.play()).catch(failed);
      } catch { failed(); }
    }
    // Do not wait for a slow decode at takeoff. Prefer the already decoded
    // sound, otherwise use the primed element immediately.
    attempt(stunt && stuntContext?.state === 'running' ? stuntBuffer : null, stunt);
    return owner;
  }
  return {prime,unlockStunt,clearPrimed,get frame(){return current?.frame||null;},play,stop:stopCurrent,dispose(){
    if(disposed)return;stopCurrent();disposed=true;generation++;clearPrimed();
    stuntContext?.removeEventListener?.('statechange',offerStuntBuffer);
    stuntRequest?.abort();stuntBuffer=null;if(ownsContext)void stuntContext.close().catch(()=>{});
  }};
}
