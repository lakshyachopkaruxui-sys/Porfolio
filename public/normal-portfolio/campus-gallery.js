export function mountCampusGallery(host) {
  const strip = host.querySelector('.campus-strip');
  const slides = [...strip.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const readingTime = 3900;
  const glideTime = 1200;
  let step = 0;
  let visible = false;
  let hovering = false;
  let touching = false;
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
    const paused = !visible || !step || reduced.matches || document.hidden ||
      hovering || touching || strip.matches(':focus-visible');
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

  strip.onpointerenter = event => { hovering = event.pointerType === 'mouse'; schedule(); };
  strip.onpointerleave = () => { hovering = false; schedule(); };
  strip.onpointerdown = () => { touching = true; schedule(); };
  function release() {
    if (!touching) return;
    touching = false;
    schedule();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  strip.onfocus = strip.onblur = schedule;
  strip.addEventListener('wheel', schedule, {passive:true});
  strip.onkeydown = event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const index = Math.round(strip.scrollLeft / step);
    const target = (index + direction + slides.length) % slides.length;
    strip.scrollLeft = target * step;
    schedule();
  };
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
