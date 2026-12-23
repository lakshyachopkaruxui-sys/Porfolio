import {drawDecision,researchDetails} from './decision-sketch.js?v=3a3463cd224f';
import {mountJanMaps} from './jan-maps.js?v=ab81ea430673';
import {mountJanShowcase} from './jan-showcase.js?v=99469bd85c08';
import {mountComparison} from './comparison.js?v=09886965e045';
import {installDemo} from './studio.js?v=285c44a9ae31';
import {inspectRatings} from './grip-study.js?v=f02d618b6bdd';

import {openings,drawNote} from './field-notes.js?v=b815ef4088b2';
import {arrangeEvidence} from './study-evidence.js?v=b4c5eb8240d8';

// Choose the argument a visitor can follow in one sitting. Every other chapter
// stays in its original position, named and individually addressable.
export const studyPlan = {
  connectaid: {
    title:'Booking a visit and coming back for the prescription',
    headings:{
      "research": "What counts as telemedicine?",
      "synthesis": "What belonged on Home?",
      "direction": "Which ideas made the sprint?",
      "alternatives": "What did the sketches leave out?",
      "product": "Why Records got its own tab",
      "testing": "What six people tried in eleven tasks",
      "flow": "What happens after the appointment?"
    },
    chapters:['research','synthesis','alternatives','product','testing','flow','reflection']
  },
  syringe: {
    title:'Change the grip, keep the mechanism',
    headings:{
      "solution": "Supporting the hand without hiding the scale",
      "alternatives": "Two grips, only one print",
      "evaluation": "Grip, effort and precision in the pilot",
      "reflection": "Fix the leak before testing dose accuracy"
    },
    chapters:['research','solution','prototype','evaluation','evidence','reflection']
  },
  giggles: {
    title:'One card for a lunch box and a loose shoelace',
    headings:{
      "interaction": "A question on the phone, an answer on the board",
      "alternatives": "Three ways to play with SCAMPER",
      "feedback": "What does a point tell a teacher?",
      "testing": "What teachers helped with",
      "reflection": "The help my code missed"
    },
    chapters:['product','interaction','feedback','testing','findings','reflection']
  },
  'pixel-mania':{
    title:'Choosing a colour with each tap',
    headings:{
      "ideation": "Sketching a board anyone could start",
      "interaction": "How does one square become a palette?",
      "exhibition": "What did visitors draw?",
      "translation": "What had to work beyond the Figma demo?",
      "iteration": "Was the wait in the loading screen or the drawing?",
      "reflection": "Why I would time the repair, too"
    },
    chapters:['ideation','interaction','translation','exhibition','iteration','reflection']
  },
  'workplace-mode':{
    title:'Waiting for the next song',
    headings:{
      "findings": "What drew drivers back to the screen",
      "secondary": "Which controls already exist in the car?",
      "task": "Why I chose a delayed song change",
      "states": "One delay, two ways to show it",
      "constraints": "What if the player never replies?",
      "reflection": "When I would drop the extra panel"
    },
    chapters:['findings','task','states','constraints','reflection']
  },
  'jan-aushadhi': {
    "title": "What the ₹12 bill leaves out",
    "headings": {"next":"Counting complete prescriptions at pickup"},
    "chapters": [
      "context",
      "stakeholders",
      "research",
      "service-models",
      "synthesis",
      "artifact-model",
      "opportunity",
      "patient-app",
      "pickup",
      "selected-service",
      "record-sharing",
      "relationships",
      "interface",
      "direction",
      "next"
    ]
  },
  tear:{
    title:'Would you step through the opening?',
    headings:{
      "first-feedback": "The first crossing took a spoken cue",
      "current-result": "What makes you want to cross?",
      "forest": "Where did the illusion break?",
      "evaluation": "What still needs a headset",
      "reflection": "What a still frame hides"
    },
    chapters:['doorway','first-feedback','forest','current-result','evaluation','reflection']
  },
  'dhan-drishti':{
    title:'The night the pump stops',
    headings:{
      "uncertainty": "Three trade-offs for rice farmers",
      "steep": "STEEP analysis of six signals",
      "drivers": "PESTEL and the irrigation decision",
      "futures": "Four futures for a rice field",
      "concepts": "Four ways to grow rice",
      "scenario": "One imagined season with a mist chamber",
      "literature": "What I could verify after the course",
      "next": "Can the backup outlast the repair?"
    },
    chapters:['uncertainty','futures','concepts','scenario','literature','next']
  }
};

// Each source is a chapter in reader-data. Optional fourth fields identify
// the specific diagram reading a reviewer can open, bookmark or search.
export const briefs = {
  connectaid: {
    scope: 'Usability testing · 6 participants · 11 tasks',
    question: 'Where would you look for a dermatologist?',
    headline: 'People typed the specialty we expected them to browse',
    problem: ['research', '103 of 189 respondents had never used telemedicine. Our interviews also revealed that people sometimes called their doctor without describing it as telemedicine.', 'Survey and interviews'],
    choice: ['system', 'I built the shared Figma components. On a lab card, I separated reading the test details from adding the test to the cart.', 'My component library'],
    result: ['testing', 'I coordinated remote testing with six participants. The study covered 11 tasks. Nine findings led to six revisions that still need testing.', 'Nine usability findings', 'findings']
  },
  syringe: {
    scope: '25 survey respondents · 3 pilot participants',
    question: 'Which ratings moved in opposite directions?',
    headline: 'Grip security rose. Perceived dose precision fell.',
    problem: ['research', 'At a Pune hospital, 16 of 25 respondents reported pain after extended use. Twelve found the thumb rest small or painful.', 'Hospital survey'],
    choice: ['solution', 'Twelve of 25 respondents found the thumb rest small or painful. I curved the rest to support the thumb and added four rounded supports for gloved fingers.', 'Grip and markings'],
    result: ['evaluation', 'Three practitioners tried both syringes in the same order. The print leaked under pressure. We did not measure delivered doses.', 'Six pilot ratings', 'ratings']
  },
  giggles: {
    scope: 'Classroom trial · 1 adult and 3 children',
    question: 'When does a turn really start?',
    headline: 'Counting fingers could start the question too soon',
    problem: ['findings', 'A finger counting spaces could start a question before the pawn landed. The time recorded for an answer could include part of the move.', 'Eight classroom findings'],
    choice: ['feedback', 'I kept the turn open after a hint or reveal so the child could still complete the move with a card or button.', 'How a turn advances'],
    result: ['testing', 'Teachers guided one adult individually and three children together during a single visit. Eight issues surfaced. The proposed sensor change remains untested.', 'Field sessions']
  },
  'pixel-mania': {
    scope: 'iPad exhibition · Written visitor feedback',
    question: 'How many taps does a drawing take?',
    headline: 'One tap to start, many more to fill a shape',
    problem: ['challenge', 'I wanted visitors to draw immediately and choose their own subject, without having to learn a set of tools.', 'Design challenge'],
    choice: ['interaction', 'I made each square its own colour picker so visitors could make a mark immediately. The cost is repeated taps to reach later colours.', 'Cell behaviour'],
    result: ['exhibition', 'One visitor spelled “Payal” with the first colour. A comment about time could refer to loading or painting. I didn’t measure either task with visitors.', 'Visitor work and feedback']
  },
  'workplace-mode': {
    scope: '34 survey responses · 13 driver interviews',
    question: 'Did the dashboard register my tap?',
    headline: 'One driver recalled checking the dashboard repeatedly',
    problem: ['task', 'One driver described switching between music and maps. Separately, they recalled checking the display during a slow song change.', 'How I chose the task', 'selection'],
    choice: ['states', 'Both layouts keep the map visible and show the last confirmed song. I added a panel to B to put the request and the player’s reply together.', 'Compare the two versions', 'comparison'],
    result: ['reflection', 'Extra text could cost another glance. I still need to check whether drivers understand a pending, failed or uncertain request.', 'Driver test plan']
  },
  tear: {
    scope: 'Desktop and VR · First test with 1 visitor',
    question: 'How do you invite someone through a wall?',
    headline: 'A visitor needed a cue for the first crossing',
    problem: ['first-feedback', 'One visitor needed a spoken prompt on desktop. After the first crossing, they repeated the pull in the next worlds.', 'First visitor session'],
    choice: ['doorway', 'A visitor can let go to stay or hold to cross. I require a fresh pinch on arrival so a held gesture cannot take them straight through the next world.', 'How the gesture works'],
    result: ['evaluation', 'I checked the revised route and captions on desktop. Headset comfort, sustained performance and tracking recovery still need testing.', 'Desktop and headset checks']
  },
  'dhan-drishti': {
    scope: 'Literature review · 4 future scenarios',
    question: 'Who fixes a pump after dark?',
    headline: 'Rice grown in mist would depend on timely repairs',
    problem: ['uncertainty', 'Equipment intended to save water can add maintenance costs. Access to repairs could determine who can use it.', 'Three farming trade-offs'],
    choice: ['system', 'I traced a pump failure in an imagined growing season. I later checked the four concepts against published studies.', 'The aeroponic concept'],
    result: ['literature', 'One published indoor trial found faster development without significantly higher grain yield. My concepts still need farmer feedback and crop trials.', 'Published studies and limits']
  }
};


function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function button(parent, text, cls, activate) {
  const node = add(parent, 'button', text, cls);
  node.type = 'button';
  node.addEventListener('click', activate);
  return node;
}
function chapterURL(name) {
  const url = new URL(location.href);
  if (name) url.searchParams.set('chapter', name);
  else url.searchParams.delete('chapter');
  return url;
}
function remember(name) {
  const next = chapterURL(name);
  if (next.href !== location.href) history.replaceState(history.state, '', next);
}

// A demo can be launched from either the gallery or an open case. The reader
// already handles history, loading, focus and same-page chapter navigation.
export function openSource(id, chapter) {
  if (!Object.hasOwn(briefs, id) || !/^[a-z0-9-]+$/.test(chapter)) return;
  const reader = document.querySelector('#case-reader[open]');
  if (reader?.dataset.project === id) {
    const [section, detail] = chapter.split('--');
    const jump = reader.querySelector('[data-section-target="case-' + section + '"]');
    if (jump && detail) jump.dataset.reading = detail;
    jump?.click();
    return;
  }
  document.dispatchEvent(new CustomEvent('portfolio:open-study', {
    detail: {id, chapter, launcher: document.activeElement}
  }));
}

