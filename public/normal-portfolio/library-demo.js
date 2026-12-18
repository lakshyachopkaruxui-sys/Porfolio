const card = document.querySelector('.library-preview');
if (card) {
  const video = card.querySelector('video');
  const button = card.querySelector('button');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let manual = false;
  let pending = 0;
  function reset() {
    ++pending;
    manual = false;
    video.pause();
    if (video.readyState) video.currentTime = 0;
    card.removeAttribute('data-playing');
    button.textContent = 'Play preview';
  }
  async function play(explicit) {
    const request = ++pending;
    manual = explicit;
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    try {
      await video.play();
      if (request !== pending) return;
      card.dataset.playing = '';
      button.textContent = 'Pause preview';
    } catch { if (request === pending) reset(); }
  }
  button.hidden = false;
  button.addEventListener('click', () => video.paused ? play(true) : reset());
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && hover.matches && !reduce.matches && video.paused) play(false);
  });
  card.addEventListener('pointerleave', () => { if (!manual) reset(); });
  video.addEventListener('ended', reset);
  reduce.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); }).observe(card);
}
