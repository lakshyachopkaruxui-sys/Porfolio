(() => {
  'use strict';

  // The ticket click is the owner's explicit sound-enabled Play entry.
  // Keep one resumed context in the persistent shell while the model loads.
  function unlockPlayNarration() {
    try {
      const saved=JSON.parse(localStorage.getItem('lakshya-bicycle-v1')||'null');
      if(saved?.tourVoice===false)return;
      const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
      const context=window.__portfolioNarrationContext ||=new Context();
      if(context.state==='suspended')void context.resume().catch(()=>{});
    } catch {}
  }
  window.__unlockPortfolioNarration=unlockPlayNarration;
  const stateKey = 'portfolioShellRoute';
  const childStateKey = 'portfolioShellChildState';
  const entranceTitle = document.title;
  const entrance = document.querySelector('main');
  const entranceThemeMeta = document.querySelector('meta[name="theme-color"]');
  const entranceThemeColor = entranceThemeMeta?.content;
  let themeMeta = entranceThemeMeta;
  let frame;
  let lastRoute;
  let handoff;
  let documentArrival;
  let documentReveal;
  let documentWait;

  // A change of document precedes the destination's own scripts and styles.
  // Cover cold frames immediately, but never flash a spinner on fast links.
  function clearWait() {
    if (!documentWait) return;
    clearTimeout(documentWait.delay);
    clearTimeout(documentWait.deadline);
    documentWait.layer.remove();
    documentWait = null;
  }
  function waitForDocument(route, cold) {
    clearWait();
    if (!route.startsWith('/normal-portfolio/')) return;
    const next = new URL(route, location.origin);
    const sharedCase = document.body.dataset.caseEntry;
    const inline = cold && sharedCase && next.hash === '#project-' + sharedCase;
    const layer = document.createElement('div');
    layer.className = 'folio-wait';
    layer.id = 'portfolio-loading';
    layer.setAttribute('role','status');
    layer.style.pointerEvents = 'none';
    if (surfaceColor(route) === 'var(--shell-normal-slate)') layer.dataset.slate = '';
    const text = document.createElement('span');
    text.className = 'wait-title';
    text.textContent = next.hash.startsWith('#project-') ? 'Loading case study…' :
      next.pathname.endsWith('/map.html') ? 'Loading map…' : 'Loading portfolio…';
    layer.append(text);
    const task = documentWait = {layer, path:next.pathname, caseId:inline ? sharedCase : null};
    const display = () => {
      if (documentWait !== task) return;
      if (inline) {
        layer.dataset.inline = '';
        entrance.querySelector('h1')?.after(layer);
      } else document.body.append(layer);
    };
    if (cold && !inline && !reduceMotion.matches) {
      layer.dataset.cold = '';
      display();
    } else task.delay = setTimeout(display,280);
    // A failed navigation must never strand the previous document under a veil.
    task.deadline = setTimeout(clearWait,12000);
  }
  addEventListener('pagehide',clearWait);
  addEventListener('keydown',event => { if (event.key === 'Escape') clearWait(); });
  const pageGroup = route => route.startsWith('/bicycle-world/') ? 'play' : 'portfolio';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fadeEase = 'cubic-bezier(.4, 0, .2, 1)';

  function clearHandoff() {
    if (!handoff) return;
    clearTimeout(handoff.timeout);
    handoff.layer.remove();
    handoff = undefined;
  }

  function settleDocument(route, caseId) {
    const target = new URL(route, location.origin);
    if (documentWait?.path === target.pathname &&
        (!documentWait.caseId || documentWait.caseId === caseId)) clearWait();
    if (!documentArrival) return;
    if (target.pathname !== documentArrival.pathname || (documentArrival.caseId && caseId !== documentArrival.caseId)) return;
    documentArrival = null;
    if (!reduceMotion.matches && frame?.animate) {
      documentReveal = frame.animate([{opacity: .88}, {opacity: 1}], {duration: 165, easing: 'ease-out'});
    }
  }

  function settleHandoff(route) {
    settleDocument(route);
    const current = handoff;
    if (!current?.navigated || current.revealing || pageGroup(route) !== pageGroup(current.route)) return;
    current.revealing = true;
    clearTimeout(current.timeout);
    current.layer.style.pointerEvents = 'none';
    const reveal = current.layer.animate([{opacity: 1}, {opacity: 0}], {
      duration: reduceMotion.matches ? 0 : 480, easing: fadeEase, fill: 'forwards',
    });
    reveal.finished.then(() => {
      if (handoff === current) clearHandoff();
    }, () => {});
  }

  function surfaceColor(route) {
    if (pageGroup(route) === 'play') return 'var(--shell-play)';
    let theme = document.documentElement.dataset.normalTheme;
    try { theme = localStorage.getItem('lakshya-normal-theme') || theme; } catch {}
    return theme === 'slate' ? 'var(--shell-normal-slate)' : 'var(--shell-normal-light)';
  }

  async function switchApp(route, quiet) {
    clearHandoff();
    const current = frame && routeFrom(frame.contentWindow.location.href);
    const moving = current && pageGroup(current) !== pageGroup(route);
    if (!moving || quiet || reduceMotion.matches || typeof Element.prototype.animate !== 'function') {
      record(route,null,'pushState');
      showApp(route, null, quiet);
      return;
    }
    const layer = document.createElement('div');
    layer.id = 'portfolio-handoff';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    layer.style.backgroundColor = surfaceColor(route);
    const state = handoff = {layer, route, navigated: false, revealing: false};
    await layer.animate([{opacity: 0}, {opacity: 1}], {
      duration: 300, easing: fadeEase, fill: 'forwards',
    }).finished.catch(() => {});
    if (handoff !== state) return;
    state.navigated = true;
    state.timeout = setTimeout(() => settleHandoff(route), 8000);
    record(route,null,'pushState');
    showApp(route);
  }

  function applyThemeColor(color) {
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return false;
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = 'theme-color';
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = color;
    return true;
  }

  function restoreEntranceTheme() {
    if (entranceThemeMeta) {
      themeMeta = entranceThemeMeta;
      themeMeta.content = entranceThemeColor;
    } else {
      themeMeta?.remove();
      themeMeta = null;
    }
  }

  function routeFrom(value) {
    try {
      const url = new URL(value, location.origin);
      if (url.origin !== location.origin ||
          !/^\/(normal-portfolio|bicycle-world\/dist)\//.test(url.pathname) ||
          /\.[^/]+$/.test(url.pathname) && !url.pathname.endsWith('.html')) return null;
      const projectPage = /^\/normal-portfolio\/work\/([a-z0-9-]+)\/?$/.exec(url.pathname);
      if (projectPage) return '/normal-portfolio/?filter=all#project-' + projectPage[1];
      if (window.portfolioPlayBlocked && url.pathname.startsWith('/bicycle-world/')) {
        const project = /^#(?:portfolio\/)?project-([a-z0-9-]+)$/.exec(url.hash);
        return project && project[1] !== 'portfolio-world' ? '/normal-portfolio/#project-' + project[1] : '/normal-portfolio/play-on-desktop.html';
      }
      return url.pathname + url.search + url.hash;
    } catch {
      return null;
    }
  }

  function record(route, childState = null, method = 'replaceState') {
    // Keep the case address shareable while the child retains its filter and reading state.
    const project = /^\/normal-portfolio\/(?:\?[^#]*)?#project-([a-z0-9-]+)$/.exec(route || '');
    const address = project ? '/normal-portfolio/work/' + project[1] + '/' : '/';
    history[method]({...history.state, [stateKey]: route, [childStateKey]:childState}, '', address);
  }

  function showEntrance() {
    clearWait();
    if (document.body.dataset.caseEntry) { location.replace('/'); return; }
    clearHandoff();
    void window.__portfolioNarrationContext?.suspend().catch(()=>{});
    frame?.remove();
    frame = undefined;
    entrance.hidden = false;
    document.documentElement.classList.remove('portfolio-app-open');
    document.title = entranceTitle;
    restoreEntranceTheme();
    const selector = lastRoute?.startsWith('/bicycle-world/') ? 'a.play' : 'a.work';
    document.querySelector(selector)?.focus({preventScroll:true});
  }

  function revealCaseFrame(animate = true) {
    if (!frame?.hasAttribute('data-awaiting-case')) return;
    frame.removeAttribute('data-awaiting-case');
    frame.inert = false;
    entrance.hidden = true;
    document.documentElement.classList.add('portfolio-app-open');
    if (animate && !reduceMotion.matches && frame.animate) {
      frame.animate([{opacity: .85}, {opacity: 1}], {duration: 160, easing: 'ease-out'});
    }
    frame.focus({preventScroll: true});
    frame.contentDocument?.querySelector('#case-title')?.focus({preventScroll: true});
  }

  function showApp(route, childState = null, quiet = false, restoring = false) {
    clearWait();
    documentReveal?.cancel();
    documentArrival = null;
    if(!route.startsWith('/bicycle-world/'))void window.__portfolioNarrationContext?.suspend().catch(()=>{});
    lastRoute = route;
    if (frame) {
      if (!route.endsWith('#project-' + document.body.dataset.caseEntry)) revealCaseFrame(false);
      frame.style.backgroundColor = surfaceColor(route);
      const current = frame.contentWindow.location;
      const next = new URL(route,location.origin);
      if (current.pathname === next.pathname) {
        frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
      } else {
        if (!quiet && current.pathname.startsWith('/normal-portfolio/') && next.pathname.startsWith('/normal-portfolio/')) {
          // Keep native loading on the old document. Only the readable destination
          // settles, so a slow connection never waits behind an opaque transition.
          documentArrival = {pathname: next.pathname, caseId: /^#project-([a-z0-9-]+)$/.exec(next.hash)?.[1]};
        }
        // The Play handoff already covers the old surface while the frame changes.
        if (pageGroup(route)==='portfolio') {
          frame.dataset.portfolioRestore = 'true';
          waitForDocument(route, false);
        }
        current.replace(route);
      }
      return;
    }
    document.querySelectorAll('video').forEach(video => video.pause());
    frame = document.createElement('iframe');
    frame.id = 'portfolio-app';
    frame.style.backgroundColor = surfaceColor(route);
    frame.title = route.startsWith('/bicycle-world/') ? 'Lakshya’s bicycle garden' : 'Lakshya’s portfolio';
    frame.allow = 'autoplay; clipboard-write; fullscreen';
    frame.allowFullscreen = true;
    if (restoring) frame.dataset.portfolioRestore = 'true';
    waitForDocument(route, true);
    frame.src = route;
    frame.addEventListener('load', () => {
      if (!frame) return;
      const view = frame.contentWindow;
      if (view.location.origin !== location.origin) return;
      if (view.location.pathname === '/') {
        record(null);
        showEntrance();
        return;
      }
      const current = routeFrom(view.location.href);
      if (current) {
        settleHandoff(current);
        record(current,view.history.state);
        lastRoute = current;
        frame.title = view.document.title;
        document.title = view.document.title;
        const color = view.document.querySelector('meta[name="theme-color"]')?.content;
        if (!applyThemeColor(color)) restoreEntranceTheme();
        // Focus the browsing context so the existing keyboard controls receive input.
        // Images can finish long after the reader becomes interactive. Refocusing
        // its browsing context here would displace an already focused inner control.
        if (!frame.hasAttribute('data-awaiting-case') && document.activeElement !== frame) {
          frame.focus({preventScroll: true});
        }
      }
    });
    if (document.body.dataset.caseEntry && route.endsWith('#project-' + document.body.dataset.caseEntry)) {
      // A cold shared /work/ link has real HTML. Keep its introduction readable
      // until the enhanced reader or its recovery view is ready to take over.
      frame.setAttribute('data-awaiting-case', '');
      frame.inert = true;
    } else {
      entrance.hidden = true;
      document.documentElement.classList.add('portfolio-app-open');
    }
    document.body.appendChild(frame);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('.stop > a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const route = routeFrom(link.href);
    if (!route) return;
    event.preventDefault();
    if(route.startsWith('/bicycle-world/'))unlockPlayNarration();
    record(route, null, 'pushState');
    showApp(route);
  });

  // Same-origin child history must be registered before a visitor can immediately
  // go back again. Other cross-document notifications can stay asynchronous.
  window.portfolioRecordChildRoute = (sender, data) => {
    if (!frame || sender !== frame.contentWindow) return;
    const route = routeFrom(data.route);
    if (!route) return;
    record(route, data.state, data.action === 'push' ? 'pushState' : 'replaceState');
    lastRoute = route;
    if (typeof data.title === 'string') {
      frame.title = data.title;
      document.title = data.title;
    }
  };

  addEventListener('message', event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== location.origin) return;
    if (event.data?.type === 'lakshya:case-ready') {
      settleDocument(frame.contentWindow.location.href, event.data.id);
      if (event.data.id === document.body.dataset.caseEntry) revealCaseFrame();
      return;
    }
    if (event.data?.type === 'lakshya:theme-color') {
      if (applyThemeColor(event.data.color)) frame.style.backgroundColor = event.data.color;
      return;
    }
    if (event.data?.type === 'lakshya:entrance') {
      record(null, null, 'pushState');
      showEntrance();
      return;
    }
    if (!['lakshya:route','lakshya:navigate','lakshya:surface-ready'].includes(event.data?.type)) return;
    const route = routeFrom(event.data.route);
    if (!route) return;
    if (event.data.type === 'lakshya:navigate') {
      void switchApp(route,event.data.quiet === true);
      return;
    }
    if (event.data.type === 'lakshya:surface-ready') {
      settleHandoff(route);
      return;
    }
    window.portfolioRecordChildRoute(event.source, event.data);
  });

  addEventListener('popstate', () => {
    clearHandoff();
    const route = routeFrom(history.state?.[stateKey]);
    if (!route) showEntrance();
    else showApp(route,history.state?.[childStateKey],false,true);
  });

  const requested = location.pathname === '/' && routeFrom(new URLSearchParams(location.hash.slice(1)).get('open'));
  const restored = routeFrom(history.state?.[stateKey]);
  if (requested) {
    record(requested);
    showApp(requested);
  } else if (restored) showApp(restored,history.state?.[childStateKey],false,
    performance.getEntriesByType('navigation')[0]?.type === 'back_forward');
  else if (document.body.dataset.caseEntry) {
    const route = '/normal-portfolio/?filter=all#project-' + document.body.dataset.caseEntry;
    record(route);
    showApp(route);
  }
})();