// Authored comparisons point to the original alternatives, including rejected
// options and unresolved trade-offs. They are not participant quotations.
const alternatives = {
  connectaid: ['alternatives', 'Why keep language settings on Home?', 'A language choice at setup covered the first visit. During the sketch critique we noticed returning patients would need to find that choice again. We kept it on Home.', 'See the sketch critique', 'critique'],
  syringe: ['alternatives', 'Support the fingers or the palm?', 'Varun Panda sketched a wing for the palm. We chose my finger and thumb supports because they kept the existing mechanism and its 74 mm plunger travel. Reducing the pushing force would require a separate investigation.', 'Compare both sketches'],
  giggles: ['next', 'Could a longer delay fix the sensor?', 'A timer can filter repeated signals. A counting finger and a pawn can still trigger the same input. The next comparison would test pawn-only detection against asking the player to confirm arrival.', 'Next classroom trial'],
  'pixel-mania': ['iteration', 'Was the delay in loading or painting?', 'I shortened the loading scene from eight seconds to 4.5. I also built a separate comparison of repeated taps, a colour picker and continuous strokes. It removes the loading scene to isolate painting effort. Players have yet to try it.', 'Compare painting methods'],
  'workplace-mode': ['alternatives', 'Why test playback before changing the layout?', 'Drivers reported reaching for controls, but I would need an actual seat and display to judge a better position. On desktop I could change the feedback while the same request was still pending.', 'Eight alternatives'],
  tear: ['reframing', 'Why remove the first pull?', 'An extra reveal on the home screen asked people to perform the gesture before entering the room. I removed it so visitors could choose a device immediately and discover the crossing inside the experience.', 'Trace the revision'],
  'dhan-drishti': ['concepts', 'Why keep a paddy in the comparison?', 'A farmer could change when they irrigate without replacing the field. I kept that option in view because a mist chamber would need to justify its pump, power and repair costs against a simpler way of managing water.', 'Compare four growing systems']
};

// Reuse the reader’s chapter route so each existing source link can point
// straight at an authored diagram without another row of controls.
function linkEvidence(link, entries, chapter, reading) {
  const {section, jump} = entries.get(chapter);
  const hasReading = reading && [...section.querySelectorAll('.board-reading')].some(note => note.dataset.reading === reading);
  const direct=reading?.startsWith('review-') || hasReading;
  if (direct) link.dataset.reading = reading;
  link.href = chapterURL(direct ? chapter + '--' + reading : chapter);
  link.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (direct) jump.dataset.reading = reading;
    if(link.closest('#project-summary,.study-pair,.study-methods'))jump.returnSource=link;
    jump.click();
  });
}

const disciplines = {
  "connectaid": "Healthcare UX",
  "syringe": "Industrial design",
  "giggles": "Physical computing",
  "pixel-mania": "Interaction design",
  "workplace-mode": "Automotive UX",
  "jan-aushadhi": "Service design",
  "tear": "Immersive design",
  "dhan-drishti": "Speculative design"
};

export function installOverview({project, content, layout, heroActions, entries, opening, context, cleanups, hasOriginal}) {
  const id = project.id;
  const data = briefs[id], notes = openings[id];
  const byId = new Map(entries.map(entry=>[entry.section.id.slice(5),entry]));
  const hero = content.querySelector('#case-top');
  const last=byId.get(studyPlan[id].chapters.at(-1)).section;
  const closing=add(last,'div',null,'study-closing');
  const mark=drawNote(id,'').querySelector('svg');
  mark.setAttribute('aria-hidden','true');
  closing.append(mark,'Reflection');
  last.prepend(closing);
  const award = hero.querySelector('.story-award');
  const info = hero.querySelector('.story-status');
  info.replaceChildren();
  add(info,'span',disciplines[id]);
  for (const [name, {jump}] of byId) {
    jump.href = chapterURL(name);
    jump.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      remember(name);
    }, true);
  }
  content.querySelector('.story-top-link').href=chapterURL(null);
  if(id!=='jan-aushadhi')installBoardReadings(byId);
  if(id==='syringe') inspectRatings(byId.get('evidence')?.section);
  const art = hero.querySelector('.story-hero-art');
  const picture = art.querySelector('.opening-evidence-frame');
  const mount = add(art,'div',null,'study-print');
  art.prepend(mount);
  mount.append(picture, drawNote(id, notes.note));
  const tabs = art.querySelector('.opening-options');
  // The sketch belongs only to the leading image. Keep the enlarged artifact clean.
  if(tabs){
    const labels={
      'workplace-mode':['Dashboard','Study'],
      'pixel-mania':['Drawing board','Intro'],
      giggles:['Board','Assembly'],
      'jan-aushadhi':['App','Card'],
      tear:['The seam','Ocean'],
      connectaid:['App','Sketches']
    }[id];
    for(const [i,b] of [...tabs.children].entries()){
      if(labels?.[i])b.textContent=labels[i];
    }
  }
  const jan=id==='jan-aushadhi';
  if(jan){
    mountJanShowcase(byId,hero,layout);
    mountJanMaps(byId);
    const tour=byId.get('patient-app');
    button(heroActions,'Explore app','demo-open',()=>tour.jump.click()).setAttribute('aria-controls',tour.section.id);
    connectPharmacyStages(byId);
  }else if(!hasOriginal)installDemo(heroActions,id);
  if(id==='dhan-drishti'){
    const credit=add(byId.get('overview').section,'p',null,'photo-credit');
    credit.append('Cover photograph by Sandhiya Rangasami (cropped). ');
    add(credit,'a','Original').href='https://commons.wikimedia.org/wiki/File:Rice_paddies_closeup_view.jpg';
    credit.append(' · ');
    add(credit,'a','CC BY 4.0').href='https://creativecommons.org/licenses/by/4.0/';
  }
  const brief = add(content, 'section', null, 'study-notes');
  brief.setAttribute('aria-label','Role and findings');
  hero.after(brief);
  const overview=byId.get('overview').section;
  if(jan){
    // Keep the two walks as a single chapter with its existing share link.
    overview.classList.add('ds-plate');
    brief.append(overview);
    linkEvidence(add(overview,'a','Follow the fieldwork','study-source'),byId,notes.source);
  }else{
    const specific={
      connectaid:'review-doctor-search',
      syringe:'review-perceived-dose-setting-precision'
    }[id];
    drawDecision(brief,id,notes.source,(a,slug)=>linkEvidence(a,byId,slug,specific));
  }
  traceDecision(brief,cleanups);
  const role=add(brief,'div',null,'opening-ownership');
  const lead=add(role,'div',null,'role-lead');
  add(lead,'h3','My role');
  add(lead,'p',notes.role);
  const meta=add(role,'div',null,'role-details');
  const facts=add(meta,'dl',null,'project-facts');
  for(const [label,value] of [['Time',notes.time],['Team',notes.team],[id==='dhan-drishti'?'Methods':'Tools',notes.tools]]){
    add(facts,'dt',label);
    add(facts,'dd',value);
  }
  if(award)meta.append(award);
  // ConnectAid already pairs the two birth date controls within the testing chapter.
  if(!jan && id!=='connectaid')mountComparison(id, brief, (link,chapter)=>linkEvidence(link,byId,chapter));
  // The primary action takes a visitor to the short read. The chapter
  // menu and the margin guide continue to target the research itself.
  brief.id='project-summary';
  brief.tabIndex=-1;
  const mainAction=heroActions.querySelector('.case-design-jump');
  mainAction.setAttribute('aria-controls','project-summary');
  mainAction.addEventListener('click',event=>{
    if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    remember(null);
    const scroller=content.closest('dialog');
    brief.focus({preventScroll:true});
    const top=scroller.scrollTop+brief.getBoundingClientRect().top-scroller.querySelector('.reader-portfolio-bar').getBoundingClientRect().bottom;
    scroller.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduce-motion')?'instant':'smooth'});
  });
  if(jan){
    linkEvidence(add(meta,'a','Who answered the survey','study-source'),byId,'research');
    return;
  }
  const credit=add(overview,'details',null,'study-credit');
  // Team, time and authorship already appear beside the role. Give that
  // column an evidence link of its own and preserve shared chapter URLs.
  const [scopeTitle, scopeText] = notes.scope;
  const scopeHeading=add(credit,'summary',scopeTitle);
  scopeHeading.dataset.topicSlug='topic-project-credits-and-timeline';
  add(credit,'p',scopeText);
  overview.querySelector('.story-overview-intro').after(credit);
  const who=add(meta,'a',scopeTitle,'study-source');
  who.href=chapterURL('overview--topic-project-credits-and-timeline');
  who.addEventListener('click',event=>{
    if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    credit.open=true;
    byId.get('overview').jump.returnSource=who;
    byId.get('overview').jump.dataset.reading='topic-project-credits-and-timeline';
    byId.get('overview').jump.click();
  });
  const [name,prompt,argument,comparisonLabel,comparisonReading]=alternatives[id];
  const note=add(byId.get(name).section,'details',null,'study-credit tradeoff');
  add(note,'summary',prompt);
  add(note,'p',argument);
  if(comparisonReading)linkEvidence(add(note,'a',comparisonLabel,'study-source'),byId,name,comparisonReading);

  arrangeEvidence(id,byId);
  researchPaths(id,byId);
  chapterMargins(id,byId);
  fitEvidence(layout);
  paceResearch(id,byId);
  const allBooks=researchBooks(id,byId,layout,cleanups);
  researchDetails(id,byId);
  if(id==='tear'){
    // Compare the landscape renders in place, followed by the desktop result.
    const pair=brief.nextElementSibling;
    const forest=byId.get('forest').section;
    const frames=forest.querySelector('.forest-study');
    pair.querySelector('.pair-body > a')?.remove();
    const views=Array.from(pair.querySelectorAll('.pond img'), img=>img.src);
    for(const art of frames.querySelectorAll('.story-figure')){
      if(views.includes(art.querySelector('img')?.src))art.remove();
    }
    frames.before(pair);
    forest.querySelector('.story-comparison')?.remove();
    forest.querySelector('.story-comparison-note')?.remove();
  }
  // Only place a question here if the existing chapter doesn't already answer it.
  const followUp = {
    connectaid:['product','Would patients notice Records?',notes.result],
    giggles:['findings','Where would a child reach first?',notes.result]
  }[id];
  if(followUp){
    const [chapterKey,question,answer]=followUp;
    const parent=byId.get(chapterKey).section;
    const reflection=add(parent,'div',null,'ds-turn');
    add(reflection,'h4',question);
    add(reflection,'p',answer);
  }
  const supporting=[...layout.querySelectorAll('details.chapter-note')];
  showMethods(overview,id,byId);
  const material=[...layout.querySelectorAll('.study-material, .story-disclosure')];
  const expand=button(overview,'','chapter-depth all-material',()=>{
    const open=!supporting.every(section=>section.open);
    for(const section of [...supporting,...material])section.open=open;
    allBooks(open);
    sync();
  });
  function sync(){
    expand.textContent=supporting.every(section=>section.open)
      ? 'Return to the short read' : 'Read all '+entries.length+' chapters';
  }
  for(const section of supporting)section.addEventListener('toggle',sync);
  sync();
  button(overview,'Browse chapters','study-source browse-research',()=>content.closest('dialog').querySelector('.chapter-launcher').click());

  // A short, persistent guide to the major parts of a long case.
  // The searchable chapter index still contains every heading and figure.
  const rail=add(layout,'nav',null,'study-guide');
  layout.prepend(rail);
  rail.setAttribute('aria-label','Study highlights');
  const top=add(rail,'a',hero.querySelector('h2').textContent,'study-home');
  top.href=chapterURL(null);
  const back=content.querySelector('.story-top-link');
  top.addEventListener('click',e=>{
    if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();back.click();
  });
  button(rail,'Role and findings','guide-summary',()=>mainAction.click());
  const checkpoints = {
    connectaid: {research:'Research',sprint:'Design sprint',system:'Design system',product:'The app',testing:'Usability testing'},
    syringe: {research:'Field research',alternatives:'Grip concepts',prototype:'Prototype',evaluation:'Pilot study',conference:'Conference'},
    giggles: {challenge:'Classroom needs',product:'Game design',architecture:'Electronics',testing:'Field visit',findings:'Findings',reflection:'Reflection'},
    'pixel-mania': {ideation:'Early ideas',interaction:'Colour controls',translation:'Browser build',exhibition:'Exhibition',iteration:'Iterations'},
    tear: {doorway:'Gesture design','first-feedback':'First test',journey:'Worlds',implementation:'Development',evaluation:'Evaluation'},
    'workplace-mode':{challenge:'The problem',research:'Driver study',alternatives:'Alternatives',states:'Playback states',reflection:'Reflection'},
    'dhan-drishti':{research:'Research',signals:'Signals',uncertainty:'Trade-offs',futures:'Scenarios',concepts:'Concepts',system:'System design',literature:'Literature'}
  };
  let marker;
  const labels={overview:'Design process',...checkpoints[id],[last.id.slice(5)]:'Reflection'};
  for(const [slug,{jump}] of byId){
    if(labels[slug]){
      marker=add(rail,'a',labels[slug],'guide-target');
      marker.href=jump.href;
      marker.addEventListener('click',event=>{
        if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();jump.click();
      });
    }
    jump.guide=marker;
  }
  button(rail,'All '+entries.length+' chapters','all-chapters',()=>content.closest('dialog').querySelector('.chapter-launcher').click());
}

