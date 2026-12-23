import {SYRINGE_RATINGS} from './syringe-pilot.js';
import {COLORS as PIXEL_COLOURS, TASKS as PIXEL_TASKS} from './design/pixel-interaction-lab-20261108/model.mjs';

// Plates for the long read. All artwork is illustrative. Keep original
// research links and image viewer targets in place when adding commentary.
const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function plate(name,html){
  const el=document.createElement('div');
  el.className='ink-plate ink-'+name;
  el.innerHTML=html;
  return el;
}
const scene=(size,drawing)=>`<svg aria-hidden="true" viewBox="0 0 ${size}" xmlns="http://www.w3.org/2000/svg">${drawing}</svg>`;
const controls=(name,options)=>`<div class="ink-choice" role="group" aria-label="${name}">${options.map((text,i)=>`<button type="button" aria-pressed="${!i}">${text}</button>`).join('')}</div>`;
function choose(el,render){
  const buttons=el.querySelectorAll('.ink-choice button');
  buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    render(i);
  }));
  render(0);
}
const dawn=()=>scene('820 206',`
  <defs>
    <linearGradient id="ink-sunrise" x2="0" y2="1"><stop stop-color="#e89b73"/><stop offset=".65" stop-color="#ffe5ad"/></linearGradient>
    <linearGradient id="ink-windshield" x2="0" y2="1"><stop stop-color="#2c4a52"/><stop offset="1" stop-color="#0c1a29"/></linearGradient>
  </defs>
  <path fill="url(#ink-sunrise)" d="M0 0h820v206H0z"/>
  <circle cx="516" cy="78" r="48" fill="#fff3c8"/>
  <g stroke="#ffe6c3" fill="none" stroke-linecap="round"><path d="M183 38h140M34 22h146m-50 7h78m338 26h199m-216 6h32M384 29h58" stroke-width="3"/><path d="M141 43h74m132 41h90m-48-4h61M552 34h78m18-5h164"/></g>
  <path fill="#cc8471" d="M0 55L175 29l24 15 21-4 86 38 11-6 26 6 64-25 51 26 42 6 50-10 57 7 90-42 133 16v95H0z"/>
  <path fill="#846f73" d="M0 22l119 20 50 27 56-4 106 34 52-13 35 6 87 13 86-42 49 3 20-11 59-12L820 6v143H0z"/>
  <path fill="#4f646b" d="M0 45l96 10 99 38 46-6 129 22 80 5 112-7 73-28 48 1 77-41 60-9v114H0z"/>
  <g fill="#254551">${series(64,i=>{
    const x=i<32?i*11:820-(i-32)*11,h=9+((i*53)%39)*(0.25+Math.abs(x-410)/410);
    return `<path transform="translate(${x} ${121-(x-410)**2/2950}) scale(${h/40})" d="M0-40l7 17-3-1 7 14-6-2L14 0h-28l9-12-6 2 7-14-3 1z"/>`;
  })}</g>
  <path fill="#244451" d="M0 55Q392 183 820 53v153H0z"/>
  <path fill="#e6a576" d="M444 116q-37 3-14 6c130 14 34 35-5 66H180c225-39 383-49 244-64q-22-5 20-8"/>
  <path fill="#6c6467" d="M444 116q-38 3-16 7c128 14 17 37-24 65H207c225-39 371-51 218-65q-21-4 19-7"/>
  <path fill="#ffdfaf" d="M441 126l13 3h7l-13-3zm12 11l-20 6h13l15-6zm-56 15l-77 28h39l60-28z"/>
  <g fill="none" stroke="#393948" stroke-width="2" stroke-linecap="round"><path d="M327 29q6 0 8 5 2-7 9-8m12 15q5-1 7 4 2-6 8-6m-72 5q4 0 6 4 1-4 6-6"/></g>
  <path fill="#112331" d="M0 0h44l65 145q305-3 614 2L776 0h44v206H0z"/>
  <path fill="url(#ink-windshield)" d="M0 114q54 23 96 30 154-34 263 23 236-6 461-43v82H0z"/>
  <path stroke="#fea977" stroke-width="2" d="M400 176Q574 180 786 141" fill="none"/>
  <circle fill="#172835" stroke="#0d1b26" stroke-width="24" cx="195" cy="239" r="119"/>
  <path d="M77 211a121 121 0 0 1 238 8" stroke="#b8866e" stroke-width="2" fill="none"/>
  ${[153,238].map(x=>`<g transform="translate(${x} 202)"><circle r="40" fill="#091621" stroke="#486676" stroke-width="2"/>
  <path d="M-34 0A34 34 0 0 1 34 0" fill="none" stroke="#bad3d5" stroke-dasharray="1 4" stroke-width="5"/><path fill="#f7aa76" d="M-4 0L${x===153?-15:9}-29 3 0z"/></g>`).join('')}
  <path fill="#10202e" d="M0 199q235-22 411 2l409-9v14H0z"/>
`);
// Keep the portfolio sketches as state markers. One frame of the original
// three-part drawing follows the reader through each decision.
function accent(sketch,plate){
  const svg=sketch.querySelector('.chapter-ink svg');
  const caption=plate.querySelector('.ink-caption');
  const strip=document.createElement('div');
  strip.className='ink-caption-row';
  caption.before(strip);
  strip.append(svg,caption);
  return i=>svg.setAttribute('viewBox', [12,124,236][i]+' 0 72 69');
}
function dashboard(root) {
  const old=root.querySelector('.chapter-sketch');
  if(!old)return;
  const body=root.querySelectorAll(':scope > .story-body');
  const el=plate('drive',`
    <div class="ink-subject">Which song is actually playing?</div>
    <div class="ink-console">
      <div class="ink-print">${dawn()}</div>
      <div class="ink-cockpit">
        <div class="ink-gps">${scene('180 126',`<rect width="180" height="126" rx="8" fill="#20394a"/>
        <path fill="#365968" d="M0 21L180 94v26L0 43z"/><g fill="none" stroke-linejoin="round"><path stroke="#526a72" stroke-width="3" d="M10 0l80 64 65 9 25-31M160 0l-33 96 30 30M0 110l58-43L96 0M61 126l90-116M18 90l-18-28M30 126l70-52 80 46M0 53l123-38"/><path d="M49 102l51-37-20-16 50-34" stroke="#95e6d3" stroke-width="6"/></g>
        <circle cx="130" cy="15" r="7" fill="#f8c28c"/><path fill="#fff" d="M39 95l22-2-12 20-1-12z"/>`)}</div>
        <div class="ink-player" aria-live="polite" aria-atomic="true"><div class="ink-music"><small>Last confirmed</small><b></b><span></span></div><div class="ink-slip"></div></div>
      </div>
      <div class="ink-tools">${controls('Compare feedback',['A · Status','B · Receipt'])}<button class="ink-go" type="button">Next track</button></div>
    </div>
    <div class="ink-caption"></div>`);
  old.replaceWith(el);
  const mark=accent(old,el);
  const go=el.querySelector('.ink-go');
  let step=0,panel=0;
  const update=()=>{
    mark(step);
    el.querySelector('.ink-caption').innerHTML=[
      '<strong>Try a delayed reply</strong>Press Next track. Switch between A and B while the player waits. Which song can you be sure of?',
      '<strong>The dashboard received Next.</strong>City morning is the last song the player confirmed. It hasn’t reported whether Open coast started. You decide when the reply arrives.',
      '<strong>The reply confirms Open coast.</strong>Both layouts can now change the title. B also pairs Next with its result. Does that help enough to justify another line to read?'
    ][step];
    el.querySelector('.ink-music b').textContent=step===2?'Open coast':'City morning';
    el.querySelector('.ink-music span').textContent=['Playing','Next received. Waiting…','Playing'][step];
    el.querySelector('.ink-slip').innerHTML=panel?
      `<small>${step?'Request · Next':'No new request'}</small>${['City morning','No reply yet','Open coast'][step]}`:'';
    el.dataset.panel=panel;
    go.textContent=['Next track','Show reply','Replay'][step];
  };
  choose(el,i=>{panel=i;update()});
  go.addEventListener('click',()=>{step=(step+1)%3;update()});
  // The in-page comparison replaces the same choice described in a table.
  body[0].textContent='Both layouts show a status message and keep the map visible. In B, I added a panel that pairs the request with the player’s reply. Would it help someone decide when to wait?';
  root.querySelector(':scope > .story-block-heading')?.remove();
  body[1]?.remove();
  root.querySelector(':scope > .story-table-title')?.remove();
  root.querySelector(':scope > .story-table-scroll')?.remove();
  body[2]?.remove();
}

