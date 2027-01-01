import {trailPrints} from './trail-prints.js';
import {GARDEN_PALETTE} from './garden-palette.js';
import {getHorizontalNavigation,getBoundaryNavigation,isKeyboardShortcutBlocked,consumeNavigationKey} from './keyboard-navigation.js';
import {WORLD_BOUNDS,PATHS,BRIDGES,RIVER,STOPS,START,LANDMARKS} from './layout.js';

import {destinationName} from './destination-names.js';
// Actual portfolio material makes each destination recognizable before entry.
const PREVIEWS={
  about:'/entrance/6b1d19dcca9dba55.webp',
  projects:'/normal-portfolio/assets/cases/giggles/build-photos/IMG-20261007-WA0008.jpg',
  work:'/normal-portfolio/assets/personal/junoon.webp',
  music:'./assets/pokemon-collection/pg027-thumb.webp',
  cloud:'./assets/personal/photography-library/thumbs/layers-of-cloud.webp'
};
const DESCRIPTIONS={
  about:'Meet the designer behind the bicycle.',
  projects:'Eight projects, from a syringe grip to a board game.',
  work:'Singing, Garba and moments with people.',
  music:'My Pokémon GO catches and the story behind the garden.',
  cloud:'Clouds and everyday moments, through my phone camera.'
};