// Short readings of the original diagrams, keyed to the asset that carries the
// evidence. The image stays available for layout, handwriting and full context.
// The title names the excerpt, so a selection is never presented as a transcript.
const boardNotes = {
  'competitive-analysis-original.webp':['apps','What the app comparison changed',[
    'Tata 1mg’s long home page made finding a service a scrolling task.',
    'DocOn put experience, education and specialty together. That helped us decide what to show when a patient compares doctors.',
    'The same review included Practo and Apollo. The board compares services, interactions, visuals and content.'
  ]],
  'sprint-hmw-original.webp':['voting','How the team voted',[
    'The questions covered medicines, records, independence, access and language.',
    'Stars mark questions the team highlighted. Red dots record team votes.'
  ]],
  'sketch-storyboards-original.webp':['labroute','From lab search to saved booking',[
    'Search for a test and compare labs.','Choose booking preferences.','Pay and check the confirmation.','Find the booking again in the saved list.'
  ]],
  'flow-model.webp':['exchange','What passes between people',[
    'The clinician writes a prescription. A patient or family member takes it to a pharmacy.',
    'The pharmacy checks the requested medicine against stock.',
    'A shortage brings suppliers into the purchase. The family needs a reliable answer about when to return.'
  ]],
  'stakeholder-map.webp':['actors','People in the service',[
    'Patients, customers and families need a way to find and collect medicine.',
    'Doctors prescribe it. Kendra owners and operators manage the pharmacy.',
    'Manufacturers and warehouses supply medicines. Government decisions shape the service.'
  ]],
  'affinity-supply.webp':['supply','What a stockout costs in time',[
    'When medicine is missing, the family may have to wait or travel again.',
    'Could staff confirm availability before the family sets out?'
  ]],
  'affinity-spending.webp':['spending','What a repeat purchase costs',[
    'People described paying for recurring medicines themselves.',
    'The budget example represents one person. It cannot establish a typical household cost.'
  ]],
  'brainstorming-map.webp':['ideas','Ideas along the purchase journey',[
    'Before the visit, upload the prescription, check availability and look up the medicine’s composition.',
    'At collection, compare a kiosk with delivery.',
    'Afterwards, keep a record or arrange repeat purchases through a subscription.'
  ]],
  'causal-branches.svg':['causes','Different problems need different tests',[
    'Too many steps. Follow a real task to check whether a shortcut already exists.',
    'Delayed or wrong response. Separate feedback, network and display faults before choosing a fix.',
    'Reaching. Test the actual seating and display positions.',
    'Leaving the screen alone. Compare resuming a task with ordinary saved state. The driver may prefer to leave it alone.'
  ]],
  'survey-aggregate.webp': ['survey', 'Three survey results', [
    'Each chart records 189 responses. On prior use, 103 people (54.5%) selected “I have never used telemedicine”.',
    'When asked about consultations online, 51 people (27%) selected data privacy as a concern.',
    'In a separate question about older people in their household, 118 (62.4%) selected lack of trust in the platform. This reflects respondents’ expectations of someone else’s experience.'
  ]],
  'affinity-map-original.webp': ['themes', 'Ideas from the affinity map', [
    'Doctor profiles could let people sort by distance, rating, fee or experience and filter by language.',
    'A waiting room could use a changing token number so patients can track a queue from elsewhere.',
    'Patients could compare labs by distance and price. Labs could send a report to the patient’s profile for the next consultation.'
  ]],
  'journey-map-original.webp': ['journey', 'Five stages of care', [
    'Set up a profile, then check doctor availability and book a consultation.',
    'During the consultation, share symptoms, medical history and earlier reports. Discuss which tests are needed.',
    'Find a lab, book a test and retrieve the results. Return for a follow-up with the report ready to share.'
  ]],
  'sprint-impact-original.webp': ['priorities', 'How the team ranked ideas', [
    'The horizontal axis measures estimated effort and the vertical axis measures expected impact.',
    'The team placed scheduling and medicine reminders among the quick wins. Changing languages and delivering medicines to remote locations looked more demanding.',
    'Referral benefits ranked lower on impact. Smartwatch integration looked expensive relative to its expected value.'
  ]],
  'sketch-critique-original.webp': ['critique', 'Three sketch critiques', [
    'Language selection worked at the start. Reviewers also wanted a way to change it later.',
    'The team disagreed about the review form. One concern was asking for feedback twice.',
    'Several reviewers saw the medicine reminder as a separate feature that could work independently.'
  ]],
  'testing-findings-original.webp': ['findings', 'All nine usability findings', [
    'The calendar made entering a date of birth difficult.',
    'Participants overlooked the bottom navigation.',
    'People preferred English and hesitated to switch languages.',
    'A slow side panel prompted repeated taps.',
    'People struggled to find the list of available lab tests.',
    'Adding items to the cart could require several scrolls.',
    'People typed a doctor’s specialty instead of following the planned booking route.',
    'Missing the bottom navigation also made prescriptions harder to find.',
    'People had trouble locating the list of tests they had already booked.'
  ]],
  'testing-enhancements-original.webp': ['changes', 'Two interface changes', [
    'Both screens have a line over the active tab. We made it thicker to draw attention to the bottom bar. People still need to try finding Records from Home.',
    'The original lab route started from the booking tile. The revised screen also links to the list from Popular Tests. The comparison shows the changes before a second test.'
  ]],
  'affinity-map-original.png': ['observations', 'Reading the syringe notes', [
    'The sheet separates grip, pressure, markings, pain and finger-flange quality. It also keeps positive observations from people who reported no difficulty.',
    'Some notes refer specifically to 50 cc syringes. The redesign shown here addresses a 20 cc syringe.'
  ]],
  'pilot-rating-comparison.svg': ['ratings', 'Six pilot ratings', [
    'Each pair shows the mean for the standard syringe followed by the prototype. Three practitioners rated both out of ten. Higher scores reflect a more favourable impression.',
    'Grip against slipping rose from 2.3 to 7.0. The thumb comfort rating rose from 2.0 to 6.7 and glove usability from 2.0 to 6.0.',
    'Physical effort stayed at 4.0. Plunger smoothness fell from 6.3 to 5.3 and perceived dose precision from 6.7 to 5.0.',
    'These six measures come from a set of 21 handling attributes.'
  ]],
  'teacher-profile.webp': ['profile', 'What the profile shows', [
    'The mock profile separates overall accuracy from first attempts. It also shows response time, sessions played and a weekly streak.',
    'The category bars compare emotions, situations and shapes. A teacher could open progress or a proposed AI summary. The numbers are sample data.'
  ]],
  'teacher-session.webp': ['session', 'How to read a session', [
    'Example questions show the activity, time taken and whether a child answered on the first try, after a retry or with a hint.',
    'The mock totals disagree. The top card shows 72% first try while the breakdown shows four out of ten. These figures illustrate a proposed screen and cannot establish learning outcomes.'
  ]],
  'teacher-ai.webp': ['report', 'What the proposed report includes', [
    'The sample report compares accuracy, speed and sessions across two months. It identifies a practice area and suggests activities for parents.',
    'Sharing and PDF export appear in the design. The sample percentages do not describe children in the field study.'
  ]],
  'purchase-sequence.webp': ['stock', 'Three routes when stock runs out', [
    'Wait for the pharmacy to call. The example assumes two to three days and a second visit with the prescription.',
    'Ask for directions to another Jan Aushadhi store and present the prescription there.',
    'In the urgent branch, a customer asks the pharmacist about an alternative and buys a more expensive medicine. The diagram describes one scenario.'
  ]],
  'stakeholder-priorities.webp': ['influence', 'Who could change the service', [
    'The team placed patients, customers, Kendra owners and operators in the high-interest group with less power.',
    'The team placed the government and Jan Aushadhi medicine manufacturers in the high-interest group with more power. These positions reflect the team’s judgement.'
  ]],
  'kiosk-alternative-flow.webp': ['kiosk', 'How the kiosk concept works', [
    'A visitor would scan a card and verify their identity. Without a valid prescription, the kiosk would direct them to a doctor or Kendra.',
    'The kiosk would check the quantity and stock. If the medicine was unavailable, it could suggest another Kendra.',
    'A successful payment would lead to dispensing and a choice of digital or printed receipt. A failed payment would allow a retry or cancellation.'
  ]],
  'selected-service-flow.webp': ['enrolment', 'Proposed card enrolment', [
    'A Kendra would check identity documents and help with the form. Incomplete documents would trigger guidance and a follow-up.',
    'The proposal includes a photograph, biometrics, consent and central verification. It shows a retry when verification fails.',
    'After verification, a person could download a digital copy or request delivery of a physical card for a fee.'
  ]],
  'doctor-flow-source.png': ['doctor', 'Prescription handoff', [
    'The clinician or receptionist could scan the card or enter its code manually.',
    'The concept connects digital prescriptions directly. For handwriting, it proposes uploading a photograph and extracting the text. The diagram leaves accuracy and clinical verification unresolved.'
  ]],
  'pharmacy-flow-source.png': ['pharmacy', 'Collection and delivery routes', [
    'At the counter, a customer could share a prescription by card or QR code. The pharmacist would check availability before handing over the medicine.',
    'For delivery, a customer would review quantities, choose an address and pay. A successful order would generate a receipt and tracking information. Failed payments could be retried or cancelled.'
  ]],
  'study-scope.svg': ['sample', 'Who took part', [
    'The 34 questionnaire responses include 20 digitally confident drivers and 14 commercial drivers.',
    'Interviews involved six private and seven commercial drivers. Some interviewees may also have answered the questionnaire, so the counts cannot be added to establish a unique sample.'
  ]],
  'affinity-map-original.jpg': ['clusters', 'Seven themes from the drivers', [
    'Behaviour and trust. People used GPS and music but sometimes chose their own route over a GPS suggestion.',
    'Attention, errors and recovery. Drivers described avoiding the screen, pressing the wrong control and using Home to recover.',
    'System limits and perceived safety. Notes mention unavailable voice features and concerns about unpredictable road conditions.'
  ]],
  'evidence-to-requirements.svg': ['requirements', 'Four design requirements', [
    'Keep a predictable route to a function. Check whether the existing shortcut already solves the problem.',
    'Distinguish a draft, a pending command and a result. Confirm only what the system knows.',
    'Test physical reach with real seating and display geometry. Let drivers leave optional work and return later.'
  ]],
  'task-evidence.svg': ['selection', 'Why track switching mattered', [
    'One driver described waiting for an unwanted song to change and repeatedly checking whether the change had happened.',
    'Other reports connected music, maps and calls. Those accounts suggested a task to compare, without establishing a task time.'
  ]],
  'opportunity-map.svg': ['opportunities', 'Three hypotheses to test', [
    'Check whether a shorter route removes a real detour or duplicates an existing shortcut.',
    'Check whether drivers can distinguish a pending request, a failure and an unknown result.',
    'Check whether returning to a saved draft is useful. Restoring a draft should never apply it automatically.'
  ]],
  'audio-comparison.svg': ['comparison', 'What the prototypes change', [
    'Both versions retain the map, media controls, shortcuts and simulated service behaviour.',
    'Both show the last confirmed track. The second adds a separate message pairing the command with its result. Extra reading could make this version harder to use.'
  ]],
  'audio-state-contract.svg': ['playback', 'Five playback states', [
    'Confirmed. The player reports City morning. A press on Next requests another track.',
    'Pending. The control received the command and is waiting for confirmation.',
    'Failed. The service reports no change, so the last confirmed track remains.',
    'Unknown. The old track name may be stale. Read the current state without replaying Next.',
    'Confirmed again. Only a matching response can change the displayed track. Older responses must not overwrite newer ones.'
  ]]
};

