// The selected LC mark resolves from printed fragments, then becomes the real header logo.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const EASE_MOVE = 'cubic-bezier(0.77, 0, 0.175, 1)';
let sharedIntro;

export function getWelcomeIntro() {
  return sharedIntro || (sharedIntro = mountWelcomeIntro());
}

export function mountWelcomeIntro() {
  const revealSubscribers = new Set();
  const finishSubscribers = new Set();
  let current = null;
  let generation = 0;
  let destroyed = false;
  const available = typeof window !== 'undefined' && typeof document !== 'undefined';
  const win = available ? window : null;
  const doc = available ? document : null;
  const preference = win?.matchMedia?.('(prefers-reduced-motion: reduce)');

  function notify(subscribers, value) {
    for (const callback of subscribers) {
      try { callback(value); } catch { /* Optional observers cannot strand the opening. */ }
    }
  }
  function eligible(force) {
    if (preference?.matches || !available || destroyed || doc.hidden || doc.querySelector('dialog[open]')) return false;
    if (!force && win.location.hash && win.location.hash !== '#top') return false;
    if (!force && ((!win.location.hash && Math.abs(win.scrollY || 0) > 2) ||
      win.performance?.getEntriesByType?.('navigation')?.[0]?.type === 'back_forward')) return false;
    // The Portfolio ticket uses ?entry=work. A saved list or a history
    // traversal must restore the visitor's position without a new greeting.
    const params = new URLSearchParams(win.location.search);
    if (!force && (params.has('view') || params.has('filter') ||
        win.history.state?.workReturn || win.frameElement?.dataset.portfolioRestore === 'true')) return false;
    const focus = doc.activeElement;
    return force || !focus || focus === doc.body || focus === doc.documentElement;
  }
  function begin(force = false) {
    if (current) return current.promise;
    if (!eligible(force)) return Promise.resolve({shown: false, reason: 'ineligible'});
    const sourceLogo = doc.querySelector('.wordmark .brand-logo');
    if (!sourceLogo?.outerHTML) return Promise.resolve({shown: false, reason: 'missing-logo'});
    const dialog = doc.createElement('dialog');
    if (typeof dialog.showModal !== 'function' || typeof dialog.animate !== 'function') {
      return Promise.resolve({shown: false, reason: 'unsupported'});
    }
    const id = ++generation;
    const initialScroll = win.scrollY || 0;
    const timers = new Set();
    const effects = new Set();
    const removeListeners = [];
    const restorers = [];
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    const run = {id, dialog, promise, phase: 'composition', shown: false, revealed: false};
    current = run;
    dialog.id = 'welcome-intro';
    dialog.style.width = `${win.innerWidth}px`;
    dialog.style.height = `${win.innerHeight}px`;
    dialog.setAttribute('aria-label', 'Welcome to Lakshya Chopkar’s portfolio');
    dialog.dataset.phase = 'composition';
    // Trusted SVG from this page is reused without a network request or font substitution.
    const mark = sourceLogo.outerHTML;
    dialog.innerHTML = `<div class="welcome-backdrop" aria-hidden="true"></div>
      <div class="welcome-composition" aria-hidden="true">
        <div class="welcome-logo"><div class="welcome-logo-plane">
          <div class="welcome-slice welcome-slice-top">${mark}</div>
          <div class="welcome-slice welcome-slice-middle">${mark}</div>
          <div class="welcome-slice welcome-slice-bottom">${mark}</div>
          <div class="welcome-assembled">${mark}</div>
        </div></div>
        <div class="welcome-caption"><p class="welcome-name">Lakshya Chopkar</p><p>AI-Native Experience Designer</p></div>
      </div>
      <div class="welcome-meta"><button class="welcome-skip" type="button">Skip intro
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h12M9 4l5 5-5 5"/></svg>
      </button></div>`;
    const sketch = doc.querySelector('#studio-frame .flight-sketch');
    const birds = sketch?.cloneNode(true);
    if (birds) {
      birds.setAttribute('class','welcome-birds');
      dialog.querySelector('.welcome-composition').append(birds);
    }
    const live = () => current?.id === id;
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      removeListeners.push(() => target.removeEventListener(type, handler, options));
    };
    function finish(reason) {
      if (!live()) return;
      current = null;
      for (const timer of timers) win.clearTimeout(timer);
      timers.clear();
      for (const animation of effects) {
        try { animation.cancel(); } catch { /* One failed effect cannot retain a modal opening. */ }
      }
      effects.clear();
      for (const remove of removeListeners) {
        try { remove(); } catch { /* Continue releasing the other owned listeners. */ }
      }
      // The real header must survive every interruption, including a failed flight.
      for (const restore of restorers) {
        try { restore(); } catch { /* Always release the dialog. */ }
      }
      try { if (dialog.open) dialog.close(); } catch { /* Removal is the final fallback. */ }
      dialog.remove();
      doc.documentElement.dataset.welcomeState = reason;
      const result = {shown: run.shown, reason};
      resolve(result);
      notify(finishSubscribers, result);
    }
    run.finish = finish;
    const after = (callback, delay) => {
      const timer = win.setTimeout(() => {
        timers.delete(timer);
        if (!live()) return;
        try { callback(); } catch { finish('error'); }
      }, delay);
      timers.add(timer);
    };
    const animate = (element, frames, timing) => {
      const animation = element.animate(frames, {...timing, fill: 'both'});
      effects.add(animation);
      animation.finished?.catch(() => {});
      return animation;
    };
    const reveal = () => {
      if (!live() || run.revealed) return;
      run.revealed = true;
      run.phase = 'revealing';
      dialog.dataset.phase = 'revealing';
      doc.documentElement.dataset.welcomeState = 'revealing';
      notify(revealSubscribers, {reduced: Boolean(preference?.matches)});
    };
    try {
      doc.body.append(dialog);
      if (win.getComputedStyle(dialog).getPropertyValue('--welcome-ready').trim() !== '1') {
        finish('unsupported-style');
        return promise;
      }
      dialog.showModal();
      // The parent can uncover the logo immediately, even when the project
      // catalogue or fonts are still downloading.
      if (win.parent !== win) win.parent.postMessage({type:'lakshya:surface-ready', route:win.location.href},win.location.origin);
      listen(dialog, 'click', () => finish('user-skip'));
      run.shown = true;
      doc.documentElement.dataset.welcomeState = 'composition';
      listen(dialog, 'cancel', event => { event.preventDefault(); finish('user-skip'); });
      listen(doc, 'keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || ['Shift', 'Control', 'Meta', 'Alt'].includes(event.key)) return;
        if (event.key === 'Escape') event.preventDefault();
        finish('keyboard');
      }, true);
      listen(dialog, 'wheel', () => finish('user-skip'), {passive: true});
      listen(dialog, 'touchmove', () => finish('user-skip'), {passive: true});
      listen(win, 'pagehide', () => finish('navigation'));
      listen(win, 'pageshow', event => { if (event.persisted) finish('navigation'); });
      listen(win, 'hashchange', () => finish('navigation'));
      listen(win, 'popstate', () => finish('navigation'));
      listen(win, 'scroll', () => { if (Math.abs((win.scrollY || 0) - initialScroll) > 2) finish('restored-scroll'); }, {passive: true});
      const width = win.innerWidth, height = win.innerHeight;
      listen(win, 'resize', () => {
        if (win.innerWidth !== width || win.innerHeight !== height) finish('resize');
      });
      listen(doc, 'visibilitychange', () => { if (doc.hidden) finish('hidden'); });
      if (preference?.addEventListener) listen(preference, 'change', () => finish('preference'));
      after(() => finish('timeout'), 6500);
      const logo = dialog.querySelector('.welcome-logo');
      const caption = dialog.querySelector('.welcome-caption');
      const viewBox = sourceLogo.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
      const ratio = viewBox?.length === 4 && viewBox.every(Number.isFinite) && viewBox[2] > 0 && viewBox[3] > 0
        ? viewBox[2] / viewBox[3] : 1.2;
      logo.style.aspectRatio = String(ratio);
      const sourceBox = logo.getBoundingClientRect();
      caption.style.top = `${sourceBox.bottom + Math.min(30,win.innerHeight*.036)}px`;
      // Draw the portrait's own pencil marks beside the assembled initials.
      if (birds) {
        birds.style.width = `${sourceBox.width*.33}px`;
        birds.style.left = `${sourceBox.right - sourceBox.width*.1}px`;
        birds.style.top = `${sourceBox.top - sourceBox.height*.11}px`;
        for (const line of birds.querySelectorAll('path')) {
          const length = line.getTotalLength();
          line.style.strokeDasharray = String(length);
          animate(line, [{strokeDashoffset:length}, {strokeDashoffset:0}],
            {delay:620, duration:950, easing:'cubic-bezier(.22,.58,.35,1)'});
        }
      }
      const plane = dialog.querySelector('.welcome-logo-plane');
      const slices = [...dialog.querySelectorAll('.welcome-slice')];
      animate(plane, [
        {transform: 'scale(1.12)'}, {transform: 'scale(1)'},
      ], {duration: 1100, easing: EASE_MOVE});
      animate(plane, [{opacity: 0}, {opacity: 1}], {duration: 540, easing: EASE_OUT});
      const offsets = ['translate(19%, -6%)', 'translate(-14%, 0)', 'translate(10%, 7%)'];
      slices.forEach((slice, index) => animate(slice, [
        {transform: offsets[index]}, {transform: 'translate(0, 0)'},
      ], {duration: 900, delay: index * 75, easing: EASE_OUT}));
      animate(caption, [
        {opacity: 0, transform: 'translate(-50%, 12px)'}, {opacity: 1, transform: 'translate(-50%, 0)'},
      ], {duration: 540, delay: 460, easing: EASE_OUT});
      after(() => {
        dialog.dataset.phase = 'resolved';
        doc.documentElement.dataset.welcomeState = 'resolved';
        animate(dialog.querySelector('.welcome-assembled'), [{opacity: 0}, {opacity: 1}], {duration: 100, easing: EASE_OUT});
        slices.forEach(slice => animate(slice, [{opacity: 1}, {opacity: 0}], {duration: 100, easing: EASE_OUT}));
      }, 1150);

      // Both marks have an SVG viewBox. Fit the ink to the middle of the
      // destination, including the square touch boxes used on narrow screens.
      function land(mark, target, centered, duration) {
        const dest = target?.getBoundingClientRect();
        const start = mark.getBoundingClientRect();
        if (!dest?.width || !dest.height || !start.width || !start.height ||
            dest.top < -1 || dest.left < -1 || dest.bottom > win.innerHeight + 1 ||
            dest.right > win.innerWidth + 1 || win.getComputedStyle(target).visibility === 'hidden') {
          animate(mark, [{opacity:1},{opacity:0}], {duration:300,easing:EASE_OUT});
          return;
        }
        const value = target.style.getPropertyValue('visibility');
        const priority = target.style.getPropertyPriority('visibility');
        restorers.push(() => value ? target.style.setProperty('visibility',value,priority) : target.style.removeProperty('visibility'));
        target.style.setProperty('visibility','hidden');
        const scale = Math.min(dest.width/start.width, dest.height/start.height);
        const x = dest.left - start.left + (dest.width - start.width*scale)/2;
        const y = dest.top - start.top + (dest.height - start.height*scale)/2;
        const origin = centered ? 'translate(-50%, -50%) ' : '';
        animate(mark, [
          {transform: origin + 'translate(0px,0px) scale(1)'},
          {transform: origin + `translate(${x}px,${y}px) scale(${scale})`},
        ], {duration,easing:EASE_MOVE});
      }
      after(() => {
        // Measure before the portrait's own short entrance changes its bounds.
        land(logo, sourceLogo, true, 1100);
        if (birds) land(birds, sketch, false, 1160);
        reveal();
        if (!live()) return;
        animate(caption, [
          {opacity:1,transform:'translate(-50%,0)'},
          {opacity:0,transform:'translate(-50%,-9px)'},
        ], {duration:280, easing:EASE_OUT});
        animate(dialog.querySelector('.welcome-meta'), [{opacity:1},{opacity:0}], {duration:200,easing:EASE_OUT});
        const unveiling = animate(dialog.querySelector('.welcome-backdrop'), [{opacity:1},{opacity:0}],
          {duration:1050,delay:95,easing:EASE_MOVE});
        // A congested main thread can start the flight late. Let the final
        // frame paint before swapping the flying mark for the real header.
        unveiling.finished.then(() => {
          if (live()) win.requestAnimationFrame(() => finish('completed'));
        }, () => finish('interrupted'));
      }, 2210);
    } catch { finish('error'); }
    return promise;
  }
  const finished = begin();
  return {
    finished,
    onReveal(callback) {
      revealSubscribers.add(callback);
      return () => revealSubscribers.delete(callback);
    },
    onFinish(callback) { finishSubscribers.add(callback); return () => finishSubscribers.delete(callback); },
    replay() { return begin(true); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      current?.finish('destroyed');
      revealSubscribers.clear();
      finishSubscribers.clear();
    },
  };
}
