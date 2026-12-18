for (const card of document.querySelectorAll('.library-preview, .play-preview')) {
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
    if (button) button.textContent = 'Play preview';
  }
  async function play(explicit) {
    const request = ++pending;
    manual = explicit;
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    try {
      await video.play();
      if (request !== pending) return;
      card.dataset.playing = '';
      if (button) button.textContent = 'Pause preview';
    } catch { if (request === pending) reset(); }
  }
  if (button) button.hidden = false;
  button?.addEventListener('click', () => video.paused ? play(true) : reset());
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && hover.matches && !reduce.matches && video.paused) play(false);
  });
  card.addEventListener('pointerleave', () => { if (!manual) reset(); });
  if (card.matches('.play-preview')) {
    // The entrance movie fades to black in its closing second.
    video.addEventListener('timeupdate', () => {
      if (video.currentTime >= 9.3) video.currentTime = 0;
    });
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible') && !reduce.matches) play(false);
    });
    card.addEventListener('blur', reset);
    if (!hover.matches && !navigator.connection?.saveData) {
      new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.6 && !reduce.matches && !document.hidden) play(false);
        else reset();
      }, {threshold:0.6}).observe(card);
    }
  }
  video.addEventListener('ended', reset);
  reduce.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); }).observe(card);
}