function installBoardReadings(entries) {
  for (const [chapter, {section, jump}] of entries) {
    const readings = [];
    for (const figure of section.querySelectorAll('figure.story-figure')) {
      const original = figure.querySelector(':scope > a[href]');
      const caption = figure.querySelector('figcaption');
      if (!caption || !original) continue;
      const note = boardNotes[new URL(original.href).pathname.split('/').pop()];
      if (!note) continue;
      const [slug, title, lines] = note;
      if (readings.some(item => item.slug === slug)) continue;

      figure.classList.add('with-reading');
      const disclosure = add(caption, 'details', null, 'board-reading');
      disclosure.dataset.reading = slug;
      add(disclosure, 'summary', title);
      const list = add(disclosure, 'ul');
      for (const text of lines) add(list, 'li', text);
      const source = add(disclosure, 'a', 'Open original image');
      source.href = original.href;
      source.target = '_blank';
      source.rel = 'noopener';
      source.setAttribute('aria-label', 'Open original image for “' + title + '” in a new tab');
      readings.push({slug,title});
    }
    if (!readings.length) continue;

    // Keep links to individual figures in the existing chapter URL. They also
    // work when opened in a new tab or refreshed with every disclosure closed.
    const heading = section.querySelector(':scope > h3, :scope > summary');
    const route = add(section, 'div', null, 'chapter-evidence');
    heading.after(route);
    if (readings.length > 1) {
      const index = add(route,'details');
      add(index, 'summary', 'Read ' + readings.length + ' diagrams as text');
      const items = add(index, 'ul');
      for (const item of readings) link(add(items, 'li'), item);
    } else link(route, readings[0]);

    function link(parent,{slug, title}) {
      const anchor = add(parent, 'a', readings.length > 1 ? title : 'Read as text · ' + title);
      anchor.href = chapterURL(chapter + '--' + slug);
      anchor.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        jump.dataset.reading = slug;
        jump.click();
      });
    }
  }
}

// Small, static notebook figures. The caption carries the takeaway independently
// of the drawing. Keep the authored research and its navigation intact.
const margins = {
  connectaid: ['testing','Why did people try search?',
    'The search box already named specialties. For the next test, I’d compare a task that mentions a dermatologist with one that describes the problem in the patient’s own words.',
    ['11 tasks','9 findings','6 revisions'],
    'M29 15L68 14 69 60 28 62Z M34 26l3 3 5-7m4 4h16M34 38l3 3 5-7m4 4h13M34 49h7m5 0h16 M135 13l37 4-3 39-39-3z M140 25l24 2m-25 7 19 2m-20 7 10 1 M166 48a12 12 0 1 0 1 1l13 14 M250 57l4-13 31-31 8 8-32 31z M254 44l7 8m19-34 8 8 M242 62q22-4 48-1'],
  syringe: ['evaluation','Grip and precision moved apart',
    'Across three practitioners, the mean grip rating rose from 2.3 to 7.0 out of ten. Perceived precision fell from 6.7 to 5.0. Effort stayed at 4.0. The print leaked, so we could not verify a dose.',
    ['Grip   2.3 → 7.0','Precision   6.7 → 5.0'],
    'M24 9v54l110-1M186 9v54l110-1 M40 50L117 26m-9-1 9 1-5 8 M202 28l77 9-7-6m7 6-9 4 M36 50a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M198 28a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M32 53l80-24m93 2 67 8'],
  giggles: ['findings','When does a turn begin?',
    'A finger counting spaces could trigger a question before the pawn arrived. The next test is whether the board can tell those two touches apart.',
    ['Count','Land','Ask'],
    'M16 51l51-2 12 14-53 2z M34 14q-8 1-10 10l-2 8q1 6 9 6l10-1 3 16q4 5 7-1l-1-26-12-14 M41 37l-3-13m-4 13-3-11 M135 51l43-1 12 13-55 2-9-11z M155 31c-16-11 5-28 12-13q4 8-5 13 1 12 10 19 6 9-25 5-5-2 0-6 8-7 8-18z M149 35l18-1 M249 11l45 3-2 36-23 1-13 11 2-12-11-1z M264 26c0-12 20-7 12 2l-6 6v3m0 5v1'],
  'pixel-mania': ['exhibition','The first tap is always blue',
    'Every square starts cream. The first tap turns it blue. One tap after magenta returns it to cream.',
    ['1 · Blue','2 · Orange','3 · Lime','4 · Magenta'],
    'M19 47l3-30 36 2-1 33-38-1z M99 17l37 1 1 34-39-2z M179 18l37-1 1 35-38-1z M259 18l37-1 3 34-39 1z',
    ['#1556fa','#ff6c19','#badd25','#e033bb']],
  'workplace-mode': ['states','Which song is actually playing?',
    'A tap tells the dashboard which song the driver wants. Only the player can confirm which song started. If the reply goes missing, the title on screen could be out of date.',
    ['Tap next','Waiting','Confirmed'],
    'M23 37c0-35 50-33 50-2s-49 35-50 2z M40 24l15 12-16 10zM56 24v23 M137 37a23 23 0 1 1 14 20 M160 20v17l12 6 M136 44l2 1m4 5 2 2 M250 43v-9m7 15V22m7 34V14m7 35V27m7 15V32 M279 51l6 6 15-20'],
  tear: ['forest','The view underfoot',
    'The grass looked fuller in the revised render. Would that detail hold up when I turned my head?',
    ['Far trees','5 × 5 m patch','Turn speed'],
    'M9 49q39-6 75 1 M24 46V30m-15 9 9-12-6 1 12-16 11 16-6-1 9 12z M56 47V26m-17 8 10-14h-4L56 6l14 16-7-2 11 16z M32 58l5-1m20 6h11 M121 58l20-34 40 1 19 34z M140 51l-5-11 7 6 4-12m12 14-5-14 7 8 4-14m12 24-5-11 7 6 2-10 M244 40c-3-19 59-20 53-3-3 9-33 10-42 7l8-5m-8 5 6 6 M269 14v22m0 16v11'],
  'dhan-drishti': ['scenario','Who fixes the pump at night?',
    'In this imagined season, a pump warning reaches the farmer after dark. An alert alone cannot restore the mist. Who has the parts and skills to make the repair?',
    ['Night','Pump alert','Repair'],
    'M59 12c-14 19-3 31 13 32-13 28-55 11-45-15q6-16 32-17z M67 14v12m-6-6h12 M135 58l22-45q3-6 6 0l23 44z M160 26v15m0 7v1 M247 53l26-25c-4-11 5-20 16-17l-9 10 6 6 10-8c2 13-5 19-17 16l-25 25q-10 3-7-7z M253 54h1']
};

