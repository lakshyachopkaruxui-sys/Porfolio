import {watchMediaProgress} from './media-progress.js';

/** Fresh audio element per line; stale native events never affect the current owner. */
export function createWoodyTourAudio({AudioClass = globalThis.Audio, onPlaying = () => {}, mountAudio = () => {},
  setTimeout: setTimer = globalThis.setTimeout, clearTimeout: clearTimer = globalThis.clearTimeout, startDeadlineMs = 12000} = {}) {
  let current = null, disposed = false, generation = 0;
  const primed=new Map();
  function releasePrime(src){
    const audio=primed.get(src);if(!audio)return;
    primed.delete(src);
    try{audio.removeAttribute('src');audio.load?.();}catch{}
  }
  function clearPrimed(){for(const src of primed.keys())releasePrime(src);}
  function prime(clip){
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
    const valid = () => !disposed && !stopped && generation === token;
    function stop() {
      if (stopped) return;
      stopped = true;
      watchdog?.stop();
      listeners.splice(0).forEach(([type,handler]) => audio?.removeEventListener(type,handler));
      try { audio?.pause(); } catch {}
      if (sounding) { sounding = false; onPlaying(false); }
      try { audio?.removeAttribute('src'); audio?.load(); } catch {}
      if (typeof detached === 'function') detached(); else audio?.remove?.();
      if (current?.token === token) current = null;
    }
    const owner = {stop,token,src:clip?.src,get frame(){return {kind:clip?.id,time:audio?.currentTime||0,playing:sounding&&!buffering&&!audio?.paused&&!stopped};}}; current = owner;
    function finish(failure) { if (!valid()) return; stop(); failure ? onError() : onEnded(); }
    try {
      if (typeof AudioClass !== 'function' || !clip?.src) throw Error('Voice unavailable');
      audio = primed.get(clip.src)||new AudioClass();primed.delete(clip.src); audio.preload = 'auto'; audio.hidden = true;
      if (audio.dataset) audio.dataset.woodyTour = clip.id||'';
      detached = mountAudio(audio);
      const listen = (type,handler) => {audio.addEventListener(type,handler); listeners.push([type,handler]);};
      const latestStartMs=clip.id==='ramp-airborne'?350:clip.id==='feedback-nearby'?1500:null;
      watchdog=watchMediaProgress(audio,{stallMs:startDeadlineMs,latestStartMs,setTimer,clearTimer,expire:()=>finish(true)});
      listen('progress',watchdog.progress);
      listen('loadedmetadata',watchdog.progress);
      listen('playing', () => {
        if (!valid()) return;
        buffering = false;
        watchdog.playing();
        if (!started) {
          started = true;
          if(audio.dataset)audio.dataset.playingAt=String(globalThis.performance?.now?.()||0);
        }
        if (!sounding) {sounding=true; onPlaying(true);} onLinePlaying();
      });
      // `paused` stays false during native buffering. Freeze speech gestures
      // until media really resumes, without restarting its clock or allowing
      // short music bursts between buffered fragments.
      listen('waiting', () => { if (valid()&&!buffering){buffering=true;watchdog.progress();} });
      listen('ended', () => finish(false)); listen('error', () => finish(true));
      // Native media pauses at natural completion before dispatching `ended`.
      // That pause is successful completion in progress, not a playback error.
      listen('pause', () => {if (valid() && !audio.ended) finish(true);});
      if(audio.src!==clip.src)audio.src = clip.src;
      Promise.resolve(audio.play()).catch(() => finish(true));
    } catch { finish(true); }
    return owner;
  }
  return {prime,clearPrimed,get frame(){return current?.frame||null;},play,stop:stopCurrent,dispose(){
    if(disposed)return;stopCurrent();disposed=true;generation++;clearPrimed();
  }};
}
