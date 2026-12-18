export function mountCampusGallery(host) {
  const strip = host.querySelector('.campus-strip');
  const controls = host.querySelector('.campus-controls');
  const [previous, toggle, next] = controls.querySelectorAll('button');
  const slides = [...strip.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let hovered = false;
  let frame, lastTime, distance, step, position = 0;

  // The repeated set lets the last caption cross the edge without a jump.
  for (const slide of slides) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    strip.append(copy);
  }
  function measure() {
    const fraction = distance ? strip.scrollLeft / distance : 0;
    distance = strip.children[slides.length].offsetLeft - slides[0].offsetLeft;
    step = distance / slides.length;
    position = fraction * distance;
    strip.scrollLeft = position;
  }
  function move(time) {
    const elapsed = lastTime ? Math.min(50, time - lastTime) : 0;
    lastTime = time;
    position = (position + elapsed * 0.016) % distance;
    strip.scrollLeft = position;
    frame = requestAnimationFrame(move);
  }
  function update() {
    cancelAnimationFrame(frame);
    const stopped = paused || hovered || !visible || document.hidden || !distance;
    strip.classList.toggle('is-paused', stopped);
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Play carousel' : 'Pause carousel');
    if (!stopped) {
      position = strip.scrollLeft;
      lastTime = 0;
      frame = requestAnimationFrame(move);
    }
  }
  function pause() {
    paused = true;
    update();
  }
  function advance(direction) {
    pause();
    let target = (Math.round(strip.scrollLeft / step) + direction) * step;
    if (target < 0) {
      strip.scrollLeft += distance;
      target += distance;
    } else if (target > strip.scrollWidth - strip.clientWidth) {
      strip.scrollLeft -= distance;
      target -= distance;
    }
    strip.scrollTo({left:target, behavior:reduced.matches ? 'instant' : 'smooth'});
  }
  previous.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  toggle.onclick = () => { paused = !paused; update(); };
  strip.onkeydown = event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    }
  };
  strip.onpointerenter = event => { hovered = event.pointerType === 'mouse'; update(); };
  strip.onpointerleave = () => { hovered = false; update(); };
  strip.onpointerdown = pause;
  strip.onfocus = pause;
  strip.addEventListener('wheel', event => { if (event.deltaX) pause(); }, {passive:true});
  reduced.addEventListener('change', () => { paused = reduced.matches; update(); });
  document.addEventListener('visibilitychange', update);
  new ResizeObserver(() => { measure(); update(); }).observe(strip);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(strip);
  controls.hidden = false;
  strip.classList.add('is-moving');
  measure();
  update();
}