function chapterMargins(id, entries) {
  const [name,title,caption,labels,path,colors]=margins[id] || [];
  const section=entries.get(name)?.section;
  if (!section) return;
  const figure=document.createElement('figure');
  figure.className='chapter-sketch';
  section.querySelector('h3').after(figure);
  const ink=add(figure,'div',null,'chapter-ink');
  ink.setAttribute('role','img');
  ink.setAttribute('aria-label',labels.join(', '));
  const arrows=labels.length===3?'M89 39q11-4 26-2l-7-5m7 5-6 6 M205 39q13-5 25-2l-7-5m7 5-6 6':'';
  const swatches=colors?.map((color,i)=>'<rect x="'+(25+80*i)+'" y="22" width="29" height="27" fill="'+color+'"/>').join('') || '';
  ink.innerHTML='<svg viewBox="0 0 320 69" aria-hidden="true">'+swatches+'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'" stroke-width="1.65"/><path d="'+path+'" transform="translate(1.3 1.4)" opacity=".28"/><path d="'+arrows+'" stroke-width="1.4"/></g></svg>';
  const row=add(ink,'div');
  for(const label of labels)add(row,'span',label);
  const text=add(figure,'figcaption');
  add(text,'strong',title);
  add(text,'p',caption);

}

// Place a readable interpretation before each dense original. Use the same
// disclosure contract as the reader so search and full-study mode still work.
function researchPaths(id, chapters){
  const part=name=>chapters.get(name)?.section;
  function archive(node,label){
    const drawer=document.createElement('details');
    drawer.className='study-material source-map';
    node.before(drawer);
    add(drawer,'summary',label);
    add(drawer,'div',null,'material-body').append(node);
    return drawer;
  }
  function route(before,title,items,kind){
    const block=document.createElement('div');
    block.className='research-route '+kind;
    before.before(block);
    add(block,'h4',title);
    const list=add(block,'ol');
    for(const [left,right,note] of items){
      const item=add(list,'li');
      const line=add(item,'div',null,'route-line');
      add(line,'strong',left);
      const mark=add(line,'span');
      mark.setAttribute('aria-hidden','true');
      const back=kind==='tensions'?'M10 4L2 10 11 15':'';
      mark.innerHTML='<svg viewBox="0 0 64 20"><path d="M2 10Q24 8 61 10M53 4L62 10 53 16M7 12Q42 9 57 11'+back+'"/></svg>';
      add(line,'strong',right);
      add(item,'p',note);
    }
    return block;
  }
  if(id==='dhan-drishti'){
    for(const {section} of chapters.values()){
      for(const frame of section.querySelectorAll('.dd-diagram:not([data-diagram="futures-cone"]) .dd-diagram-svg')){
        const key=document.createElement('button');
        key.className='diagram-scale';
        key.type='button';
        key.textContent='Enlarge diagram';
        frame.before(key);
        frame.classList.add('map-fit');
        key.addEventListener('click',()=>{
          const fit=frame.classList.toggle('map-fit');
          key.textContent=fit?'Enlarge diagram':'Fit whole diagram';
          frame.scrollLeft=0;
        });
      }
    }
    const trade=part('uncertainty').querySelector('.dd-diagram');
    const lead=trade.previousElementSibling;
    const map=archive(trade,'Original uncertainty diagram and notes');
    const output=map.nextElementSibling;
    if(output?.matches('.dd-method-output'))map.querySelector('.material-body').append(output);
    const topics=route(map,'Who can keep a farm running?',[
      ['New tools','Access','A sensor can flag a fault. Can a farmer get help with the repair?'],
      ['Water savings','Cost','A mist chamber might save water. Who pays for the pump and its upkeep?'],
      ['Policy','Farmer choice','If a platform recommends when to irrigate, can the farmer overrule it?']
    ],'tensions');
    map.querySelector('.material-body').prepend(lead);
    add(topics,'small','These questions guided the scenarios. The arrows show tensions without ranking them.');
    const future=part('futures');
    const cone=future.querySelector('.dd-diagram');
    const method=cone.previousElementSibling;
    const panel=archive(cone,'How the futures cone works');
    panel.querySelector('.material-body').prepend(method);
    const conclusion=future.querySelector('.dd-method-output');
    if(conclusion)panel.querySelector('.material-body').append(conclusion);
    const scenes=[...future.querySelectorAll('.dd-scenario')];
    if(scenes.length===4){
      const book=document.createElement('section');
      book.className='future-book';
      panel.before(book);
      add(book,'h4','Who decides when to irrigate?');
      add(book,'p','Imagine the same field under four arrangements. The preferred future shows where I would put control.');
      const choices=add(book,'div',null,'future-choices');
      choices.setAttribute('role','group');
      choices.setAttribute('aria-label','Compare four imagined futures');
      const view=add(book,'figure');
      const photo=add(view,'div');
      const caption=add(view,'figcaption');
      caption.setAttribute('aria-live','polite');
      caption.setAttribute('aria-atomic','true');
      const texts=[
        'A service provider reads the data. The farmer waits for advice before starting the pump.',
        'A farmer with training can act on a sensor reading. A neighbour without support may gain little from the same equipment.',
        'A platform coordinates water and other inputs across plots. The farmer gives up some control over timing.',
        'The farmer can check the advice, ask a local technician and decide whether to irrigate.'
      ];
      const buttons=scenes.map((scene,i)=>{
        const label=scene.querySelector('.dd-small-label').textContent;
        const key=add(choices,'button',label);
        key.type='button';
        key.addEventListener('click',()=>select(i));
        return key;
      });
      function select(i){
        buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
        const image=scenes[i].querySelector('img').cloneNode(false);
        image.removeAttribute('id');
        photo.replaceChildren(image);
        caption.replaceChildren();
        add(caption,'strong',scenes[i].querySelector('h4').textContent);
        add(caption,'p',texts[i]);
      }
      select(0);
      add(book,'small','AI illustrations of imagined futures. The scenarios explore choices rather than predict adoption.');
    }
    const journey=part('scenario').querySelector('.dd-detail');
    const plan=archive(journey,'Original ten-stage journey and feedback loop');
    const day=plan.previousElementSibling;
    if(day?.matches('.study-material'))plan.after(day);
    route(plan,'From installation to harvest',[
      ['Set up','Learn','A technician helps install the chamber. The farmer learns which readings matter.'],
      ['Monitor','Respond','Sensor readings trigger an alert. The farmer has to decide whether to call for help.'],
      ['Harvest','Review','Compare the crop with the water, money and repair time it took to grow it.']
    ],'season');
    const intro=part('scenario').querySelector('.dd-reading');
    if(intro)plan.querySelector('.material-body').prepend(intro);
  }
}

// Reflow the research at body-text size. Only the archival artwork uses
// intrinsic image dimensions. Existing evidence URLs still target the reading.
function fitEvidence(layout){
  const charts={
    survey:['Responses to three separate questions · 189 per question',189,[
      ['Had never used telemedicine',103],['Concerned about privacy in online consultations',51],
      ['Expected lack of trust among older relatives',118]
    ]],
    ratings:['Standard → prototype · Mean ratings out of 10 from three practitioners',10,[
      ['Grip against slipping',2.3,7],['Thumb comfort',2,6.7],['Glove usability',2,6],
      ['Physical effort',4,4],['Plunger smoothness',6.3,5.3],['Perceived dose precision',6.7,5]
    ]],
    sample:['Questionnaire · 34 responses',34,[['Digitally confident drivers',20],['Commercial drivers',14]]]
  };
  const headings={
    apps:['Finding care','Choosing a doctor','Scope'],
    actors:['People collecting medicine','Care and dispensing','Supply and policy'],
    ideas:['Before','Collection','Repeat orders'],
    observations:['What people noticed','Which syringe?'],
    influence:['Less power','More power'],
    changes:['Active tab','Lab tests'], comparison:['Shared controls','Different feedback'],
    pharmacy:['At the counter','Delivery'], doctor:['Identify','Connect'],
    spending:['Reported expense','Limit'],supply:['Observation','Design question'],
    opportunities:['Navigation','Feedback','Saved work'],themes:['Doctor profiles','Waiting room','Lab reports'],
    critique:['Language','Reviews','Reminders'],priorities:['Axes','Quick wins','Lower impact'],
    voting:['Topics','Marks'], selection:['One account','Limits'],clusters:['Navigation and trust','Attention and recovery','System limits'],
    requirements:['Navigation','System state','Reach','Optional work'],
    stock:['Wait','Travel','Ask'],report:['Profile','Sample data'],session:['Session history','Inconsistent totals']
  };
  for(const reading of layout.querySelectorAll('.board-reading')){
    const figure=reading.closest('figure');
    const image=figure.querySelector(':scope > a');
    const key=reading.dataset.reading;
    if(!image)continue;
    if(figure.matches('.teacher-scroll-figure')){
      reading.open=true;
      continue;
    }
    const finding=figure.matches('.finding-study');
    const cap=reading.parentElement;
    if(finding){
      // The interactive crop already links to the complete original board.
      // Retain a plain text list for readers who want all nine observations.
      cap.replaceChildren(reading);
      reading.querySelector('summary').textContent='Read all nine findings as text';
      reading.querySelector('a')?.remove();
      reading.open=false;
      figure.classList.add('reflow-board');
      continue;
    }
    const source=document.createElement('details');
    source.className='map-original';
    add(source,'summary','View original · '+reading.querySelector('summary').textContent);
    const notes=add(source,'div',null,'map-notes');
    const original=add(notes,'figure');
    if(!finding)original.append(image);
    const label=add(original,'figcaption');
    for(const node of [...cap.childNodes])if(node!==reading)label.append(node);
    notes.append(reading.querySelector('a'));
    cap.append(source);
    figure.classList.add('reflow-board');
    reading.open=!finding;
    const list=reading.querySelector('ul');
    if(charts[key]){
      const [title,total,values]=charts[key];
      const graph=document.createElement('div');
      graph.className='measure-plot';
      list.before(graph);
      add(graph,'p',title);
      for(const [label,start,end] of values){
        const line=add(graph,'div');
        add(line,'span',label);
        add(line,'strong',end==null ? (key==='survey'?start+' · '+(start*100/total).toFixed(1)+'%':String(start)) : start.toFixed(1)+' → '+end.toFixed(1));
        const bar=add(line,'div',null,'ink-meter');
        bar.setAttribute('aria-hidden','true');
        const value=add(bar,'i');
        value.style.width=(end??start)*100/total+'%';
        if(end!=null)add(bar,'b').style.left=start*100/total+'%';
      }
      if(key==='sample')add(graph,'p','Interviews included six private and seven commercial drivers. Some may also have completed the questionnaire.');
      if(key==='ratings')add(graph,'p','The vertical mark shows the standard syringe. Higher ratings were more favourable. The pilot covered 21 attributes.');
      notes.prepend(list);
    }else{
      if(key==='requirements'){
        list.lastElementChild.textContent='Check reach with real seating and display geometry.';
        add(list,'li','Let drivers leave optional work and return later. Test whether returning is useful.');
      }
      const labels=headings[key];
      if(labels&&labels.length===list.children.length){
        list.className='diagram-compare';
        [...list.children].forEach((li,i)=>{
          const label=document.createElement('strong');
          label.textContent=labels[i];
          li.prepend(label);
        });
      }else{
        list.className='diagram-steps';
        if(key==='findings'){
          list.className='finding-groups';
          const rows=[...list.children];
          for(const [title,indexes] of [['Profile and language',[0,2]],['Navigation and feedback',[1,3,7]],['Finding care',[4,5,6,8]]]){
            const group=add(list,'li');
            add(group,'strong',title);
            const inside=add(group,'ul');
            for(const i of indexes)inside.append(rows[i]);
          }
        }
      }
    }
  }
  for(const diagram of layout.querySelectorAll('.dd-diagram')){
    const text=diagram.querySelector('.dd-diagram-equivalent');
    const canvas=diagram.querySelector('.dd-diagram-svg');
    if(!text||!canvas)continue;
    const archive=add(diagram,'details',null,'map-original');
    add(archive,'summary','View original drawing');
    const key=diagram.querySelector('.diagram-scale');
    if(key)archive.append(key);
    archive.append(canvas);
    const mobile=diagram.querySelector('.dd-cone-mobile');
    if(mobile)archive.append(mobile);
    const list=text.querySelector('ol');
    if(list){
      const system=diagram.dataset.diagram==='driver-map';
      list.className=system?'driver-web':'rice-cycle';
      if(!system){
        const steps=[...list.children];
        const names=diagram.dataset.diagram==='journey-flow'?['Adoption','Operation','Review']:['Planting','Field care','Harvest'];
        for(const [index,range] of [[0,[0,3]],[1,[3,7]],[2,[7,10]]]){
          const stage=add(list,'li');
          add(stage,'strong',names[index]);
          const group=add(stage,'ol');
          group.start=range[0]+1;
          group.append(...steps.slice(...range));
        }
      }
    }
  }
}