function rice(x,y,s){
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#79ae75" d="M0 0Q-16-50-47-64-13-59 0 0M0 0Q-40-88-11-110-26-85 0 0M0 0Q8-71 51-83 22-65 0 0"/>
    <path fill="#cee38b" d="M0 0Q2-96 27-106 10-78 0 0M0 0Q11-65-37-92 0-64 0 0M0 0Q19-47 44-45 30-41 0 0"/>
    <g fill="none" stroke="#f0c176" stroke-width="1.7"><path d="M0 1Q-8-138 21-119L36-98M0 0Q-5-94-50-76"/></g>
    ${series(8,i=>`<ellipse fill="#f7cf86" cx="${14+i*3}" cy="${-117+2.8*i}" rx="2" ry="4.5" transform="rotate(${i%2?22:-35} ${14+i*3} ${-117+2.8*i})"/>`)}
    ${series(6,i=>`<path stroke="#ecb464" stroke-width="4" stroke-linecap="round" d="M${-50+i*5} ${-75+Math.abs(2-i)}l-3 5"/>`)}
  </g>`;
}
function night(){
  return scene('820 350',`<defs>
    <linearGradient id="ink-evening" x2="0" y2="1"><stop stop-color="#121b43"/><stop offset=".56" stop-color="#506692"/><stop offset="1" stop-color="#f29575"/></linearGradient>
    <radialGradient id="ink-halo"><stop stop-color="#fff2b0" stop-opacity=".35"/><stop offset="1" stop-color="#f6d8c2" stop-opacity="0"/></radialGradient>
    <linearGradient id="ink-reservoir" x2="0" y2="1"><stop stop-color="#073744"/><stop offset="1" stop-color="#265c62"/></linearGradient>
  </defs>
  <path fill="url(#ink-evening)" d="M0 0h820v350H0z"/>
  ${series(86,i=>`<circle fill="white" opacity=".${i%7+2}" r="${.6+i%3*.35}" cx="${(i*339)%820}" cy="${(i*67+i*i)%167}"/>`)}
  <circle fill="url(#ink-halo)" cx="160" cy="95" r="129"/>
  <circle fill="#ffefbf" cx="160" cy="95" r="33"/>
  <path fill="#afbbd7" opacity=".32" d="M0 104h212l-43 4h-169zm95 11h175l-57 3H122zM579 57h228l-46 5H598z"/>
  <path fill="#374977" d="M0 182L53 141l56 40 43-9 58 14 31-30 57-41 139 66 128-21 69 16 62-53 43 12 81-43v208H0z"/>
  <path fill="#233861" d="M0 155q45 36 84 40l74-7 40 4 167-32 227 32 165-49 63 8v150H0z"/>
  <path fill="#102c46" d="M0 188q117 11 199 27 86 15 226-5l395-42v182H0z"/>
  <path fill="#396472" d="M0 232l339-13 375 6L0 303z"/>
  <path fill="#142e44" d="M0 246l102-9 389-12L0 260zm144 6l101 3-207 65 315-65-181-7z"/>
  <path stroke="#96a2b2" fill="none" d="M34 239h166m-110 5h83m84 17h73M0 279l94-11"/>
  <g stroke="#13283b" fill="none"><path d="M95 217l3-102m-15 6h30m-27 6h24m120 99v-74m-9 6h18" stroke-width="3"/><path d="M0 148q34 0 99-27 73 42 133 37 39 20 93 24M98 127q62 41 132 38"/></g>
  <path fill="#203044" d="M113 228v-34l38-22 30 8 30-10 43 24v29z"/><path fill="#0d1d36" d="M99 199l50-32 44 14 17-14 54 29h-63l-24-7z"/>
  <path fill="#ffce74" d="M127 201h11v13h-11zm16-1h8v14h-8zm67 0h13v17h-13z"/>
  <circle fill="url(#ink-halo)" cx="149" cy="209" r="47"/>
  <g fill="#0a2138">${series(60,i=>`<path d="M${i*16-20} 350q-7 ${-45-i%6*7} -23 ${-50-i%7*9} 20 10 23 42 4-43 29-48-17 19-21 73"/>`)}</g>
  <path d="M345 301V80l96-50h210l83 48v233Z" fill="#41b9bb" opacity=".12"/>
  <g stroke="#88b4bd" stroke-width="2" fill="none"><path d="M345 301V80l96-50h210l83 48v233M345 80h389M643 30l-80 50v207M441 30l76 50v209"/></g>
  <path fill="#061f30" d="M316 185h440v141H316z"/>
  <path fill="url(#ink-reservoir)" d="M334 205h403v102H334z"/>
  ${[402,532,662].map((x,j)=>rice(x,191,[.81,1.07,.91][j])+`<g transform="translate(${x} 191)">
    <g class="ink-mist"><circle fill="url(#ink-halo)" cx="0" cy="78" r="78"/>
    ${series(64,i=>`<circle cx="${Math.sin(i*9)*(i%54)}" cy="${103-i*1.25}" r="${i%3*.6+.7}" fill="#bdfcf9" opacity=".${i%6+4}"/>`)}</g>
    <path stroke="#a0d4c5" d="M0 119V97m-6 1h12" stroke-width="6"/>
    <g stroke="#e5d5a6" stroke-width="1.7" fill="none">${series(13,i=>`<path d="M${i-6} 4q${i*3-18} 28 ${(i-6)*3} 44t${i%3*8-12} ${14+i%4*6}"/>`)}</g><path fill="#b2d2c3" d="M-20-6h40l-8 21h-25z"/>
    </g>`).join('')}
  <path stroke="#82aea9" d="M310 310H745" stroke-width="5"/>
  <path class="ink-pipe" stroke="#8be9db" fill="none" stroke-width="5" d="M671 310H281v-28"/>
  <rect x="243" y="237" width="77" height="56" rx="8" fill="#193c49" stroke="#7da4ae" stroke-width="3"/>
  <circle class="ink-lamp" cx="281" cy="265" r="16" fill="#95f7b7"/>
  <path class="ink-fault" d="M281 255v13m0 4v3" stroke="#431f30" stroke-width="5"/>
  <g class="ink-backup"><path fill="#1b504d" stroke="#8ce5d8" stroke-width="3" d="M746 232h51v62h-51z"/><path stroke="#9cf4cd" fill="none" d="M773 294v16h-105m-13 0H359m398-50h29m-14-15v30" stroke-width="5"/></g>`);
}
function scenario(root) {
  const old=root.querySelector('.chapter-sketch');
  if(!old)return;
  const el=plate('season',`<div class="ink-print">${night()}</div>
    ${controls('Step through the imagined night',['Mist on','Pump fault','Backup'])}
    <div class="ink-caption" aria-live="polite" aria-atomic="true"></div>`);
  old.replaceWith(el);
  const mark=accent(old,el);
  choose(el,i=>{
    mark(i);
    el.dataset.stage=i;
    el.querySelector('.ink-caption').innerHTML=[
      '<strong>An imagined night</strong> The roots hang in air. In my scenario, the pump feeds the nozzles that keep them wet.',
      '<strong>The pump stops.</strong> The farmer gets an alert. Who has the right part, and how long would it take them to reach the farm and restore the spray?',
      '<strong>Can the backup last through the repair?</strong> My storyboard assumes the spare pump can keep the nozzles spraying. I haven’t measured how long it can do that.'
    ][i];
  });
}


function driverInterviews(root){
  const block=root.querySelector('.ds-data');
  if(!block)return;
  const car=type=>type? 'M2 17L3 5Q3 2 7 2L27 3 30 7 31 18H2ZM7 6h8v6H7zM18 6h8l1 6-9 0zM4 15h25':'M1 18L2 12 6 10 11 5 22 5 27 11 31 13 32 18ZM8 11h17m-9-5v5';
  block.className='ink-cars';
  block.querySelectorAll('i').forEach((bar,j)=>{
    bar.outerHTML=scene('273 27',series(j?7:6,i=>`<g transform="translate(${i*39+1} 1) rotate(${(i%3)-1} 16 11)" stroke-width="1.7" stroke="currentColor" fill="none"><path d="${car(j)}"/><path d="${car(j)}" opacity=".26" transform="translate(1 1)"/><circle cx="8" cy="19" r="3" fill="currentColor"/><circle cx="25" cy="19" r="3" fill="currentColor"/></g>`));
  });
}
// The literature distinguishes equipment reliability, plant response and field
// water use. No duration, revenue or chamber yield is inferred from these sources.
const penStudy=(size,paths,wash,marks='')=>scene(size,`
  <path d="${wash}" fill="currentColor" opacity=".085"/>
  <g stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path d="${paths}"/>
    <path transform="translate(1.25 .82)" opacity=".24" stroke-width="1.35" d="${paths}"/>
    <path stroke-width="1.1" d="${marks}"/>
  </g>`);
const timepiece=`M157 63a31 31 0 1 0 0 62 31 31 0 1 0 0-62zM157 63v-9m-6-1h13m16 17 5-6m-2-2 6 5M157 70v5m23 19h-4m-19 23v-4m-23-19h4M150 88q0-9 8-8c13 1 8 12 1 15l-1 5m0 6v1`;
const equipment=()=>penStudy('202 138',
  `M13 59l61-2 2 47-63 1zM20 58v-9h11v9M54 57v-9h12v9M20 68h10m-5-5v10m32-6 10-1M46 66L31 86h12l-4 14 16-21-12 1z
  M75 85h11V29h48M94 88V37h38m-3-8 1-6 15-1 1 20-10 1-3-13m4 14v8l12 1 1-7-5-2M131 55l-7 12m16-9-3 5m-23-8-9 9M6 111l96-2 ${timepiece}`,
  'M15 60h59v45l-60 1z M114 32L132 57 92 81z',
  'M19 100l6-7m0 7 4-4M115 31l4-7m-3 28-10 7m21 5-17 11M148 115l-8-6m13 9-9-7');
const roots=()=>penStudy('202 138',
  `M14 56l106-1v11L14 67zM56 53l5 19h17l5-20zM69 53Q66 24 31 20q25 18 30 33m8 0q6-31 33-33-24 21-25 33M68 47Q52 11 69 5l3 36
  M63 73q-23 12-19 36t-14 19m35-56Q45 103 58 116l-4 12m18-56q8 21 1 32l6 18m-9-47q-10 22-1 53m6-54q22 16 18 36l6 7
  M46 91l-12 4m12 13-8 7m15-14-4-6m26-6 9 9m8-3 9-2M105 71q-14 16-4 20 17 3 4-20 ${timepiece}`,
  'M14 58h106v7H14zm53-7Q94 12 104 20L77 55zM63 74l-13 40 18 13 20-32-11-22z',
  'M43 26l12 10m25-1 14-9m-69 36 6-5m0 6 6-6m1 6 6-5m43 5 6-5m1 6 6-6M153 117l-13-10');
function terraces(){
  return scene('820 248',`<defs>
    <linearGradient id="dd-dawn" x2="0" y2="1"><stop stop-color="#9cc9ca"/><stop offset=".52" stop-color="#ffebbd"/></linearGradient>
    <linearGradient id="dd-field" x2=".1" y2="1"><stop stop-color="#b9d9ba"/><stop offset="1" stop-color="#387b79"/></linearGradient>
  </defs>
  <path fill="url(#dd-dawn)" d="M0 0h820v248H0z"/>
  <circle fill="#fff4c5" cx="586" cy="76" r="46"/>
  <path d="M38 34h190m-48 7h134m-111 4h36m339 2h132m-16-6h110M466 65h200" fill="none" stroke-linecap="round" stroke="#fff8db" opacity=".65" stroke-width="3"/>
  <path fill="#84ae9f" d="M0 74l86-52 88 57 91-24 118 44 74-28 78 15 58-4 99-29 45 8 83-39v129H0z"/>
  <path fill="#568b80" d="M0 97l56-36 70 24 52-5 33 18 115-14 69 29 86-21 95 15 75-19 26-8 71 13 72-20v92H0z"/>
  <path fill="#275e58" d="M0 52q127 66 262 64l87-16 114 22 184-8L820 84v94H0z"/>
  <g fill="#244f49">${series(36,i=>`<circle cx="${i*24}" cy="${119-i%5*2-(i-19)**2*.054}" r="${i%8+6}"/>`)}</g>
  <path fill="#e4c387" d="M222 129V93h86v37z"/><path fill="#aa6749" d="M205 97l32-24h47l35 23z"/><path fill="#224a47" d="M268 129v-26h11v26zm-31-17v-11h13v11z"/>
  <path fill="url(#dd-field)" d="M0 118l820 5v125H0z"/>
  <g fill="#547941" stroke="#afd173" stroke-width="3" stroke-linejoin="round">
    <path d="M0 108q379 19 201 32-197 15 18 27t-11 81H132q243-55 63-70t-62-39Q390 131 0 116z"/>
    <path d="M820 114Q332 118 534 146t-78 31Q190 186 687 248h72Q243 186 530 183q293-23 24-40t266-19z"/>
  </g>
  <g stroke="#f2dca9" stroke-linecap="round" opacity=".86"><path d="M321 139h94m-20 7h116m-101 7h73m-389 35h85m-94 20h34m155-49h75m-60 45h47m124 25h60m-129-93h163m-34 67h110" stroke-width="2.3"/></g>
  <g stroke="#285253" fill="none" stroke-width="2" stroke-linecap="round"><path d="M417 48q9 0 10 6 2-9 12-10m-42 16q6 0 9 4 1-6 8-6m43-23q5 0 8 4 1-6 9-7"/></g>
  <g fill="#124b40">${series(47,i=>`<path d="M${i*18} 248q-4-${i%6*4+11}-20-29 16 0 23 19 0-17 16-32-9 19-10 42z"/>`)}</g>
  ${[8,55,104,162,660,714,766,814].map((x,i)=>rice(x,259,[1.45,1.23,1.01,.76,.58,.8,1,1.31][i])).join('')}`);
}
function sources(root){
  const intro=root.querySelector('.ds-research');
  const body=root.querySelector('#dd-literature-update');
  const sources=Array.from(body?.querySelectorAll('a')||[]);
  const targets=['original-report.md','#ref-maintenance','#ref-root-study','how-much-water-does-rice-use','j.fcr.2016.12.002','fpls.2026.1875450','daun/article/view/9605'];
  const links=targets.map(part=>sources.find(a=>a.getAttribute('href').includes(part)));
  if(!intro||!body||!links.every(Boolean)||links.length!==sources.length)return;
  const label=i=>`<span class="dd-ref" data-literature="${i}"></span>`;
  const opening=plate('draft',`
    <h4>How long can the mist stop?</h4>
    <div class="dd-revision"><del>within hours</del><span>I used this estimate in section 5.4 of my report. I’ve since withdrawn it. The review I found identified a risk of clogged nozzles. It gave me no basis for predicting when an interruption would harm rice. ${label(1)}</span></div>
    <div class="dd-tests">
      <div>${equipment()}<div><h5>Time the backup</h5><p>I’d time how long the backup keeps the spray running after a pump failure. A blocked nozzle is a different fault. Switching pumps might still leave some roots dry.</p></div></div>
      <div>${roots()}<div><h5>Check the roots</h5><p>I’d work with a grower and an agricultural specialist to study how rice responds to interruptions. The time a spare pump runs can’t answer that question.</p></div></div>
    </div><div class="dd-report">${label(0)}</div>`);
  const rows=['Continuous flooding','Mild alternate wetting and drying'].map((name,i)=>`
    <div class="ink-irrigation"><span>${name}</span><b>${i?'23.4% less':'Reference'}</b>
    ${scene('600 26',`<defs><pattern id="ink-ripples${i}" patternUnits="userSpaceOnUse" width="32" height="8"><path d="M-1 5q8-6 17 0t17 0" stroke="currentColor" stroke-width="1.8" fill="none"/></pattern></defs><rect x="0" y="0" width="600" height="26" fill="currentColor" opacity=".07"/><rect width="${i?459.6:600}" height="26" fill="url(#ink-ripples${i})"/>`)}</div>`).join('');
  const water=plate('water',`
    <h4>What goes into a kilo of rice?</h4>
    <div class="ink-print">${terraces()}</div>
    <div class="dd-rain"><div><strong>2,500 L</strong><span>of rain and irrigation water</span></div>
      <p>That’s roughly how much water a field received per kilogram of rough rice, averaged across Asian experiments. I’d need local measurements to compare my chamber with a nearby paddy. ${label(3)}</p>
    </div>
    <h5>Can a farmer use less water in the same field?</h5>
    <div class="dd-bars">${rows}</div>
    <p>In a review of field studies, mild drying reduced water input without a significant drop in yield in most conditions. Severe drying put yield at risk. I can’t apply the 23.4% saving to a mist chamber. ${label(4)}</p>`);
  // A root study, a grain trial and a fish tank answer different questions.
  const harvest=plate('harvest',`
    <h4>What would I measure at harvest?</h4>
    <div class="dd-endpoint"><div>${penStudy('154 113',
      'M8 30h136v65H8zM9 41l136-1M15 46v42h123V45M53 29q10-18 24-21-4 11-18 21M55 30Q40 5 28 6q9 19 21 24M47 41q6 12-6 25l-1 8m12-32q17 22-1 33m6-34q17 11 15 37M36 75l34 1M86 65q22-23 43 0-22 22-43 0L75 73V56zM119 63h1m-11-7q-7 8 0 17M16 99l14-4m89 0 16 5',
      'M14 43h126v45H14z','M23 54h13m80-7h9m-29 33h23m-88-1h9') }<h5>Aqua Rice</h5><p>The rice and fish trial used pots of soil. My concept circulates water without soil. I’d need to test how the plants grow in that loop. ${label(6)}</p></div>
    <div>${penStudy('154 113',
      'M49 90q8-88 52-77 20 6 18 40M52 91q23-58 68-42-40 3-62 42M48 92Q53 32 21 27q20 20 21 65M27 92h64M94 15q-11 0-11 10 9-1 11-10m3 2q2 13 10 14 2-8-10-14m15 6q5 11 14 9-2-9-14-9m-1 8q-12 2-11 11 8-2 11-11m7 4q3 9 11 10-3-9-11-10m-10 19q-9 5-6 12 7-3 6-12m11-4q1 12 8 13 1-9-8-13',
      'M46 90q28-55 72-42-40 9-62 44zM47 90Q51 32 21 27q19 22 21 64z','M30 97h61m-54 6h40')}<h5>Grain yield</h5><p>In one indoor trial, rice developed faster without a significant increase in grain yield. I’d weigh the grain at the end of a full season. ${label(5)}</p></div></div>
    <p class="dd-close">I could verify only the indexed passages of the aeroponic rice study. They describe roots. They can’t tell me how much grain a farmer would harvest. ${label(2)}</p>`);
  const evidence=body.querySelector('#dd-verified-evidence');
  if(!evidence)return;
  intro.replaceWith(opening);
  evidence.replaceChildren(water,harvest);
  body.replaceChildren(evidence);
  for(const [i,link] of links.entries()){
    if(!i)link.textContent='Download my course report (Markdown, 7.6 MB)';
    root.querySelector('[data-literature="'+i+'"]').replaceChildren(link);
  }
}

function threshold(root){
  const panel=root.querySelector('.story-states');
  if(!panel)return;
  const plateEl=plate('seam',`<div class="ink-ocean" aria-hidden="true">
    ${['room','ocean'].map(n=>`<img loading="lazy" alt="" width="1280" height="720" src="./assets/cases/tear/final-${n}-20261110.png">`).join('')}
    ${scene('800 450','<path d="M388 0l14 55-32 58 5 9-65 118 36 69-6 8 62 100-9 33M388 0l14 55 55 54-6 13 54 96-47 102 5 7-61 90-9 33" stroke="#fff8cd" stroke-width="2.8" fill="none"/>')}
    </div><div class="ink-note">A crossing illustrated with the original scenes</div>`);
  const controls=panel.querySelector('.story-state-controls');
  controls.before(plateEl);
  panel.querySelector('.story-state-view').setAttribute('aria-live','polite');
  const change=i=>plateEl.dataset.stage=i;
  controls.querySelectorAll('button').forEach((b,i)=>{
    const original=b.textContent;
    const compact=['Reveal','Let go','Cross','Reset'][i];
    b.innerHTML='<span class="tear-label">'+original+'</span><span class="tear-short">'+compact+'</span>';
    b.addEventListener('click',()=>change(i));
  });
  change(0);
}
function counter(root){
  const points=root.querySelector('.story-points');
  if(!points)return;
  // The painting lab starts on Cream, with Blue selected in palette mode.
  const colours=PIXEL_COLOURS.slice(1);
  const el=plate('tiles',`
    <div class="ink-grid" aria-hidden="true">${series(18,()=>'<i></i>')}</div>
    <div class="ink-math">
    <div class="field-swatches" role="group" aria-label="Paint colour">
      ${colours.map(c=>`<button type="button" style="--chip:${c.hex}">${c.name}</button>`).join('')}
    </div>
    <label for="ink-count">Paint <b></b></label>
    <input type="range" id="ink-count" min="1" max="18" value="18" step="1">
    <div role="status" aria-atomic="true">
      <div class="ink-totals"></div>
      <div class="field-formula"></div>
    </div></div>`);
  points.before(el);
  const flag=PIXEL_TASKS.flag.pattern;
  const samples=flag.flat().filter(Boolean);
  const cycleCost=samples.reduce((cost,colour)=>cost+colour,0);
  const selections=new Set(samples.filter(colour=>colour!==1)).size;
  const paletteCost=samples.length+selections;
  const strip=document.createElement('figure');
  strip.className='tile-example';
  const shape=flag.map((row,y)=>row.map((shade,x)=>shade?
    `<rect x="${x*20+2}" y="${y*20+2}" width="17" height="17" fill="${PIXEL_COLOURS[shade].hex}" />`:'').join('')).join('');
  strip.innerHTML=scene('80 40',shape)+`<figcaption><strong>When does the palette stop saving taps?</strong>
    <p>My flag has four blue squares and one orange square. Cycling takes ${cycleCost} taps. With blue already selected, painting the row, choosing orange and adding the last square also takes ${paletteCost}.</p></figcaption>`;
  el.after(strip);
  const input=el.querySelector('input');
  const buttons=el.querySelectorAll('.field-swatches button');
  const count=t=>t===1?'1 tap':t+' taps';
  let colour=colours.length-1;
  function update(){
    const n=+input.value;
    const {hex,name}=colours[colour];
    const cycle=n*(colour+1);
    const palette=n+(colour===0?0:1);
    el.style.setProperty('--paint',hex);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(colour===i)));
    el.querySelectorAll('i').forEach((tile,i)=>tile.classList.toggle('ink-painted',i<n));
    const selection=(n===1?'1 square':n+' squares')+' '+name.toLowerCase();
    el.querySelector('b').textContent=selection;
    input.setAttribute('aria-valuetext',selection);
    el.querySelector('.ink-totals').innerHTML=`<div>Cycle<strong>${count(cycle)}</strong></div><div>Palette<strong>${count(palette)}</strong></div>`;
    el.querySelector('.field-formula').textContent=colour===0
      ?'Blue comes first in the cycle and starts selected on the palette. Both take one tap per square.'
      :name+' takes '+count(colour+1)+' per square from cream. On the palette, one tap selects '+name.toLowerCase()+' for the whole block.';
  }
  input.oninput=update;
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{colour=i;update()}));
  update();
  const intro=root.querySelector(':scope > .story-body');
  if(intro)intro.textContent='One anonymous comment mentioned time. I couldn’t tell whether it referred to starting the game or painting. I kept the 28 by 18 grid in a separate prototype and skipped the introduction. This calculator shows the minimum taps for a block of up to 18 squares.';
  const items=points.querySelectorAll(':scope > div');
  if(items.length===3){
    items[0].querySelector('h4').textContent='What the count leaves out';
    items[0].querySelector('p').textContent='I started with blank squares and blue selected. These counts leave out corrections. I haven’t timed players, and a count of taps can’t capture the effort of steering a continuous stroke.';
    items[1].remove();
    items[2].querySelector('.story-point-number').textContent='02';
  }
}
function receipt(root){
  const text=root.querySelectorAll(':scope > .story-body')[1];
  if(!text)return;
  const el=plate('bill',`<div class="ink-paper"><b>Park Lane</b><small>Sample receipt</small>
    <div>Tablets <span>₹12</span></div>
    <div class="ink-line"><span class="ink-missing">ORS sachet</span><span>₹0</span></div>
    <div class="ink-scribble">${scene('49 26','<path d="M45 21Q13 25 9 3m-6 9L9 2l10 8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>')}Still need this one</div>
    <div class="ink-paid">Paid <span>₹12</span></div>
    </div><div class="ink-caption"><strong>What the receipt leaves out</strong>The family paid for the tablets. The ₹0 beside the sachet means they left without it. I put the sachet back in their cart so they can check another store.</div>`);
  text.replaceWith(el);
}
function detail(root){
  const media=root.querySelector('.story-media-group'),turn=root.querySelector('.ds-turn');
  if(!turn||!media)return;
  const el=plate('detail',`<div class="ink-aside">
    <div class="ink-note">A closer look at the original tab bar</div>
    <div class="ink-crop"><img src="./assets/cases/connectaid/home-en.png" width="440" height="850" loading="lazy" alt="Home is blue. Records is the third tab, between Bookings and Profile."></div>
    ${scene('440 53','<path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M237 5C248 36 333 4 322 0M282 19Q286 44 343 46m-69-15 8-14 13 10" fill="none"/>')}
    </div>`);
  media.before(el);
  // Keep the original link and source for enlargement. Only the glass
  // clips the 40 px side margins and 50 px bottom shadow in the 440 × 850 PNG.
  const photo=media.querySelector('a > img[src$="/connectaid/home-en.png"]');
  if(photo){
    const frame=photo.parentElement;
    const glass=document.createElement('span');
    glass.className='ink-glass';
    frame.classList.add('ink-device');
    frame.append(glass);
    glass.append(photo);
  }
  el.prepend(media);
  el.lastElementChild.append(turn);
}
function grip(root){
  const media=root.querySelector('.story-media-group');
  const points=root.querySelector('.story-points');
  if(!media||!points)return;
  const el=plate('grip',`<div class="ink-lenses"></div>`);
  points.before(el);
  const shapes=[
    'M16 36l27 1 2-26h28l2 25 27 1 1 7-85-1zM40 30Q20 30 15 38M76 29q23 1 28 8M45 17l27 1m-14-5V2',
    'M59 16C87-6 112 9 93 32c13 17-5 40-35 15-28 22-48 3-32-16C12 9 33-5 59 16ZM47 32a12 11 0 1 1 24 0 12 11 0 1 1-24 0M29 17l9-8m-5 11L45 9m31 43 13-12m-7 14 8-8',
    'M25 5v51m58-52v52M26 9q31 8 57 0M26 16l17 2M26 23l23 2m-23 5 18 2M25 37q34 8 58 0m-58 7 17 2M25 50l23 2M95 15q26 9-2 19m6-8-7 8 11 2'
  ];
  Array.from(points.children).forEach((item,i)=>{
    const line=document.createElement('div');
    line.innerHTML=scene('115 60',`<g stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="${shapes[i]}"/><path d="${shapes[i]}" opacity=".22" transform="translate(1.3 1.3)"/></g>`);
    const text=document.createElement('div');
    text.append(...item.querySelectorAll('h4,p'));
    line.append(text);
    el.firstChild.append(line);
  });
  points.remove();
  el.prepend(media);
}


function turn(root){
  const old=root.querySelector('.chapter-sketch');
  if(!old)return;
  const el=plate('turn',`<div class="ink-board">
    ${scene('380 215',`<g transform="translate(4 11) rotate(-5 185 90)">
    ${series(5,i=>`<rect x="${8+i*71}" y="101" width="66" height="65" rx="14" fill="#24315b"/><rect x="${8+i*71}" y="95" width="66" height="65" rx="14" fill="${['#a8dcd9','#efae9c','#fada85','#baafe8','#a8dcd9'][i]}" stroke="#232953" stroke-width="2.5"/>`)}
    <g fill="none" stroke="#262951" stroke-width="3" stroke-linecap="round"><path d="M92 128h54m-8-6 7 6-7 6M213 128h61m-8-6 7 6-7 6" stroke-dasharray="4 6"/>
    <circle cx="183" cy="128" r="18"/><circle cx="183" cy="128" r="12"/>
    <path fill="#faf9f0" d="M131 2v38q1 26 28 32l9 3 4 45q1 21 19 11 4-3 2-27l1-52q31 24 39 6t-55-61" stroke-linejoin="round"/>
    <path d="M161 73l-1-23m-16 14-1-19m68 61 10-9m-7 18 14-3m-18 21 11 6"/>
    <g class="ink-pawn"><ellipse fill="#ed6752" cx="41" cy="121" rx="26" ry="10"/><path fill="#f48263" d="M30 78q6 19-9 38 14 15 40 1-17-28-9-38z"/><circle cx="41" cy="63" r="21" fill="#ff805e"/><path d="M28 63q1-8 10-11" stroke="#fff7c9" stroke-width="5"/></g>
    </g></g>`)}
    <div class="ink-note">The finger gets there first.</div></div>
    <div class="ink-caption"><strong>Two touches, one sensor</strong>When a player counted spaces, a finger could start the next question while the pawn was still on its old square.</div>`);
  const key=old.querySelector('.chapter-ink');
  key.classList.add('ink-key');
  el.querySelector('.ink-caption').append(key);
  old.replaceWith(el);
}
export function mountChapterArt(project,root){
  fieldStudies(project,root);
  addEvidenceStories(project,root);
  studyNarrative(project,root);
  const add=(id,draw)=>{
    const section=root.querySelector('#case-'+id);
    if(!section)return;
    draw(section);
    section.querySelectorAll(".ink-tiles,.ink-detail,.ink-turn,.ink-grip,.ink-bill").forEach(card=>{
      const spread=document.createElement("div");
      spread.className="ink-spread";
      spread.append(...card.childNodes);
      card.append(spread);
    });
  };
  switch(project){
    case 'workplace-mode': add('states',dashboard);add('findings',driverInterviews);break;
    case 'dhan-drishti': add('scenario',scenario);add('literature',sources);break;
    case 'connectaid': add('product',detail);break;
    case 'giggles': add('findings',turn);break;
    case 'pixel-mania': add('iteration',counter);break;
    case 'syringe': add('solution',grip);break;
    case 'jan-aushadhi': add('next',receipt);break;
    case 'tear': add('doorway',threshold);break;
  }
}

// These readings compare source material with a design decision. Keep the
// supporting material, including the review anchors, in the same chapter.
function fieldSheet(kind,body){
  const sheet=document.createElement('div');
  sheet.className='field-sheet '+kind;
  sheet.innerHTML=body;
  return sheet;
}
function pilotSheet(root){
  const old=root.querySelector('.chapter-sketch');
  const [intro,close]=root.querySelectorAll(':scope > .story-body');
  if(!old||!intro||!close)return;
  const dimensions=[
    ['Grip security against slipping','Grip security'],
    ['Physical effort','Physical effort'],
    ['Measurement readability','Scale readability'],
    ['Perceived dose-setting precision','Perceived precision']
  ];
  const readings=dimensions.map(([name,label])=>{
    const [,a,b]=SYRINGE_RATINGS.find(row=>row[0]===name);
    const x=10*Number(a),y=10*Number(b);
    return `<div role="row" class="pilot-line">
      <span role="rowheader">${label}</span>
      <span class="pilot-rule" role="presentation" aria-hidden="true" style="--start:${x}%;--end:${y}%;--length:${Math.abs(y-x)}%"><i></i></span>
      <span role="cell">${a}</span><span role="cell">${b}</span>
    </div>`;
  });
  const barrel=penStudy('270 103',
    `M12 52l33-1 3-5 14 1 1-19 124-2 1-13 6 1 1 72-6 1-1-12-125 1-1-18-15 1-3-4-31 1z
     M139 29l2 46m-9-46 2 45m8-29 102-2 1 13-103 2M195 32l38-2q10 0 10-8l12 1q-6 28 1 55l-13 1-1-8-47 1
     M102 11q25-9 36 6m-9-2 10 3-3-9
     ${series(23,i=>'M'+(69+5*i)+' '+(30-i/15)+'l.3 '+(i%5===0?16:7))}`,
    'M63 29L139 27l2 48-78 1z',
    'M68 70l9-9m-2 9 10-11m-2 11 9-10m-2 10 7-8 M134 81q5 6 13 0 M240 35l-30 1M65 91l112-2');
  intro.textContent='Three practitioners tried the standard syringe first and our print second. They rated 21 attributes out of ten. Familiarity with the first syringe or the novelty of the print could have influenced their ratings.';
  const sheet=fieldSheet('field-pilot',`
    <div class="pilot-key" role="table" aria-label="Mean practitioner ratings out of ten, higher is more favourable">
      <div role="row" class="pilot-line">
        <span role="columnheader">Mean / 10</span><span class="pilot-axis" aria-hidden="true" role="presentation"><span>0</span><span>5</span><span>10</span></span>
        <span role="columnheader">Standard</span><span role="columnheader">Print</span>
      </div>
      ${readings.join('')}
    </div>
    <div class="field-end"><div class="field-art">${barrel}</div>
      <div><strong>Could they stop at the mark?</strong>
        <p>The mean readability rating rose from 4.0 to 6.0, while perceived precision fell from 6.7 to 5.0. Seeing a mark and stopping the plunger there are different tasks. Our print leaked, so I couldn’t check either rating against the dose delivered.</p>
      </div>
    </div>`);
  old.replaceWith(intro,sheet);
  close.textContent='The mean effort rating stayed at 4.0. I’d measure the force needed to move the plunger before attributing effort to the grip.';
}
function driverSheet(root){
  const old=root.querySelector('.driver-delay');
  if(!old)return;
  const map=penStudy('302 142',
    `M19 22q0-9 10-9l238-3q14 0 14 11l2 95q0 10-10 10l-241 3q-11 1-11-9z
      M30 24l239-3 2 94-239 3zM146 24l3 92M43 96l22-29 5 17 13 11-20-1-10 10z
      M68 64l24-21q6-4 14 3l15 16 18-18
      M218 58q1-10-12-5c-9 4-8 13 2 13q10 0 10-8l-1-25-29 7v27q0-8-10-6c-11 3-10 15 1 14 9-1 9-5 9-9m1-19 28-7
      M183 87l1 14-10-7zM203 86l1 15 12-8zM235 88l12 7-12 6zm13 0v13
      M123 79q22 15 45 2m-5 9 6-10-11-1M169 65q-14-14-43-2m7-10-9 11 12 1`,
    'M31 24l115-2 3 93-117 2zM203 86l1 15 12-8zM43 96l22-29 5 17 13 11-20-1-10 10z',
    'M33 39l93 76M41 117L120 24M70 24l43 35M32 85l45-59M149 99l-17 17M112 23l37 36M29 133l188-1m6 0h26');
  const wave=penStudy('302 142',
    `M20 72l16-1m16 0 19-1M35 60l3 23L53 71zM55 59l1 23
      M73 70l9-25 7 48 9-24h9m87 1h14l6-22 6 40 7-60 7 79 7-53 5 15 36 1
      M107 53V43l88-1v10M108 88v9l87-1-1-8
      M143 62q2-9 11-7c11 3 5 13-1 15l-1 6m0 8v1
      M98 110q35 31 91 2m-11 0 12-1-4 12`,
    'M107 53V43l88-1 1 54-88 2zM35 60l3 23L53 71z',
    'M112 70h5m5 0 6 0m46 0h5m6 0h5M26 95l38-1M217 115l56-1');
  old.replaceWith(fieldSheet('field-driver',`
    <div class="field-label">Two memories from one private driver</div>
    <div class="field-pair">
      <div><div class="field-art">${map}</div><strong>Switching views</strong><p>Moving between maps and music felt awkward. I kept the route visible while the player was open.</p></div>
      <div><div class="field-art">${wave}</div><strong>Waiting for the next song</strong><p>The driver kept checking the display. We didn’t time the wait. I separated the moment the dashboard receives a tap from the moment the player confirms a song.</p></div>
    </div>
    <div class="field-pivot"><strong>Why I put the first idea aside</strong><p>Saving a destination draft ranked first among eight ideas. Nobody we interviewed mentioned losing a draft. The delay came from a driver’s account, and I could recreate it without a car.</p></div>`));
  const test=root.querySelector(':scope > .story-body');
  if(test)test.textContent='I combined two memories into one desktop task. It’s silent, so the display has to explain what happened. In a car the music itself might settle the question. I’d check that first.';
}

function scoringSheet(root){
  const [lead,after]=root.querySelectorAll(':scope > .story-body');
  const rules=root.querySelector(':scope > .story-table-scroll');
  if(!lead||!after||!rules||rules.querySelector('a,button'))return;
  const tile=(type,shape)=>`<span class="play-chip ${type}">${scene('36 36',`<g stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${shape}"/></g>`)}</span>`;
  const retry=tile('retry','M10 16a9 9 0 1 1 2 9M9 9l1 8 7-2');
  const hint=tile('hint','M15 23c-1-4-6-5-5-11 2-9 15-8 16 0 1 6-4 7-5 11zM15 27h6m-5 4h4');
  const reveal=tile('reveal','M4 18q14-19 28 0-14 18-28 0zM14 18a4 4 0 1 0 8 0 4 4 0 1 0-8 0');
  const correct=tile('right','M9 19l6 6 13-15');
  const example=(label,caption,steps,score)=>`<div class="play-path">
    <div class="play-words"><strong>${label}</strong><p>${caption}</p></div>
    <div class="play-track" aria-hidden="true">${steps}</div>
    <span class="play-score">${score}</span>
  </div>`;
  lead.textContent='The phone shows “You cannot open your lunch box.” The matching card says “Can you help me?” I programmed three ways to finish this turn.';
  root.querySelector(':scope > .story-table-title')?.remove();
  rules.replaceWith(fieldSheet('field-play',`
    <div class="field-label">Three ways to finish the same turn</div>
    ${example('First try','The child taps “Can you help me?” on the first attempt.',correct,'1 point')}
    ${example('With a hint','After two misses the phone gives the clue “Ask for help”. The child then taps the matching card.',retry+hint+correct,'1 point')}
    ${example('After the reveal','On the third miss the answer appears. The reader stays active until the child chooses correctly.',retry+hint+reveal+correct,'0 points')}
    <div class="field-caption">These are examples from the rules. We couldn’t confirm which prompts came up in class.</div>`));
  after.textContent='Even a first try could include help. In class, teachers sometimes stepped in before the game gave a clue. Our proposed teacher screen could show attempts and hints, but a teacher would still have to tell us when they helped.';
}
function colourStory(root){
  const [intro,question,decision,scope]=root.querySelectorAll(':scope > .story-body');
  if(!scope)return;
  intro.textContent='I took the iPad to the foyer. Visitors tried the board alongside my design system posters and left written comments.';
  question.textContent='Would the lettering still be blue if another colour came first? I’d rotate the starting colour between sessions and leave the drawing prompt open. I’d ask each visitor about their choice before showing them the other sequence.';
  decision.textContent='I revised the introduction to explain why the game looks the way it does. Each pixel doubles as a colour control. Put those controls together and you have the drawing board.';
  scope.textContent='The comments were anonymous. I couldn’t link a comment to the lettering or tell how long that drawing took.';
}
function fieldStudies(project,root){
  const fixes={
    'workplace-mode':['task',driverSheet],
    syringe:['evaluation',pilotSheet],
    giggles:['feedback',scoringSheet],
    'pixel-mania':['exhibition',colourStory]
  };
  const entry=fixes[project];
  if(!entry)return;
  const section=root.querySelector('#case-'+entry[0]);
  if(section)entry[1](section);
}

// The extracts reuse the original team board. Keep the complete strip
// available at its native resolution and transcribe the decision beside it.
function searchEvidence(section){
  const comparison=section.querySelector(':scope > .story-comparison');
  const intro=section.querySelector('.chapter-sketch figcaption');
  if(!comparison||!intro)return;
  const board='./assets/cases/connectaid/evidence/testing-input-search-original.webp';
  const clip=(x,alt)=>`<div class="ca-window"><img loading="lazy" decoding="async" width="2880" height="1620" style="--origin:${-x/236*100}%" src="${board}" alt="${alt}"></div>`;
  const pen=penStudy('195 48','M9 30Q52 52 126 28Q149 20 170 9m-13 0 14-1-6 14',
    'M26 34Q95 41 163 12Q96 49 26 37z','M60 41q54-2 82-18');
  const sheet=fieldSheet('ca-proof',`
    <div class="ca-sheet">
      <div>
        <div class="field-label">The original route</div>
        ${clip(1949,'Original online consultation screen. Search mentions specialties, but the prototype link starts on the Dermatology tile.')}
        <strong>The search field named specialties</strong>
        <p>People tried typing a specialty. The blue link on the Dermatology tile shows where our original booking route began.</p>
      </div>
      <div>
        <div class="field-label">The added route</div>
        ${clip(1286,'Revised online consultation screen with Dermatology typed into the search field and the category grid still visible.')}
        <strong>Let that search start a booking</strong>
        <p>We connected specialty search to booking. We kept the grid so patients could still choose a specialty without typing its name.</p>
      </div>
    </div>
    <a class="ca-board-link" href="${board}" target="_blank" rel="noopener">See the original comparison board<span aria-hidden="true"> ↗</span></a>
    <div class="ca-retest"><div class="field-art">${pen}</div><div>
      <strong>Did the task give away the answer?</strong>
      <p>I’d give one group a task that names a dermatologist and another a task that describes a skin concern. I’d compare where people start and whether they reach booking without help.</p>
    </div></div>`);
  intro.querySelector('strong').textContent='What we changed after testing';
  intro.querySelector('p').textContent='We recorded nine findings across the eleven tasks. Six led to revisions in Figma. The notes don’t give a participant count for each problem, so I can’t rank them by frequency.';
  comparison.replaceWith(sheet);
}
function dreamEvidence(section){
  const photo=section.querySelector('.ocean-memory img');
  if(!photo)return;
  const words=section.querySelectorAll(':scope > .story-points > div p');
  // Two captures of the revised desktop scene. Neither records the visitor.
  const note='./assets/cases/tear/final-guidance-20261110.png';
  const el=fieldSheet('dream-proof',`
    <div class="dream-caption"><strong>What could the visitor repeat?</strong>
    <p>After one spoken cue, the visitor repeated the pull in later worlds. I kept the gesture. The room had rendered incorrectly on entry, so I couldn’t tell whether they had seen the seam in the first place.</p></div>
    <div class="dream-desk">
      <div class="dream-image"><img loading="lazy" decoding="async" width="1280" height="720" src="${note}" alt="The desktop Field notes panel open over the ocean floor." hidden></div>
      <div class="dream-key">
        <span>Revised desktop build</span>
        <button type="button" aria-expanded="false" aria-controls="tear-keys"><span aria-hidden="true">H</span><b>Open Field notes</b></button>
      </div>
    </div>
    <div class="dream-guide" id="tear-keys" hidden>
      <div class="dream-steps"><div><kbd>F</kbd><span>Grip or release</span></div><div><kbd>D</kbd><span>Pull apart</span></div><div><kbd>A</kbd><span>Ease back</span></div></div>
      <p>In the desktop build, H opens this guide. For the next session I’d check the room loads correctly, then watch whether a new visitor can start without me.</p>
    </div>`);
  const picture=el.querySelector('.dream-image');
  const help=picture.querySelector('img');
  const toggle=el.querySelector('button');
  const text=el.querySelector('.dream-guide');
  photo.closest('.ocean-memory').replaceWith(el);
  picture.prepend(photo);
  photo.alt='The narrow seam on the seabed in the revised Ocean scene. Field notes sits at the top right.';
  toggle.addEventListener('click',()=>{
    const reading=toggle.getAttribute('aria-expanded')==='false';
    toggle.setAttribute('aria-expanded',String(reading));
    toggle.querySelector('b').textContent=reading?'Close Field notes':'Open Field notes';
    photo.hidden=reading;
    help.hidden=text.hidden=!reading;
  });
  if(words.length===3){
    words[0].previousElementSibling.textContent='Why I moved help into the scene';
    words[0].textContent='In the first session I could explain the pull aloud. Someone trying TEAR alone needs a way to check it. I put the controls in Field notes so visitors can stay inside the world.';
    words[1].textContent='On the headset, showing both palms sometimes failed to open help. I replaced that shortcut with a visible target. I’d check whether visitors notice it before testing whether it responds to a fingertip.';
    words[2].previousElementSibling.textContent='Whose voice belongs in Ocean?';
    words[2].textContent='The visitor suggested narration. I kept noticing the echo in the first recording. I wanted a voice that sounded close, so I chose a quieter reading of the dreamer’s own thoughts.';
  }
}
function pharmacyEvidence(section){
  const summary=section.querySelector(':scope > .story-body');
  const comparison=section.querySelector('.story-photo-grid');
  if(!summary||!comparison)return;
  const tabs=penStudy('152 110',
    `M26 12l105 2 1 83-105-1z
    ${series(2,row=>series(5,i=>`M${39+i*20} ${33+row*41}a8 13 -5 1 0 .1 0m-5 11 11 1`))}`,
    'M26 12l105 2 1 83-105-1z',
    'M27 18l102 1M28 91h102M29 54l102 1M22 29l-8 6m8 4-11 8m11-1-8 7');
  const sachet=penStudy('152 110',
    'M45 6l67 4-3 8q-6 31-3 74l1 12-70-4 2-9q7-38 4-74zM44 17l66 3M39 89l66 4M75 28q-4 9-10 14a10 10 0 1 0 17 0zM55 65l37 2m-35 6 28 2',
    'M47 23l58 3-4 59-55-3z',
    'M71 52q4 5 8 0M40 98l6-5m0 5 6-5m1 6 6-6m1 6 6-6m1 6 6-5m1 6 6-5m1 6 6-6m1 6 6-6m2 6 5-5M47 14l5-5m1 5 5-5m1 5 5-5m2 5 5-4m1 5 5-5m2 5 4-4m3 4 4-4m2 5 4-4m2 5 4-4');
  const el=fieldSheet('ja-proof',`
    <div class="ja-order-head"><strong>One prescription, two packs</strong><span>Sample order</span></div>
    <div class="ja-order-row">
      <div class="field-art">${tabs}</div>
      <div><strong>Paracetamol</strong><span>10 tablets · ₹12</span></div>
      <div class="ja-outcome"><b>₹12 paid</b><span>Collected</span></div>
    </div>
    <div class="ja-order-row">
      <div class="field-art">${sachet}</div>
      <div><strong>Oral rehydration salts</strong><span>1 sachet · ₹8</span></div>
      <div class="ja-outcome"><b>₹0 charged</b><span>Still needed</span></div>
    </div>
    <div class="field-label">The missing ₹8 is a missing pack.</div>`);
  summary.textContent='In our journey map, an empty shelf could mean waiting for a call or trying another pharmacy. I used a sample order to see how a family might spot that second trip before paying.';
  comparison.before(el);
  const captions=comparison.querySelectorAll('figcaption');
  if(captions.length===2){
    captions[0].textContent='Before confirmation, I show the missing sachet and its price. The family can request just the tablets at Park Lane or keep looking for both items.';
    captions[1].textContent='I kept the sachet on the receipt and returned it to the cart. The ₹0 means the pharmacy supplied none. The family still needs to find it.';
  }
}

function fieldOrChamber(chamber){
  // The two concepts are drawn at the same size for comparison, not to scale.
  const rice=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M0 0Q-1-18-17-29Q-6-26 0-9Q-9-29 6-43Q0-29 2-16Q7-29 19-30Q3-19 1 0Z" fill="#9cad60" stroke="#234b42" stroke-width="1.3"/>
    <path d="M0 0Q3-26-9-39Q-15-44-16-37M-2-2Q5-24 11-19" fill="none" stroke="#1c463f" stroke-width="1.8"/>
    <path d="M-16-36l1 5m3-8 1 4m3-1 1 5" stroke="#b47827" stroke-width="2.7" stroke-linecap="round"/>
  </g>`;
  const plant=(i)=>`<g transform="translate(${70+i*92} 0)">${rice(0,92,1.43)}
    <path fill="#d1b692" stroke="#213e44" stroke-width="2" d="M-17 90h34l-6 19h-22z"/>
    <g stroke="#f5d0a5" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.4">
    ${series(7,j=>`<path d="M${(j-3)*3} 110q${(j-3)*3} 8 -1 16t${4*(j-3)} ${16-(j%3)*4}"/>`)}
    </g></g>`;
  const sky=`<rect width="360" height="220" fill="#f6ebcf"/>
    <circle cx="292" cy="47" r="28" fill="#eaae68"/>
    <path fill="#b9d2bf" d="M0 70Q26 43 56 56T137 52Q168 29 206 62T273 59Q301 56 360 84V112H0Z"/>
    <path fill="#779885" d="M0 83Q71 61 135 72T248 78Q297 69 360 87v45H0z"/>`;
  if(!chamber)return scene('360 220',sky+`
    <path d="M0 98L360 92v128H0z" fill="#bad4bd"/>
    <path d="M0 107L360 100M0 128l360-16M0 151l360-12M0 201l360-14M89 96L0 186M153 93l-49 128M225 95l40 124M278 96l82 83" stroke="#406659" fill="none" stroke-width="2"/>
    <path d="M0 131l360-16M0 155l360-12M0 205l360-14M91 97L0 192m155-97-46 125M230 95l40 124M282 95l78 78" stroke="#e5ce85" fill="none" stroke-width="3"/>
    <path d="M9 68l24-16 36 14v32H10Z" fill="#ffdfb2"/><path d="M0 71l32-24 19 3 30 20H52L32 55 9 71Z" fill="#a75739"/>
    <path d="M20 97V78h13v19M53 74h10v11H53z" fill="#365445"/>
    <path d="M85 24q9-3 12 2 5-7 11-6m15 14q8-4 10 1 6-7 11-6" stroke="#254546" fill="none" stroke-width="1.8"/>
    ${series(18,i=>rice(i*21,106-i*.35,.22))}
    ${series(13,i=>rice(6+i*29,127-i*.96,.39))}
    ${series(11,i=>rice(18+i*35,150-i*1.14,.56))}
    ${series(8,i=>rice(12+i*48,193-i*1.52,.95))}
    <path d="M229 175V72h10v103" fill="#204647"/><path d="M202 45h64v47h-64z" stroke="#153634" stroke-width="3" fill="#f9f5e5"/>
    <path d="M209 53h50v28h-50z" fill="#1a4340"/>
    <path stroke="#b3edc2" stroke-width="2" fill="none" d="M214 70h9l3-9 6 14 4-9h15"/>
    <path d="M224 39q11-12 21-1M218 32q17-18 33-1" fill="none" stroke="#1f4949" stroke-width="2.5" stroke-linecap="round"/>
    ${series(8,i=>rice(7+i*53,238-i*1.5,1.25))}`);
  return scene('360 220',sky+`
    <path d="M0 113V28L138 0m81 0 141 30v100M115 16h137m-72-16v84" fill="none" stroke="#365b51" stroke-width="3"/>
    <path fill="#24484a" d="M0 89h360v131H0z"/><path fill="#537978" d="M0 96h360v7H0zM0 197h360v23H0Z"/>
    <path d="M3 88L355 88" stroke="#fef8d9" stroke-width="8"/>
    ${series(3,plant)}
    <g stroke="#9bcac3" stroke-width="7" fill="none"><path d="M316 165v23H37M70 186v-12m92 12v-12m92 12v-12"/></g>
    ${series(3,i=>`<g transform="translate(${70+i*92} 176)">
      <path d="M-11 1l4-9H7l4 9Z" fill="#dfa857"/>
      ${series(8,j=>`<path d="M0-11l${(j-3.5)*10}-42" stroke="#b8eee7" stroke-linecap="round" stroke-width="2" stroke-dasharray="1 5"/>`)}
    </g>`)}
    <rect x="294" y="120" width="46" height="47" rx="7" fill="#f9d49a"/>
    <circle cx="317" cy="143" r="15" fill="#315954"/><path fill="#fcebd2" d="M316 143q14-2 9 6l-9-6q-7 11-10 1l10-1q-3-14 6-9z"/>
    <path d="M338 132h13v-29M10 209h108m29-4h64m54 6h75" stroke="#173c41" stroke-width="3" fill="none"/>`);
}
function growingEvidence(section){
  const anchor=section.querySelector('.research-route.tensions');
  if(!anchor)return;
  const el=fieldSheet('rice-proof',`
    <div class="field-caption rice-intro">My research scan turned up soil sensors and a practice called alternate wetting and drying. Both made me ask when a farmer could pause irrigation. In a mist chamber, a pause might happen without the farmer choosing it.</div>
    <div class="rice-pair">
      <div><div class="rice-picture">${fieldOrChamber(false)}</div>
      <div class="field-label">If a reading goes missing</div>
      <strong>In the paddy</strong>
      <p>In my field concept, a sensor helps the farmer decide when to water. If the reading disappears, the farmer can still irrigate manually.</p></div>
      <div><div class="rice-picture">${fieldOrChamber(true)}</div>
      <div class="field-label">If the mist stops</div>
      <strong>Inside the chamber</strong>
      <p>Here the pump delivers water to exposed roots. An alert tells the farmer there’s a fault, but restoring the spray takes a working pump and clear nozzles.</p></div>
    </div>
    <div class="field-pivot"><strong>Why I followed the repair</strong><p>I chose the chamber for my storyboard because someone has to restore that supply. I could draw the alert. I couldn’t say how long a farmer would have to act.</p></div>`);
  anchor.before(el);
  const title=anchor.firstElementChild;
  if(title)title.textContent='Three questions I took into the scenarios';
  const rows=anchor.querySelectorAll('li p');
  if(rows.length===3){
    rows[0].textContent='If the pump fails after dark, who has the part and can get to the farm?';
    rows[1].textContent='If the chamber uses less water, would the saving cover power, parts and repairs?';
    rows[2].textContent='If an irrigation recommendation conflicts with conditions in the field, can the farmer override it?';
  }
  anchor.querySelector('small')?.remove();
}
function addEvidenceStories(project,root){
  const target={
    connectaid:['testing',searchEvidence],
    tear:['first-feedback',dreamEvidence],
    'jan-aushadhi':['opportunity',pharmacyEvidence],
    'dhan-drishti':['uncertainty',growingEvidence]
  }[project];
  if(!target)return;
  const section=root.querySelector('#case-'+target[0]);
  if(section)target[1](section);
}


