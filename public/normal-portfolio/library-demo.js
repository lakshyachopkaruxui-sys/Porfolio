// Keep the stills as the default on touch screens and when data or motion is limited.
// The library control remains usable regardless of the visitor's motion preference.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
for (const card of document.querySelectorAll('.library-preview')) {
  const video = card.querySelector('video[data-src]');
  if (!video) continue;
  const button = card.querySelector('button');
  let manual = false, pending = 0, timer;
  function label(words) {
    if (button) button.textContent = words;
  }
  function reset() {
    clearTimeout(timer);
    ++pending;
    manual = false;
    video.pause();
    if (video.readyState) video.currentTime = 0;
    card.removeAttribute('data-playing');
    label('Play preview');
  }
  async function play(explicit) {
    clearTimeout(timer);
    const request = ++pending;
    manual = explicit;
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    if (explicit && video.readyState < 2) label('Loading…');
    try {
      await video.play();
      if (request !== pending) return;
      card.dataset.playing = '';
      label('Pause preview');
    } catch {
      if (request === pending) {
        reset();
        if (explicit) label('Retry preview');
      }
    }
  }
  function preview() {
    if (manual || !video.paused || reduce.matches || navigator.connection?.saveData) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (document.hidden || document.querySelector('dialog[open]') || manual) return;
      play(false);
    }, 240);
  }
  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      clearTimeout(timer);
      if (video.paused) {
        play(true);
      } else {
        manual = true;
        ++pending;
        video.pause();
        label(video.readyState >= 2 ? 'Resume preview' : 'Play preview');
      }
    });
  }
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && hover.matches) preview();
  });
  card.addEventListener('pointerleave', () => { if (!manual) reset(); });
  card.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
  video.addEventListener('ended', reset);
  reduce.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); }).observe(card);
}

// The invitation is a link, with a silent film on intentional desktop hover.
// The illustrated cover stays in place until a video frame has been presented.
const invitation=document.querySelector('#explore-play .play-preview');
if(invitation){
  const film=invitation.querySelector('video');
  const line=document.querySelector('#explore-play .play-invitation-heading p');
  if(invitation.pathname.includes('/play-on-desktop')&&line)
    line.textContent='Tap the drawings as you ride. Send a paper plane over the studio, turn on the stage lights and collect four stars for a postcard.';
  let delay,revision=0,ready=0,watchdog;
  let light=false,baseline;
  // If playback struggled, use the smaller native export on the next visit.
  // Never replace a playing source in the middle of a shot.
  function measure(){
    const q=film.getVideoPlaybackQuality?.();
    if(baseline&&q){
      const frames=q.totalVideoFrames-baseline.totalVideoFrames;
      if(frames>=100&&(q.droppedVideoFrames-baseline.droppedVideoFrames)/frames>.16)light=true;
    }
    baseline=null;
  }
  const eligible=()=>!document.hidden&&!reduce.matches&&!document.documentElement.classList.contains('reduce-motion')&&!navigator.connection?.saveData&&hover.matches&&!document.querySelector('dialog[open]');
  function resetFilm(){
    ++revision;
    clearTimeout(delay);
    clearTimeout(watchdog);
    if(ready)film.cancelVideoFrameCallback?.(ready);
    ready=0;
    measure();
    film.pause();
    invitation.removeAttribute('data-playing');
  }
  async function playFilm(token){
    if(token!==revision||!eligible())return;
    const pixels=invitation.clientWidth*window.devicePixelRatio;
    const source=light||pixels<=1140||/2g/.test(navigator.connection?.effectiveType)?film.dataset.small:film.dataset.src;
    if(film.getAttribute('src')!==source||film.error)film.src=source;
    baseline=film.getVideoPlaybackQuality?.();
    if(film.ended||film.currentTime>0)film.currentTime=0;
    film.muted=true;
    try{
      await film.play();
      if(token!==revision)return;
      function unveil(){
        if(token!==revision||film.paused||film.ended||!eligible())return;
        if(film.readyState<2||!film.videoWidth)return;
        clearTimeout(watchdog);
        invitation.dataset.playing='';
      }
      if(film.requestVideoFrameCallback){
        ready=film.requestVideoFrameCallback(()=>{ready=0;unveil()});
        watchdog=setTimeout(unveil,180);
      }else requestAnimationFrame(unveil);
    }catch{if(token===revision)resetFilm()}
  }
  function armFilm(){
    if(!eligible()||!film.paused)return;
    const token=++revision;
    clearTimeout(delay);
    delay=setTimeout(()=>playFilm(token),170);
  }
  invitation.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')armFilm()});
  invitation.addEventListener('focus',()=>{if(invitation.matches(':focus-visible'))armFilm()});
  invitation.addEventListener('keydown',e=>{if(e.key==='Escape')resetFilm()});
  for(const type of ['pointerleave','pointercancel','click','blur'])invitation.addEventListener(type,resetFilm);
  for(const type of ['error','ended'])film.addEventListener(type,resetFilm);
  for(const query of [hover,reduce])query.addEventListener('change',resetFilm);
  window.addEventListener('pagehide',resetFilm);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetFilm()});
  new IntersectionObserver(([e])=>{if(!e.isIntersecting)resetFilm()}).observe(invitation);
}
