export function mountCampusGallery(host) {
  const strip = host.querySelector('.campus-strip');
  const slides = [...strip.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const readingTime = 2000;
  const glideTime = 800;
  let step = 0;
  let visible = false;
  let timer, frame;

  // A second set keeps the last-to-first transition continuous.
  for (const slide of slides) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    strip.append(copy);
  }

  function schedule() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    const paused = !visible || !step || reduced.matches || document.hidden;
    strip.classList.toggle('is-paused', paused);
    if (!paused) timer = setTimeout(advance, readingTime);
  }

  function advance() {
    const cycle = step * slides.length;
    const start = Math.max(0, strip.scrollLeft) % cycle;
    const end = (Math.floor((start + 1) / step) + 1) * step;
    const began = performance.now();
    function glide(now) {
      const t = Math.min(1, Math.max(0, (now - began) / glideTime));
      const eased = (1 - Math.cos(Math.PI * t)) / 2;
      strip.scrollLeft = start + (end - start) * eased;
      if (t < 1) frame = requestAnimationFrame(glide);
      else {
        strip.scrollLeft = end % cycle;
        schedule();
      }
    }
    frame = requestAnimationFrame(glide);
  }

  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  new ResizeObserver(() => {
    const index = step ? Math.round(strip.scrollLeft / step) : 0;
    step = (strip.children[slides.length].offsetLeft - slides[0].offsetLeft) / slides.length;
    strip.scrollLeft = index * step;
    schedule();
  }).observe(strip);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(strip);
  strip.classList.add('is-moving');
}
