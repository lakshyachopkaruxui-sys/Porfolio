export {FEATURED_PROJECTS, COMPACT_FILTER_LABELS, VR_FILTER} from './work-filter-options.js?v=ec15a8aa75a4';

// Project roles, observations and evidence are drawn from the eight authored case studies.
export const PROJECT_CARD_CONTRIBUTIONS = Object.freeze({
  connectaid: "I built the shared Figma library and coordinated testing with six people.",
  giggles: "I programmed the card reader, hints and turn rules. My teammates designed the screens.",
  syringe: "I designed the grip and markings. Varun Panda modelled the syringe in Maya and we printed it together.",
  'pixel-mania': "I drew the assets, designed five Figma scenes and built the game with AI assistance.",
  'workplace-mode': "I recruited and interviewed drivers with my team, then built the desktop comparison independently.",
  'jan-aushadhi': "I proposed the app and kiosk, designed the bilingual card and built the prototype with AI assistance.",
  tear: "I wrote the story, designed the environments and directed the build with AI assistance.",
  'dhan-drishti': "I studied water and labour pressures and wrote four scenarios about who makes decisions on the farm.",
});

export function projectContribution(id, fallback = '') {
  return PROJECT_CARD_CONTRIBUTIONS[id] || fallback;
}

const PROJECT_CARD_OPENINGS = {
  connectaid: {
    category: 'Healthcare UX', evidence: 'Five-person team',
    summary: "Our healthcare app mentioned specialties in search, yet booking started with category tiles. Six people tried the prototype and we added a route from search.",
  },
  giggles: {
    category: 'Physical computing', evidence: 'Five-person team',
    summary: "I wired a board game for autistic children. Two players could earn the same point even when one needed a hint. What could a teacher learn from the score?",
  },
  syringe: {
    category: 'Ergonomics', evidence: 'Physical prototype',
    summary: "I redesigned the grip of a 20 cc syringe. In a pilot with three practitioners, mean grip security rose and perceived dose precision fell.",
    recognition: 'I presented our research at HWWE 2026 in Dehradun. Publication is pending.',
  },
  'pixel-mania': {
    category: 'Interaction design', evidence: 'Playable drawing game',
    summary: "I made every square a colour picker. A visitor drew a name in blue. On a blank board those letters would take four times as many taps in magenta.",
  },
  'workplace-mode': {
    category: 'Automotive HMI', evidence: 'Driver research and prototyping',
    summary: "One driver recalled checking the screen repeatedly when a song was slow to change. I built two dashboard versions to explore what a driver could tell from the display.",
  },
  'jan-aushadhi': {
    category: 'Service design', evidence: 'Academic project',
    summary: "Would you walk farther to pick up every medicine in one trip? My prototype shows each pharmacy’s distance, reported stock and the cost of the items available.",
  },
  tear: {
    category: 'Immersive interaction', evidence: 'Independent course project',
    summary: "I designed a seam between worlds that visitors can open with both hands. One visitor needed a spoken cue to start on desktop, then repeated the gesture.",
  },
  'dhan-drishti': {
    category: 'Design futures', evidence: 'Independent study',
    summary: "I sketched four futures for rice farming. In one imagined season, the pump fails at night. Could a technician get there before the backup runs out?",
  },
};

export function projectCardOpening(id, category, summary) {
  return PROJECT_CARD_OPENINGS[id] || {category, summary, evidence: ''};
}
