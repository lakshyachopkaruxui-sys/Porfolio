export function mountCampusGallery(host) {
  const strip = host.querySelector('.campus-strip');
  const slides = [...strip.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const timePerPhoto = 3300;
  const duration = slides.length * timePerPhoto;
  const about = host.closest('#about');
  const portrait = about?.querySelector('.personal-portrait img');
  const originals = slides.map(slide => slide.querySelector('img'));
  const warmed = new WeakSet();

  // A navigation jump can skip the browser's native lazy-loading threshold.
  // Prioritize the original portrait and the first screenful, never the clones.
  function prepare(img, priority = 'auto') {
    if (!img || warmed.has(img)) return;
    warmed.add(img);
    img.fetchPriority = priority;
    img.loading = 'eager';
    img.decode?.().catch(() => {}); // A failed decode keeps native alt text.
  }
  function prepareOpening() {
    prepare(portrait, 'high');
    if (navigator.connection?.saveData) return;
    const count = innerWidth > 950 ? 4 : innerWidth > 600 ? 3 : 2;
    originals.slice(0, count).forEach(img => prepare(img));
  }
  const nearAbout = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    prepareOpening();
    nearAbout.disconnect();
  }, {rootMargin:'1050px 0px'});
  nearAbout.observe(about || host);
  if (location.hash === '#about') prepareOpening();
  for (const anchor of document.querySelectorAll('a[href="#about"]')) {
    for (const type of ['pointerenter', 'pointerdown', 'focus']) {
      anchor.addEventListener(type, prepareOpening, {once: true, passive: true});
    }
  }
  let near = false, visible = false, stopped = false;
  let animations = [];
  let distance = 0, elapsed = 0, pageHidden = false;
  let lastStillScroll = 0;
  const copies = [];
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'studio-pause';
  const controls = document.createElement('div');
  controls.className = 'campus-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Campus photographs');
  const announcement = document.createElement('span');
  announcement.className = 'visually-hidden';
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-atomic', 'true');
  function step(direction) {
    if (reduced.matches) return;
    stopped = true;
    syncPlayback();
    const position = (animations[0]?.currentTime ?? elapsed) / timePerPhoto;
    const index = (Math.round(position) + direction + slides.length) % slides.length;
    elapsed = index * timePerPhoto;
    prepare(originals[index]);
    for (const animation of animations) animation.currentTime = elapsed;
    announcement.textContent = (index+1) + ' of ' + slides.length + '. ' + slides[index].querySelector('figcaption').textContent;
  }
  function stepButton(name, direction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'campus-step';
    button.textContent = name;
    button.setAttribute('aria-label', name + ' photograph');
    button.onclick = () => step(direction);
    return button;
  }
  controls.append(pause, stepButton('Previous', -1), stepButton('Next', 1), announcement);
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  const bar = document.createElement('div');
  bar.className = 'campus-heading';
  const title = host.querySelector('h3');
  title.before(bar);
  bar.append(title, controls);
  const openAlbum = mountCampusAlbum(bar, strip, slides, originals, reduced, prepare);
  let swiped = false;
  strip.addEventListener('click', event => {
    if (swiped) return;
    const figure = event.target.closest('figure');
    if (figure) openAlbum([...strip.children].indexOf(figure) % slides.length);
  });
  strip.addEventListener('keydown', event => {
    if (!reduced.matches || event.target !== strip || event.key !== 'Enter') return;
    event.preventDefault();
    openAlbum();
  });
  pause.onclick = () => { stopped = !stopped; syncPlayback(); };

  // Only a deliberate horizontal gesture on the moving strip counts as a step.
  // Vertical page scrolling and pinch zoom always stay with the browser.
  let gesture;
  strip.addEventListener('pointerdown', event => {
    swiped = false;
    gesture = event.isPrimary && event.pointerType === 'touch' && !reduced.matches
      ? {id:event.pointerId, x:event.clientX, y:event.clientY} : null;
  }, {passive:true});
  strip.addEventListener('pointercancel', () => { gesture = null; });
  strip.addEventListener('pointerup', event => {
    const start = gesture;
    gesture = null;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    swiped = Math.hypot(dx, dy) > 10;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > 1.6 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, {passive:true});

  function syncPlayback() {
    controls.hidden = reduced.matches;
    const label = stopped ? 'Resume gallery' : 'Pause gallery';
    if (pause.textContent !== label) pause.textContent = label;
    const paused = stopped || !visible || document.hidden || pageHidden || reduced.matches || !!document.querySelector('dialog[open]');
    strip.classList.toggle('is-paused', paused);
    for (const animation of animations) {
      if (paused && animation.playState !== 'paused') animation.pause();
      if (!paused && animation.playState !== 'running') animation.play();
    }
  }

  function measure() {
    if (!near || reduced.matches || !strip.clientWidth) return;
    if (!copies.length) {
      for (const slide of slides) {
        const copy = slide.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelector('img').fetchPriority = 'low';
        copies.push(copy);
      }
      strip.append(...copies);
      // Start the vertical float on originals and copies in the very same frame.
      strip.classList.add('is-moving');
    }
    const span = copies[0].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
    if (!(span > 0) || Math.abs(span - distance) < .01) return;
    distance = span;
    const frames = [{transform:'translateX(0)'}, {transform:'translateX(-' + distance + 'px)'}];
    if (animations.length) {
      // Preserve each animation's exact clock across relayouts, including when paused.
      for (const animation of animations) animation.effect.setKeyframes(frames);
    } else {
      animations = [...slides, ...copies].map(slide => {
        const animation = slide.animate(frames, {duration, iterations:Infinity, easing:'linear'});
        animation.currentTime = elapsed;
        return animation;
      });
      syncPlayback();
    }
  }
  function syncPreference() {
    if (reduced.matches) {
      elapsed = (animations[0]?.currentTime ?? elapsed) % duration;
      for (const animation of animations) animation.cancel();
      animations = [];
      distance = 0;
      strip.classList.remove('is-moving');
      for (const copy of copies.splice(0)) copy.remove();
      const moveFocus = controls.contains(document.activeElement);
      syncPlayback();
      requestAnimationFrame(() => {
        if (!reduced.matches || !near) return;
        const index = Math.round(elapsed / timePerPhoto) % slides.length;
        strip.scrollLeft = slides[index].offsetLeft - slides[0].offsetLeft;
        lastStillScroll = strip.scrollLeft;
        if (moveFocus) strip.focus({preventScroll:true});
      });
    } else {
      const moveFocus = document.activeElement === strip;
      strip.scrollLeft = 0;
      syncPlayback();
      measure();
      if (moveFocus) pause.focus({preventScroll:true});
    }
  }
  strip.addEventListener('scroll', () => {
    if (!reduced.matches || strip.scrollLeft === lastStillScroll) return;
    lastStillScroll = strip.scrollLeft;
    const stride = slides[1].offsetLeft - slides[0].offsetLeft;
    if (stride > 0) elapsed = Math.min(slides.length-1, Math.max(0, Math.round(lastStillScroll / stride))) * timePerPhoto;
  }, {passive:true});

  const nearby = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near = true;
    if (!navigator.connection?.saveData) originals.forEach(img => prepare(img, 'low'));
    nearby.disconnect();
    measure();
  }, {rootMargin:'900px 0px'});
  nearby.observe(strip);
  syncPlayback();
  reduced.addEventListener('change', syncPreference);
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pagehide', () => { pageHidden = true; syncPlayback(); });
  window.addEventListener('pageshow', () => { pageHidden = false; syncPlayback(); });
  const modalChanges = new MutationObserver(changes => {
    if (changes.some(change => change.target.localName === 'dialog')) syncPlayback();
  });
  modalChanges.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  let frame = null;
  new ResizeObserver(() => {
    if (frame === null) frame = requestAnimationFrame(() => { frame = null; measure(); });
  }).observe(strip);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio > 0;
    syncPlayback();
  }, {threshold:[0,.001]}).observe(strip);
}