export function createMapUI({onOpen,onClose,onRide,onRead,onPortfolio,onHelp,getView=()=> 'overview',onReset=()=>{},getRoute=()=>null,getVisited=()=>new Set()}){
  const dialog=document.createElement('dialog');dialog.id='world-map';dialog.setAttribute('aria-labelledby','map-title');
  const b=WORLD_BOUNDS,width=b.maxX-b.minX,depth=b.maxZ-b.minZ;
  const pathMarkup=PATHS.map(path=>{const points=path.points.map(p=>`${p.x},${p.z}`).join(' ');return `<polyline points="${points}" fill="none" stroke="${GARDEN_PALETTE.edge}" stroke-width="${path.width+.8}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${points}" fill="none" stroke="${GARDEN_PALETTE.path}" stroke-width="${path.width}" stroke-linecap="round" stroke-linejoin="round"/>${path.id==='circuit'?`<polyline points="${points}" fill="none" stroke="#eee8d4" stroke-width=".3" stroke-dasharray="1.15 1.35"/>`:''}`;}).join('');
  const works=LANDMARKS.projects;
  const projectMarkup=`<g><title>Works gallery. One entrance for every project.</title><circle cx="${works.x}" cy="${works.z}" r="${works.radius}" fill="#d8d3b9" stroke="#98714e" stroke-width=".45"/><path d="M ${works.x-works.radius*.45} ${works.z+works.radius*.76} H ${works.x+works.radius*.45}" stroke="#355d4e" stroke-width=".8"/></g>`;
  const stopMarkup=Object.entries(STOPS).map(([id,s])=>`
    <circle cx="${s.focus.x}" cy="${s.focus.z}" r="${s.size}" fill="#eee8d8" stroke="#b5bfaa" stroke-width=".35"/>
    <g transform="translate(${s.x} ${s.z})" data-map-pin="${id}" role="button" tabindex="-1" aria-controls="map-entry-${id}" aria-label="Show ${destinationName(id)}">
      <circle class="map-pin-hit" r="13" fill="transparent"/>
      <circle class="map-pin-disc" r="6.35" fill="#274d40" stroke="#fffaf0" stroke-width=".65"/>
      <text dy=".35em" class="map-pin-number" text-anchor="middle" font-size="7" font-family="DM Sans, sans-serif" font-weight="600" fill="white">${s.number}</text>
      <path class="map-pencil-loop" d="M-6.2 -5.5 C-2 -10 7.8 -9.8 8.3 -2.4 S3 9.2 -3.2 8.3 S-10.5 -.8 -6.2 -5.5 Q-4.9 -7.1 -2.1 -7.9" fill="none" stroke-linecap="round"/>
      <g class="map-visit-mark" transform="translate(6 -6)">
        <circle r="3.6" fill="#fff7df" stroke="#22483c" stroke-width=".52"/>
        <path d="M-2 -.2 Q-1.1 .7 -.6 1.7 Q.2 .3 2 -1.7" fill="none" stroke="#22483c" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`).join('');
  const routeMarkup=`<g class="map-route" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <polyline stroke="#fff8da" stroke-width="2.9"/>
    <polyline stroke="#933e28" stroke-width="1.5"/>
    <g class="map-glider" pointer-events="none" opacity="0" fill="#fff4d2" stroke="#843b27" stroke-width=".7">
      <path d="M7 0Q8 .2 6 1L-3 6Q-5 6 -5 4L-3 0L-5 -4Q-5 -6 -3 -6L6 -1Z"/><path d="M6 0 -5 1 -5 -1Z" fill="#eb6642"/>
    </g>
  </g>`;
  const bridgeMarkup=BRIDGES.map(b=>`<rect x="${b.x-b.width/2}" y="${b.minZ}" width="${b.width}" height="${b.maxZ-b.minZ}" rx=".6" fill="#cfc1a6"/>`).join('');
  dialog.innerHTML=`<div class="reader-top"><span class="mode-switch" data-mode-switch id="map-portfolio">Portfolio / Play</span><button class="close-button" id="map-close" type="button" aria-label="Back to garden: close map">Back to garden <span aria-hidden="true">×</span></button></div>
    <div class="map-content"><header class="map-heading"><div><p class="eyebrow">GARDEN TRAIL MAP</p><h1 id="map-title">Where shall we go?</h1><p>Choose a stop. Ride with the glider or open it here.</p></div><span class="map-fold-label" aria-hidden="true">A little room to wander</span></header>
    <div class="map-layout"><figure class="plan-view"><div class="map-sheet-edge" aria-hidden="true"></div><div class="map-window"><svg viewBox="${b.minX-6} ${b.minZ-6} ${width+12} ${depth+12}" role="group" aria-label="Garden map. Choose a stop to find its ride and explore buttons."><rect x="${b.minX}" y="${b.minZ}" width="${width}" height="${depth}" rx="1" fill="${GARDEN_PALETTE.ground}" stroke="#aebba4" stroke-width=".4"/><rect x="${b.minX}" y="${RIVER.minZ}" width="${width}" height="${RIVER.maxZ-RIVER.minZ}" fill="#a7c8c7"/>${pathMarkup}${bridgeMarkup}${projectMarkup}${routeMarkup}${stopMarkup}<circle cx="${START.x}" cy="${START.z}" r="2" fill="#fffaf0" stroke="#456252" stroke-width=".5"/><text x="${START.x}" y="${START.z+5.7}" text-anchor="middle" font-size="2.7" font-family="DM Sans, sans-serif" fill="#29433e">ARRIVAL</text><g id="map-player" pointer-events="none"><circle r="2.4" fill="#cf714d" stroke="#fffaf0" stroke-width=".65"/><path d="M0 -5 L-1.4 -2.8 L1.4 -2.8 Z" fill="#9e4a31"/></g></svg></div><figcaption><span class="map-location"><span class="you-dot" aria-hidden="true"></span> You are here</span><span class="map-tally">Five stops</span></figcaption></figure>
    <div class="map-destinations" role="group" aria-label="Garden destinations">${Object.entries(STOPS).map(([id,s])=>`<section class="map-stop" id="map-entry-${id}" aria-labelledby="map-stop-${id}"><div class="map-stop-copy"><span class="map-number" aria-hidden="true">${s.number}</span><img class="map-stop-preview" src="${PREVIEWS[id]}" width="64" height="64" loading="lazy" decoding="async" alt=""><div><h2 id="map-stop-${id}">${destinationName(id)}</h2><p>${DESCRIPTIONS[id]}</p></div></div><div class="map-stop-actions"><button type="button" data-map-ride="${id}" aria-label="Ride there: ${destinationName(id)}">Ride there</button><button type="button" class="map-read" data-map-read="${id}" aria-label="Open now, ${destinationName(id)} without riding">Open now</button></div></section>`).join('')}</div></div>
    <footer class="map-footer"><p>Steer or brake to take over during a ride.</p><button id="map-help" type="button" class="text-button">Riding guide</button><div class="map-reset"><p id="map-reset-description">Return Woody to arrival. Your projects and photos stay available.</p><button id="map-reset" type="button" aria-describedby="map-reset-description">Restart journey</button></div></footer></div>`;
  document.body.append(dialog);
  const close=()=>{if(!dialog.open)return;++previewID;cancelAnimationFrame(routePaint);land();dialog.close();dialog.inert=true;onClose();};
  dialog.querySelector('#map-close').addEventListener('click',close);
  dialog.querySelector('#map-portfolio').addEventListener('click',onPortfolio);
  dialog.querySelector('#map-help').addEventListener('click',()=>{close();onHelp();});
  dialog.querySelector('#map-reset').addEventListener('click',()=>{close();onReset();});
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.querySelectorAll('[data-map-ride]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.mapRide;close();onRide(id);}));
  dialog.querySelectorAll('[data-map-read]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.mapRead;close();onRead(id);}));
  const destinationButtons=[...dialog.querySelectorAll('[data-map-ride],[data-map-read]')];
  const updateCards=trailPrints(dialog,getVisited);
  const tally=dialog.querySelector('.map-tally');
  const strokes=dialog.querySelectorAll('.map-route polyline');
  const stops=[...dialog.querySelectorAll('[data-map-pin]')].map(pin=>{
    const id=pin.dataset.mapPin;
    const ride=dialog.querySelector('[data-map-ride="'+id+'"]');
    const row=ride.closest('.map-stop');
    return {id,pin,row,ride};
  });
  const list=document.createElement('div');
  list.className='route-list';
  const topics={about:'About me',projects:'8 projects',work:'Music & dance',music:'Collection',cloud:'Photography'};
  for(const stop of stops){
    const {id,row}=stop;
    const pick=stop.pick=document.createElement('button');
    pick.type='button';
    pick.dataset.chooseStop=id;
    pick.setAttribute('aria-controls',row.id);
    pick.innerHTML='<span class="route-badge">'+STOPS[id].number+'</span><span>'+destinationName(id)+'</span><small>'+topics[id]+'</small>';
    pick.addEventListener('click',()=>choose(stop));
    list.append(pick);
    row.hidden=true;
  }
  dialog.querySelector('.map-destinations').prepend(list);
  const routes=new Map();
  let selected=null;
  function reduceMotion(){
    return document.documentElement.classList.contains('reduce-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
  function inkPoints(route){
    if(!route?.length)return '';
    // Round the pen turns locally, keeping both ends fixed to the actual ride.
    const points=[];
    const plot=(x,z)=>points.push(x.toFixed(2)+','+z.toFixed(2));
    const edge=(a,b)=>{
      const dx=b.x-a.x,dz=b.z-a.z;
      const t=Math.min(.32,3/(Math.hypot(dx,dz)||1));
      return {x:a.x+t*dx,z:a.z+t*dz};
    };
    route.forEach((p,i)=>{
      if(!i||i===route.length-1){plot(p.x,p.z);return;}
      const a=edge(p,route[i-1]),b=edge(p,route[i+1]);
      for(let t=0;t<=1;t+=.25){
        const u=1-t;
        plot(u*u*a.x+2*t*u*p.x+t*t*b.x,u*u*a.z+2*t*u*p.z+t*t*b.z);
      }
    });
    return points.join(' ');
  }
  const glider=dialog.querySelector('.map-glider');
  let frame=0,previewID=0,routePaint=0;
  function land(){
    cancelAnimationFrame(frame);
    glider.setAttribute('opacity','0');
  }
  function trace(line,length){
    land();
    if(reduceMotion()||!line.getTotalLength||!line.getAttribute('points'))return;
    if(length<3)return;
    let start;
    function step(now){
      if(!dialog.open||reduceMotion())return land();
      start??=now;
      const t=Math.max(0,Math.min(1,(now-start)/760));
      if(t===1)return land();
      const at=length*t*(2-t);
      const pt=line.getPointAtLength(at);
      const a=line.getPointAtLength(Math.max(0,at-2)),b=line.getPointAtLength(Math.min(length,at+2));
      const yaw=180/Math.PI*Math.atan2(b.y-a.y,b.x-a.x);
      glider.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+yaw+')');
      glider.setAttribute('opacity',Math.min(1,t*9,(1-t)*5));
      frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  function preview(stop){
    if(selected===stop||!dialog.open)return;
    selected=stop;
    for(const item of stops){
      item.pin.toggleAttribute('data-active',item===stop);
      item.row.toggleAttribute('data-active',item===stop);
      item.row.hidden=item!==stop;
      item.pick.setAttribute('aria-pressed',String(item===stop));
    }
    // The choice and actions are available on this paint. Compute the
    // exact path on the next turn and coalesce rapid pin or key changes.
    const token=++previewID;
    cancelAnimationFrame(routePaint);
    land();
    strokes.forEach(line=>{
      line.getAnimations?.().forEach(a=>a.cancel());
      line.setAttribute('points','');
    });
    routePaint=requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!dialog.open||selected!==stop||token!==previewID)return;
      if(!routes.has(stop.id))routes.set(stop.id,inkPoints(getRoute(stop.id)));
      const points=routes.get(stop.id);
      if(!points)return;
      for(const line of strokes)line.setAttribute('points',points);
      if(reduceMotion())return;
      const length=strokes[0]?.getTotalLength?.();
      if(!length||length<=1)return;
      const dash=length+' '+length;
      strokes.forEach(line=>line.animate?.([
        {strokeDasharray:dash,strokeDashoffset:length+'px'},
        {strokeDasharray:dash,strokeDashoffset:'0px'}
      ],{duration:760,easing:'cubic-bezier(.33,.66,.66,1)'}));
      trace(strokes[0],length);
    }));
  }
  function choose(stop){
    preview(stop);
    stop.ride.focus({preventScroll:true});
    const rect=stop.row.getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight||dialog.scrollHeight>dialog.clientHeight)
      stop.row.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  }
  function refresh(){
    routes.clear();
    selected=null;
    const visited=getVisited();
    let count=0;
    for(const {id,pin,row,ride,pick} of stops){
      pin.setAttribute('tabindex',pin===stops[0].pin?'0':'-1');
      const seen=visited.has(id);
      if(seen)count++;
      pin.toggleAttribute('data-visited',seen);
      pick.toggleAttribute('data-visited',seen);
      pick.setAttribute('aria-label',destinationName(id)+', '+topics[id]+(seen?', visited':''));
      row.toggleAttribute('data-visited',seen);
      pin.setAttribute('aria-label','Show '+destinationName(id)+(seen?', visited':''));
      ride.setAttribute('aria-label','Ride there: '+destinationName(id)+(seen?', visited':''));
    }
    updateCards(count);
    tally.textContent=count===stops.length?'All five stops visited':count+' of '+stops.length+' visited';
  }
  stops.forEach((stop,i)=>{
    for(const node of [stop.pin,stop.row]){
      // A pointer crossing another pin on its way to the actions must not change a chosen ride.
      node.addEventListener('focusin',()=>preview(stop));
    }
    stop.pin.addEventListener('click',()=>choose(stop));
    // One Tab stop for the map itself, followed by the original actions.
    stop.pin.addEventListener('keydown',e=>{
      if(isKeyboardShortcutBlocked(e))return;
      if(e.key==='Enter'||e.key===' '){consumeNavigationKey(e);choose(stop);return;}
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
      const boundary=getBoundaryNavigation(e);
      if(!step&&!boundary)return;
      consumeNavigationKey(e);
      const next=boundary==='first'?0:boundary==='last'?stops.length-1:(i+step+stops.length)%stops.length;
      stop.pin.setAttribute('tabindex','-1');
      stops[next].pin.setAttribute('tabindex','0');
      stops[next].pin.focus();
    });
  });
  const hint=document.createElement('p');hint.id='map-keyboard-hint';hint.className='map-keyboard-hint';hint.textContent='↑ ↓ Pick a stop · ← → Ride or open · Enter Go · Esc Back';
  dialog.querySelector('.map-heading').after(hint);
  dialog.querySelector('.map-destinations').setAttribute('aria-describedby',hint.id);
  dialog.addEventListener('keydown',event=>{
    if(!dialog.open||isKeyboardShortcutBlocked(event)||event.repeat)return;
    const key=event.key.toLowerCase();
    if(key==='m'){consumeNavigationKey(event);close();return;}
    const horizontal=getHorizontalNavigation(event),boundary=getBoundaryNavigation(event);
    const vertical=key==='w'||key==='arrowup'?-1:key==='s'||key==='arrowdown'?1:0;
    if(!horizontal&&!vertical&&!boundary)return;
    consumeNavigationKey(event);
    const pickIndex=stops.findIndex(item=>item.pick===event.target);
    if(pickIndex!==-1){
      const next=boundary==='first'?0:boundary==='last'?stops.length-1:Math.max(0,Math.min(stops.length-1,pickIndex+vertical));
      preview(stops[next]);
      if(horizontal)destinationButtons[next*2+(horizontal>0?1:0)].focus();
      else stops[next].pick.focus();
      return;
    }
    const index=destinationButtons.indexOf(event.target.closest?.('[data-map-ride],[data-map-read]'));
    let row=Math.floor(Math.max(0,index)/2),column=Math.max(0,index)%2;
    if(index>=0){row=Math.max(0,Math.min(destinationButtons.length/2-1,row+vertical));column=Math.max(0,Math.min(1,column+horizontal));}
    else if(horizontal>0)column=1;
    if(boundary)row=boundary==='first'?0:destinationButtons.length/2-1;
    preview(stops[row]);
    const target=destinationButtons[row*2+column];
    target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  return {get isOpen(){return dialog.open;},close,open(position){
    dialog.dataset.presentation='atlas';
    const initial=selected||stops.find(s=>s.id==='projects')||stops[0];
    const origin=onOpen();
    const back=dialog.querySelector('#map-close');
    const roomNames={music:'lab',projects:'Works',work:'Hobbies',cloud:'Viewfinder',about:'studio'};
    const target='Back to '+(roomNames[origin]||'garden');
    back.firstChild.textContent=target+' ';
    back.setAttribute('aria-label',target+': close map');
    const marker=dialog.querySelector('#map-player');
    marker.setAttribute('transform',`translate(${position.x} ${position.z}) rotate(${-position.heading*180/Math.PI})`);
    refresh();
    dialog.inert=false;
    // Give the dialog its final selection on its first layout, so focus
    // cannot draw a second, unrelated route while opening the map.
    initial.row.hidden=false;
    initial.ride.setAttribute('autofocus','');
    if(!dialog.open)dialog.showModal();
    initial.ride.removeAttribute('autofocus');
    dialog.scrollTop=0;
    preview(initial);
    initial.ride.focus({preventScroll:true});
  }};
}