// Give each study a different way into its evidence. Move the original
// material intact so chapter search, direct links and full reading still work.
function paceResearch(id,entries){
  const section=name=>entries.get(name).section;
  const pieces=(part,selector)=>[...part.querySelectorAll(':scope > '+selector)];
  function fold(label,...nodes){
    const first=nodes[0];
    if(!first||nodes.some(node=>!node))return;
    const box=document.createElement('details');
    box.className='study-material research-file';
    first.before(box);
    add(box,'summary',label);
    add(box,'div',null,'material-body').append(...nodes);
    return box;
  }
  function scene(part,kind){
    const fig=document.createElement('figure');
    fig.className='research-scene '+kind;
    part.querySelector('h3').after(fig);
    return fig;
  }
  function sketch(fig,view,path){
    const ink=add(fig,'div',null,'study-drawing');
    ink.setAttribute('aria-hidden','true');
    ink.innerHTML='<svg viewBox="'+view+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.8" d="'+path+'"/><path opacity=".26" transform="translate(1.6 1.25)" d="'+path+'"/></svg>';
    return ink;
  }
  if(id==='connectaid'){
    const s=section('research');
    const [intro,survey,limits,interview,apps]=pieces(s,'.story-body');
    const [surveyTitle,interviewTitle,appTitle]=pieces(s,'h4');
    const [plot,board]=pieces(s,'.story-media-group');
    const fig=scene(s,'patient-lens');
    const stat=add(fig,'div');
    add(stat,'strong','103');
    add(stat,'span','of 189 respondents');
    const note=add(fig,'figcaption');
    add(note,'p','More than half said they had never used telemedicine.');
    add(note,'p','In interviews, some people described calling or messaging their doctor without thinking of it as telemedicine.');
    const contrast=add(s,'p','Familiar doctors and personal referrals helped people decide whom to trust. Sharing a report raised another question. Who else would see it?','story-body');
    const account=fold('Five interviews and the question of trust',interviewTitle,interview);
    const method=fold('Survey questions, sample and limits',intro,surveyTitle,survey,plot,limits);
    const comparison=fold('How four healthcare apps presented care',appTitle,apps,board);
    fig.after(contrast,account,method,comparison);
    comparison.after(s.querySelector('.chapter-evidence'));
    const testing=section('testing');
    const text=pieces(testing,'.story-body')[0];
    if(text)fold('How the remote sessions worked',text);
  }
  if(id==='syringe'){
    const s=section('research');
    const [survey,sample,choice]=pieces(s,'.story-body');
    const fig=scene(s,'grip-study');
    const drawing=sketch(fig,'0 0 320 116','M18 51l45-1 15-7 6-9 116 1 2-10 6 1-1 63-6 1-1-10-116-1-6-10-15-7-45-2z M83 35l2 43m109-42-1 42M98 36v16m10-16v8m10-8v9m10-9v15m10-15v8m10-8v9m10-9v15m10-15v8m10-8v8 M208 48l79 1 1-15q12-4 11 23t-12 23V65l-79 1 M135 22q25-16 48-6m-52 3 3 7 7-1 M279 92q-20 14-41 6m36-7 9-2-2 8');
    add(drawing,'span','barrel');
    add(drawing,'span','thumb rest');
    const counts=add(fig,'figcaption');
    add(counts,'p','25 people surveyed at Vishwaraj Hospital, Pune');
    const dl=add(counts,'dl');
    for(const [n,label] of [[16,'Pain after extended use'],[12,'Small or painful thumb rest'],[6,'Slippery barrel']]){
      const row=add(dl,'div');add(row,'dt',label);add(row,'dd',String(n));
    }
    const file=fold('Hospital sample, measurements and published studies',survey,sample);
    fig.after(choice,file);
    s.querySelector('.story-media-group').before(s.querySelector('.chapter-evidence'));
  }
  if(id==='giggles'){
    const s=section('testing');
    const [intro,limit]=pieces(s,'.story-body');
    const [cards,group]=pieces(s,'.story-media-group');
    const table=s.querySelector('.story-table-title');
    const decision=s.querySelector('.case-decision');
    const name=decision.previousElementSibling;
    const exhibits=decision.querySelector('.decision-exhibits');
    exhibits.prepend(exhibits.lastElementChild);
    const session=fold('Who played and how we ran the visit',intro,table,table.nextElementSibling,limit);
    const caption=add(s,'p','Three children sat around the board at Vishwansh Foundation in Pune. Each time the turn changed, the next player needed the phone to face them.','story-body');
    s.querySelector('h3').after(caption,name,decision,session);
    fold('Answer cards and the team at the foundation',cards,group);
    const points=section('findings').querySelector('.story-points');
    points.classList.add('play-sequence');
  }
  if(id==='pixel-mania'){
    const s=section('exhibition');
    const [photos]=pieces(s,'.story-media-group');
    photos.classList.add('exhibition-pair');
    const points=s.querySelector('.story-points');

    const note=document.createElement('blockquote');
    note.className='visitor-note';
    add(note,'p','“Style is good but try and relate it with concept”');
    add(note,'cite','Anonymous exhibition feedback');
    points.before(note);
    const records=fold('Four observations from the exhibition',points);
    const action=add(s,'p','I revised the introduction to show how a pixel works as a control and how those controls form the drawing board.','story-body');
    note.after(action);
    const decision=s.querySelector('.case-decision');
    fold('Compare my drawing with a visitor’s work',decision.previousElementSibling,decision);
  }
  if(id==='workplace-mode'){
    const s=section('task');
    const [intro,commercial,scope]=pieces(s,'.story-body');
    const fig=scene(s,'driver-delay');
    const strip=sketch(fig,'0 0 320 71','M10 37h26l7-24 8 41 6-17 10-1 M77 36h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h8m8 0h10 M252 37h9l5-14 7 33 8-44 7 37 7-13h15 M97 23v-7h120v7');
    add(strip,'span','Next');add(strip,'span','Did it work?');add(strip,'span','New track');
    const cap=add(fig,'figcaption');
    add(cap,'p','One driver recalled checking the display repeatedly while waiting for a song to change.');
    add(cap,'span','Reconstructed sequence from an interview. The delay was never timed.');
    const board=s.querySelector('.story-media-group');
    fold('Interview context and limits',intro,board,commercial,scope);
    const [test]=pieces(s,'h4');
    const check=test.nextElementSibling;
    fig.after(test,check);
    const findings=section('findings');
    const title=findings.querySelector('.story-table-title');
    fold('Compare reports with possible explanations',title,title.nextElementSibling);
  }
  if(id==='tear'){
    const s=section('first-feedback');
    const ocean=section('current-result').querySelector('img[src*="final-ocean"]');
    const fig=scene(s,'ocean-memory');
    if(ocean){
      const still=ocean.cloneNode(false);
      still.removeAttribute('style');
      fig.append(still);
    }
    const cap=add(fig,'figcaption');
    add(cap,'strong','The first pull needed a cue');
    add(cap,'p','One visitor needed a spoken cue on desktop. The room also failed to render correctly, so the first attempt left me with two things to check.');
    add(cap,'span','Ocean in the revised desktop build');
    const [visit,issues]=pieces(s,'.story-body');
    const file=fold('Original desktop and headset observations',visit,issues);
    s.querySelector('.story-points').after(file);
    const forest=section('forest');
    const [earlier,process,limit]=pieces(forest,'.story-body');
    const pictures=forest.querySelector('.story-media-group');
    pictures.classList.add('forest-study');
    earlier.before(pictures);
  }
  if(id==='dhan-drishti'){
    const s=section('concepts');
    const grid=s.querySelector('.dd-concept-grid');
    grid.classList.add('field-atlas');
    const tradeoffs=['Who can challenge the advice?','What would it cost to run?','How would one fault affect both crops and fish?','Who keeps the mist flowing?'];
    for(const [index,concept] of [...grid.querySelectorAll('.dd-concept')].entries()){
      const facts=concept.querySelector('dl');
      const name=concept.querySelector('h4').textContent;
      const copy=document.createElement('p');
      copy.className='atlas-change';
      copy.textContent=facts.querySelector('dd').textContent;
      facts.before(copy);
      const more=fold(tradeoffs[index],facts);
      more.querySelector('summary').setAttribute('aria-label',name+' · '+tradeoffs[index]);
      const change=facts.querySelector('dt');
      const answer=facts.querySelector('dd');
      // The opening statement is already visible in the comparison.
      if(answer.textContent===copy.textContent){
        change.hidden=true;
        answer.hidden=true;
      }
    }
    const signals=section('signals');
    const scan=signals.querySelector('.dd-detail');
    if(scan)fold('How the data could guide a decision',scan);
  }
}

