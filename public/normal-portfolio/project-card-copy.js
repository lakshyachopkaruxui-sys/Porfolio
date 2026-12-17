export const FEATURED_PROJECTS = new Set(['connectaid', 'giggles', 'syringe']);
export const COMPACT_FILTER_LABELS = {research: 'Research', interaction: 'Interaction', physical: 'Physical'};
export const VR_FILTER = Object.freeze({id: 'ar-vr', label: 'AR / VR'});

// Project roles, observations and evidence are drawn from the eight authored case studies.
export const PROJECT_CARD_CONTRIBUTIONS = Object.freeze({
  connectaid: 'I built the core design system and coordinated remote usability testing.',
  giggles: 'I built the electronics and programmed the game rules.',
  syringe: 'I designed the grip. Varun Panda modelled it in Maya, and we researched and printed it together.',
  'pixel-mania': 'I designed the visual system, assets and Figma prototype.',
  'workplace-mode': 'I ran the interviews, analysed the findings and built the playback prototype.',
  'jan-aushadhi': 'I shared the fieldwork and health-card concept development, then built a collection walkthrough.',
  tear: 'I designed the gesture, worlds and emotional arc.',
  'dhan-drishti': 'I conducted the research and developed the scenarios and concepts independently.',
});

export function projectContribution(id, fallback = '') {
  return PROJECT_CARD_CONTRIBUTIONS[id] || fallback;
}

const PROJECT_CARD_OPENINGS = {
  connectaid: {
    category: 'Healthcare UX', evidence: 'Five-person team',
    summary: 'A mobile healthcare prototype for patients and their families to book a doctor, arrange tests and find their records for the next visit.',
  },
  giggles: {
    category: 'Physical computing', evidence: 'Five-person team',
    summary: 'A classroom board game for autistic children. Players answer a question on a phone by tapping a picture card or pressing a shape on the board.',
  },
  syringe: {
    category: 'Ergonomics', evidence: 'Physical prototype',
    summary: 'A 3D-printed grip for a 20 cc syringe, designed around how healthcare practitioners steady the barrel and reach the plunger with one hand.',
  },
  'pixel-mania': {
    category: 'Interaction design', evidence: 'Playable drawing game',
    summary: 'An open-ended pixel drawing game. Players make pictures by tapping individual squares to change their colour.',
  },
  'workplace-mode': {
    category: 'Automotive HMI', evidence: 'Driver research and prototyping',
    summary: 'A study of how drivers in India use in-car displays, followed by a dashboard prototype for changing music while keeping directions in view.',
  },
  'jan-aushadhi': {
    category: 'Service design', evidence: 'Four-person team',
    summary: 'A service-design study of how patients and caregivers find affordable generic medicines at Jan Aushadhi pharmacies in India.',
  },
  tear: {
    category: 'Immersive interaction', evidence: 'Independent course project',
    summary: 'An interactive dream for desktop and VR. Visitors pull an opening in a room and step through it into an underwater world.',
  },
  'dhan-drishti': {
    category: 'Design futures', evidence: 'Independent study',
    summary: 'A study of how future rice-growing systems might change water use, daily work and the decisions farmers control.',
  },
};

export function projectCardOpening(id, category, summary) {
  return PROJECT_CARD_OPENINGS[id] || {category, summary, evidence: ''};
}
