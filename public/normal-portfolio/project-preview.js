// Optional previews reuse the original project recordings. Case-study films keep
// their own native controls; these muted card previews never load on page entry.
const PREVIEWS = {
  'pixel-mania': {
    src: './assets/cases/pixel-mania/evidence/homepage-to-heart.mp4',
    width: 1440, height: 1024,
  },
  giggles: {
    src: './assets/cases/giggles/tutorial/shape-turn.mp4',
    width: 576, height: 576,
  },
  syringe: {
    src: './grip-motion.mp4',
    width: 1920, height: 1080,
  },
};

export function mountProjectPreview(link, figure, projectId) {
  if (link && figure && STUDIES[projectId]) return stillPreview(link,figure,STUDIES[projectId]);
  const config = PREVIEWS[projectId];
  if (!config || !link || !figure) return {pause() {}, dispose() {}};

  // The image and its case-study link occupy separate parts of the same card.
  const card = figure.closest('.project-card') || link;
  const grid = card.closest('#project-grid');
  const doc = link.ownerDocument;
  const win = doc.defaultView;
  const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const hover = win.matchMedia?.('(hover: hover) and (pointer: fine)');
  const connection = win.navigator?.connection;
  const listeners = [];
  let video = null;
  let pointerIntent = false;
  let focusIntent = false;
  let visible = true;
  let disposed = false;
  let generation = 0;
  let pending = null;
  let intentTimer = 0, stopTimer = 0;
  let failed = false;

  function listen(target, type, listener) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, listener);
    listeners.push(() => target.removeEventListener(type, listener));
  }

  function allowed() {
    return !disposed && visible && !doc.hidden && !reduced?.matches && grid?.dataset.format !== 'notes'
      && !doc.documentElement.classList.contains('reduce-motion')
      && !connection?.saveData && !/2g/.test(connection?.effectiveType)
      && (pointerIntent || focusIntent) && !doc.querySelector('dialog[open],.case-paper');
  }

  function stopMedia() {
    win.clearTimeout(intentTimer);
    win.clearTimeout(stopTimer);
    generation++;
    pending = null;
    figure.classList.remove('is-preview-playing');
    if (!video) return;
    // Leave the last frame intact while the still photograph fades back.
    video.pause();
  }

  function pause() {
    pointerIntent = false;
    focusIntent = false;
    stopMedia();
  }

  function reveal() {
    if (allowed() && pending !== null && video && !video.paused && video.readyState >= 2) {
      if (!figure.classList.contains('is-preview-playing')) {
        figure.classList.add('is-preview-playing');
        // A glance is enough. Full video controls belong to the case reader.
        stopTimer = win.setTimeout(pause, 4400);
      }
    } else if (video && !allowed()) {
      stopMedia();
    }
  }

  function createVideo() {
    video = doc.createElement('video');
    video.className = 'project-preview';
    video.width = config.width;
    video.height = config.height;
    video.preload = 'none';
    video.autoplay = false;
    video.controls = false;
    // One pass communicates the interaction without looping behind a reader.
    video.loop = false;
    listen(video, 'ended', pause);
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.tabIndex = -1;
    video.setAttribute('aria-hidden', 'true');
    listen(video, 'playing', reveal);
    listen(video, 'pause', () => { if (video.paused) figure.classList.remove('is-preview-playing'); });
    listen(video, 'error', () => { failed = true; pause(); });
    // Assigning the URL is delayed until an allowed visitor action reaches here.
    video.src = new URL(config.src, import.meta.url).href;
    figure.append(video);
  }

  function start() {
    win.clearTimeout(intentTimer);
    if (allowed() && pending === null) intentTimer=win.setTimeout(play, 240);
  }

  function play() {
    if (!allowed() || pending !== null) return;
    if (!video) createVideo();
    if (failed) { failed = false; video.load(); }
    if (video.readyState && video.currentTime) video.currentTime = 0;
    const attempt = ++generation;
    pending = attempt;
    try {
      Promise.resolve(video.play()).then(() => {
        // A settled old request cannot reveal a preview after leave, suspension
        // or disposal, nor interfere with a newer deliberate playback request.
        if (disposed || !allowed()) {
          video.pause();
          figure.classList.remove('is-preview-playing');
          return;
        }
        if (generation === attempt && pending === attempt) reveal();
      }, () => {
        if (generation === attempt && !disposed) pause();
      });
    } catch {
      if (generation === attempt) pause();
    }
  }

  listen(doc, 'click', () => { if (doc.querySelector('dialog[open]')) pause(); });
  listen(figure, 'pointerenter', event => {
    if (event.isTrusted === false || !hover?.matches || doc.querySelector('.case-paper')
      || !['mouse', 'pen'].includes(event.pointerType)) return;
    pointerIntent = true;
    start();
  });
  listen(figure, 'pointerleave', () => {
    pointerIntent = false;
    if (!focusIntent) stopMedia();
  });
  listen(link, 'focus', () => {
    // Touch focus does not start a video. Keyboard navigation retains a preview.
    if (!link.matches(':focus-visible') || doc.querySelector('.case-paper')) return;
    focusIntent = true;
    start();
  });
  listen(link, 'blur', () => {
    focusIntent = false;
    if (!pointerIntent) stopMedia();
  });
  listen(card, 'pointerdown', pause);
  listen(doc, 'keydown', event => { if (event.key === 'Escape') pause(); });
  listen(doc, 'visibilitychange', () => { if (doc.hidden) pause(); });
  listen(reduced, 'change', () => { if (reduced.matches) pause(); });
  listen(hover, 'change', () => {
    if (hover.matches) return;
    pointerIntent = false;
    if (!focusIntent) stopMedia();
  });
  listen(connection, 'change', () => { if (connection.saveData) pause(); });

  const observer = typeof win.IntersectionObserver === 'function'
    ? new win.IntersectionObserver(entries => {
      const entry = entries.find(item => item.target === figure);
      if (!entry) return;
      visible = entry.isIntersecting;
      if (!visible) pause();
      // Keyboard focus can scroll the card onscreen before the observer reports
      // that movement. Only a fresh intent retained after the last exit resumes.
      else start();
    }) : null;
  observer?.observe(figure);

  return {
    pause,
    dispose() {
      if (disposed) return;
      pause();
      disposed = true;
      observer?.disconnect();
      for (const remove of listeners.splice(0)) remove();
      if (video) {
        video.removeAttribute('src');
        video.load();
        video.remove();
      }
    },
  };
}

