// Keep each main argument visible. Only long supporting sequences get a
// disclosure. Move the original nodes, preserving links, media and controls.
export function arrangeEvidence(id, chapters) {
  const section = name => chapters.get(name)?.section;
  function group(label, ...items){
    const nodes=items.filter(Boolean);
    if(!nodes.length)return;
    const details=document.createElement('details');
    details.className='study-material';
    const summary=document.createElement('summary');
    summary.textContent=label;
    const body=document.createElement('div');
    body.className='material-body';
    nodes[0].before(details);
    details.append(summary,body);
    body.append(...nodes);
    details.addEventListener('toggle',()=>{
      if(!details.open)for(const video of body.querySelectorAll('video'))video.pause();
    });
  }
  function pieces(chapter,selector) {
    return Array.from(section(chapter)?.querySelectorAll(':scope > '+selector)||[]);
  }
  // Each sequence starts on a visible heading. Leave nonmatching future edits
  // in place if the authored title or the ordering changes.
  function sequences(name,rows) {
    const parts=Array.from(section(name)?.children||[]);
    const heads=rows.map(([prefix])=>parts.findIndex(el=>el.matches('h4,.story-table-title') && el.textContent.trim().startsWith(prefix)));
    if(heads.some((index,i)=>index<0||i&&index<=heads[i-1]))return;
    rows.forEach(([,label],i)=>{
      if(!label)return;
      const chunk=parts.slice(heads[i],heads[i+1]);
      group(label,...chunk);
    });
  }
  function table(name,prefix,label){
    const title=pieces(name,'.story-table-title').find(el=>el.textContent.trim().startsWith(prefix));
    if(title?.nextElementSibling?.classList.contains('story-table-scroll'))group(label,title,title.nextElementSibling);
  }
  if(id==='connectaid'){
    sequences('flow',[
      ['Review a consultation','Consultation screens'],
      ['Find a lab test','Lab test screens'],
      ['Return to a prescri','Prescription screens']
    ]);
    sequences('testing',[
      ['Finding lab tests','Lab tests, cart and checkout findings']
    ]);
  }
  if(id==='giggles'){
    table('alternatives','SCAMPER','Compare the early game concepts');
    table('questions','Communication','Communication prompts');
    table('questions','Emotion','Emotion prompts');
    table('questions','Shapes','Shape prompts');
    sequences('architecture',[
      ['The components and','Components and assembly'],
      ['Five states','Game states and input handling'],
      ['Recorded final','GPIO connections and build notes']
    ]);
    sequences('teacher-experience',[
      ['Set up a session','Session setup screens'],
      ['Review a child','Review screens and session data'],
      ['Summarise and share','Summaries and sharing'],
      ['Working prototype','Working features and proposed features']
    ]);
    table('next','A proposed build','Proposed build order');
    table('testing','Other moments','Additional observations from the visit');
  }
  if(id==='pixel-mania'){
    const system=pieces('system','.pixel-specimen');
    if(system.length===5){
      ['Colour palette','How tokens become screen states','Type specimens','Button and control states','Spacing scale']
        .forEach((title,i)=>group(title,system[i]));
    }
    const motion=pieces('motion','.pixel-specimen');
    if(motion.length===3){
      ['Illustration studies','Lettering sequence','Animation poses'].forEach((title,i)=>group(title,motion[i]));
    }
    group('Tutorial frames',pieces('interaction','.pixel-specimen')[1]);
  }
  if(id==='workplace-mode'){
    table('task','Task choice','Task selection and constraints');
    table('research','Who took part','Participant profiles');
    table('secondary','External evidence','Research sources and implications');
    table('alternatives','Candidate comparison','Compare dashboard alternatives');
    table('constraints','Risk','Risks and design responses');
    table('reflection','How I would test','Six checks for the next driver study');
  }
  if(id==='syringe'){
    const ratings=section('evidence');
    table('evidence','Mean practitioner','Full table of practitioner ratings');
    const control=ratings.querySelector('.pilot-breakdown label');
    const body=ratings.querySelector('.material-body');
    if(control && body){
      const panel=control.closest('.pilot-breakdown').cloneNode(false);
      panel.append(control);
      body.prepend(panel);
    }
  }
  if(id==='dhan-drishti'){
    const row=(chapter,selector)=>section(chapter)?.querySelector('.dd-inner > '+selector);
    group('Compare the four time periods',row('horizon','.dd-era-grid'));
    group('Read the four future scenarios',row('futures','.dd-scenario-grid'));
    group('Explore unexpected events',row('futures','.dd-wildcards'));
    group('A day in the proposed system',row('scenario','.story-flow'));
  }
  const reprise = {
    'dhan-drishti':'scenario'
  }[id];
  const spread = reprise && section(reprise).querySelector(':scope > .case-decision');
  if (spread?.previousElementSibling?.matches('.story-block-heading')) {
    const title = spread.previousElementSibling;
    group(title.textContent,spread);
    title.remove();
  }
}