// The questionnaire and the interviews answer different questions.
// Positions represent totals in a single item, never matched respondents.
function patientQuestions(section){
  const before=section.querySelector('.patient-lens');
  if(!before)return;
  const answers=[
    ['Prior use',103,'chose “I have never used telemedicine”',
      'What counts as a consultation?',
      'In our five interviews, some people described calling or messaging a doctor without calling it telemedicine. I can’t tell how many survey respondents made that distinction.',
      'I’d ask about the last time someone contacted a doctor, then ask how they would describe it.'],
    ['Concerns',121,'worried a virtual visit might leave a medical problem unresolved',
      'Why show clinic visits on Home?',
      'Someone might want an examination for a new symptom and still book a video call to discuss a report. Our survey didn’t ask which visit they had in mind.',
      'We gave patients a choice of clinic or online care on Home. I’d try both scenarios with the same patient and ask why they chose each route.'],
    ['Age',114,'were aged 21 to 30',
      'Whose return visit were we designing for?',
      'Nobody in the survey was over 60. We drew on relatives’ accounts for Shekhar, the retired librarian in our journey map.',
      'I’d watch an older patient find a past prescription on their own phone before treating that journey as representative.']
  ];
  const sheet=fieldSheet('patient-lens patient-sample',`
    <div class="patient-choices" role="group" aria-label="Survey question">${answers.map(a=>`<button type="button">${a[0]}</button>`).join('')}</div>
    <div class="patient-row">
      <div class="ds-data patient-data">
        <div class="survey-points" aria-hidden="true">${scene('210 90',series(189,i=>`<circle cx="${5+10*(i%21)}" cy="${5+10*Math.floor(i/21)}" r="3.58"/>`))}</div>
        <small>One dot per response to this question</small>
      </div>
      <div role="status" aria-atomic="true" class="patient-note">
        <span class="patient-n"></span><span class="patient-label"></span>
        <strong></strong><p></p>
      </div>
    </div>
    <div class="patient-read"><span class="field-label"></span><p></p></div>`);
  const choices=sheet.querySelectorAll('button');
  const note=sheet.querySelector('.patient-note');
  function change(which){
    const [,count,label,question,detail,reason]=answers[which];
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
    sheet.querySelectorAll('circle').forEach((c,i)=>c.classList.toggle('chosen',i<count));
    note.querySelector('.patient-n').textContent=count+' of 189';
    note.querySelector('.patient-label').textContent=label;
    note.querySelector('strong').textContent=question;
    note.querySelector('p').textContent=detail;
    sheet.querySelector('.field-label').textContent=which===1?'Our design decision':'What I’d ask next';
    sheet.querySelector('.patient-read p').textContent=reason;
  }
  choices.forEach((b,i)=>b.addEventListener('click',()=>change(i)));
  change(0);
  before.replaceWith(sheet);
}

