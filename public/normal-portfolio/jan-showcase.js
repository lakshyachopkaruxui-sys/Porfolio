// Patient screens use simulated system bars. The comparison view has tighter vertical spacing to keep both actions visible.
// This is a guided walkthrough of one order, without a live pharmacy connection.
const folder = './assets/cases/jan-aushadhi/patient-app/';
const screenFolder=folder+'android/';
const frames = [
  ['home','Open a prescription','I put the ₹20 estimate above the review button so the patient sees the likely cost before opening the list.','Home shows the latest Lake Clinic prescription and an estimated ₹20 total.','Check the list'],
  ['cart','Check both packs','The list shows ten paracetamol tablets for ₹12 and one sachet of oral rehydration salts (ORS) for ₹8.','Medicine list showing ₹12 for the tablets and ₹8 for one ORS sachet.','Compare pharmacies'],
  ['partial','Compare the trips','Both stores offer the same pickup hour. Park Lane is 600 metres closer. Its total is lower because it can supply only the tablets.','Complete pickup at Market Road, 1.2 km away. Partial pickup at Park Lane, 0.6 km away.','Choose Park Lane'],
  ['partialConfirm','Check what’s missing','A patient choosing the nearest store might miss the shortage. I named the sachet again here so they can keep looking or request only the tablets.','A confirmation sheet offers partial pickup or the option to keep looking.','Review the request'],
  ['review','Request one pack','The patient requests the tablets for ₹12. I kept the request separate from confirmation so the family knows the pharmacy still has to reply.','Review pickup at Park Lane tomorrow from 4 to 5 pm. One item selected and one still needed.','See the reply'],
  ['waiting','Wait for the pickup time','Staff have packed the tablets. Collection starts tomorrow at 4 pm. Until then I show “Contact Kendra” so the patient can check before setting out.','One medicine ready tomorrow. The action at the bottom is Contact Kendra.','Move to 4 pm'],
  ['ready','Collect at the counter','At 4 pm the patient can pay at the counter. The receipt will cover just the tablets they collect.','One medicine ready today, ₹12 due, At the counter action available.','View the receipt'],
  ['receipt','Keep the sachet on the list','The ₹0 beside the sachet means the family received none. I returned it to the cart so they could look for it elsewhere without entering it again.','Collected at Park Lane. The unfilled ORS sachet was returned to the cart.','Start again']
];
function el(parent, tag, style, text) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}
function button(parent, style, label, run) {
  const control = el(parent,'button',style,label);
  control.type = 'button';
  control.addEventListener('click',run);
  return control;
}
function picture(parent, src, desc, width, height) {
  const img = el(parent, 'img');
  img.loading='lazy';
  img.decoding='async';
  img.alt=desc;
  img.width=width;
  img.height=height;
  img.src=(src.startsWith('card-')?folder:screenFolder)+src+'.png';
  return img;
}
function enlarge(parent) {
  const link=el(parent,'a','ja-enlarge');
  link.target='_blank';
  link.rel='noopener';
  link.dataset.caseImage='';
  return link;
}
function choices(parent, labels, name, onChange) {
  const group=el(parent,'div','ja-choose');
  group.setAttribute('role','group');
  group.setAttribute('aria-label',name);
  const options=labels.map((label,i)=>button(group,'',label,()=>select(i)));
  function select(i) {
    options.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
    onChange(i);
  }
  select(0);
  return select;
}
function walkthrough(section) {
  const main=el(section,'div','ja-tour');
  main.setAttribute('role','group');
  main.setAttribute('aria-label','Example pickup in eight steps');
  const stage=el(main,'div','ja-stage');
  const zoom=enlarge(stage);
  const img=picture(zoom,frames[0][0],frames[0][3],390,908);
  const info=el(main,'div','ja-step-text');
  const copy=el(info,'div','ja-instruction');
  copy.setAttribute('aria-live','polite');
  copy.setAttribute('aria-atomic','true');
  const number=el(copy,'span','ja-step-number');
  const title=el(copy,'strong','ja-step-title');
  const body=el(copy,'p');
  const controls=el(info,'div','ja-tour-controls');
  const back=button(controls,'ja-back','Back',()=>show(active-1));
  back.setAttribute('aria-label','Back to previous screen');
  const next=button(controls,'ja-next','',()=>show((active+1)%frames.length));
  const marks=el(info,'div','ja-progress');
  marks.setAttribute('aria-hidden','true');
  const lines=frames.map(()=>el(marks,'span'));
  let active=0;
  function show(i) {
    if (i<0 || i>=frames.length) return;
    active=i;
    const [key,heading,action,alt,go]=frames[i];
    if(img.getAttribute('src')!==screenFolder+key+'.png')img.src=screenFolder+key+'.png';
    img.alt=alt;
    zoom.href=img.src;
    zoom.setAttribute('aria-label','Enlarge screen. '+alt);
    number.textContent='Step '+(i+1)+' of '+frames.length;
    title.textContent=heading;
    body.textContent=action;
    back.disabled=i===0;
    next.textContent=go;
    lines.forEach((line,k)=>line.classList.toggle('passed',k<=i));
    if(i+1<frames.length){
      const preload=new Image();
      preload.src=screenFolder+frames[i+1][0]+'.png';
    }
  }
  main.addEventListener('keydown',event=>{
    if(event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)return;
    if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
    event.preventDefault();
    show(active+(event.key==='ArrowRight'?1:-1));
    if(!active)next.focus({preventScroll:true});
  });
  let finger;
  stage.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!finger||e.touches.length)return;
    const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
    if(Math.abs(dx)>52 && Math.abs(dx)>1.8*Math.abs(dy))show(active+(dx<0?1:-1));
    finger=null;
  },{passive:true});
  show(0);
  const lead=section.querySelector(':scope > .story-body');
  lead.after(main);
  const zoomLabel=el(stage,'button','ja-view');
  zoomLabel.innerHTML='<svg width="21" height="21" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6.5"/><path d="M5.5 8.5h6m-3-3v6m5 2 5 5"/></svg><span>Enlarge screen</span>';
  zoomLabel.type='button';
  zoomLabel.setAttribute('aria-label','Enlarge screen');
  zoomLabel.addEventListener('click',()=>{
    zoom.focus({preventScroll:true});
    zoom.click();
  });
  zoomLabel.setAttribute('aria-haspopup','dialog');
}
function physicalCard(section) {
  const figure=el(section,'figure','ja-id');
  const intro=section.querySelector(':scope > .story-body');
  section.querySelector(':scope > h3').after(intro,figure);
  const plate=el(figure,'div','ja-card-stage');
  const zoom=enlarge(plate);
  const sides=[
    ['card-front','Original bilingual card front with portrait, patient details, QR code and number.'],
    ['card-back','Original card back with four instructions in Hindi and English and contact information.']
  ];
  const images=sides.map(([src,alt])=>picture(zoom,src,alt,2048,1152));
  const caption=el(figure,'figcaption','ja-card-info');
  const desc=el(caption,'p');
  desc.setAttribute('aria-live','polite');
  const tabs=el(caption,'div','ja-face-controls');
  choices(tabs,['Front','Back'],'Card face',i=>{
    images.forEach((img,n)=>{img.hidden=i!==n;img.setAttribute('aria-hidden',String(i!==n))});
    zoom.prepend(images[i]);
    zoom.href=images[i].src;
    zoom.setAttribute('aria-label','Enlarge '+sides[i][1]);
    desc.textContent=i?'I put the instructions on the back so a cardholder can look up what to do if the card goes missing. Each instruction appears in Hindi and English.':'I grouped the identity details beside the photograph and gave the QR code its own space. The number runs along the bottom for a manual check.';
  });
  el(figure,'small','ja-legend','Student concept with sample details. This card was never issued by a government agency.');
}
const languages=[
  ['en','English','Compare pickup options','Partial pickup','Park Lane Kendra','Still needed','Call the Kendra'],
  ['hi','हिन्दी','दवाएँ लेने के विकल्प','कुछ दवाइयाँ','पार्क लेन केंद्र','बाकी दवाइयाँ','केंद्र पर कॉल करें'],
  ['mr','मराठी','औषधे घेण्याचे पर्याय','काही औषधे','पार्क लेन केंद्र','उर्वरित औषधे','केंद्रावर कॉल करा']
];
function system(section) {
  const first=section.querySelector(':scope > .story-body');
  const system=el(section,'div','ja-spec');
  first.after(system);
  const tokens=el(system,'dl','ja-palette');
  for(const [name,value,meaning] of [['Neem Green','#007F45','Primary action'],['Ink','#142E26','Main text'],['Amber','#AD4E00','Still needed'],['Canvas','#F4F8F6','Background']]){
    const row=el(tokens,'div');
    const color=el(row,'dt','',name);
    color.style.setProperty('--chip',value);
    el(row,'dd','ja-hex',value);
    el(row,'dd','',meaning);
  }
  const split=el(system,'div','ja-type');
  const about=el(split,'div','ja-type-info');
  el(about,'strong','','One choice in three languages');
  el(about,'p','','I paired Noto Sans with Noto Sans Devanagari. This study compares the pickup labels in three languages, with room for longer words to wrap.');
  const controls=el(about,'div','ja-languages');
  const type=el(split,'div','ja-sample');
  type.setAttribute('aria-live','polite');
  type.setAttribute('aria-atomic','true');
  el(type,'span','ja-sample-label','Type and component study');
  const heading=el(type,'strong','ja-sample-title');
  const panel=el(type,'div','ja-example');
  const kind=el(panel,'span','ja-choice-label');
  const location=el(panel,'strong');
  const price=el(panel,'span','ja-prices');
  el(price,'span','','Paracetamol × 1');
  el(price,'b','','₹12');
  const missing=el(type,'div','ja-warning');
  const warn=el(missing,'strong');
  el(missing,'span','','ORS powder × 1');
  const action=el(type,'span','ja-call');
  choices(controls,languages.map(item=>item[1]),'Component language',i=>{
    const [lang,,label,partial,kendra,need,cta]=languages[i];
    for(const n of [heading,kind,location,warn,action])n.lang=lang;
    heading.textContent=label;
    kind.textContent=partial;
    location.textContent=kendra;
    warn.textContent=need+' · ₹8';
    action.textContent=cta;
  });
  controls.querySelectorAll('button').forEach((node,i)=>{node.lang=languages[i][0]});
}
function conceptPlates(section) {
  const headings=section.querySelectorAll(':scope > h4');
  if(headings.length!==2)return;
  const plates=el(section,'div','ja-concepts');
  headings[0].before(plates);
  headings.forEach((heading,index)=>{
    const media=heading.nextElementSibling;
    const description=media.nextElementSibling;
    const plate=el(plates,'div','ja-concept');
    el(plate,'span','ja-status',index?'Packaging concept':'In progress');
    plate.append(heading,media,description);
  });
}

