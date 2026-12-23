// The sketches are editorial readings of the evidence. Labels and findings stay in HTML.
import { SYRINGE_RATINGS } from './syringe-pilot.js';

const pen = (width, height, lines, wash='') => `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">
  <path class="ds-wash" d="${wash}"/><path d="${lines}"/>
  <path class="ds-pencil" d="${lines}" transform="translate(.85 1.05)"/></svg>`;
const arrow = pen(47,16,'M3 10Q21 6 43 8M35 3l9 5-8 6');
const marks = {
  lens:pen(95,67,'M26 12q12-9 26 0c14 11 10 30-4 33S17 38 20 24q1-8 6-12 M27 23q4-9 14-9M54 41l18 17 4-5-18-16M24 13Q20 16 19 23 M64 15l8-4M67 22l11 1M60 9l3-6','M24 28Q35 11 53 16Q65 34 44 45Q23 45 24 28Z'),
  tiles:pen(95,67,'M18 9l21-1 1 21-21 1zM50 8l22-1 1 20-21 2ZM20 40l21-1 1 19-21 2zM52 38l22-1 1 20-22 1zM25 19h9m-4-5v11m26-7 4 4 7-9M28 45l1 7m-3-3h8m25 1q0-7 4-7t4 6q-4 9-8 1','M48 7l27-3 1 25-26 3z'),
  calendar:pen(95,67,'M19 13l56-2 2 45-57 3zM19 25l56-2M31 6l1 13m28-14 1 12M29 34l6 0m9-1h5m11-1h5M30 45l5-1m9 0h5m11-1h5M26 13l2-3 6-1 3 4m18-1q5-10 11-1M73 29q4 17-12 20-11 1-10-7 1-10 18-12M23 61l51-3','M18 13l57-2 2 13-58 2Z'),
  retry:pen(95,67,'M48 16C20 13 16 55 45 56s33-40 2-40M39 27l-7 13q4 7 15 6 14-1 13-15M53 34l8-6 5 8M26 22l-6-6M64 19l6-8M47 9l-1-5','M35 38q6 9 18 4l3 9-20 0z'),
  clue:pen(95,67,'M40 43c0-7-13-10-10-21q2-11 14-12 17-3 20 10c4 10-9 17-10 21l-14 2zM40 48l15-2m-14 6 13-1m-10 5 6 1M45 41l-4-17 6 6 5-7-2 18M19 23h5m-2-11 5 3m9-7-3-5m24 4 4-5m8 12 5-4m-3 13 8-1','M30 21q22-19 33 4l-10 17-15 1z'),
  card:pen(95,67,'M22 13l40-7 7 45-41 7zM30 58l4 3 39-7-1-40-5-2M35 23l19-4M37 28l10-2M40 38l6 5 10-13M76 26l7-4m-5 10 8-1M18 40l-6 4','M33 19l23-4 3 11-23 4Z'),
  music:pen(95,67,'M40 43l-1-29 29-7 1 32M39 22l29-7M39 41q-13-3-14 6t11 4q5-2 3-10M69 37c-12-2-17 7-12 10q15 4 12-10M20 27l6 3m-10 9 6-1m53-10 6-2','M39 13l30-6v8l-30 6z'),
  pending:pen(95,67,'M50 9q22 3 21 25-1 23-24 23T24 34q0-22 23-25M48 16l-1 18 11 6M28 11l-9 9M66 10l8 8M45 5h7M30 35h2m32-2h2M47 50v3','M47 32l2-16q17 2 15 24z'),
  check:pen(95,67,'M16 11l59-1 1 43-57 3zM24 18l45-1M28 29l20-1m-21 7 13-1m-12 7 9-1M51 38l6 5 9-13M19 59l50-2','M47 33q12-9 22-4l2 15-20 4z'),
};
function sequence(steps) {
  return '<ol class="ds-sequence" role="list">'+steps.map(([art,name,desc],i)=>
    `<li><div class="ds-figure">${marks[art]}</div><div><strong>${name}</strong><span>${desc}</span></div>${i<2?arrow:''}</li>`
  ).join('')+'</ol>';
}
function ratings() {
  const rows=[['Grip security',SYRINGE_RATINGS[0]],['Perceived precision',SYRINGE_RATINGS.at(-1)]];
  return `<div class="ds-ratings">
    <p>Mean ratings from three practitioners, out of 10</p>
    ${rows.map(([label,[,a,b]])=>`<section><strong>${label}</strong>
      ${[[a,'Standard'],[b,'Prototype']].map(([n,title],i)=>`<div class="ds-bar ${i?'ds-active':''}"><span>${title}</span><i aria-hidden="true" style="--end:${Number(n)*10}%"></i><b>${n}</b></div>`).join('')}
      </section>`).join('')}</div>`;
}

