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
  let documentWait;
  // Navigate in the click task. Delay only the indication for a slow response.
  // Pages serves /map.html and /play-on-desktop.html at extensionless
  // addresses. Match the final document even when a legacy link redirects.
  const pagePath = path => path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  const pageGroup = route => route.startsWith('/bicycle-world/') ? 'play' : 'portfolio';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fadeEase = 'cubic-bezier(.22,.72,.21,1)';
  let departing;
  function clearWait(animate = false) {
    const task = documentWait;
    if (!task) return;
    documentWait = null;
    clearTimeout(task.delay);
    clearTimeout(task.deadline);
    const layer = task.layer;
    layer.style.pointerEvents = 'none';
    if (animate === true && !task.quiet && !reduceMotion.matches && layer.isConnected && layer.animate) {
      departing?.remove();
      departing = layer;
      const opacity = getComputedStyle(layer).opacity;
      layer.getAnimations?.().forEach(effect=>effect.cancel());
      const fade = layer.animate([{opacity}, {opacity:0}], {duration:170,easing:fadeEase,fill:'forwards'});
      const finish=()=>{layer.remove();if(departing===layer)departing=null;};
      fade.finished.then(finish,finish);
    } else layer.remove();
  }
  function artwork(play) {
    const figure=document.createElement('div');
    figure.className='transfer-sketch';
    figure.setAttribute('aria-hidden','true');
    const drawing=play
      ? '<g class="transfer-bike"><circle cx="78" cy="43" r="12"/><circle cx="118" cy="43" r="12"/><path d="M78 43 90 26 98 43H78M98 43l13-18-21 1-4-8m-6 0h11m27 25-10-27h8q7 1 3 5"/><circle cx="98" cy="43" r="2.7"/></g>'
      : '<g class="transfer-pen"><path d="m94 47 8-16 33-27 8 10-34 27-15 6 4-8m4-8 7 10m19-31 8 10M105 35l26-21"/><path d="m94 47 3-5 2 3z"/></g>';
    const line=play?'M5 56q29-5 57-1t67 0q24-3 57 1':'M5 49q30-4 66-2t66-2q21-2 46 2';
    figure.innerHTML='<svg viewBox="0 0 192 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1"><path class="transfer-stroke" d="'+line+'"/>'+drawing+'</svg>';
    return figure;
  }
  function waitForDocument(route,cold,quiet=false,crossing=false) {
    const target=new URL(route,location.origin);
    const play=pageGroup(route)==='play';
    const inline=cold && document.body.dataset.caseEntry && target.hash==='#project-'+document.body.dataset.caseEntry;
    const layer=document.createElement('div');
    layer.id=crossing?'portfolio-handoff':'portfolio-loading';
    layer.className='folio-wait';
    layer.setAttribute('role','status');
    layer.setAttribute('aria-live','polite');
    const slate=!play && surfaceColor(route)==='var(--shell-normal-slate)';
    if (slate) layer.dataset.slate='';
    if (quiet || reduceMotion.matches) layer.dataset.quiet='';
    const text=document.createElement('span');
    text.className='wait-title';
    text.textContent=play?'Opening the garden…':target.hash.startsWith('#project-')?'Opening the case study…':
      pagePath(target.pathname).endsWith('/map')?'Opening the map…':pagePath(target.pathname).endsWith('/play-on-desktop')?'Play on desktop':'Opening the portfolio…';
    if (!inline) {
      layer.dataset.destination=play?'garden':'paper';
      const brand=document.createElement('span');
      brand.className='transfer-logo';
      brand.setAttribute('aria-hidden','true');
      layer.append(brand,artwork(play));
    } else layer.dataset.inline='';
    layer.append(text);
    const task=documentWait={layer,path:pagePath(target.pathname),caseId:inline?document.body.dataset.caseEntry:null,quiet};
    function show() {
      if (documentWait!==task) return;
      if (inline) entrance.querySelector('h1')?.after(layer);
      else document.body.append(layer);
    }
    if ((cold && !inline) || crossing) {
      layer.dataset.cold='';
      if (crossing) layer.dataset.crossing='';
      show();
    } else task.delay=setTimeout(show,240);
    // Slow or interrupted networks must leave a working way back.
    task.deadline=setTimeout(()=>{if(documentWait===task)clearWait();},10000);
  }
  function clearHandoff(){
    clearWait();
    departing?.remove();
    departing=null;
  }
  addEventListener('pagehide',clearHandoff);
  addEventListener('keydown',event=>{if(event.key==='Escape')clearHandoff()});
  function settleDocument(route,caseId) {
    const target=new URL(route,location.origin);
    if (documentWait?.path===pagePath(target.pathname) && (!documentWait.caseId || documentWait.caseId===caseId)) {
      clearWait(true);
    }
  }
  function settleHandoff(route){settleDocument(route);}
  function surfaceColor(route) {
    if (pageGroup(route)==='play') return 'var(--shell-play)';
    let theme = document.documentElement.dataset.normalTheme;
    try { theme = localStorage.getItem('lakshya-normal-theme') || theme; } catch {}
    return theme === 'slate' ? 'var(--shell-normal-slate)' : 'var(--shell-normal-light)';
  }
  function switchApp(route,quiet) {
    record(route,null,'pushState');
    showApp(route,null,quiet);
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
        return project && project[1] !== 'portfolio-world' ? '/normal-portfolio/#project-' + project[1] : '/normal-portfolio/play-on-desktop';
      }
      return (url.pathname === '/normal-portfolio/map.html' ? pagePath(url.pathname) : url.pathname) + url.search + url.hash;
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
    clearHandoff();
    if (document.body.dataset.caseEntry) { location.replace('/'); return; }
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
    clearHandoff();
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
        const crossing=pageGroup(current.pathname)!==pageGroup(next.pathname);
        if (pageGroup(route)==='portfolio') frame.dataset.portfolioRestore='true';
        else delete frame.dataset.portfolioRestore;
        waitForDocument(route,false,quiet,crossing);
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
      if (current && pagePath(new URL(lastRoute,location.origin).pathname)===pagePath(view.location.pathname)) {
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
      if (pagePath(frame.contentWindow.location.pathname) === pagePath(new URL(lastRoute,location.origin).pathname) && applyThemeColor(event.data.color)) frame.style.backgroundColor = event.data.color;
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