// One static, keyboard-accessible entry point serves the entire strip. The
// moving copies are pointer targets only and stay outside the tab sequence.
function mountCampusAlbum(bar, strip, slides, originals, reduced, prepare) {
  function element(parent, tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }
  function action(parent, name, label, run) {
    const button = element(parent, 'button', name, label);
    button.type = 'button';
    button.addEventListener('click', run);
    return button;
  }
  function nearest() {
    const left = strip.getBoundingClientRect().left;
    const distances = [...strip.children].map(node => Math.abs(node.getBoundingClientRect().left - left));
    return distances.indexOf(Math.min(...distances)) % slides.length;
  }
  const opener = action(bar, 'album-open', 'Open album', () => open());
  opener.setAttribute('aria-haspopup','dialog');
  let dialog, index = 0, returnTo;
  function open(which = nearest()) {
    if (dialog?.open) return;
    if (!dialog) build();
    returnTo = document.activeElement === strip ? strip : opener;
    dialog.showModal();
    show(which);
  }
  let photo, caption, count, stage, zoom;
  function show(which) {
    index = (which + slides.length) % slides.length;
    const original = originals[index];
    prepare(original, 'high');
    setZoom(false);
    photo.src = original.currentSrc || original.src;
    photo.alt = original.alt;
    count.textContent = (index + 1) + ' of ' + slides.length;
    caption.textContent = slides[index].querySelector('figcaption').textContent;
    if (!reduced.matches && typeof photo.animate === 'function') {
      photo.getAnimations().forEach(animation => animation.cancel());
      photo.animate([{opacity:.55}, {opacity:1}], {duration:260,easing:'ease-out'});
    }
  }
  function setZoom(active) {
    zoom.textContent = active ? 'Fit photo' : 'Zoom';
    stage.classList.toggle('zoomed',active);
    if (!active) {
      stage.removeAttribute('tabindex');
      photo.style.removeProperty('width');
      stage.scrollTo(0,0);
      return;
    }
    // Size from the source ratio so a portrait and a horizontal board both
    // retain their uncropped proportions. Scrolling is native in both axes.
    const ratio = photo.naturalWidth / photo.naturalHeight;
    const fit = Math.min(stage.clientWidth, stage.clientHeight * ratio);
    photo.style.width = Math.ceil(fit * 2.35) + 'px';
    stage.tabIndex = 0;
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
    stage.focus({preventScroll:true});
  }
  function build() {
    dialog = element(document.body, 'dialog', 'campus-album');
    dialog.setAttribute('aria-label','Campus photo album');
    const header = element(dialog, 'div', 'album-bar');
    element(header, 'strong', 'album-title', 'Campus album');
    zoom = action(header, 'album-zoom', 'Zoom', () => {
      if (photo.naturalWidth) setZoom(!stage.classList.contains('zoomed'));
    });
    const close = action(header, 'album-close', 'Close', () => dialog.close());
    close.autofocus = true;
    const figure = element(dialog, 'figure', 'album-print');
    stage = element(figure, 'div', 'album-stage');
    stage.setAttribute('role','group');
    stage.setAttribute('aria-label','Photograph');
    photo = element(stage, 'img', 'album-image');
    photo.draggable = false;
    caption = element(figure, 'figcaption', 'album-caption');
    caption.setAttribute('aria-live','polite');
    const footer = element(dialog, 'div', 'album-steps');
    action(footer, 'album-prev', 'Previous', () => show(index - 1));
    count = element(footer, 'span', 'album-position');
    action(footer, 'album-next', 'Next', () => show(index + 1));
    dialog.addEventListener('keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.target === stage) return;
      const offset = {ArrowRight:1,ArrowLeft:-1,Home:-index,End:slides.length-1-index}[event.key];
      if (typeof offset === 'number') {
        event.preventDefault();
        show(index + offset);
      }
    });
    let swipe;
    stage.addEventListener('pointerdown', event => {
      swipe = event.pointerType === 'touch' && event.isPrimary && !stage.classList.contains('zoomed')
        ? {id:event.pointerId, x:event.clientX, y:event.clientY} : null;
    });
    stage.addEventListener('pointercancel', () => { swipe = null; });
    stage.addEventListener('pointerup', event => {
      const from = swipe;
      swipe = null;
      if (!from || from.id !== event.pointerId) return;
      const dx = event.clientX - from.x;
      if (Math.abs(dx) > 36 && Math.abs(dx) > 1.5 * Math.abs(event.clientY-from.y)) show(index + (dx < 0 ? 1 : -1));
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) (returnTo === strip && reduced.matches ? strip : opener).focus({preventScroll:true});
    });
  }
  return open;
}