// Trace of the blue cells in visitor-artwork.webp. Each pair records one
// horizontal run as [zero-based column, length] on the 28 by 18 board.
// The still records colour only. There is no assumption about tap order.
const lettering=[
  [[3,5],[23,2]],
  [[4,1],[8,1],[22,1],[24,1]],
  [[4,1],[8,1],[24,1]],
  [[4,1],[8,1],[10,2],[14,1],[17,1],[19,2],[24,1]],
  [[4,4],[9,1],[12,1],[14,1],[17,2],[21,1],[24,1]],
  [[4,1],[10,3],[14,1],[17,1],[19,3],[24,1]],
  [[4,1],[9,1],[12,1],[15,4],[21,1],[24,1]],
  [[4,1],[10,3],[17,1],[19,3],[24,1]],
  [[4,1],[13,1],[17,1],[22,1],[24,1]],
  [[14,1],[17,1],[25,1]],
  [[15,2]]
];
const letterCells=lettering.flatMap((row,y)=>row.flatMap(([x,n])=>Array.from({length:n},(_,i)=>[x+i,y+2])));
function pixelStudy(){
  const ink=letterCells.map(([x,y])=>`M${10*x+.35} ${10*y+.35}h9.3v9.3h-9.3z`).join('');
  return `<div class="ds-pixels">
    <div class="letter-trace">
      <svg viewBox="0 0 280 180" aria-hidden="true" focusable="false">
        <defs><pattern id="letter-cell" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="9.65" height="9.65" fill="#fffaee"/></pattern></defs>
        <rect width="280" height="180" fill="#c2bcad"/><rect width="280" height="180" fill="url(#letter-cell)"/>
        <path d="${ink}" fill="currentColor"/>
      </svg>
      <span>${letterCells.length} coloured squares</span>
    </div>
    <div class="ds-count">
      <div role="group" aria-label="Compare colours on the same lettering"><button type="button">Blue</button><button type="button">Magenta</button></div>
      <p aria-live="polite" aria-atomic="true"></p>
    </div></div>`;
}
function setupPixels(panel) {
  const buttons=[...panel.querySelectorAll('button')];
  const n=letterCells.length;
  const select=choice=>{
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(choice===i)));
    panel.classList.toggle('ds-blue',choice===0);
    panel.querySelector('.ds-count p').innerHTML=choice===0
      ? `<strong>${n} taps either way</strong>Blue takes one tap per square. The palette starts with blue selected.`
      : `<strong>${n*4} taps by cycling</strong>Four taps per square.<strong>${n+1} with the palette</strong>Pick magenta once, then tap ${n} squares.`;
  };
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  select(0);
}
const door=pen(114,85,'M10 12l41-4 54 6 1 60-57-3-38 7ZM49 10l-1 60M10 62l38-5 56 2M18 24l21-4-1 24-20 3ZM27 24v20m-8-11 19-3M17 75l15-16m52 12-11-11M64 21q-2 13 0 24T64 57M57 31l-4-3m17 2 5-3M29 72l47-2','M19 24l20-4-1 23-20 5z');
const peek=pen(114,85,'M41 6Q18 36 43 76M69 5q31 36-1 72M42 6l-2 11-3 6 1 8-4 9 4 7-1 7 7 22M69 5l2 13 5 8-1 8 3 10-5 10-1 12-4 11M37 43q12 0 20-2l18 1M40 52q5 3 11-1 5 5 10 0 4 3 11 0M47 59l12-1M57 22q-10 0-9 8t9 6q7-2 5-8-1-5-5-6M29 38l-19 1m7-7-9 7 10 6m65-8 22-1-8-7m8 7-8 6','M44 8q-16 33 1 65l24-2q17-32 0-61z');
const ocean=pen(114,85,'M7 42l100-2M8 51q10-5 17 0t17-1q9-4 17 0t19-1q9-5 25 0M16 60l24-1m5 6 22-1m10-7 20-1M62 19q-12-1-12 10t13 9q9-2 8-10t-9-9M19 27q6-4 11 2 3-6 9-4m41-8q6-4 9 0 5-7 10-5M25 76q19-6 36-2m18-9 4-1','M6 43l101-2-4 15-26 5-43 1-27-9z');
function crossing() {
  return `<div class="ds-worlds"><div>${peek}<strong>Pull apart</strong><span>See the ocean.</span></div>
  <div>${door}<strong>Let go early</strong><span>Stay in the room.</span></div>
  <div>${ocean}<strong>Hold fully open</strong><span>Cross into Ocean.</span></div></div>`;
}
function water() {
  const sensor=pen(155,90,'M5 62q64-4 144 0M6 70l42-1m15 4 39-2m17-1 25 1M24 60Q23 36 10 24q16 8 16 23 7-29 17-26-10 7-16 40M22 37q-13-9-12-17M31 43q15-15 15-12M47 59q1-14-5-23 9 8 9 20 7-21 15-17-10 7-12 20M112 68l-1-28-6-1-1-19 19-1 1 19-6 1 2 29M110 29l7-6m-8 1 9 5M99 20Q93 30 99 36m-4-20Q86 30 93 41m35-23q9 7 4 18M9 81l45-1m14-1h20','M7 63l132-1 6 13-123 4z');
  const pump=pen(155,90,'M10 36l93-2 1 45-93 1zM9 43l94-2M57 35Q57 15 38 8q11 18 15 27m3 0Q63 8 78 7 65 19 61 35M56 35Q65 15 58 4l-1 24M55 43q-11 2-9 17m9-17q2 17-5 22m8-22q6 11 3 20m1-19q11 9 10 14M21 76V56h6v18m-1-18 9-6m-8 8 11 1m-10 2 7 3M91 76V54h-7v18m0-17-7-4m6 7-7 1M104 73h17V60h8M121 72l21-1 1-23-20 1v14M129 55l8 10m-8 0 8-10M131 40l1-8m6 10 6-8m-20 8-6-7','M11 36l90-1 2 7-92 2zM14 73l88-2v7l-89 2z');
  return `<div class="ds-water"><div>${sensor}<strong>A sensor fails</strong><span>The farmer loses a reading but can still water the field.</span></div>
    <div>${pump}<strong>A pump fails</strong><span>The mist stops. What keeps the roots wet until help arrives?</span></div></div>`;
}
const booking = () => `<div class="ds-route">
  <div><div class="ds-figure">${marks.lens}</div><div><strong>Type a specialty</strong><span>Search for a dermatologist.</span></div></div>
  <div><div class="ds-figure">${marks.tiles}</div><div><strong>Browse categories</strong><span>Choose a specialty from the list.</span></div></div>
  ${pen(64,120,'M3 9Q25 8 25 22L26 51Q26 60 37 60L60 59M3 111Q26 113 26 99L26 69Q26 60 37 60M49 50L60 59 50 69')}
  <div><div class="ds-figure">${marks.calendar}</div><div><strong>Book a visit</strong><span>Both paths now lead to booking.</span></div></div>
  </div>`;

