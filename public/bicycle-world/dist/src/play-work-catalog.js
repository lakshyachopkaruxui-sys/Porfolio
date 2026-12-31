import {GARDEN_PROJECTS} from './project-data.js';
import {NORMAL_WORK_ORDER,NORMAL_WORK_COVERS,NORMAL_WORK_METADATA} from './normal-work-source.js';
import {getWorkOverviewContent} from './work-overview-content.js';

// The small build-derived Normal manifest carries public card metadata only.
// Full case studies, evidence and the Normal reader stay in the other mode.
const decisions={
  "jan-aushadhi": {
    "summary": "A cheaper pickup can leave an item on the prescription. I designed the comparison around what a family would still need to collect.",
    "overviewLead": "A cheaper pickup can leave an item on the prescription. I designed the comparison around what a family would still need to collect.",
    "role": "I proposed the app and kiosk, designed the bilingual card and built the prototype with AI assistance.",
    "timeline": "2025 team study, December 2026 app",
    "sections": [
      {
        "title": "A missing item",
        "body": [
          "In our team study, a missing pack could mean waiting for a call or visiting another store. I wanted a family to see that possibility before leaving home."
        ]
      },
      {
        "title": "One list, two pickups",
        "body": [
          "In my example, Park Lane has the tablets for ₹12. Market Road lists both items for ₹20. The difference is the ₹8 ORS sachet. I kept unfilled items on the receipt so the family could see what was left to collect."
        ]
      },
      {
        "title": "What remains open",
        "body": [
          "The Android prototype uses sample stock. I would test whether families understand what a pharmacy has confirmed before relying on it for a trip."
        ]
      }
    ]
  },
  "syringe": {
    "summary": "I drew a grip for gloved hands. Three practitioners felt more secure holding our print but less precise setting a dose.",
    "overviewLead": "I drew a grip for gloved hands. Three practitioners felt more secure holding our print but less precise setting a dose.",
    "role": "I designed the grip and markings. Varun Panda modelled the syringe in Maya and we printed it together."
  },
  "connectaid": {
    "summary": "Our search box invited people to type a specialty. Booking started somewhere else. After testing with six people, we gave search a route into booking.",
    "overviewLead": "Our search box invited people to type a specialty. Booking started somewhere else. After testing with six people, we gave search a route into booking.",
    "role": "I built the shared Figma library and coordinated testing with six people."
  },
  "giggles": {
    "summary": "I programmed the reader to offer a hint after two misses. A player who used it could still earn the same point as one who answered on the first try.",
    "overviewLead": "I programmed the reader to offer a hint after two misses. A player who used it could still earn the same point as one who answered on the first try.",
    "role": "I programmed the card reader, hints and turn rules. My teammates designed the screens."
  },
  "pixel-mania": {
    "summary": "Each square cycles through five colours. Drawing a six square L on a blank board takes six taps in blue and 24 in magenta.",
    "overviewLead": "Each square cycles through five colours. Drawing a six square L on a blank board takes six taps in blue and 24 in magenta.",
    "role": "I drew the assets, designed five Figma scenes and built the game with AI assistance."
  },
  "workplace-mode": {
    "summary": "One driver described looking back while a song was slow to change. My prototype separates a request from the last track the player confirmed.",
    "overviewLead": "One driver described looking back while a song was slow to change. My prototype separates a request from the last track the player confirmed.",
    "role": "I recruited and interviewed drivers with my team, then built the desktop comparison independently."
  },
  "tear": {
    "summary": "I made a seam you can pull apart with both hands. One desktop visitor needed a spoken cue to start, then repeated the gesture.",
    "overviewLead": "I made a seam you can pull apart with both hands. One desktop visitor needed a spoken cue to start, then repeated the gesture.",
    "role": "I wrote the story, designed the environments and directed the build with AI assistance."
  },
  "dhan-drishti": {
    "summary": "I explored four ways to grow rice. In one scenario a pump fails overnight. Who can get there before the backup runs out?",
    "overviewLead": "I explored four ways to grow rice. In one scenario a pump fails overnight. Who can get there before the backup runs out?",
    "role": "I studied water and labour pressures and wrote four scenarios about who makes decisions on the farm."
  }
};
const metadata=new Map(NORMAL_WORK_METADATA.map(project=>[project.id,project]));
export const PLAY_WORK_COVERS=NORMAL_WORK_COVERS;
export const PLAY_WORK_PROJECTS=NORMAL_WORK_ORDER.map(id=>{
  const overview=GARDEN_PROJECTS.find(project=>project.id===id);
  const current=metadata.get(id);
  const editorial=getWorkOverviewContent(id);
  if(!current)throw new Error(`Normal project metadata is missing: ${id}`);
  return {
    ...overview,...current,...editorial,...decisions[id],
    sections:decisions[id]?.sections??editorial?.sections??current.sections??overview?.sections??[],
    contributionNote:current.contributionNote??(current.role?null:overview?.contributionNote),
    available:true,
    localCaseStudyUrl:`#project-${id}`,
  };
});
export const PLAY_WORK_OVERVIEWS=[...PLAY_WORK_PROJECTS,...GARDEN_PROJECTS.filter(project=>project.nativeProcess)];
