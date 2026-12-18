import {addBoardInspector} from './board-inspector.js?v=06857cdbd045';
// One real artefact and one documented decision per project. Load each image
// only when this view is requested. Longer studies stay in the case reader.
const notebook = {
  connectaid: [
    'connectaid/evidence/sketch-crazy8s-cropped.webp','Home screen sketches from the design sprint','Sketching the first tap',
    'Where would you start a search?',
    'We sketched several ways to find a doctor. In testing, people typed a specialty into search. We added support for that route alongside browsing by category.',
    'testing','See the usability findings'
  ],
  syringe: [
    'syringe/evidence/prototype-in-hand.webp','A hand reaching across the printed syringe grip','Testing the reach',
    'A stronger grip has a cost.',
    'The average grip rating rose, while perceived dose precision fell. A follow-up test would need to measure the liquid delivered.',
    'evaluation','Compare the grip ratings'
  ],
  giggles: [
    'giggles/field-visit/session-board-reader.jpg','A player reaching across the board during a field visit','A turn in the classroom',
    'The sensor can move too fast.',
    'A child counting spaces could trigger the next question early. Watching a hand travel across the board told us something a diagram of the rules couldn’t.',
    'findings','See the eight findings'
  ],
  'pixel-mania': [
    'pixel-mania/figma-exports/sketch-board.webp','A pencil sketch of the drawing grid and its controls','Before the first pixel',
    'One tap starts a drawing.',
    'I gave every square the same five-colour cycle. That kept the board simple, but filling a large shape meant tapping over and over.',
    'iteration','Follow the iterations'
  ],
  'workplace-mode': [
    'workplace-mode/evidence/affinity-map-preview.webp','Colour-coded notes grouped from driver research','Sorting driver interviews',
    'Did the track actually change?',
    'Thirteen interviews informed the dashboard. I built two versions of a delayed music control to separate a command being received from the next song playing.',
    'states','Compare the two responses'
  ],
  'jan-aushadhi': [
    'jan-aushadhi/fieldwork/team-interview-preview.webp','The project team on a field visit','A pharmacy field visit',
    'The journey starts before the trip.',
    'A caregiver checked with the pharmacy before travelling. In our proposed service the pharmacy confirms the collection request, so the family knows when to leave.',
    'context','Read the field research'
  ],
  tear: [
    'tear/earlier-shadow-room-tear-preview.webp','A glowing opening in an early version of the shadow world','The first crossing',
    'How do you open a wall?',
    'The first desktop visitor needed a spoken cue. Once they learned the gesture, they could repeat it in the next worlds. I looked again at the opening scene.',
    'first-feedback','Read the first session'
  ],
  'dhan-drishti': [
    'dhan-drishti/visuals/night-alert-study-detail.webp','Storyboard of a pump repair and a night-time alert','An illustrated future scenario',
    'Who fixes the pump at night?',
    'Following a farmer through an imagined aeroponic system brought a dependency into view. A growing tower needs local repair skills as much as it needs power.',
    'reflection','Explore the unresolved questions'
  ]
};
export function mountNote(article){
  if(article.querySelector('.field-entry')) return;
  const id=article.dataset.project;
  const [src,alt,caption,headline,finding,chapter,action]=notebook[id];
  const name=article.querySelector('h3').textContent;
  const el=document.createElement('div');
  el.className='field-entry';
  const fig=document.createElement('figure'),img=new Image(),label=document.createElement('figcaption');
  img.loading='lazy'; img.decoding='async'; img.src='./assets/cases/'+src; img.alt=alt;
  label.textContent=caption;
  const zoom=document.createElement('button');
  zoom.type='button';zoom.className='inspect-print';zoom.setAttribute('aria-label','Enlarge '+name+' · '+caption);
  zoom.setAttribute('aria-haspopup','dialog');
  zoom.addEventListener('click',()=>inspectPrint(zoom,img,caption,id));
  zoom.append(img);
  fig.append(zoom,label);
  const copy=document.createElement('div');
  const title=document.createElement('h3'),lead=document.createElement('p'),body=document.createElement('p');
  title.textContent=name;lead.textContent=headline;body.textContent=finding;
  const link=document.createElement('a');
  link.href='./?chapter='+chapter+'#project-'+id; link.textContent=action;
  link.addEventListener('click',event=>{
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    link.focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('portfolio:open-study', {detail:{id,chapter,launcher:document.activeElement}}));
  });
  copy.append(title,lead,body,link);
  // The assembly photograph belongs with the observation made on this board.
  if(id==='giggles')addBoardInspector(link);
  el.append(fig,copy);article.append(el);
}

