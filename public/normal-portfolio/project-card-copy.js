// Project roles, observations and evidence are drawn from the eight authored case studies.
export const PROJECT_CARD_CONTRIBUTIONS = Object.freeze({
  connectaid: 'I built the core design system and coordinated remote usability testing.',
  giggles: 'I built the electronics and programmed the game rules.',
  syringe: 'I designed the grip. Varun Panda modelled it in Maya, and we researched and printed it together.',
  'pixel-mania': 'I designed the visual system, assets and Figma prototype.',
  'workplace-mode': 'I ran the interviews, analysed the findings and built the playback prototype.',
  'jan-aushadhi': 'I shared the fieldwork and later made my own interface walkthrough.',
  tear: 'I designed the gesture, worlds and emotional arc.',
  'dhan-drishti': 'I conducted the research and developed the scenarios and concepts independently.',
});

export function projectContribution(id, fallback = '') {
  return PROJECT_CARD_CONTRIBUTIONS[id] || fallback;
}

const PROJECT_CARD_OPENINGS = {
  connectaid: {
    category: 'Healthcare UX', evidence: '6 moderated sessions',
    summary: 'Entering a birth date slowed down the booking flow. We replaced a month-by-month calendar with direct day, month and year selectors.',
  },
  giggles: {
    category: 'Physical computing', evidence: 'Teacher-supported field trial',
    summary: 'One phone asked the questions. Three players shared the board. A classroom visit showed what happened when the screen faced only one seat.',
  },
  syringe: {
    category: 'Ergonomics', evidence: '3-practitioner handling pilot',
    summary: 'Our printed syringe felt steadier to hold. Setting a dose felt less precise. Those two findings pointed to different changes.',
  },
  'pixel-mania': {
    category: 'Interaction design', evidence: 'Exhibition drawings',
    summary: 'What can you draw with five colours and a single gesture? Visitors turned the same grid into names, hearts and improvised games.',
  },
  'workplace-mode': {
    category: 'Automotive HMI', evidence: 'Two prototype states',
    summary: 'A driver checked the display when a song change lagged. I prototyped two ways to acknowledge the button press while the map stays visible.',
  },
  'jan-aushadhi': {
    category: 'Service design', evidence: 'Field interviews and purchase map',
    summary: 'A caregiver called ahead to check the pharmacy’s stock. We explored how people could get that information before travelling.',
  },
  tear: {
    category: 'Immersive interaction', evidence: 'Observed headset session',
    summary: 'Pull a room apart with both hands. One visitor needed a cue to start, then repeated the gesture in the worlds that followed.',
  },
  'dhan-drishti': {
    category: 'Design futures', evidence: 'Four speculative scenarios',
    summary: 'If rice grew with its roots in mist, who would keep the pump running? I explored how a change in cultivation could change a farmer’s job.',
  },
};

export function projectCardOpening(id, category, summary) {
  return PROJECT_CARD_OPENINGS[id] || {category, summary, evidence: ''};
}