// Each notebook is a single view onto the actual research nodes. Search,
// copied URLs and the complete reading mode all use those same nodes.
const notebooks={
  connectaid:[
    ['research','From interviews to a booking flow','sketch-solutions-original','Lab booking sketches','How would a patient compare labs before choosing one?',['Interviews','Survey','App review']],
    ['flow','After the appointment',null,null,null,['Consultation','Lab tests','Prescriptions']]
  ],
  syringe:[['research','Where the hand meets the syringe','lakshya-sketches-1600','Grip explorations','Twelve respondents found the thumb rest small or painful. I sketched a curved seat for the thumb and rounded supports for the fingers.',['Study method']]],
  giggles:[['testing','At the classroom table','session-answer-cards','Communication cards','Three children shared one screen. Moving it for the next player meant turning the whole board, pawns and all. I’d test a pivot for the phone.',['Participants','Visit photos','Observations']]],
  'pixel-mania':[['exhibition','What visitors drew','visitor-artwork','One colour, five letters','I counted 72 blue squares in the saved drawing. It shows the last colour of each square. I can’t tell whether the visitor cycled through other colours or corrected a mark.',['Drawings','Feedback']]],
  'workplace-mode':[['task','When playback is uncertain','unconfirmed-track-detail','Previous command unresolved','The driver mentioned waiting. I took that scenario one step further in the prototype. If the reply never arrives, another tap could skip a song.',['Interview','Scope','Question','Hypotheses']]],
  tear:[['first-feedback','Making help visible','final-guidance-20261110','Revised desktop guidance','I checked that H opens Field notes without leaving Ocean. I still need to see whether someone finds the controls unaided.',['First session']]],
  'dhan-drishti':[
    ['scenario','A warning after dark','night-alert-study-detail','Speculative storyboard','A pump alert reaches the farmer. How soon could a technician reach the crop?',['Journey','Daily tasks','Repair']],
    ['futures','Looking beyond one forecast',null,null,null,['Cone','Scenarios','Disruptions']]
  ]
};

function researchBooks(id,entries,layout,cleanups){
  const books=[];
  for(const [name,title,asset,caption,interpretation,labels] of notebooks[id]||[]){
    const section=entries.get(name).section;
    const host=section.querySelector('.dd-inner')||section;
    const files=[...host.querySelectorAll(':scope > details.study-material,:scope > details.story-disclosure')];
    if(!files.length)continue;
    const book=document.createElement('section');
    book.className='evidence-book';
    book.setAttribute('aria-label',title);
    files[0].before(book);
    add(book,'h4',title);
    const choices=add(book,'div',null,'leaf-choices');
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label',title);
    const leaves=[],buttons=[];
    function page(label){
      const pane=add(book,'div',null,'book-leaf');
      const index=leaves.length;
      pane.id='leaf-'+name+'-'+index;
      const key=add(choices,'button',label);
      key.type='button';
      key.setAttribute('aria-controls',pane.id);
      key.addEventListener('click',()=>show(index));
      pane.showResearch=()=>show(index);
      leaves.push(pane);
      buttons.push(key);
      return pane;
    }
    const photo=asset && [...layout.querySelectorAll('img')].find(img=>img.src.includes('/'+asset));
    if(photo){
      const front=page('Overview');
      const plate=add(front,'figure',null,'research-plate');
      const anchor=add(plate,'a');
      anchor.href=photo.closest('a')?.href||photo.src;
      anchor.dataset.caseImage='';
      anchor.setAttribute('aria-label','Enlarge '+caption);
      anchor.target='_blank';
      anchor.rel='noopener';
      const image=photo.cloneNode(false);
      image.removeAttribute('id');
      image.removeAttribute('style');
      image.loading='lazy';
      anchor.append(image);
      const note=add(plate,'figcaption');
      add(note,'strong',caption);
      add(note,'p',interpretation);
    }
    for(const [i,file] of files.entries()){
      const heading=file.querySelector(':scope > summary');
      const pane=page(labels[i]||heading.textContent);
      add(pane,'h4',heading.textContent);
      heading.remove();
      pane.append(...file.childNodes);
      file.remove();
    }
    const updateRail=notebookRail(choices,buttons,show,cleanups);
    function show(index){
      if(book.classList.contains('all-leaves'))return;
      leaves.forEach((pane,k)=>{
        pane.classList.toggle('current-leaf',k===index);
        buttons[k].setAttribute('aria-pressed',String(k===index));
        if(k!==index)for(const video of pane.querySelectorAll('video'))video.pause();
      });
      updateRail(index);
    }
    show(0);
    books.push(book);
  }
  // A readable figure already contains its interpretation. Use a real heading
  // instead of asking the reader to collapse the explanation.
  for(const old of layout.querySelectorAll('details.board-reading[open]')){
    const text=document.createElement('div');
    text.className='board-reading inline-reading';
    text.dataset.reading=old.dataset.reading;
    const label=old.querySelector('summary');
    add(text,'h4',label.textContent);
    label.remove();
    text.append(...old.childNodes);
    old.replaceWith(text);
  }
  return full=>{
    for(const book of books){
      book.classList.toggle('all-leaves',full);
      if(!full)for(const v of book.querySelectorAll('.book-leaf:not(.current-leaf) video'))v.pause();
    }
  };
}

// The track scrolls independently of the reader. Observe the whole row, not
// the viewport: opening the full study and resizing both change its width.
function notebookRail(choices,buttons,select,cleanups){
  const row=document.createElement('div');
  row.className='notebook-rail';
  choices.before(row);
  const back=arrow('Previous','M15 5l-7 7 7 7');
  row.append(choices);
  const next=arrow('Next','M9 5l7 7-7 7');
  const announcement=add(row,'span',null,'leaf-announcement');
  announcement.setAttribute('role','status');
  announcement.setAttribute('aria-atomic','true');
  let current=0, slots=0, settle;
  // Measure actual type, including user font-size changes. Each compact
  // row fits whole choices and snaps to a label boundary after a swipe.
  const labels=buttons.map((key,i)=>{
    const text=key.textContent;
    key.replaceChildren();
    const label=add(key,'span',text);
    key.dataset.pageNumber=(i+1)+' / '+buttons.length;
    key.setAttribute('aria-label',text+', '+(i+1)+' of '+buttons.length);
    return label;
  });
  function arrow(name,path){
    const key=add(row,'button',null,'leaf-arrow');
    key.type='button';
    key.setAttribute('aria-label',name+' notebook page');
    key.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
    return key;
  }
  function reveal(index){
    const key=buttons[index];
    if(!choices.clientWidth)return;
    const mid=slots?buttons[Math.max(0,index-Math.floor((slots-1)/2))].offsetLeft:0;
    choices.scrollLeft=Math.max(0,Math.min(choices.scrollWidth-choices.clientWidth,mid));
  }
  function layout(){
    if(!row.clientWidth)return;
    const gap=parseFloat(getComputedStyle(row).fontSize);
    const widths=labels.map(label=>Math.max(48,Math.ceil(label.getBoundingClientRect().width)+18));
    const needed=widths.reduce((sum,w)=>sum+w,0)+gap*(buttons.length-1);
    const overflow=needed>row.clientWidth-2;
    row.classList.toggle('paged',overflow);
    slots=overflow?Math.max(1,Math.floor(choices.clientWidth/Math.max(...widths))):0;
    row.style.setProperty('--slots',String(slots||1));
    row.classList.toggle('one-choice',slots===1);
    reveal(current);
  }
  function move(index,focus){
    if(index<0||index>=buttons.length)return;
    select(index);
    if(focus)buttons[index].focus({preventScroll:true});
    announcement.textContent=buttons[index].textContent+', page '+(index+1)+' of '+buttons.length;
  }
  back.addEventListener('click',()=>move(current-1,false));
  next.addEventListener('click',()=>move(current+1,false));
  choices.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey)return;
    const at=buttons.indexOf(event.target);
    if(at<0)return;
    const position={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:buttons.length-1}[event.key];
    if(position===undefined)return;
    event.preventDefault();
    move(position,true);
  });
  choices.addEventListener('focusin',event=>{
    const i=buttons.indexOf(event.target);
    if(i>=0&&event.target.matches(':focus-visible'))reveal(i);
  });
  choices.addEventListener('scroll',()=>{
    clearTimeout(settle);
    if(slots)settle=setTimeout(()=>{
      if(!slots||!choices.clientWidth)return;
      const first=Math.round(choices.scrollLeft*slots/choices.clientWidth);
      const nearest=Math.max(first,Math.min(first+slots-1,current));
      if(nearest!==current)move(nearest,false);
    },160);
  },{passive:true});
  const observer=new ResizeObserver(layout);
  observer.observe(row);
  for(const label of labels)observer.observe(label);
  cleanups.push(()=>{observer.disconnect();clearTimeout(settle)});
  return index=>{
    current=index;
    for(const [key,i] of [[back,index-1],[next,index+1]]){
      key.setAttribute('aria-disabled',String(!buttons[i]));
      key.title=buttons[i]?.textContent||'';
    }
    reveal(index);
  };
}

