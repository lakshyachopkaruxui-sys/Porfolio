export function mountCampusGallery(host) {
  const strip = host.querySelector('.campus-strip');
  const slides = [...strip.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = slides.length * 2800;
  let visible = false;
  let animations = [];

  // One matching set fills the viewport across the loop boundary.
  for (const slide of slides) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    strip.append(copy);
  }

  function syncPlayback() {
    const paused = !visible || document.hidden || reduced.matches;
    strip.classList.toggle('is-paused', paused);
    for (const animation of animations) {
      if (paused) animation.pause();
      else animation.play();
    }
  }

  function measure() {
    const elapsed = animations[0]?.currentTime ?? 0;
    for (const animation of animations) animation.cancel();
    animations = [];
    if (!reduced.matches && strip.clientWidth) {
      const first = slides[0].getBoundingClientRect();
      const repeat = strip.children[slides.length].getBoundingClientRect();
      const distance = repeat.left - first.left;
      // Horizontal motion is independent of the vertical float and image tilt.
      animations = Array.from(strip.children, slide => {
        const animation = slide.animate(
          [{transform:'translateX(0)'}, {transform:`translateX(-${distance}px)`}],
          {duration, iterations:Infinity, easing:'linear'}
        );
        animation.currentTime = elapsed;
        return animation;
      });
    }
    syncPlayback();
  }

  strip.classList.add('is-moving');
  reduced.addEventListener('change', measure);
  document.addEventListener('visibilitychange', syncPlayback);
  new ResizeObserver(measure).observe(strip);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(strip);
}