const sketches = {
  connectaid: ['Would you search or browse?',booking,
    'The search box itself suggested a specialty. We kept the category list for people who prefer to browse. We made six changes across nine findings and still need to retest them.', 'See the doctor search finding'],
  syringe: ['Grip security rose. Perceived dose precision fell.',ratings,
    'Everyone tried the standard syringe first, so practice may have influenced the ratings. Our print leaked. We couldn’t measure the dose delivered.', 'Inspect the precision ratings'],
  giggles: ['The turn stays open after the reveal',()=>sequence([
      ['retry','First miss','Try another answer.'],
      ['clue','Second miss','Get a hint.'],
      ['card','Third miss','See the answer. Try the card again.']]),
    'A first try and a correct answer after a hint both earn one point. Once the answer appears, the child can still finish the turn. The score alone hides how much help they had.', 'Compare three ways to finish'],
  'pixel-mania':['What if the same letters were magenta?',pixelStudy,
    'I traced the visitor’s blue drawing. The magenta version is a calculation. The image can’t tell me why the visitor chose blue.', 'See the exhibition drawing'],
  'workplace-mode':['Checking the song without skipping twice',()=>sequence([
      ['music','Tap Next','Keep the map in view.'],
      ['pending','No reply','The song might have changed.'],
      ['check','Check playback','Ask what’s playing without skipping again.']]),
    'One driver described switching between maps and music. In a separate account, the same driver recalled checking a slow song change. I combined the two in a silent desktop task.', 'Why I chose a song change'],
  tear:['Would you let go or cross?',crossing,
    'One desktop visitor needed a spoken cue, then repeated the pull in later worlds. The room also rendered incorrectly, so I couldn’t isolate what caused the hesitation.', 'Read the first session'],
  'dhan-drishti':['Two failures with different consequences',water,
    'In the paddy the farmer can still irrigate manually. In the chamber I proposed a backup pump. I withdrew my estimate of how quickly a pause in mist could harm the rice.', 'Follow the repair scenario']
};

