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
  // Never start 3D from the ticket alone. Keep at most one
  // portfolio and one paused Play view, whichever one is in the background.
  let resting;
  const invitation='/normal-portfolio/play-on-desktop';
  // The phone ride has one primary exit. After the ride is interactive,
  // prepare only that destination. Never speculate on 3D or a case study.
  const gallery='/normal-portfolio/#work';
  let prepared=null,prepareTimer;
  // A decoded cover belongs to its own document. Losing the frame releases it.
  const galleryCovers=new WeakMap();
  // One reusable pocket document. The loader is never started on the
  // direct portfolio route, on 3D-capable devices or in data-saving modes.
  let pocket=null;
  function discardPocket(){
    if(!pocket)return;
    pocket.remove();pocket=null;
  }
  function preparePocket(intent=false){
    const net=navigator.connection;
    if(!window.portfolioPlayBlocked||!entrance||document.body.dataset.caseEntry||
       frame||entrance.hidden||(!intent&&lastRoute)||history.state?.[stateKey]||
       resting||parked||prepared||pocket||document.hidden||
       navigator.deviceMemory<=2||net?.saveData||/2g|3g/.test(net?.effectiveType||''))return;
    const node=document.createElement('iframe');
    node.title='Bicycle garden';
    node.inert=true;
    node.id='prepared-pocket';
    node.setAttribute('aria-hidden','true');
    node.allow='autoplay; clipboard-write; fullscreen';
    node.allowFullscreen=true;
    node.style.cssText='position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;opacity:0;pointer-events:none';
    node.src=invitation;
    node.addEventListener('load',()=>{
      if(pocket!==node)return;
      if(!node.contentWindow?.portfolioRide)discardPocket();
    },{once:true});
    pocket=node;
    document.body.append(node);
  }
  function discardGallery(){
    clearTimeout(prepareTimer);
    if(!prepared)return;
    prepared.remove();prepared=null;
  }
  // Let WebKit present the live ride before starting any gallery work.
  // The next task in planGallery is cancellable on Back or a fast exit.
  function afterRidePaint(ride){
    requestAnimationFrame(()=>{
      if(frame===ride && ride.isConnected && !ride.inert && !document.hidden &&
         pathOf(lastRoute)===invitation)planGallery(ride);
    });
  }
  function planGallery(ride){
    const net=navigator.connection;
    if(!window.portfolioPlayBlocked||resting||prepared||navigator.deviceMemory<=2||
        net?.saveData||/2g|3g/.test(net?.effectiveType||''))return;
    clearTimeout(prepareTimer);
    prepareTimer=setTimeout(()=>{
      if(frame!==ride||prepared||resting||parked||document.hidden||
        !ride?.isConnected||pathOf(lastRoute)!==invitation)return;
      const node=document.createElement('iframe');
      node.title='Projects';
      node.id='prepared-work';
      node.inert=true;
      node.dataset.portfolioRestore='true';
      node.dataset.preparedWork='true';
      node.allow='autoplay; clipboard-write; fullscreen';
      node.allowFullscreen=true;
      // Keep the inert catalogue below the opaque ride. WebKit can now
      // lay out and raster the real destination before the tap. No second
      // preview image, no speculative case study or 3D page.
      node.addEventListener('studio:catalogue',()=>{
        if(node===frame){
          if(documentWait?.path==='/normal-portfolio/'&&node.contentWindow.studioArrival?.bound){
            const doc=node.contentDocument;
            if(doc?.location.hash==='#work'&&!doc.querySelector('dialog[open]')){
              if(frame.dataset.positioned!==innerWidth+'x'+innerHeight)
          doc.getElementById('work')?.scrollIntoView({block:'start',behavior:'instant'});
              document.title=node.title=doc.title;
              // Fragment processing can move focus back to body in WebKit.
              // Let the document commit before releasing its last guard.
              setTimeout(()=>{
                if(node===frame && node.contentDocument===doc && pendingPath)settleHandoff(gallery);
              },0);
            }
          }
          return;
        }
        if(prepared!==node||frame!==ride||!ride.isConnected||document.hidden)return;
        const d=node.contentDocument;
        if(!d?.getElementById('work-title'))return;
        node.style.visibility='visible';
        d.getElementById('work')?.scrollIntoView({block:'start',behavior:'instant'});
        node.dataset.positioned=innerWidth+'x'+innerHeight;
        // The catalogue already requests decode when it parses the cover.
        // Reuse that promise and keep cold, stale, and failed images guarded.
        const image=d.querySelector('[data-project="jan-aushadhi"] .project-art img');
        const decoded=node.contentWindow.studioArrival?.coverReady;
        if(image && decoded)decoded.then(ok=>{
          if(ok && image.isConnected && node.contentDocument===d && image.naturalWidth)
            galleryCovers.set(d,{image,src:image.currentSrc});
        });
      },{once:true});
      node.src=gallery;
      node.addEventListener('load',()=>{
        if(node!==prepared&&node!==frame)return;
        try {
          const d=node.contentDocument;
          if(!d?.querySelector('#hero-title') || !d.getElementById('work-title')) {
            if(node===prepared)discardGallery();
            else if(node===frame&&pendingPath){delete node.dataset.preparedWork;node.contentWindow.location.replace(gallery);}
            return;
          }
          if(frame===node){
            document.title=node.title=d.title;
            settleHandoff(gallery);
          }
        } catch{ if(node===prepared)discardGallery(); }
      });
      prepared=node;
      document.body.insertBefore(node,ride);
    },0);
  }
  function discardResting(){
    resting?.node.remove();
    resting=null;
  }
  // A single paused ride, created only after a visit. While reading there
  // is no simulation, playback or interaction in the parked frame.
  let parked;
  const rideRoot='/bicycle-world/dist/';
  function releaseRide(){
    if(!parked)return;
    const saved=parked;
    parked=null;
    clearTimeout(saved.expiry);
    saved.node.remove();
  }
  function putRideAway(){
    if(!frame || frame.hasAttribute('data-awaiting-case'))return false;
    const view=frame.contentWindow;
    try{
      const path=pagePath(view.location.pathname);
      if(![rideRoot,invitation].includes(path)||view.location.hash)return false;
      // A fast tap may beat the final iframe load event. The installed
      // phone controller is sufficient to pause and preserve the ride.
      if(pendingPath && (pendingPath!==invitation||path!==invitation))return false;
      if(!view.portfolioRide?.sleep())return false;
      pendingPath=null;
      releaseRide();
      const node=frame;
      const lifetime=path===rideRoot ? (navigator.deviceMemory<=4 ? 60000 : 180000) : 300000;
      const until=Date.now()+lifetime;
      const expiry=setTimeout(()=>{if(parked?.node===node)releaseRide()},lifetime);
      parked={node,expiry,until,path,query:view.location.search};
      frame=null;
      node.inert=true;
      node.id='resting-play';
      return true;
    }catch{return false;}
  }
  function resumeRide(route,quiet,restoring,childState){
    if(!parked)return false;
    const url=new URL(route,location.origin);
    const saved=parked;
    const node=saved.node;
    try{
      const view=node.contentWindow;
      if(!node.isConnected||Date.now()>=saved.until||url.hash||
        saved.path!==pathOf(route)||saved.query!==url.search||!view.portfolioRide?.valid()){
        releaseRide();return false;
      }
      clearTimeout(saved.expiry);
      parked=null;
      if(frame)frame.remove();
      frame=node;
      frame.id='portfolio-app';
      frame.inert=false;
      pendingPath=null;
      const doc=frame.contentDocument;
      document.title=frame.title=doc.title;
      if(!applyThemeColor(doc.querySelector('meta[name="theme-color"]')?.content))restoreEntranceTheme();
      entrance.hidden=true;
      document.documentElement.classList.add('portfolio-app-open');
      bridge(route,quiet||doc.documentElement.classList.contains('reduce-motion'));
      if(saved.path===rideRoot)unlockPlayNarration();
      if(!view.portfolioRide.wake(restoring ? childState : null))throw new Error('View unavailable');
      record(route,view.history.state);
      return true;
    }catch{
      // Losing the graphics context, expiry or an interrupted navigation
      // must leave the regular document loading path available.
      clearHandoff();
      if(frame===node)frame=null;
      node.remove();
      clearTimeout(saved.expiry);
      parked=null;
      return false;
    }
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
      // A pocket ride has already shown its sketch during navigation.
      // Dissolve it in one pass, without waiting for a separate title exit.
      const pocket=layer.hasAttribute('data-preview')||!!(parked?.path===invitation && task.path==='/normal-portfolio/');
      const staged=!pocket && (task.garden||layer.hasAttribute('data-crossing')) && Number(opacity)>.95;
      const toWork=!!parked && task.path==='/normal-portfolio/';
      if (staged) {
        for (const part of layer.children) {
          part.animate([{opacity:getComputedStyle(part).opacity},{opacity:0}],
            {duration:65,easing:'ease-out',fill:'forwards'});
        }
      }
      const fade = layer.animate([{opacity}, {opacity:0}], {
        delay:staged ? 66 : 0,duration:task.garden ? 120 : toWork ? 120 : pocket ? 108 : layer.hasAttribute('data-crossing') ? 165 : task.path==='/normal-portfolio/' && !task.caseId ? 145 : 210,easing:fadeEase,fill:'both'
      });
      if(pocket && document.timeline?.currentTime!=null)fade.startTime=document.timeline.currentTime;
      // WebKit can delay the animation promise across a document swap.
      // Bound the fade once the new document actually accepts interaction.
      let timer;
      const finish=()=>{
        clearTimeout(timer);
        layer.remove();
        if(departing===layer)departing=null;
      };
      if(pocket)timer=setTimeout(finish,160);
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
  function titleFor(route){
    const url=new URL(route,location.origin);
    if(pathOf(route)===rideRoot||pathOf(route)===invitation)return 'Opening Play Mode…';
    if(url.hash==='#work')return 'Opening projects…';
    if(url.hash.startsWith('#project-'))return 'Opening case study…';
    return 'Opening portfolio…';
  }
  function paintTicket(layer,garden,label) {
    layer.dataset.destination=garden?'garden':'paper';
    if(!garden){
      const mark=document.createElement('span');
      mark.className='transfer-logo';
      mark.setAttribute('aria-hidden','true');
      layer.append(mark);
    }
    const text=document.createElement('span');
    text.className='wait-title';
    text.textContent=label;
    const drawing=artwork(garden);
    if(garden && !window.portfolioPlayBlocked && !layer.hasAttribute('data-quiet') &&
       matchMedia('(any-pointer: coarse)').matches){
      const landscape=drawing.querySelector('svg.trail-illustration');
      const rider=landscape?.querySelector('.trail-cycle');
      if(rider){
        // Match the landscape's viewBox and inheritance exactly.
        const moving=landscape.cloneNode(false);
        moving.classList.add('trail-overlay');
        moving.append(rider);
        drawing.append(moving);
        drawing.classList.add('trail-layers');
      }
    }
    layer.append(drawing,text);
    return text;
  }
  function bridge(route,quiet,onShown){
    if(document.hidden){onShown?.();return;}
    const garden=pathOf(route)===rideRoot||pathOf(route)===invitation;
    const still=quiet||reduceMotion.matches;
    const cover=document.createElement('div');
    cover.id='portfolio-handoff';
    cover.className='folio-wait';
    cover.dataset.bridge='';
    if(still)cover.dataset.quiet='';
    if(!garden&&surfaceColor(route)==='var(--shell-normal-slate)')cover.dataset.slate='';
    cover.setAttribute('role','status');
    cover.setAttribute('aria-live','polite');
    cover.setAttribute('aria-atomic','true');
    paintTicket(cover,garden,titleFor(route));
    departing?.remove();departing=cover;
    document.body.append(cover);
    // Start on the input frame. A busy GPU must not restart this clock once
    // the first restored frame arrives. Reduced motion gets a still ticket.
    // On touch GPUs the input event can run long after the previous
    // vsync. Never backdate the trip to an old presentation timestamp.
    const touchRide=pathOf(route)===rideRoot && navigator.maxTouchPoints>0;
    const phoneWork=route===gallery&&window.portfolioPlayBlocked;
    const duration=still?120:touchRide?146:garden?(pathOf(route)===rideRoot?170:190):phoneWork?156:255;
    let timer;
    function finish(){
      if(!cover.isConnected)return;
      clearTimeout(timer);
      cover.remove();
      if(departing===cover)departing=null;
      onShown?.();
    }
    if(still||!cover.animate){
      if(garden&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(cover.isConnected)timer=setTimeout(finish,duration);});else timer=setTimeout(finish,duration);
      return;
    }
    if(phoneWork){
      // A single composited paper fade. The drawing is static on this
      // short crossing so no separate animations contend with gallery paint.
      const fade=cover.animate([{opacity:1},{opacity:1,offset:.25},{opacity:0}],
        {duration,easing:'ease-out',fill:'both'});
      fade.finished.then(finish,finish);
      timer=setTimeout(finish,duration+32);
      return;
    }
    function reveal(){
      if(!cover.isConnected || departing!==cover)return;
      const start=document.timeline?.currentTime;
    const fade=cover.animate([{opacity:1},{opacity:1,offset:.47},{opacity:0}],
      {duration,easing:'linear',fill:'both'});
    // Resolve the lettering before the incoming page can show through.
    for(const piece of cover.children){
      const ink=piece.animate([{opacity:1},{opacity:1,offset:.33},{opacity:0,offset:.59},{opacity:0}],
        {duration,fill:'both'});
      if(start!=null)ink.startTime=start;
    }
    if(start!=null)fade.startTime=start;
    fade.finished.then(finish,finish);
      timer=setTimeout(finish,duration+55);
    }
    if(garden && typeof requestAnimationFrame==='function')requestAnimationFrame(reveal);
    else reveal();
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
    if (!play && !phoneGarden && surfaceColor(route)==='var(--shell-normal-slate)')layer.dataset.slate='';
    if (quiet || reduceMotion.matches) layer.dataset.quiet='';
    const label=pagePath(target.pathname).endsWith('/map')?'Opening the map…':titleFor(route);
    let text;
    if(inline){
      layer.dataset.inline='';
      text=document.createElement('span');
      text.className='wait-title';
      text.textContent=label;
      layer.append(text);
    }else{
      if(phoneGarden){
        layer.dataset.preview='';
        // The illustration is already at the bridge when the document arrives.
        layer.dataset.crossing='';
      }
      text=paintTicket(layer,play||phoneGarden,label);
    }
    if(garden) {
      const browse=document.createElement('button');
      browse.type='button';
      browse.className='wait-cancel';
      browse.textContent=resting?'Return to portfolio':'View projects';
      browse.addEventListener('click',()=>{
        if(documentWait!==task)return;
        if (!resting && frame){
          frame.contentWindow.stop();frame.remove();frame=null;pendingPath=null;
        }
        const destination=resting?.route || '/normal-portfolio/#work';
        record(destination,resting?.state||null);
        showApp(destination,resting?.state||null,true,true);
      });
      layer.append(browse);
    }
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
      if(garden){
        text.textContent='The garden is taking longer to load.';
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
    if(task.path===invitation&&frame){
      afterRidePaint(frame);
    }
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
              // The child has already submitted the real WebGL frame.
              // Begin the lettering fade on this paint. The paper beneath it
              // stays opaque until that frame has had a chance to composite.
              clearWait(true);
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
    if(frame?.dataset.preparedWork)doc?.dispatchEvent(new CustomEvent('studio:resumed'));
    // The mobile All projects link lands at #work. Keep the next keyboard
    // action there, without moving the page or overriding any focused item.
    if(parked && task.path==='/normal-portfolio/' && doc?.location.hash==='#work' &&
       doc.activeElement===doc.body && !doc.querySelector('dialog[open]')){
      const rendered=frame;
      function focusHeading(){
        if(frame!==rendered||frame.inert||frame.contentDocument!==doc||doc.activeElement!==doc.body||
           doc.location.hash!=='#work'||doc.querySelector('dialog[open]'))return;
        frame.focus({preventScroll:true});
        doc.getElementById('work-title')?.focus({preventScroll:true});
      }
      focusHeading();
      requestAnimationFrame(focusHeading);
    }
  }
  function settleHandoff(route){settleDocument(route);}
  function surfaceColor(route) {
    if (pageGroup(route)==='play'||pathOf(route)===invitation) return 'var(--shell-play)';
    let theme = document.documentElement.dataset.normalTheme;
    try { theme = localStorage.getItem('lakshya-normal-theme') || theme; } catch {}
    return theme === 'slate' ? 'var(--shell-normal-slate)' : 'var(--shell-normal-light)';
  }
  window.portfolioOpenWork = (source,href,quiet) => {
    if(!window.portfolioPlayBlocked || !frame || frame.inert ||
        source!==frame.contentWindow || pathOf(lastRoute)!==invitation ||
        !source.portfolioRide || routeFrom(href)!==gallery)return false;
    switchApp(gallery,quiet===true);
    return true;
  };
  function switchApp(route,quiet) {
    if(resting && route==='/normal-portfolio/'){
      record(resting.route,resting.state,'pushState');
      showApp(resting.route,resting.state,quiet,true);
      return;
    }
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
    discardPocket();
    releaseRide();
    discardGallery();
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

  function showApp(route, childState = null, quiet = false, restoring = false, touchEntry = false) {
    clearHandoff();
    if(!route.startsWith('/bicycle-world/'))void window.__portfolioNarrationContext?.suspend().catch(()=>{});
    const changedMode=!!lastRoute &&
      ((pathOf(lastRoute)===invitation||pageGroup(lastRoute)==='play') !==
       (pathOf(route)===invitation||pageGroup(route)==='play'));
    lastRoute = route;
    const path=pathOf(route);
    if(route!==gallery)discardGallery();
    if(path!==invitation||restoring||route!==invitation||frame||parked||resting)discardPocket();
    if(path==='/normal-portfolio/')putRideAway();
    else if(path!==invitation && path!==rideRoot)releaseRide();
    if(prepared && route===gallery && !frame && parked && prepared.isConnected){
      frame=prepared;
      frame.style.removeProperty('visibility');
      prepared=null;
      frame.id='portfolio-app';
      frame.inert=false;
      frame.style.backgroundColor=surfaceColor(route);
      const doc=frame.contentDocument;
      const ready=!!frame.contentWindow.studioArrival?.bound;
      if(ready){
        document.title=frame.title=doc.title;
        applyThemeColor(doc.querySelector('meta[name="theme-color"]')?.content);
        if(frame.dataset.positioned!==innerWidth+'x'+innerHeight)
          doc.getElementById('work')?.scrollIntoView({block:'start',behavior:'instant'});
        frame.focus({preventScroll:true});
        doc.getElementById('work-title')?.focus({preventScroll:true});
        const work=frame;
        const resume=()=>requestAnimationFrame(()=>{
          if(work===frame && work.contentDocument===doc)doc.dispatchEvent(new CustomEvent('studio:resumed'));
        });
        const cover=galleryCovers.get(doc);
        const title=doc.getElementById('work-title');
        if(cover && cover.image.isConnected && cover.image.complete && cover.image.naturalWidth &&
           cover.src===cover.image.currentSrc && doc.location.hash==='#work' &&
           frame.dataset.positioned===innerWidth+'x'+innerHeight && title &&
           !doc.querySelector('dialog[open]')){
          // Already drawn under the ride. A small heading entrance acknowledges
          // the tap without putting a second full-screen panel over live work.
          if(!quiet && !reduceMotion.matches)title.animate?.(
            [{transform:'translateY(3px)',opacity:.9},{transform:'none',opacity:1}],
            {duration:150,easing:fadeEase});
          resume();
        }else bridge(route,quiet,resume);
      }else{
        waitForDocument(route,true,quiet,true);
      }
      return;
    }
    discardGallery();
    if (resting && path==='/normal-portfolio/' && resting.node.isConnected) {
      // Same-document Back keeps the exact scroll position, including an
      // unanchored page. The projects action intentionally targets #work.
      const saved=resting;
      resting=null;
      pendingPath=null;
      frame?.contentWindow?.stop();
      frame?.remove();
      frame=saved.node;
      frame.id='portfolio-app';
      frame.inert=false;
      const doc=frame.contentDocument;
      document.title=frame.title=doc.title;
      applyThemeColor(doc.querySelector('meta[name="theme-color"]')?.content);
      frame.focus({preventScroll:true});
      if (restoring && route===saved.route) {
        saved.trigger?.focus({preventScroll:true});
        doc.dispatchEvent(new CustomEvent('studio:resumed'));
      }
      else {
        frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
        if(!restoring && route===gallery && window.portfolioPlayBlocked){
          const shown=frame;
          requestAnimationFrame(()=>{
            if(frame!==shown||shown.inert||shown.contentDocument!==doc||doc.querySelector('dialog[open]'))return;
            doc.getElementById('work-title')?.focus({preventScroll:true});
          });
        }
      }
      bridge(route,quiet||doc.documentElement.classList.contains('reduce-motion'));
      return;
    }
    if (resting && path!==invitation && pageGroup(route)!=='play') discardResting();
    const hold=frame && ((window.portfolioPlayBlocked && path===invitation) ||
      (!window.portfolioPlayBlocked && path==='/bicycle-world/dist/')) &&
      !pendingPath && !document.body.dataset.caseEntry && !resting &&
      pagePath(frame.contentWindow.location.pathname)==='/normal-portfolio/' &&
      frame.contentDocument?.querySelector('#hero-title') &&
      !frame.contentDocument.querySelector('dialog[open]');
    if (hold) {
      const doc=frame.contentDocument;
      const url=frame.contentWindow.location;
      const inView=[...doc.querySelectorAll('article.project-card[data-project]')].map(el=>({el,rect:el.getBoundingClientRect()}))
        .filter(({rect})=>rect.height && rect.top<innerHeight*.8 && rect.bottom>innerHeight*.2)
        .sort((a,b)=>Math.abs(a.rect.top+a.rect.height/2-innerHeight/2)-Math.abs(b.rect.top+b.rect.height/2-innerHeight/2))[0]?.el;
      if(inView)try{sessionStorage.setItem('studio.selectedWork',inView.dataset.project)}catch{}
      resting={node:frame,route:url.pathname+url.search+url.hash,state:frame.contentWindow.history.state,trigger:[...(inView?.querySelectorAll('.field-entry a, a.project-case-label, a.quick-evidence, a.project-link')||[])].find(a=>a.getClientRects().length)||doc.activeElement};
      frame.id='resting-portfolio';
      frame.inert=true;
      doc.querySelectorAll('video,audio').forEach(media=>media.pause());
      frame=null;
    }
    if((path===invitation || path===rideRoot) && resumeRide(route,quiet,restoring,childState))return;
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
        if(changedMode)bridge(route,quiet);
        frame.contentWindow.postMessage({type:'lakshya:restore',route,state:childState},location.origin);
      } else {
        const phonePreview='/normal-portfolio/play-on-desktop';
        const crossing=changedMode || pageGroup(current.pathname)!==pageGroup(next.pathname) ||
          pagePath(current.pathname)===phonePreview || pagePath(next.pathname)===phonePreview;
        // On a quick reversal Safari can keep the old document alive.
        // Preserve its scroll position, focus and unfinished work.
        if (interrupted && pagePath(current.pathname)===pagePath(next.pathname) &&
            frame.contentDocument?.readyState==='complete' && frame.contentWindow.portfolioShellNavigate) {
          pendingPath=null;
          if(crossing)bridge(route,quiet);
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
    const primed=pocket?.isConnected && route===invitation;
    frame = primed?pocket:document.createElement('iframe');
    if(primed){
      pocket=null;
      frame.style.cssText='';
      frame.removeAttribute('aria-hidden');
      frame.inert=false;
    }
    frame.id = 'portfolio-app';
    frame.style.backgroundColor = surfaceColor(route);
    frame.title = pageGroup(route)==='play' ? 'Lakshya’s bicycle garden' : 'Lakshya’s portfolio';
    frame.allow = 'autoplay; clipboard-write; fullscreen';
    frame.allowFullscreen = true;
    // A parked Play view already provided the opening. The paper handoff
    // replaces a second modal welcome only when crossing back into the studio.
    const fromGarden=Boolean(parked && path==='/normal-portfolio/');
    if (restoring || fromGarden) frame.dataset.portfolioRestore = 'true';
    // The phone ticket and its ready bridge show the same illustration.
    // When the controller has already bound the buttons, reveal that actual
    // scene directly. Keep the loading artwork for a cold or in-flight ride.
    const readyPocket=primed && !!frame.contentWindow.portfolioRide &&
      !!frame.contentDocument.querySelector('#ride-stops button');
    if(readyPocket)pendingPath=null;
    else waitForDocument(route, true, quiet, Boolean(changedMode || hold || fromGarden));
    // A synchronous signal from the actual controller avoids waiting for
    // pageshow, a poster, the assistant or a background-tab animation frame.
    const targetFrame=frame;
    function enterPocket(){
      if(frame!==targetFrame || !frame.contentWindow.portfolioRide ||
          pathOf(lastRoute)!==invitation || pathOf(frame.contentWindow.location.href)!==invitation)return;
      document.title=frame.title=frame.contentDocument.title;
      applyThemeColor(frame.contentDocument.querySelector('meta[name="theme-color"]')?.content);
      if(readyPocket){
        // The controls are already wired. Let the browser present the
        // prepared document before resuming motion and optional helpers.
        performance.mark('pocket-controls-active');
        afterRidePaint(targetFrame);
        requestAnimationFrame(()=>setTimeout(()=>{
          if(frame!==targetFrame || !targetFrame.isConnected || targetFrame.inert ||
             lastRoute!==invitation || !targetFrame.contentWindow?.portfolioRide)return;
          targetFrame.contentDocument.dispatchEvent(new Event('studio:pocket-visible'));
        },0));
      }else{
        settleHandoff(invitation);
        frame.contentDocument.dispatchEvent(new Event('studio:pocket-visible'));
      }
    }
    targetFrame.addEventListener('studio:pocket-ready',enterPocket);
    targetFrame.addEventListener('studio:garden-loading',()=>{
      if(frame!==targetFrame || !documentWait?.garden || !documentWait.layer.isConnected ||
         !targetFrame.contentWindow?.portfolioTouchGarden ||
         targetFrame.contentDocument?.body?.dataset.startupState!=='loading' ||
         pathOf(targetFrame.contentWindow.location.href)!==rideRoot)return;
      settleDocument(targetFrame.contentWindow.location.href);
      if(documentWait?.covered)targetFrame.contentWindow.performance.mark('garden-single-loader');
    });
    if(!primed)frame.src = route;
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
    // Moving an existing iframe with insertBefore would restart its navigation.
    if(!primed)document.body.insertBefore(frame,resting?.node || parked?.node || null);
    else if(frame.contentWindow.portfolioRide){
      enterPocket();
      // The ticket has already pushed this route. Avoid a second state
      // write and a forced focus layout on an ordinary touch activation.
      const child=frame.contentWindow.history.state;
      if(child!=null)record(route,child);
      if(!frame.inert && (!readyPocket || !touchEntry))frame.focus({preventScroll:true});
    }

  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('.stop > a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const route = routeFrom(link.href);
    if (!route) return;
    event.preventDefault();
    record(route, null, 'pushState');
    const directTouch=event.pointerType==='touch'||(event.detail>0 && matchMedia('(pointer: coarse)').matches);
    showApp(route,null,false,false,directTouch);
    // Start navigation first. Narration still unlocks in the same trusted
    // gesture. The illustrated phone ride has no narrated 3D scene.
    if(pathOf(route)===rideRoot&&!window.portfolioPlayBlocked)unlockPlayNarration();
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
      if(frame.dataset.preparedWork && frame.contentWindow.studioArrival?.bound!==true &&
         frame.contentDocument?.readyState!=='complete')return;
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

  // The 3D frame owns its CSS, boot module and decoder hints. WebKit
  // can dispatch parent preloads again in the child at the same time.
  // The ticket and its real links are usable before the preview starts.
  // The prepared document has no 3D, audio, video download or tracking.
  if(window.portfolioPlayBlocked && location.pathname==='/' && !location.hash){
    // Let the ticket render first. The small illustrated ride can then
    // prepare alongside the ticket images, even if one is slow to arrive.
    requestAnimationFrame(()=>preparePocket());
    // The ticket may be tapped while its artwork is loading, or revisited
    // via Back. A real Play intent gets a head start without blocking click.
    const playLink=entrance?.querySelector('a.play');
    playLink?.addEventListener('pointerdown',event=>{
      if(event.isPrimary && event.button===0 && !event.ctrlKey && !event.shiftKey &&
         !event.altKey && !event.metaKey)preparePocket(true);
    },{passive:true});
    playLink?.addEventListener('focus',()=>{
      if(playLink.matches(':focus-visible'))preparePocket();
    });
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden && document.readyState==='complete')preparePocket();
    });
  }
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
