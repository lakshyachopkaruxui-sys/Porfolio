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
  // Only keep a single, already open portfolio behind the small phone
  // invitation. No hidden game, eager second site or detached-frame reload.
  let resting;
  const invitation='/normal-portfolio/play-on-desktop';
  function discardResting(){
    resting?.node.remove();
    resting=null;
  }
  let lastRoute;
  let documentWait;
  // Navigate in the click task. Delay only the indication for a slow response.
  // Pages serves /map.html and /play-on-desktop.html at extensionless
  // addresses. Match the final document even when a legacy link redirects.
  const pagePath = path => path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  const summaryPath = path => pagePath(path).replace(/\/$/,'') === '/bicycle-world/dist/projects';
  const pageGroup = route => route.startsWith('/bicycle-world/') && !summaryPath(new URL(route,location.origin).pathname) ? 'play' : 'portfolio';
  // A document navigation can remain in flight after dismissing the indicator.
  let pendingPath;
  const pathOf = route => pagePath(new URL(route,location.origin).pathname);
  const superseded = route => pendingPath && pendingPath !== pathOf(route);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fadeEase = 'cubic-bezier(.22,.72,.21,1)';
  let departing;
  function clearWait(animate = false) {
    const task = documentWait;
    if (!task) return;
    documentWait = null;
    clearTimeout(task.delay);
    clearTimeout(task.deadline);
    task.watch?.disconnect();
    task.covered?.removeAttribute('data-covered');
    if (task.guarded) task.guarded.inert=false;
    const layer = task.layer;
    layer.style.pointerEvents = 'none';
    if (animate === true && !task.quiet && !reduceMotion.matches && layer.isConnected && layer.animate) {
      departing?.remove();
      departing = layer;
      const opacity = getComputedStyle(layer).opacity;
      layer.getAnimations?.().forEach(effect=>effect.cancel());
      // Clear the ink and lettering while the background is still opaque.
      // Otherwise the loading caption sits over the incoming welcome text.
      const staged=task.garden && Number(opacity)>.95;
      if (staged) {
        for (const part of layer.children) {
          part.animate([{opacity:getComputedStyle(part).opacity},{opacity:0}],
            {duration:90,easing:'ease-out',fill:'forwards'});
        }
      }
      const fade = layer.animate([{opacity}, {opacity:0}], {
        delay:staged ? 92 : 0,duration:task.garden ? 225 : 210,easing:fadeEase,fill:'both'
      });
      const finish=()=>{layer.remove();if(departing===layer)departing=null;};
      fade.finished.then(finish,finish);
    } else layer.remove();
  }
  function artwork(play) {
    const figure=document.createElement('div');
    figure.className='transfer-sketch';
    figure.setAttribute('aria-hidden','true');
    if (play) {
      figure.innerHTML=`<svg class="trail-illustration" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 215" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  <g class="trail-distance">
    <circle cx="330" cy="78" r="37" fill="#f3ca80"/>
    <path d="M77 136Q145 75 179 94T223 89Q253 59 278 83T325 108Q368 73 442 141Z" fill="#ccdfd6"/>
    <path d="M52 147Q105 111 132 118C171 125 188 84 231 102S278 143 318 118S382 95 460 151Z" fill="#b6d4c6"/>
    <g class="trail-birds" stroke="#32584e" stroke-width="1.95">
      <path d="M182 47q8-3 13 5q2-11 13-13m-2 22q5-2 9 3q1-7 9-9"/>
    </g>
  </g>
  <path d="M60 157q59-12 106 0t99 0t112 2t91-1c-8 9-65 10-84 14s16 5 3 9c-33 10-104 4-119 9l-41 4c-73-2-118-10-99-15l35-6c-32-3-82-3-103-16Z" fill="#bdd8d0"/>
  <g class="trail-ripples" stroke="#f6f9ef" stroke-width="2.5">
    <path d="m142 168 77-2m-37 13 44-2m30 9 67-2m-23-14 76-2m-25 9 13-1m-133-9h27"/>
  </g>
  <path d="M113 150q145-27 294 1l-6 10q-149-5-278 1Z" fill="#8aaea3" opacity=".39"/>
  <g fill="#80aa92">
    <path d="M31 157q17-18 32-17q18-26 52 6l33 14q-42 11-117-3Z"/>
    <path d="M392 160q31-15 45-16q16-22 36 2l20 11q-64 13-101 3Z"/>
  </g>
  <path d="m39 157 38-5m332 5q24-6 73-1" stroke="#426c57" stroke-width="2"/>
  <g stroke="#285044" stroke-width="1.6">
    <path d="M91 153V91m44 55v-31m292 32v-35m35 42-2-30"/>
    <path d="M91 64 69 112l11-5-17 29q27-2 54 0l-16-29 10 5Z" fill="#457a61"/>
    <path d="M91 65v70l24 1-15-30 10 5Z" fill="#336451" stroke="none"/>
    <path d="m79 124 11-6 9 3M83 101l6-5m2 32v-15" stroke="#a0bf92"/>
    <path d="m135 93-17 37 7-4-9 16h39l-11-18 7 5Z" fill="#739a71"/>
    <path d="m128 134 7-5 10 6m-10-6v12"/>
    <path d="M427 81 405 121l11-5-15 23 51-1-15-23 9 5Z" fill="#386d55"/>
    <path d="m413 131 13-7 11 5m-11-6v14m-9-24 9-6 8 4" stroke="#a3c699"/>
    <path d="M459 103q-26 40-13 41l32-1Z" fill="#658f69"/>
  </g>
  <g stroke="#974338" stroke-width="2.6">
    <path d="M94 154q165-26 332 0l-1 5q-167-22-330 0Z" fill="#c6644b"/>
    <path d="M122 156v10m13-11v14m248-14v14m14-12v9M104 151v-16m32 13v-18m34 14v-18m36 15v-18m36 16v-18m36 18v-18m36 20v-18m36 21v-18m34 22v-18m32 21v-16"/>
    <path d="M99 137q159-27 322 0" stroke="#bb5743" stroke-width="3.8"/>
    <path d="M105 158q76-11 147-12m44 0q63 2 99 9" stroke="#7b372f" stroke-width="1.7"/>
  </g>
  <g class="trail-cycle">
    <path d="M-30-4q16-4 29-2t35 3" stroke="#2e4736" opacity=".14" stroke-width="3.2"/>
    <g stroke-width="2.8" stroke="#183f37">
      <g transform="translate(-18 -13)"><circle r="12.25" fill="#f1f4e9" fill-opacity=".8"/><path class="trail-wheel" d="M-11 0h22M0-11v22M-8-8 8 8M8-8-8 8" stroke-width=".95" stroke="#7d9e91"/></g>
      <g transform="translate(19 -13)"><circle r="12.25" fill="#f1f4e9" fill-opacity=".8"/><path class="trail-wheel" d="M-11 0h22M0-11v22M-8-8 8 8M8-8-8 8" stroke-width=".95" stroke="#7d9e91"/></g>
      <path d="m-18-13 12-19 5 18-17 1M-1-14l14-17-19 1" stroke="#1a655b"/>
      <path d="m-1-14-6-23m26 24-9-26h10q5 0 3 5M-27-28h17"/>
      <path d="M-13-38h11" stroke="#864532" stroke-width="4"/>
      <path d="M-27-37h13v9h-13Z" fill="#cf794d" stroke-width="1.6"/>
      <path d="M-22-37v8m4-8v8" stroke-width="1.1"/>
      <circle cx="-1" cy="-14" r="3" fill="#e0a86a" stroke-width="2"/>
      <path d="m-1-14 4 6h4" stroke-width="1.8"/>
    </g>
  </g>
  <g stroke="#315e4e" stroke-width="1.7">
    <path d="M7 160q25 0 58-4l35-3m321 0 47 4 40 2M58 154l-6-9 9 5 2-9 2 10 8-4-4 7m368 0-4-8 7 5 4-8 1 9 9-3-4 5M37 167l34 2m389-2 18-2m-314 14 8 1m211-7h22m-181 24 31 1m19-4h10"/>
  </g>
</svg>`;
      return figure;
    }
    const drawing='<g class="transfer-pen"><path d="m94 47 8-16 33-27 8 10-34 27-15 6 4-8m4-8 7 10m19-31 8 10M105 35l26-21"/><path d="m94 47 3-5 2 3z"/></g>';
    const line='M5 49q30-4 66-2t66-2q21-2 46 2';
    figure.innerHTML='<svg viewBox="0 0 192 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1"><path class="transfer-stroke" d="'+line+'"/>'+drawing+'</svg>';
    return figure;
  }
  function waitForDocument(route,cold,quiet=false,crossing=false) {
    const target=new URL(route,location.origin);
    const play=pageGroup(route)==='play';
    const garden=pagePath(target.pathname)==='/bicycle-world/dist/';
    const phoneGarden=pagePath(target.pathname)==='/normal-portfolio/play-on-desktop';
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
    text.textContent=garden?'Opening the garden…':play?'Opening Play mode…':target.hash.startsWith('#project-')?'Opening the case study…':
      pagePath(target.pathname).endsWith('/map')?'Opening the map…':phoneGarden?'Opening the garden preview…':'Opening the portfolio…';
    if (!inline) {
      layer.dataset.destination=play?'garden':'paper';
      const brand=document.createElement('span');
      brand.className='transfer-logo';
      brand.setAttribute('aria-hidden','true');
      if (!play && !phoneGarden) layer.append(brand);
      if (phoneGarden) layer.dataset.preview='';
      layer.append(artwork(play || phoneGarden));
    } else layer.dataset.inline='';
    layer.append(text);
    pendingPath=pagePath(target.pathname);
    const task=documentWait={layer,garden,quiet:quiet||reduceMotion.matches,path:pendingPath,caseId:inline?document.body.dataset.caseEntry:null};
    function show() {
      if (documentWait!==task) return;
      if (inline) entrance.querySelector('h1')?.after(layer);
      else {
        if ((crossing || garden) && frame && !frame.inert) {
          task.guarded=frame;
          frame.inert=true;
        }
        document.body.append(layer);
      }
    }
    if ((cold && !inline) || crossing) {
      layer.dataset.cold='';
      if (crossing) layer.dataset.crossing='';
      show();
    } else task.delay=setTimeout(show,165);
    // Slow or interrupted networks must leave a working way back.
    task.deadline=setTimeout(()=>{
      if(documentWait!==task)return;
      if(inline){
        text.textContent='Still loading. You can read the project overview below.';
        layer.dataset.quiet='';
        return;
      }
      const exit=document.createElement('button');
      exit.type='button';
      exit.className='wait-cancel';
      exit.textContent='Back to tickets';
      exit.addEventListener('click',()=>{record(null);showEntrance();},{once:true});
      layer.append(exit);
    },8000);
  }
  function clearHandoff(){
    clearWait();
    departing?.remove();
    departing=null;
  }
  addEventListener('pagehide',clearHandoff);
  addEventListener('keydown',event=>{if(event.key==='Escape')clearHandoff()});
  function settleDocument(route,caseId) {
    if (superseded(route)) return;
    pendingPath=null;
    const task=documentWait;
    if (!task || task.path!==pathOf(route) || (task.caseId && task.caseId!==caseId)) return;
    const doc=frame?.contentDocument;
    // The Play DOM paints before the model is ready. Keep a single crossing
    // until the first frame, a retry or a failure, with no artificial hold.
    if (task.garden && doc?.body?.dataset.startupState==='loading') {
      const problem=doc.getElementById('failure');
      const status=doc.getElementById('loading-status');
      const panel=doc.getElementById('loading-state');
      if (problem?.hidden && status && panel) {
        if (task.watch) return;
        task.covered=panel;
        panel.dataset.covered='';
        const caption=task.layer.querySelector('.wait-title');
        const sync=()=>{
          if (task!==documentWait) return;
          if (doc.body.dataset.startupState!=='loading'||!problem.hidden) {
            task.watch.disconnect();
            if (doc.body.dataset.startupState==='ready' && !task.quiet) {
              requestAnimationFrame(()=>{if(task===documentWait)clearWait(true)});
            } else clearWait();
            return;
          }
          const phase=status.textContent;
          const label=/Reconnect/.test(phase) ? 'Reconnecting to the garden…' :
            /trail|finishing touches/.test(phase) ? 'Getting the trail ready…' :
            /Woody/.test(phase) ? 'Getting the bicycle ready…' : 'Opening the garden…';
          if(caption.textContent!==label)caption.textContent=label;
        };
        task.watch=new MutationObserver(sync);
        task.watch.observe(doc.body,{attributes:true,attributeFilter:['data-startup-state']});
        task.watch.observe(problem,{attributes:true,attributeFilter:['hidden']});
        task.watch.observe(status,{childList:true,characterData:true,subtree:true});
        sync();
        return;
      }
    }
    // Warm navigations may finish before a loading layer is needed.
    if (!task.layer.isConnected && !task.quiet && !task.caseId && !reduceMotion.matches && frame?.animate) {
      frame.animate([{opacity:.8},{opacity:1}],{duration:210,easing:fadeEase});
    }
    clearWait(true);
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
      if (window.portfolioPlayBlocked && url.pathname.startsWith('/bicycle-world/') && !summaryPath(url.pathname)) {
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
    discardResting();
    pendingPath=null;
    clearHandoff();
    if (document.body.dataset.caseEntry) { location.replace('/'); return; }
    void window.__portfolioNarrationContext?.suspend().catch(()=>{});
    frame?.remove();
    frame = undefined;
    entrance.hidden = false;
    document.documentElement.classList.remove('portfolio-app-open');
    document.title = entranceTitle;
    restoreEntranceTheme();
    const selector = lastRoute && (lastRoute.startsWith('/bicycle-world/') || pathOf(lastRoute)===invitation) ? 'a.play' : 'a.work';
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
    const path=pathOf(route);
    if (resting && path==='/normal-portfolio/' && resting.node.isConnected) {
      // Same-document Back keeps the exact scroll position, including an
      // unanchored page. The projects action intentionally targets #work.
      const saved=resting;
      resting=null;
      pendingPath=null;
      frame?.remove();
      frame=saved.node;
      frame.id='portfolio-app';
      frame.inert=false;
      const doc=frame.contentDocument;
      document.title=frame.title=doc.title;
      applyThemeColor(doc.querySelector('meta[name="theme-color"]')?.content);
      frame.focus({preventScroll:true});
      if (restoring && route===saved.route) saved.trigger?.focus({preventScroll:true});
      else frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
      if (!quiet && !reduceMotion.matches && frame.animate)
        frame.animate([{opacity:.45},{opacity:1}],{duration:210,easing:fadeEase});
      return;
    }
    if (resting && path!==invitation) discardResting();
    const hold=frame && window.portfolioPlayBlocked && path===invitation &&
      !pendingPath && !document.body.dataset.caseEntry && !resting &&
      pagePath(frame.contentWindow.location.pathname)==='/normal-portfolio/' &&
      frame.contentDocument?.querySelector('#hero-title') &&
      !frame.contentDocument.querySelector('dialog[open]');
    if (hold) {
      const doc=frame.contentDocument;
      const url=frame.contentWindow.location;
      resting={node:frame,route:url.pathname+url.search+url.hash,trigger:doc.activeElement};
      frame.id='resting-portfolio';
      frame.inert=true;
      doc.querySelectorAll('video,audio').forEach(media=>media.pause());
      frame=null;
    }
    if (frame) {
      if (!route.endsWith('#project-' + document.body.dataset.caseEntry)) revealCaseFrame(false);
      frame.style.backgroundColor = surfaceColor(route);
      const current = frame.contentWindow.location;
      const next = new URL(route,location.origin);
      // Back can arrive between location.replace and the provisional
      // document committing. Do not let that late load replace Back's URL.
      const interrupted=superseded(route);
      if (interrupted) frame.contentWindow.stop();
      if (!interrupted && pagePath(current.pathname) === pagePath(next.pathname)) {
        frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
      } else {
        const phonePreview='/normal-portfolio/play-on-desktop';
        const crossing=pageGroup(current.pathname)!==pageGroup(next.pathname) ||
          pagePath(current.pathname)===phonePreview || pagePath(next.pathname)===phonePreview;
        // On a quick reversal Safari can keep the old document alive.
        // Preserve its scroll position, focus and unfinished work.
        if (interrupted && pagePath(current.pathname)===pagePath(next.pathname) &&
            frame.contentDocument?.readyState==='complete' && frame.contentWindow.portfolioShellNavigate) {
          pendingPath=null;
          frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
          return;
        }
        if (pageGroup(route)==='portfolio') frame.dataset.portfolioRestore='true';
        else delete frame.dataset.portfolioRestore;
        waitForDocument(route,false,quiet,crossing);
        current.replace(route);
      }
      return;
    }
    document.querySelectorAll('.stop video').forEach(video => {
      video.pause();
      // A partially streamed ticket should not compete with the destination.
      if (video.hasAttribute('src') && video.networkState===video.NETWORK_LOADING) {
        video.classList.remove('show');
        video.removeAttribute('src');
        video.load();
      }
    });
    frame = document.createElement('iframe');
    frame.id = 'portfolio-app';
    frame.style.backgroundColor = surfaceColor(route);
    frame.title = pageGroup(route)==='play' ? 'Lakshya’s bicycle garden' : 'Lakshya’s portfolio';
    frame.allow = 'autoplay; clipboard-write; fullscreen';
    frame.allowFullscreen = true;
    if (restoring) frame.dataset.portfolioRestore = 'true';
    waitForDocument(route, true, quiet, Boolean(hold));
    frame.src = route;
    frame.addEventListener('load', event => {
      if (!frame || event.currentTarget!==frame) return;
      const view = frame.contentWindow;
      if (view.location.origin !== location.origin) return;
      if (view.location.pathname === '/') {
        record(null);
        showEntrance();
        return;
      }
      if (superseded(view.location.href)) return;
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
        if (!frame.inert && !frame.hasAttribute('data-awaiting-case') && document.activeElement !== frame) {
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
    document.body.insertBefore(frame,resting?.node || null);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('.stop > a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const route = routeFrom(link.href);
    if (!route) return;
    event.preventDefault();
    if(pageGroup(route)==='play')unlockPlayNarration();
    record(route, null, 'pushState');
    showApp(route);
  });

  // Same-origin child history must be registered before a visitor can immediately
  // go back again. Other cross-document notifications can stay asynchronous.
  window.portfolioRecordChildRoute = (sender, data) => {
    if (!frame || sender !== frame.contentWindow || superseded(data.route)) return;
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
    if (pendingPath && pendingPath!==pagePath(frame.contentWindow.location.pathname)) return;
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
    if (event.data.type !== 'lakshya:navigate' && pathOf(route)!==pagePath(frame.contentWindow.location.pathname)) return;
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
