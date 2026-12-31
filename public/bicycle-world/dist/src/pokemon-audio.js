import {audioFile} from './audio-format.js';
import {AUDIO_MIX} from './audio-mix.js';

// Per-recording trims keep the seven calls clear at comparable listening levels.
const FILES = {
  pikachu: ['pokemon-voices/pikachu-anime-candidate.mp3', 'anime-candidate', 2.1],
  bulbasaur: ['pokemon-voices/bulbasaur-anime-candidate.mp3', 'anime-candidate', 2.1],
  charmander: ['pokemon-voices/charmander-anime-candidate.mp3', 'anime-candidate', 2.1],
  charizard: ['pokemon-voices/charizard-selected.mp3', 'review-selection', .66],
  vaporeon: ['pokemon-audio/vaporeon.ogg', 'game-cry', .41],
  articuno: ['pokemon-audio/articuno.ogg', 'game-cry', .5],
  snorlax: ['pokemon-voices/snorlax-selected.mp3', 'review-selection', .89],
};
const bounded = (value, minimum, maximum, fallback) => Number.isFinite(value) ? Math.max(minimum, Math.min(maximum, value)) : fallback;

/** Nearby calls load on demand and share one playback channel. */
export function createPokemonAudio({
  sharedContext=null,
  contextFactory = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)(),
  fetcher = globalThis.fetch,
  onState,
} = {}) {
  let context, enabled = false, disposed = false, intent = 0, playIntent = 0;
  let lastCry = -Infinity, voice = null, voiceGain = null, voicePan = null;
  let playingId = null, playedCount = 0, lastPlayedId = null, sourceKind = null;
  let emittedState = '';
  const buffers = new Map(), controller = new AbortController();
  const snapshot = () => Object.freeze({enabled, playingId, playedCount, lastPlayedId, sourceKind});
  emittedState = JSON.stringify(snapshot());

  function emitState() {
    const status = snapshot(), signature = JSON.stringify(status);
    if (signature === emittedState) return;
    emittedState = signature;
    try { onState?.(status); } catch { /* Diagnostics must not interrupt sound controls. */ }
  }
  function releaseVoice() {
    if (voice) {
      voice.onended = null;
      try { voice.stop(); } catch { /* A completed source may already be stopped. */ }
      voice.disconnect();
      voice = null;
    }
    voiceGain?.disconnect(); voiceGain = null;
    voicePan?.disconnect(); voicePan = null;
    playingId = null;
  }
  function stop() { playIntent++; releaseVoice(); emitState(); }

  async function setEnabled(value) {
    const request = ++intent;
    if (!value || disposed) { enabled = false; stop(); return false; }
    try {
      if(!context||context.state==='closed')context=sharedContext?.state==='running'?sharedContext:contextFactory();
      if (context.state!=='running') await context.resume();
      if (request !== intent || disposed) return false;
      enabled = context.state === 'running';
      emitState();
      return enabled;
    } catch {
      if (request === intent && !disposed) { enabled = false; stop(); }
      return false;
    }
  }

  async function decode(path){
    const response=await fetcher(new URL('../assets/'+path,import.meta.url),{signal:controller.signal});
    if(!response.ok)throw new Error('Companion recording unavailable.');
    return context.decodeAudioData(await response.arrayBuffer());
  }
  async function load(path){
    const selected=audioFile(path,'vorbis');
    try{return await decode(selected);}
    catch(error){
      // Some WebKit builds advertise Ogg playback but reject it in Web Audio.
      if(disposed||!selected.endsWith('.ogg'))throw error;
      return decode(selected.slice(0,-4)+'.mp3');
    }
  }

  async function play(id, {gain: attenuation = 1, pan = 0, direct = false} = {}) {
    const file = FILES[id], level = bounded(attenuation, 0, 1, 1);
    if (!enabled || disposed || !file || level === 0 || context?.state !== 'running' || (!direct&&(voice||context.currentTime-lastCry<2))) return false;
    const request = intent, playRequest = ++playIntent;
    lastCry = context.currentTime;
    let pending;
    try {
      if (!buffers.has(id)) {
        buffers.set(id,load(file[0]));
      }
      pending = buffers.get(id);
      const buffer = await pending;
      if (disposed || !enabled || request !== intent || playRequest !== playIntent || context.state !== 'running') return false;
      releaseVoice();
      const source = context.createBufferSource(), gain = context.createGain();
      const panner = context.createStereoPanner?.() ?? null;
      source.buffer = buffer;
      gain.gain.value = AUDIO_MIX.pokemon * level * (file[2] ?? 1);
      source.connect(gain);
      if (panner) { panner.pan.value = bounded(pan, -1, 1, 0); gain.connect(panner); panner.connect(context.destination); }
      else gain.connect(context.destination);
      voice = source; voiceGain = gain; voicePan = panner;
      source.onended = () => {
        source.disconnect(); gain.disconnect(); panner?.disconnect();
        if (voice === source) { voice = null; voiceGain = null; voicePan = null; playingId = null; emitState(); }
      };
      source.start();
      playingId = id; lastPlayedId = id; sourceKind = file[1]; playedCount++;
      emitState();
      return true;
    } catch {
      if (buffers.get(id) === pending) buffers.delete(id);
      if(playRequest===playIntent)lastCry=-Infinity;
      if (playRequest === playIntent && playingId === null) { releaseVoice(); emitState(); }
      return false;
    }
  }

  return {
    get needsResume(){return enabled && context?.state !== "running";},
    setEnabled, play, stop,
    get enabled() { return enabled; },
    // sourceKind describes the last successfully started call, including after it ends.
    get status() { return snapshot(); },
    dispose() {
      if (disposed) return;
      disposed = true; enabled = false; intent++; stop();
      controller.abort(); buffers.clear(); if(context!==sharedContext)context?.close();
    },
  };
}
