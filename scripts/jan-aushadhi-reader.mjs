// Apply only to this project's published reading view. Keep the shared catalogue sources intact.
export function prepareJanAushadhi(additions, openings) {
  const id = 'jan-aushadhi';
  const role = 'All four of us worked together at every stage, from field visits to the final service concepts.';
  const original = additions.NORMAL_PROJECT_STORIES[id];
  const prior = additions.NORMAL_PROJECT_CONTEXT[id];
  const process = additions.NORMAL_PROJECT_PROCESS[id];
  const context = {
    ...prior, team: '4 people · MIT', timeline: '4 weeks', role,
    overviewSections: prior.overviewSections.map(section => {
      if (section.id === 'context') return {...section, body: ['Our four-person team studied prescription information, medicine prices, stock uncertainty and repeated visits. We shared the work at every stage.']};
      if (section.id === 'direction') return {...section, body: ['We developed a unified health card and app, a dispensing kiosk alternative, and RFID-enabled packaging. We developed the shared card and app further. Later interface walkthroughs explore collection and a separate kiosk-learning exercise.']};
      return section;
    }),
  };
  openings[id] = {
    ...openings[id],
    intro: 'When one pharmacy has only part of a prescription, is it worth making the trip?',
    ownership: 'All four of us worked together on every stage of the MIT project, from fieldwork in Pune to the service concepts. I later took our shared card and app idea into an interactive patient prototype with AI assistance.',
  };
  const story = {
    overviewTitle: original.overviewTitle, intro: original.intro, readingTime: 13, appChapter: 'selected-service',
    sections: original.sections.map(section => {
      if (section.id === 'context') {
        const intro = 'We visited Kendras across Pune, including Hadapsar and Narayan Peth. We used observation, interviews and questionnaires to study medicine purchases. We included patients, caregivers and pharmacy teams, with questionnaires for users, non-users, pharmacy operators and doctors.';
        return {...section, blocks: [{...section.blocks[0], text: intro}, ...section.blocks.slice(1)]};
      }
      if (section.id === 'proposed-journey') return {...section, flow: {...section.flow, label: 'New interface simulation'}};
      return section;
    }),
  };
  const journey = {
    steps: process.steps.map(step => step[0] === 'Extend into interface walkthroughs'
      ? [step[0], 'I used our service maps to prototype the patient journey. A separate kiosk exercise explores what happens when collection fails.'] : step),
    tools: process.tools.map(tool => tool[0].startsWith('HTML, CSS and JavaScript')
      ? ['HTML, CSS and JavaScript', 'The AI-assisted prototypes use fictional prescriptions, simulated stock and simulated payments. Software checks are separate from participant evaluation.'] : tool),
  };
  // The static home card and the reader use the same project module during this build.
  // Keep their project facts in sync, including the four-week duration.
  additions.NORMAL_PROJECTS.find(project => project.id === id).role = role;
  additions.NORMAL_PROJECT_CONTEXT[id] = context;
  additions.NORMAL_PROJECT_STORIES[id] = story;
  additions.NORMAL_PROJECT_PROCESS[id] = journey;
}
