const garden=document.querySelector('.play-stop a');
if(window.portfolioPlayBlocked){
  garden.href='/normal-portfolio/play-on-desktop';
  garden.querySelector('h2').textContent='Ride my garden';
  garden.querySelector('p').textContent='Swipe between my projects, cloud photos and stage memories.';
}
const clips = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
for (const stop of document.querySelectorAll('.stop')) {
  const card = stop.querySelector('a');
  const video = card.querySelector('video');
  if (!video || window.portfolioPlayBlocked || navigator.connection?.saveData) continue;
  let revision = 0, previewTimer;
  function pause() {
    clearTimeout(previewTimer);
    revision++;
    video.pause();
    // Keep the last presented frame in place so re-entry continues from that frame.
  }
  async function play() {
    if (!video.paused && !video.ended) return;
    for (const other of clips) if (other !== pause) other();
    const current = ++revision;
    if (!video.src) video.src = video.dataset.clip;
    if (video.ended) video.currentTime = 0;
    try {
      await video.play();
      if (current !== revision) return;
      const reveal = () => {
        if (current === revision && !video.paused) video.classList.add('show');
      };
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal);
      else requestAnimationFrame(reveal);
    } catch {
      if (current === revision) pause();
    }
  }
  clips.push(pause);
  function preview(){
    if(card!==garden){play();return;}
    clearTimeout(previewTimer);
    previewTimer=setTimeout(()=>{
      if(!document.hidden&&!calm.matches&&card.matches(':hover,:focus-visible'))play();
    },125);
  }
  card.addEventListener('click',pause);
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !calm.matches) preview();
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !card.matches(':focus-visible')) pause();
  });
  card.addEventListener('focus', () => {
    if (card.matches(':focus-visible') && !calm.matches) preview();
  });
  card.addEventListener('blur', pause);
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) pause();
  }).observe(stop);
}
function stopClips() { clips.forEach(pause => pause()); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopClips();
});
window.addEventListener('pagehide', stopClips);
calm.addEventListener('change', stopClips);