// Show the same five destinations in the short read and in the image
// viewer. Frames come from the revised desktop build, not the first test.
function dreamSequence(root){
  const story=root.querySelector('#case-current-result');
  const group=story?.querySelector(':scope > .story-media-group');
  if(!group)return;
  const [start,ocean,room]=group.querySelectorAll('.story-figure');
  if(!start||!ocean||!room)return;
  const assets='./assets/cases/tear/';
  function additionalFrame(id,alt){
    const figure=document.createElement('figure');
    const href=assets+'final-'+id+'-20261110.png';
    figure.className='story-figure';
    figure.innerHTML=`<a href="${href}" target="_blank" rel="noopener" aria-label="Enlarge image. ${alt}"><img alt="${alt}" width="1280" height="720" loading="lazy" decoding="async" src="${href}"></a><figcaption></figcaption>`;
    return figure;
  }
  const shadow=additionalFrame('shadow','A bright seam against the red sky and dark peaks of Shadow.');
  const forest=additionalFrame('forest','A pond seen through layers of low grass under a canopy of trees.');
  const frames=[
    ['Entry',start,'Where should the first pull happen?','I removed the pull from the opening screen. A visitor can choose desktop or headset first and learn the gesture inside the room.'],
    ['Ocean',ocean,'A reason to stay','I placed the whale overhead and the next seam in the sand. I wanted the visitor to look up before deciding to leave. One visitor remembered the whale.'],
    ['Shadow',shadow,'Why a volcano?','The course build had violet hills. I changed the skyline to a red volcanic ridge. I’d stop a visitor at the first glimpse and ask what they expect to find across the seam.'],
    ['Forest',forest,'What happens when you look down?','Friends trying the headset noticed bare ground. I tested the grass on a five metre square patch before extending it. Turns felt slower. I still need to measure frame times on Quest.'],
    ['Room',room,'The opening is still there','I brought back the lamp and sofa from the first room. The seam is the detail that keeps the ending in doubt. I’d ask a new visitor what they think happened.']
  ];
  const intro=story.querySelector(':scope > .story-body');
  intro.textContent='The pull stays the same. What you see through the seam changes. In these five moments from the revised desktop build, I used the landscape to give visitors a reason to stay or move on.';
  const control=fieldSheet('scene-strip',`
    <div role="group" aria-label="Choose a desktop scene" class="scene-tabs"></div>
    <div aria-live="polite" aria-atomic="true" class="scene-text"><strong></strong><p></p></div>`);
  const tabs=control.querySelector('.scene-tabs');
  const buttons=frames.map(([name,figure,heading,caption],index)=>{
    const image=figure.querySelector('img');
    figure.querySelector('figcaption').textContent=caption;
    const button=document.createElement('button');
    button.type='button';
    const thumb=document.createElement('img');
    thumb.alt='';
    thumb.src=image.getAttribute('src');
    thumb.loading='lazy';
    thumb.decoding='async';
    const label=document.createElement('span');
    label.textContent=name;
    button.append(thumb,label);
    tabs.append(button);
    button.addEventListener('click',()=>display(index));
    return button;
  });
  function display(index){
    frames.forEach(([,figure],i)=>{
      buttons[i].setAttribute('aria-pressed',String(index===i));
      figure.hidden=i!==index;
    });
    const [name,,heading,caption]=frames[index];
    control.querySelector('strong').textContent=heading;
    control.querySelector('p').textContent=caption;
  }
  group.classList.add('sequence-frames');
  group.replaceChildren(...frames.map(row=>row[1]));
  group.after(control);
  display(2);
  const patch=root.querySelectorAll('#case-forest > p.story-body');
  if(patch.length===3){
    const titles=['What friends noticed','What I tried','What it cost'];
    const prose=[
      'From a distance, the trees looked detailed. In the headset, friends could look down and see bare strips near the pond. They also noticed the deer’s movement.',
      'I marked a patch measuring five metres on each side. I varied the grass height and softened the edge of the pond, then extended the treatment beyond the marker.',
      'Turning felt slower after I extended the grass. I’d follow the same route on the same headset in both versions and compare frame times at the pond. That would help me decide where to thin the grass.'
    ];
    patch.forEach((p,i)=>{
      const lead=document.createElement('strong');
      lead.className='revision-title';
      lead.textContent=titles[i];
      p.replaceChildren(lead,document.createTextNode(prose[i]));
    });
  }
}
function studyNarrative(project,root){
  if(project==='connectaid')patientQuestions(root.querySelector('#case-research'));
  if(project==='tear')dreamSequence(root);
}