export function drawDecision(brief,id,source,connect) {
  const [heading,draw,caption,label]=sketches[id];
  const plate=document.createElement('div');
  plate.className='ds-plate';
  plate.innerHTML=`<h3>${heading}</h3><figure class="ds-drawing">${draw()}<figcaption>${caption}</figcaption></figure><a class="study-source">${label}</a>`;
  if(id==='pixel-mania') setupPixels(plate);
  connect(plate.querySelector('a'),source);
  brief.prepend(plate);
}

// A second scale of evidence sits where the method is explained. It is kept
// separate from the original source image and never changes its full-size link.
function studySample(title,counts,n) {
  return `<div class="ds-data"><h4>${title}</h4>${counts.map(([label,count])=>
    `<div><span>${label}</span><b>${count}</b><i aria-hidden="true" style="--end:${count*100/n}%"></i></div>`).join('')}</div>`;
}
const positions=pen(196,118,'M52 32L141 29 144 92 53 94ZM59 40l75-2 2 47-76 2ZM95 48l20 0 1 28-19 1ZM99 51l12-1 1 21-13 1zM71 49l12 0 1 10-12 0zM71 68l13-1 1 12-13 0zM123 46l7 0 1 10-7 1zM89 15q0-11 10-11t10 9q1 10-10 10t-10-8M83 26q15-9 32-1M23 64q-11 0-11-10t10-11q11 0 10 11t-9 10M40 40q-10 16 1 30M175 49q10 0 10 11t-10 10-11-10q0-10 11-11M158 44q8 15-1 30M50 107Q92 119 152 91M142 89l12 1-4 11M70 31Q46 7 23 33M22 25l-1 9 9-3','M93 47l23-1 2 31-22 3ZM71 50l11-1 1 10-12 1zM71 68l13-1 1 12-13 0z');
const wait=pen(192,93,'M18 29l53-1 2 39-54 2zM21 29v-8l10-1 1 9M56 27l1-8 9 0 0 9M23 38l9 0m-5-5 0 10m30-6 10-1M47 35l-11 16 10-1-4 13 13-18-10 2zM13 72l64-1M70 21l7-8m-1 12 9-4 M82 48l26-1m-8-6 9 6-8 6 M117 34l57-2 1 10-57 1zM145 34Q138 18 122 15q12 8 16 19m6-1q8-23 22-23-13 9-16 23m-6-5-1-23M144 44q-13 8-13 19t-8 12M145 43q-8 18-6 24t-5 14m13-38q-1 21 5 28l-2 8m0-36q15 17 11 31M132 55l-7 3m15 1-5 7m16-8 7 3m-1-11 9 3M168 60q-6 10-3 13 7 7 10-2l-6-11M183 50l-3 10M121 47l-4 7','M19 31l49-2 2 36-50 2zM119 35l51-2 2 9-54 1z');
const hands=pen(149,95,'M12 87l4-23-5-18 3-11q1-5 6-3l4 8 9-26q3-5 7-2l-3 28 5-3q5 0 5 5l4-1q6 1 5 7 7-3 7 7l-3 17-12 18M22 41l5 19M38 41l-1 10m10-9-1 10m11-4-2 9M50 19l31-2-7-6m8 6-8 8M103 23q-1-15 13-15 17-1 18 14 1 10-11 11l-1 6-13-5q-6-3-6-11zM114 19q0-6 6-4 7 2 1 7l-2 3m-1 4h1M89 87l6-19 7-7 4-16q2-4 5-1l1 14 15-14q5-2 6 2l-11 14 7-3q6-1 5 4 7-2 7 4 5 3 2 9l-17 15','M105 21q8-18 23-10l5 16-13 8-13-4z');

