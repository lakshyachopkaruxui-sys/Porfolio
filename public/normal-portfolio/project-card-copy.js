// Source: the existing case contexts and authored card details in portfolio.js.
// These describe contribution, not proficiency ratings or measured outcomes.
export const PROJECT_CARD_CONTRIBUTIONS = Object.freeze({
  'dhan-drishti': 'My part: I completed the whole case study independently.',
  connectaid: 'My part: core design system and remote testing coordination.',
  giggles: 'My part: electronics, game logic and the working prototype.',
  'pixel-mania': 'My part: visual system, interface and interaction prototyping.',
  syringe: 'I designed the selected grip. Varun Panda modelled it in Maya. We researched and printed it together.',
  'workplace-mode': 'My part: research, synthesis and the interaction concept.',
  'jan-aushadhi': 'My part: shared field research; later interface walkthroughs as a separate learning exercise.',
  tear: 'My part: concept, gesture, emotional journey and art direction.',
});

export function projectContribution(id, fallback = '') {
  return PROJECT_CARD_CONTRIBUTIONS[id] || fallback;
}

const PROJECT_CARD_OPENINGS = Object.freeze({
  connectaid: ['Healthcare UX', 'People searched for a specialty before choosing a category. That observation changed how the prototype helps someone find a doctor.'],
  giggles: ['Physical computing', 'A teacher can read the prompt aloud. A child chooses an answer card and taps it on the board. The game responds with light and speech.'],
  'pixel-mania': ['Interaction design', 'One click changes a square’s colour. Five colours and a single gesture make room for drawings, names and improvised games.'],
  syringe: ['Industrial design', 'In a three-practitioner pilot, the prototype scored higher for grip security and lower for dose-setting confidence. That trade-off shaped the next design priorities.'],
  'workplace-mode': ['Automotive HMI', 'How can a driver change the music and still see the route? I explored playback feedback inside an in-car navigation interface.'],
  'jan-aushadhi': ['Service design', 'Fieldwork on access to medicines led our team to explore a health card, a dispensing kiosk and RFID packaging.'],
  tear: ['Immersive interaction', 'Pull a room apart with both hands. The gesture opens a sequence of dream worlds that shift from curiosity to fear.'],
  'dhan-drishti': ['Design futures', 'What might rice cultivation look like in different futures? I used secondary research to develop four scenarios and four cultivation concepts.'],
});

export function projectCardOpening(id, fallbackCategory, fallbackSummary) {
  const [category, summary] = PROJECT_CARD_OPENINGS[id] ?? [fallbackCategory, fallbackSummary];
  return {category, summary};
}
