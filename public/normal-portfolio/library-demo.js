// Keep the stills as the default on touch screens and when data or motion is limited.
// The library control remains usable regardless of the visitor's motion preference.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
for (const card of document.querySelectorAll('.library-preview, .play-preview')) {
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
  if (card.matches('.play-preview')) {
    // Leave the still visible when the movie reaches its closing fade.
    video.addEventListener('timeupdate', () => {
      if (video.currentTime >= 9.3) reset();
    });
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) preview();
    });
    card.addEventListener('blur', reset);
  }
  card.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
  video.addEventListener('ended', reset);
  reduce.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); }).observe(card);
}