// Keep the complete team diagrams available in the image viewer. These excerpts
// explain the part of each diagram that bears on the design at reading size.
// Counts are also printed in the headings. Keep one unit and scale for all four groups.
function surveyMarks(section) {
  const rows = [...section.querySelectorAll('.story-points > div')];
  const counts = rows.map(row => parseInt(row.querySelector('h4').textContent,10));
  const width = Math.max(...counts) * 12;
  rows.forEach((row,index) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 '+width+' 14');
    svg.classList.add('ja-tally');
    for (let i=0;i<counts[index];i++) {
      const mark=document.createElementNS(svg.namespaceURI,'circle');
      mark.setAttribute('cx',6+i*12);
      mark.setAttribute('cy',7+Math.sin(i*2.3+index)*.75);
      mark.setAttribute('r',3.8+.4*Math.cos(i*3.2-index));
      svg.append(mark);
    }
    row.querySelector('h4').after(svg);
  });
}

function sourceImages(section,labels) {
  const source=section.querySelector('.story-media-group');
  source.classList.add('ja-source');
  section.append(source);
  source.querySelectorAll('a').forEach((link,i)=>{
    el(link,'span','',labels[i]);
    link.setAttribute('aria-label',labels[i]+', full size');
  });
}

function evidence(entries) {
  const section = id => entries.get(id).section;
  const matrix = section('stakeholders');
  const figure = el(matrix,'figure','ja-matrix');
  matrix.querySelector('.story-media-group').before(figure);
  figure.setAttribute('aria-label','Selected groups from our stakeholder matrix');
  const grid = el(figure,'dl');
  for (const [level,actors] of [
    ['High interest, low power','Patients and Kendra operators'],
    ['High interest, high power','Government and Jan Aushadhi manufacturers'],
    ['Low interest, low power','Family and friends'],
    ['Low interest, high power','Doctors and media']
  ]) {
    const cell=el(grid,'div');
    el(cell,'dt','',level);
    el(cell,'dd','',actors);
  }
  sourceImages(matrix,['View original stakeholder matrix']);
  sourceImages(section('service-models'),['View original flow model']);
  sourceImages(section('synthesis'),['View cost notes','View supply notes']);
  surveyMarks(section('research'));
  section('opportunity').querySelectorAll('.story-figure').forEach((item,i)=>{
    item.prepend(el(item,'h4','ja-moment',i?'On the receipt':'Before pickup'));
  });
}

