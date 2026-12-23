import {SYRINGE_RATINGS,measures} from './syringe-pilot.js';

// Same two rows and order as the source study. No generated estimates.
const pair = [0,2].map(i=>SYRINGE_RATINGS.find(row=>row[0]===measures[i].attribute));
export function addPilotPairs(part) {
  const table=document.createElement('table');
  table.className='pilot-pair';
  const title=table.createCaption();
  title.textContent='Mean ratings out of 10';
  const head=table.createTHead().insertRow();
  for(const text of ['Measure','Original','Print']){
    const th=document.createElement('th');
    th.scope='col';
    th.textContent=text;
    head.append(th);
  }
  const body=table.createTBody();
  pair.forEach(([,original,print],i)=>{
    const row=body.insertRow();
    const th=document.createElement('th');
    th.scope='row';
    th.textContent=i?'Perceived precision':'Grip security';
    row.append(th);
    for (const value of [original,print]){
      const cell=row.insertCell();
      cell.textContent=value;
      cell.style.setProperty('--mark',Number(value)*10+'%');
    }
  });
  part.insertBefore(table,part.querySelector('.brief-source'));
}

// The original turntable has 40 half-second frames, in a five-column contact sheet.
// Render a chosen frame directly. A paused movie still needs an HTTP range request
// to seek, which can fail when the media is served from a cache.
export function mountGrip(stage,say,note) {
  const model=document.createElement('div');
  model.className='turntable';
  stage.append(model);
  const sheet=new Image();
  sheet.alt='The four-lobed finger flange, broad thumb rest and scale of the 20 cc syringe.';
  sheet.className='grip-sheet';
  sheet.draggable=false;
  model.append(sheet);
  const slider=document.createElement('input');
  slider.type='range';
  slider.min=0;
  slider.max=39;
  slider.step=1;
  slider.setAttribute('aria-label','Rotate prototype');
  const nav=document.createElement('div');
  nav.className='details-nav';
  nav.setAttribute('role','group');
  nav.setAttribute('aria-label','Explore the grip');
  stage.append(slider,nav);
  const summary=stage.closest('.trial').querySelector('.trial-observation');
  const info=[
    {title:'Thumb rest',frame:1,metric:'Thumb strain',label:'Thumb comfort', text:'I curved the rest to give the thumb a wider contact area.',finding:'Average thumb comfort improved. Mean effort stayed at 4.0 out of 10.'},
    {title:'Finger support',frame:30,metric:measures[0].attribute,label:'Grip security',text:'The curved flange supports two fingers as the thumb presses.',finding:'Mean grip security rose. All three practitioners tried the standard syringe first. Familiarity may have influenced their ratings.'},
    {title:'Scale',frame:12,metric:measures[2].attribute,label:'Perceived precision',text:'The scale scored higher for readability, yet setting a dose felt less precise.',finding:'The printed channel leaked under pressure. We could compare impressions, but could not verify how much liquid was delivered.'}
  ];
  const wires=document.createElementNS('http://www.w3.org/2000/svg','svg');
  wires.setAttribute('viewBox','0 0 320 180');
  wires.setAttribute('aria-hidden','true');
  wires.classList.add('grip-leaders');
  model.append(wires);
  const markers=[],leaders=[];
  function pin(i,x,y,ex,ey,shown){
    const btn=markers[i],wire=leaders[i];
    btn.hidden=!shown;
    wire.style.display=shown?'':'none';
    if(!shown)return;
    btn.style.left=x+'%';btn.style.top=y+'%';
    wire.setAttribute('d','M'+(3.2*x)+' '+(1.8*y)+' Q'+(1.6*(x+ex)+5)+' '+(.9*(y+ey)+2)+' '+(3.2*ex)+' '+(1.8*ey)+'m-1.5 0a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0');
  }
  // Landmark positions taken from the actual render, including the camera push-in.
  const anchors=[[0,16,77,36,54,62,38],[5,14,76,36,53,62,39],[10,9,70,36,54,62,40],[14,8,70,36,55,62,43],[20,12,74,36,54,62,39],[23,13,76,37,52,62,37],[24,10,76,40,51,65,35],[25,5,80,44,53,70,33],[27,0,80,49,49,74,29],[30,0,80,52,48,74,29],[32,0,80,51,49,74,29],[34,7,79,41,53,67,37],[35,11,78,39,53,65,39],[39,16,77,36,54,62,38]];
  function show(frame){
    slider.value=frame;
    slider.setAttribute('aria-valuetext',(frame>=25&&frame<=33?'Grip close-up':'Syringe view')+', frame '+(frame+1)+' of 40');
    sheet.style.translate=(-20*(frame%5))+'% '+(-12.5*Math.floor(frame/5))+'%';
    const i=anchors.findIndex(r=>r[0]>=frame);
    const right=anchors[i],left=anchors[Math.max(0,i-1)];
    const progress=(frame-left[0])/(right[0]-left[0]||1);
    const [,x,y,a,b,c,d]=right.map((v,k)=>left[k]+progress*(v-left[k]));
    const wide=frame<25||frame>33;
    pin(0,12,41,x,y,wide);
    pin(1,wide?34:23,19,a,b-10,true);
    pin(2,76,74,c,d,wide);
  }
  function select(index) {
    for(let i=0;i<nav.children.length;i++){
      for(const b of [markers[i],nav.children[i]])b.setAttribute('aria-pressed',String(i===index));
    }
    if(index<0){
      say('Drag the syringe or use the arrow keys. Pick a detail to see what changed.');
      note('evaluation--review-grip-security-against-slipping','Mean ratings rose for grip security and fell for perceived dose precision.','Pilot results');
      if(!summary.querySelector('table'))addPilotPairs(summary);
      return;
    }
    const detail=info[index];
    show(detail.frame);
    const [,original,print]=SYRINGE_RATINGS.find(row=>row[0]===detail.metric);
    say(detail.text);
    const target=detail.metric.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    note('evaluation--review-'+target,detail.finding,'Pilot results',{metric:detail.label,standard:+original,prototype:+print});
  }
  for(const [i,detail] of info.entries()){
    const mark=document.createElement('button');
    mark.type='button';mark.className='spot';mark.textContent=i+1;
    mark.setAttribute('aria-label',(i+1)+' · '+detail.title);
    const action=document.createElement('button');
    action.type='button';action.textContent=(i+1)+' · '+detail.title;
    mark.onclick=action.onclick=()=>select(i);
    model.append(mark);nav.append(action);markers.push(mark);
    const line=document.createElementNS(wires.namespaceURI,'path');
    leaders.push(line);wires.append(line);
  }
  let drag;
  model.style.touchAction='pan-y pinch-zoom';
  model.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
    model.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,start:+slider.value,width:model.clientWidth};
  };
  model.onpointermove=e=>{
    if(drag?.id!==e.pointerId||!model.hasPointerCapture(e.pointerId))return;
    const next=Math.max(0,Math.min(39,Math.round(drag.start+55*(e.clientX-drag.x)/drag.width)));
    if(next!==+slider.value){show(next);select(-1)}
  };
  model.onlostpointercapture=()=>{drag=null};
  slider.oninput=()=>{show(+slider.value);select(-1)};
  show(20);select(-1);
  sheet.onerror=()=>{
    sheet.hidden=true;slider.hidden=true;wires.style.display='none';
    markers.forEach(m=>m.style.display='none');
    model.classList.add('single-view');
    say('A still view of the prototype. Choose a feature below to compare ratings.');
  };
  sheet.src='./grip-frames.webp';
}