// Coordinates refer to the original sheets. Keep text selectable at every zoom level.
const details = {
  connectaid:[
    ['Home',.112,.166,.165,'Five sets of home screen sketches explore what a patient should see first.'],
    ['Language',.112,.708,.165,'The lower left group explores changing languages. We kept that setting within reach after setup.']
  ],
  'workplace-mode':[
    ['Mistake',.48,.145,.157,'Interaction errors · Drivers pressed the wrong button while looking at the road.'],
    ['Recovery',.611,.145,.157,'Recovery · Pressing Home offered a way back to a familiar screen after a mistake.']
  ],
  'dhan-drishti':[
    ['Night alert',.738,.49,.55,'Scene 06 · A pump stops at night. The buffer holds while the farmer waits for help.'],
    ['Repair',.235,.49,.55,'Scene 07 · A local technician knows the tower and repairs it that day. The crop survives in this scenario.']
  ]
};
function inspectPrint(opener,original,caption,id){
  const dialog=document.createElement('dialog');
  dialog.className='print-viewer';
  dialog.setAttribute('aria-label',caption);
  const tools=document.createElement('div'),pan=document.createElement('div');
  const title=document.createElement('strong'),scale=document.createElement('button'),exit=document.createElement('button');
  title.textContent=caption;
  exit.textContent='Close';
  exit.onclick=()=>dialog.close();
  const enlarged=original.cloneNode(false);
  const targets=details[id];
  const detailBar=document.createElement('section');
  const description=document.createElement('p');
  description.setAttribute('role','status');
  const choices=[];
  let selected=-1;
  function showDetail(index){
    selected=index;
    const point=targets?.[index];
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    description.textContent=point?.[4]||'';
    description.hidden=!point;
    pan.classList.toggle('is-wide',!!point);
    scale.textContent=point?'Fit image':'Zoom in';
    if(!point){
      enlarged.style.removeProperty('width');
      pan.scrollTo(0,0);
      return;
    }
    const [,x,y,portion]=point;
    const size=Math.max(pan.clientWidth,Math.min(pan.clientWidth/portion,original.naturalWidth*2.2));
    enlarged.style.width=Math.round(size)+'px';
    pan.scrollTo(Math.max(0,x*enlarged.offsetWidth-pan.clientWidth/2),Math.max(0,y*enlarged.offsetHeight-pan.clientHeight/2));
  }
  if(targets){
    detailBar.className='sheet-details';
    detailBar.setAttribute('aria-label','Focus on a detail');
    for(const [index,[label]] of targets.entries()){
      const item=document.createElement('button');
      item.type='button';
      item.textContent=label;
      item.setAttribute('aria-pressed','false');
      item.onclick=()=>showDetail(selected===index?-1:index);
      choices.push(item);
    }
    description.hidden=true;
    detailBar.append(...choices,description);
    enlarged.onload=()=>{if(selected!==-1)showDetail(selected)};
  }
  enlarged.loading='eager';
  pan.tabIndex=0;
  pan.setAttribute('role','region');
  pan.setAttribute('aria-label','Image detail. Use the arrow keys to pan when zoomed in.');
  pan.append(enlarged);
  scale.textContent='Zoom in';
  scale.onclick=()=>{
    if(selected!==-1){showDetail(-1);return}
    const zoom=pan.classList.toggle('is-wide');
    scale.textContent=zoom?'Fit image':'Zoom in';
    if(zoom)pan.focus({preventScroll:true});
    pan.scrollTo(0,0);
  };
  tools.append(title,scale,exit);
  dialog.append(tools);
  if(targets)dialog.append(detailBar);
  dialog.append(pan);
  dialog.onclose=()=>{dialog.remove();opener.focus({preventScroll:true})};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  document.body.append(dialog);
  dialog.showModal();
}