function comparePickups(section) {
  const figure = el(section, 'figure', 'ja-options');
  section.querySelector(':scope > .story-body').before(figure);
  el(figure, 'p', 'ja-example-list', 'My prototype uses a sample order of tablets (₹12) and a sachet of oral rehydration salts (₹8).');
  const options = el(figure, 'ul');
  for (const [place,distance,cost,contents,route] of [
    ['Park Lane','600 m','₹12','Tablets only. The sachet is still needed.','near'],
    ['Market Road','1.2 km','₹20','The tablets and the sachet are both available.','far']
  ]) {
    const option = el(options, 'li', 'ja-route ja-' + route);
    const line = el(option, 'div', 'ja-road');
    line.setAttribute('aria-hidden','true');
    // A common origin, a hand-drawn walk and a Kendra at each distance.
    line.innerHTML = `
      <svg viewBox="0 0 48 44">
        <path d="M4 21Q14 12 23 4Q34 11 44 21L41 23 23 9 7 23Z M10 21 11 38Q24 37 38 38L37 20M29 8L29 4 35 4 35 13M17 38 17 26 24 25 24 38M29 25h5v5h-5zM6 39Q28 38 43 39M13 32l3-3m-3 6 3-3"/>
      </svg>
      <svg viewBox="0 0 140 38" preserveAspectRatio="none">
        <path d="M3 28C34 28 38 22 56 22S80 29 103 28T137 24" stroke-dasharray="5 6" vector-effect="non-scaling-stroke"/>
      </svg>
      <svg viewBox="0 0 58 44">
        <path d="M9 19L10 38 48 37 49 19M6 15 11 6 45 5 52 14Q26 15 6 15ZM6 15q1 10 9 3 5 6 9 0 5 6 9 0 4 6 9 0 7 6 10-4M18 6l-3 8m9-8v8m8-8 1 8m6-8 3 8M16 38V24l10-1 1 15M32 24l11-1v9H32ZM35 28h5m-2-2v4M5 39l48-1M13 9l29-1"/>
      </svg>`;
    el(option, 'span', 'ja-ink-title', distance);
    const head = el(option, 'div', 'ja-place');
    el(head,'strong','',place);
    el(head,'strong','',cost);
    el(option, 'p', '', contents);
  }
}