// Reveal the order of a route once. Labels, source values and the rest of
// the text are always visible, including during a fast scroll.
function traceDecision(brief,cleanups) {
  const reader=brief.closest('dialog');
  const prefers=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>prefers.matches || document.documentElement.classList.contains('reduce-motion');
  if(!reader || still() || !window.IntersectionObserver || !Element.prototype.animate)return;
  const drawing=brief.querySelector('.ds-drawing,.ja-options');
  if(!drawing)return;
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    if(still())return;
    const groups=drawing.querySelectorAll('.ds-figure,.ds-route>div:last-child,.ds-water>div,.ds-worlds>div,.ja-road,.ds-ratings section,.ds-swatch');
    groups.forEach((group,i)=>{
      const timing={duration:480,fill:"backwards",delay:i*82,easing:'cubic-bezier(.22,.67,.33,1)'};
      for(const path of group.querySelectorAll('svg path:not(.ds-wash):not(.ds-pencil):not([stroke-dasharray])')){
        path.setAttribute('pathLength','1');
        path.animate([{strokeDasharray:'1 1',strokeDashoffset:'.97',opacity:.32},
                      {strokeDasharray:'1 1',strokeDashoffset:'0',opacity:1}],timing);
      }
      for(const bar of group.querySelectorAll('.ds-bar i')){
        bar.animate([{transformOrigin:'0 50%',transform:'scaleX(.18)'},{transformOrigin:'0 50%',transform:'scaleX(1)'}],timing);
      }
      group.querySelectorAll('.ds-swatch i').forEach((square,n)=>{
        square.animate([{opacity:.4,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],{...timing,delay:n*12,duration:250});
      });
    });
  },{root:reader,threshold:.13});
  observer.observe(drawing);
  cleanups.push(()=>observer.disconnect());
}


// Only use methods for which the reader contains a corresponding artefact,
// participant account or test. Keep the link at the point of interpretation.
const decisionsByStudy = {
  connectaid: [
    ["research", "Survey and interviews", "Of 189 respondents, 103 said they had never used telemedicine. In five interviews, some people described calling a doctor without using that term. We needed to ask about the action itself."],
    ["synthesis", "Affinity and journey maps", "We grouped notes into twelve topics. The journey map showed that a patient might return for a report without booking again. We gave Records its own tab."],
    ["direction", "Impact and effort matrix", "People described relying on recommendations to choose a doctor. We prioritised scheduling and doctor reviews. We judged connecting devices too costly for the benefit we expected."],
    ["alternatives", "Crazy 8s and critique", "Our sketches put language selection in setup. A returning patient might never see that screen again. We kept a switch on Home."],
    ["system", "My component library", "Five designers worked across booking and lab screens. I built the shared controls in Figma. On a blood test card, a link opens the details and a separate button adds the test to the cart."],
    ["testing", "Remote task testing", "I coordinated eleven tasks with six people. Some typed a specialty where we expected them to browse. Participants also missed the bottom bar. We added booking from search and made the active tab more visible."]
  ],
  syringe: [
    ["research", "Hospital survey and affinity map", "At Vishwaraj Hospital in Pune, 12 of 25 respondents flagged the thumb rest and six mentioned slipping. These answers pointed to two contact surfaces. They couldn’t tell us how much force the plunger required."],
    ["challenge", "Reach and clearance", "We measured four syringe sizes and checked published hand dimensions. A 74 mm plunger stroke and an 80 mm finger span describe different movements. We needed a grip someone could hold through the whole stroke."],
    ["alternatives", "Two grip sketches", "Varun drew a wing to brace the palm. I kept the hold between two fingers to preserve the stroke. We printed only my sketch, so we couldn’t compare the two grips in use."],
    ["solution", "Designing for the return stroke", "I curved the plunger rest to cradle the thumb during a push. For drawing fluid, I rounded the underside of the finger flange where the thumb braces. I extended the main scale marks around the barrel so they would stay visible as the hand turned."],
    ["evaluation", "Kansei pilot ratings", "Three practitioners tried the standard syringe first. Mean grip security rose from 2.3 to 7.0 on the print. Effort stayed at 4.0. I needed to look at control of the plunger separately."]
  ],
  giggles: [
    ["challenge", "Secondary research", "We asked what a teacher might miss while helping the next player. A score could hide several tries. We wanted each attempt to be easy to recognise."],
    ["alternatives", "SCAMPER sketches", "Putting a routine in order meant checking several cards together. We chose one card per answer so I could tell which reply the child tried."],
    ["feedback", "Scoring the turn", "I gave a hint after two misses and showed the answer after three. Keeping the reader on let the child finish the same action, even when the point was gone."],
    ["testing", "Classroom observation", "At Vishwansh Foundation in Pune, one adult played individually and three children shared the board. Teachers sometimes showed where to tap. The reader recorded the tap and missed that help."],
    ["findings", "Checking the sensor", "A finger counting spaces could start a question before the pawn arrived. The timer could count part of the move. I’d check what triggers the question before interpreting a slow answer."]
  ],
  'pixel-mania': [
    ["ideation", "Paper sketches", "I moved the controls to the edges to leave the centre free for drawing. That gave me a new question. Could the square itself be the colour picker?"],
    ["interaction", "The colour rule", "The chips above the grid show the order. They don’t select paint. A tap turns a blank square blue. Getting to magenta takes four taps, repeated for every square."],
    ["translation", "Figma and browser builds", "I could show a few taps in Figma. Free drawing meant remembering a colour for each of 504 squares in any order. I built that behaviour in the browser with AI assistance."],
    ["exhibition", "Foyer exhibition", "A visitor drew “Payal” in blue on the iPad. I could count the finished squares from the photo. I couldn’t tell whether the first colour was a favourite or just the easiest to reach."],
    ["iteration", "Comparing three tools", "I prototyped three tools on the same grid. A palette cuts taps for a magenta block. For a small flag, both tap methods tie. To judge a brush I’d have to watch people steer it."]
  ],
  'workplace-mode': [
    ["findings", "Interviews and affinity map", "We grouped interviews into seven themes. Some drivers avoided awkward controls. Counting mistakes would miss the tasks they had stopped trying."],
    ["task", "5W1H and Five Whys", "I used 5W1H to reconstruct one private driver’s wait for a song. Five Whys gave me possible causes. A missed tap and a slow player could both leave the same song title on screen."],
    ["alternatives", "Comparing eight ideas", "Saving a draft ranked first, yet nobody described losing a destination. I could trace the playback delay to a specific account and recreate it on a desktop. Testing reach would need a real seat and dashboard."],
    ["secondary", "Interface review", "Android Auto already puts music beside the map. I kept that shortcut in both versions so the comparison would turn on what the driver saw after tapping Next."],
    ["states", "Prototype comparison", "I could switch layouts while the same request was pending. Both showed the last confirmed song. Would pairing the request with its result help enough to justify the extra reading?"],
    ["reflection", "Next test in a parked car", "The desktop prototype is silent. I’d first watch a driver change songs. If the sound or the steering controls already settle the question, I’d drop the panel."]
  ],
  tear: [
    ["doorway", "Gesture prototype", "I split the pull into a preview and a crossing. A fresh pinch in the next world prevents the same held gesture from carrying the visitor through a second time."],
    ["first-feedback", "First desktop session", "One visitor repeated the pull after a spoken cue. I kept the gesture and made help visible. The room had also rendered incorrectly, so I couldn’t say why they hesitated."],
    ["voice", "Writing the voice", "The visitor suggested narration. My first recording sounded like someone describing the dream from outside. In Ocean, I let the dreamer ask “How Am I Breathing?”"],
    ["shadow", "Scene review", "My early plan gave Shadow and Forest the same woodland setting. I wanted to signal danger through a narrow opening. I replaced the violet hills in the course build with a red volcanic ridge."],
    ["forest", "Headset feedback", "Friends noticed bare ground near the pond. I tried shorter grass on a patch five metres across, then extended it. Turning felt slower. That changed what I needed to check on the headset."]
  ],
  'dhan-drishti': [
    ["steep", "Secondary research and STEEP", "I grouped six signals from published work. Groundwater loss and methane from flooded fields led me to question continuous flooding. Could a farmer change when they water the field?"],
    ["drivers", "PESTEL driver map", "I mapped seven pressures on a farm. Even with a reliable reading, labour and cost could limit when a farmer can irrigate. That made control over timing part of my brief."],
    ["futures", "Futures cone", "I imagined four ways to divide decisions between a farmer, an adviser and a platform. I preferred the future where the farmer can challenge the advice. I still need to ask growers what they would choose."],
    ["concepts", "Cultivation concepts", "I compared a paddy with a sensor, stacked trays, a loop with fish and a mist chamber. I asked what a farmer could still do if a piece of equipment stopped working."],
    ["scenario", "Failure storyboard", "A failed sensor costs the farmer a reading. In my mist chamber, a stopped pump cuts off water to the roots. I drew a breakdown after dark to see who would have to restore the spray."],
    ["literature", "Literature check", "After the course I found reports of blocked nozzles. The sources I reviewed didn’t say how quickly rice roots would suffer. I withdrew my estimate and separated a backup test from a crop trial."]
  ]
};

function showMethods(overview, id, chapters) {
  const rows=decisionsByStudy[id];
  const list=document.createElement('ol');
  list.className='study-methods';
  list.setAttribute('role','list');
  list.setAttribute('aria-label','Design process and evidence');
  for(const [chapter,label,outcome] of rows){
    const entry=add(list,'li');
    const method=add(entry,'a',null,'method-link');
    method.dataset.method=chapter;
    chapters.get(chapter).section.dataset.methodLabel=label;
    linkEvidence(method,chapters,chapter);
    // The small notebook identifies an entry that opens the original work.
    method.innerHTML='<svg width="24" height="26" viewBox="0 0 28 30" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5Q15 3 24 3L25 25 7 27Q4 26 5 19Z M9 4L10 26 M3 10l4-.5M3 16l4-.4M3 22l4-.6 M13 10l7-1M13 14l6-.7"/></svg>';
    add(method,'span',label);
    add(entry,'p',outcome);
  }
  overview.querySelector('.story-overview-intro').after(list);
}

// Jan's methods are already in the main reading flow. Explain the handoff
// between chapters where the field material appears, preserving its layout.
function connectPharmacyStages(chapters){
  const part=key=>chapters.get(key).section;
  const survey=part('research');
  const note=add(survey,'p','Would a family find out about a missing pack before leaving home? We mapped who could check the prescription and when they could confirm the order.','story-body');
  note.classList.add('method-outcome');
  const journey=part('synthesis').querySelector(':scope > .story-body');
  journey.textContent='We grouped notes on irregular supply and recurring expenses. Some families bought extra packs to avoid running out. On the journey map, we followed the choices left to a family that reached an empty shelf.';
  const artifacts=part('artifact-model');
  artifacts.querySelector(':scope > .story-body').textContent='I used our flow model to reconstruct what a family carries in and takes home. Each item answers a different question at the counter.';
  const end=artifacts.querySelectorAll(':scope > .story-body');
  end[end.length-1].textContent='The prescription records what was ordered. A bill usually records what was paid for. To show the gap, I kept the unfilled item on the receipt and returned it to the cart.';
}
