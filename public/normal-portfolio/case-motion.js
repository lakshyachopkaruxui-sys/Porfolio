// Keep artwork in its final position while the reader's editorial copy settles.
export function mountCaseMotion(reader) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motion;
  function cancel() {
    motion?.cancel();
    motion = null;
  }
  function animate(element, offset, duration) {
    cancel();
    if (!element?.animate || reduced.matches || document.documentElement.classList.contains('reduce-motion')) return;
    motion = element.animate([
      {transform: `translateY(${offset}px)`},
      {transform: 'translateY(0)'},
    ], {duration, easing: 'cubic-bezier(.2,.8,.2,1)'});
    motion.onfinish = () => { motion = null; };
  }
  const interrupt = [[reader, 'close'], [reader, 'scroll'], [reader, 'wheel'], [reader, 'touchstart'], [window, 'pagehide']];
  for (const [target, type] of interrupt) target.addEventListener(type, cancel, {passive: true});
  reduced.addEventListener('change', cancel);
  return {
    cancel,
    enter() {
      if (reader.open && reader.scrollTop === 0) animate(reader.querySelector('.story-hero-copy'), 5, 180);
    },
    returnTo(link) {
      if (!reader.open) animate(link, -2, 120);
    },
    destroy() {
      cancel();
      reduced.removeEventListener('change', cancel);
      for (const [target, type] of interrupt) target.removeEventListener(type, cancel);
    },
  };
}