// Count attributes, never people. Only use the 21 source rows, excluding the
// aggregate at the end. Compare the reported decimal means as integer tenths.
export function inspectRatings(section){
  const table=section?.querySelector('.story-data-table');
  if(!table||section.querySelector('.pilot-breakdown'))return;
  const rows=Array.from(table.tBodies[0].rows);
  const keys=new Set(SYRINGE_RATINGS.map(row=>row[0]));
  const data=rows.filter(tr=>keys.has(tr.cells[0].textContent.trim())).map(tr=>{
    const [name,original,print]=Array.from(tr.cells,c=>c.lastChild.textContent.trim());
    return {tr,name,delta:Math.round(Number(print)*10)-Math.round(Number(original)*10)};
  });
  if(data.length!==keys.size||data.some(r=>!Number.isFinite(r.delta)))return;
  const groups=[
    ['All',data],
    ['Higher',data.filter(r=>r.delta>0)],
    ['Unchanged',data.filter(r=>r.delta===0)],
    ['Lower',data.filter(r=>r.delta<0)]
  ];
  const [,up,same,down]=groups.map(g=>g[1].length);
  const cluster=groups[3][1].filter(r=>/plunger|dose-setting/i.test(r.name)).length;
  const node=document.createElement('div');
  node.className='pilot-breakdown';
  const summary=document.createElement('p');
  summary.textContent='Across '+data.length+' attributes, '+up+' mean ratings rose, '+same+' stayed level and '+down+' fell. Of the '+down+' lower ratings, '+cluster+' concerned plunger movement, force or setting a dose.';
  const caveat=document.createElement('p');
  caveat.textContent='Each row is a group average for the same three practitioners. The table cannot tell us whether all three agreed.';
  const control=document.createElement('label');
  control.append('Show ratings');
  const select=document.createElement('select');
  table.id='pilot-source-table';
  select.setAttribute('aria-controls',table.id);
  for(const [i,[name,items]] of groups.entries()){
    select.add(new Option(name+' ('+items.length+')',String(i)));
  }
  control.append(select);
  const speaker=document.createElement('span');
  speaker.className='visually-hidden';
  speaker.setAttribute('role','status');
  select.onchange=()=>{
    const [name,items]=groups[Number(select.value)];
    const visible=new Set(items.map(item=>item.tr));
    for(const tr of rows)tr.hidden=select.value!=='0'&&!visible.has(tr);
    speaker.textContent=items.length+' of '+data.length+' attributes. '+name+'.';
  };
  node.append(summary,caveat,control,speaker);
  const wrap=table.closest('.story-table-scroll');
  const title=wrap.previousElementSibling;
  (title?.matches('.story-table-title')?title:wrap).before(node);
}