// Go from a field photograph to the design it informed. Wait for deliberate
// interest in the image and only then request the original project artwork.
const STUDIES = {
  'workplace-mode':['workplace-mode/audio-refinement/playback-status.webp','Playback pending'],
  'jan-aushadhi':['jan-aushadhi/presentation-20261108/card-app-original-v2.webp','Pickup concept'],
  tear:['tear/earlier-shadow-room-tear-preview.webp','Early environment'],
  'dhan-drishti':['dhan-drishti/visuals/concept-aeroponic-rice-640.webp','Aeroponic concept']
};
function stillPreview(link,figure,[path,label]){
  const events = new AbortController();
  const options = {signal:events.signal};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const grid = figure.closest('#project-grid');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let panel, timer, serial=0;
  const visible=()=>{
    const bounds=figure.getBoundingClientRect();
    return bounds.width>0 && bounds.height>0 && bounds.top<innerHeight && bounds.bottom>0;
  };
  const allowed=()=>figure.isConnected && !document.hidden && !reduced.matches &&
    !document.documentElement.classList.contains('reduce-motion') &&
    !navigator.connection?.saveData && !/2g/.test(navigator.connection?.effectiveType) &&
    !document.querySelector('dialog[open],.case-paper') && (grid?.dataset.format||'gallery')==='gallery' && visible();
  function pause(){
    clearTimeout(timer);
    serial++;
    panel?.classList.remove('shown');
    figure.classList.remove('is-preview-playing');
  }
  function request(){
    pause();
    // Keyboard focus and pointer entry can precede the observer notification
    // for a newly scrolled card. Check its actual bounds after the dwell.
    if (document.querySelector('.case-paper')) return;
    const run=serial;
    timer=setTimeout(async()=>{
      if(!allowed()||run!==serial)return;
      if(!panel){
        panel=document.createElement('span');
        panel.className='process-reveal';
        panel.setAttribute('aria-hidden','true');
        const image=new Image();
        image.alt='';
        image.decoding='async';
        image.src=new URL('./assets/cases/'+path,import.meta.url).href;
        const caption=document.createElement('span');
        caption.textContent=label;
        panel.append(image,caption);
        figure.append(panel);
      }
      try { await panel.firstChild.decode(); }
      catch { if (run===serial) {panel.remove();panel=null;} return; }
      if(run===serial&&allowed()) {
        panel.classList.add('shown');
        figure.classList.add('is-preview-playing');
        timer=setTimeout(pause,4400);
      }
    },320);
  }
  figure.addEventListener('pointerenter',e=>{
    if (e.pointerType==='mouse' || (hover.matches && e.pointerType==='pen')) request();
  },options);
  figure.addEventListener('pointerdown',pause,options);
  figure.addEventListener('pointerleave',pause,options);
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))request()},options);
  link.addEventListener('blur',pause,options);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')pause()},options);
  document.addEventListener('visibilitychange',pause,options);
  reduced.addEventListener('change',pause,options);
  hover.addEventListener('change',pause,options);
  navigator.connection?.addEventListener?.('change',pause,options);
  const observer=window.IntersectionObserver && new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting && panel?.classList.contains('shown')) pause();
  });
  observer?.observe(figure);
  return {pause,dispose(){pause();events.abort();observer?.disconnect();panel?.remove()}};
}