// The research flows straight into the prototype. The side index is the
// only in-page navigation. It shares destinations with the mobile index.
export function mountJanShowcase(entries,hero,layout) {
  const part = name => entries.get(name).section;
  const header=hero.querySelector('h2');
  const checkpoints = {
    overview:'Pickup options',context:'Fieldwork',stakeholders:'Stakeholders',research:'Survey',
    'service-models':'Flow model',opportunity:'Design decision','patient-app':'App walkthrough',
    'selected-service':'Health card',interface:'Design system',next:'Reflection'
  };
  const rail=el(layout,'nav','study-guide');
  layout.prepend(rail);
  rail.setAttribute('aria-label','Jan Aushadhi sections');
  const home=el(rail,'a','study-home',header.textContent);
  const back=layout.querySelector('.story-top-link');
  home.href=back.href;
  home.addEventListener('click',event=>{
    if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    back.click();
  });
  const jumpToRole=el(rail,'button','guide-summary','Role and findings');
  jumpToRole.type='button';
  jumpToRole.addEventListener('click',()=>hero.querySelector('.case-design-jump').click());
  let marker;
  for(const [id,{jump}] of entries){
    if(checkpoints[id]){
      marker=el(rail,'a','guide-target',checkpoints[id]);
      marker.href=jump.href;
      marker.addEventListener('click',event=>{
        if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();
        jump.click();
      });
    }
    jump.guide=marker;
  }
  for(const [id,text] of Object.entries({
    context:'Contextual inquiry',stakeholders:'Stakeholder matrix',
    research:'Survey','service-models':'Flow model',synthesis:'Journey map',opportunity:'Design decision',
    'patient-app':'App walkthrough','selected-service':'Health card','record-sharing':'Sharing a prescription'
  })){
    const s=part(id);
    s.insertBefore(el(s,'span','ja-kicker',text),s.querySelector(':scope > h3'));
  }
  const group=part('artifact-model');
  const model=el(group,'figure','ja-artifacts');
  group.querySelector('.story-body').after(model);
  const set=el(model,'ul');
  for(const [id,title,description] of [
    ['prescription','Prescription','Which medicines and strengths did the doctor specify?'],
    ['strip','Strip or photo','Which pack did the family use last time?'],
    ['receipt','Receipt','Which items did the patient pay for?']
  ]){
    const obj=el(set,'li');
    const drawing=el(obj,'img');
    drawing.alt='';
    drawing.src='./assets/cases/jan-aushadhi/artifacts/'+id+'.svg';
    drawing.loading='lazy';
    drawing.width=224;
    drawing.height=152;
    const label=el(obj,'div');
    el(label,'strong','',title);
    el(label,'p','',description);
  }
  el(model,'figcaption','','Reconstructed from our flow model. The receipt uses the example order from my prototype.');
  const inquiry=part('context');
  const photo=inquiry.querySelector('.story-media-group');
  const visit=el(inquiry,'div','ja-visit');
  const note=el(visit,'div');
  note.append(photo.nextElementSibling,photo.nextElementSibling.nextElementSibling);
  visit.prepend(photo);
  evidence(entries);
  comparePickups(part('overview'));
  const last=part('next');
  const closing=el(last,'div','ja-future');
  for (const heading of last.querySelectorAll('h4')){
    el(closing,'div').append(heading,heading.nextElementSibling);
  }
  physicalCard(part('selected-service'));
  walkthrough(part('patient-app'));
  system(part('interface'));
  conceptPlates(part('direction'));
}