export function researchDetails(id,entries) {
  const sec=k=>entries.get(k).section;
  function insert(after,html){
    const f=document.createElement('figure');
    f.className='ds-research';
    f.innerHTML=html;
    after.after(f);
  }
  if(id==='connectaid'){
    const target=sec('research').querySelector('.patient-lens');
    const data=target.firstElementChild;
    data.innerHTML=studySample('189 survey responses',[['Had never used telemedicine',103],['Aged 21 to 30',114],['Over 60',0]],189);
    data.classList.add('ds-sample');
    target.querySelector('figcaption').firstElementChild.textContent='Most respondents were aged 21 to 30. I’d need to observe older patients directly before drawing conclusions about how they book.';
  } else if(id==='syringe'){
    const rows=sec('research').querySelectorAll('.grip-study dl>div');
    for(const row of rows){
      const bar=document.createElement('i');
      bar.style.setProperty('--end',Number(row.querySelector('dd').textContent)*4+'%');
      bar.setAttribute('aria-hidden','true');
      row.append(bar);
    }
  } else if(id==='giggles'){
    const block=sec('testing').querySelector(':scope > .story-body');
    insert(block,`<div>${positions}</div><figcaption><strong>Passing the turn</strong>The phone faced one player at a time. The next player needed to see the new question without disturbing the pawns.</figcaption>`);
    block.textContent='At Vishwansh Foundation in Pune, one adult and three children tried the game. The children shared one phone and teachers helped during play.';
  } else if(id==='pixel-mania'){
    insert(sec('translation').querySelector('h3'),studySample('Opening sequence in seconds',[['Figma introduction',8],['Browser introduction',4.5]],8)+'<figcaption>I set the length of each introduction. To find out where visitors lose time, I’d measure drawing separately from the wait for the first tap.</figcaption>');
  } else if(id==='workplace-mode'){
    insert(sec('findings').querySelector('h3'),studySample('13 driver interviews',[['Private drivers',6],['Commercial drivers',7]],13)+'<figcaption><strong>Who described the delay?</strong>One driver recalled checking the screen while waiting for music. We also collected 34 survey responses. Some drivers may have taken part in both.</figcaption>');
  } else if(id==='tear'){
    insert(sec('evaluation').querySelector('h3'),`<div>${hands}</div><figcaption><strong>Finding help in the headset</strong>I’d watch for two separate moments. Does the visitor notice the target? If they touch it, does the headset register the gesture?</figcaption>`);
  } else if(id==='dhan-drishti'){
    insert(sec('literature').querySelector('h3'),`<div>${wait}</div><figcaption><strong>What the backup can’t tell me</strong>I’d time the backup until it stops supplying mist. A separate crop trial would test how long the roots can tolerate an interruption.</figcaption>`);
  }
}
