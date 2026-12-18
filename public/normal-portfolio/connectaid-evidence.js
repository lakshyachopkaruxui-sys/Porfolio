// Adapted from the owner's approved ConnectAid Original Version 1 (20 October 2026).
// Full chapter and media provenance: docs/connectaid-case-coverage-20261104.md.
// This is case-study content, not a record of a launched healthcare service.
const paragraph = text => ({ type: 'paragraph', text });
const heading = text => ({ type: 'heading', text });
const points = items => ({ type: 'points', items });
const observation = (before, after) => ({
  type: 'comparison', beforeTitle: 'What people tried', afterTitle: 'What we changed', before, after,
});
const previewFiles = new Set([
  'competitive-analysis-original.webp', 'affinity-map-original.webp',
  'sketch-storyboards-original.webp', 'system-buttons-original.webp',
  'testing-input-search-original.webp', 'testing-enhancements-original.webp', 'survey-aggregate.webp',
]);
const visual = (file, width, height, alt, caption, extra = {}) => ({
  src: `assets/cases/connectaid/evidence/${file}`,
  ...(previewFiles.has(file) ? { previewSrc: `assets/cases/connectaid/evidence/${file.replace('.webp', '.preview.webp')}` } : {}),
  width, height, alt, caption, ...extra,
});
const figure = (...args) => ({ type: 'figure', visual: visual(...args) });
const systemFigure = (file, width, height, alt, caption) => ({
  type: 'figure',
  visual: {src: `assets/cases/connectaid/design-system/${file}`, width, height, alt, caption},
});
const gallery = visuals => ({ type: 'gallery', visuals });
const screen = (file, alt, caption) => visual(file, 1080, 2400, alt, caption, { phone: true });
const chapter = (id, title, blocks) => ({ id, title, body: [], blocks });

const home = () => screen('review-home.webp',
  'ConnectAid Home with online consultation, clinic consultation, medicine and lab-test entries, language control and bottom navigation.',
  'Records is available in the bottom navigation from Home.');
const records = () => screen('review-records.svg',
  'Health Records with categories for prescriptions, medications, test reports and consultation notes, plus Upload Health Records.',
  'Prescriptions has its own place beside the other types of health record.');
const prescriptions = () => screen('review-prescriptions.webp',
  'Prescriptions listing with the patient, prescribing doctor, date and View Prescription action for each entry.',
  'The patient, doctor and date help identify the prescription to open.');
const clinic = () => screen('review-clinic-summary.webp',
  'In-clinic consultation review with doctor information, appointment details, patient cards and total cost.',
  'For a clinic visit, the patient can review the address and distance or choose a different clinic.');
const video = () => screen('review-video-summary.webp',
  'Video-consultation review showing the doctor, appointment time, patient choices and a separate fee breakdown.',
  'For a video visit, the summary shows the appointment time and fee breakdown.');
const labServices = () => screen('review-lab-services.webp',
  'Lab services with booking, packages, reports and nearby-lab entries, plus Popular Tests and its View all link.',
  'View all leads from Popular Tests to the full list.');
const labList = () => screen('review-lab-test-list.webp',
  'Lab-test listing with search, All/Lab Tests/Scans filters, prices, preparation, collection options and Add actions.',
  'The list puts price and preparation beside the action to add a test.');

const dateImages = 'assets/cases/connectaid/evidence/';
const dateEntry = {
  type: 'decision-spread',
  exhibits: [
    {
      label: 'Original calendar', src: dateImages + 'birth-date-calendar.webp', width: 275, height: 395,
      alt: 'The previous date-of-birth input displayed a calendar month with navigation arrows.',
      caption: 'In the moderated sessions, entering a birth date meant paging back through months to reach a year the person already knew.',
    },
    {
      label: 'Revised input', src: dateImages + 'birth-date-wheels.webp', width: 381, height: 337,
      alt: 'The revised date input offers separate wheels for the day, month and year.',
      caption: 'We replaced the calendar with separate day, month and year controls so a patient could go straight to their birth year.',
    },
  ],
  conclusion: {label: 'Still to test', text: 'Can someone enter a birth date accurately on their first attempt? A second round of testing would tell us whether the revised control helps.'},
};

/** Preserve the approved case's complete arc while keeping its artifacts next to the decisions. */
export function enrichConnectAidStory(story) {
  return {
    ...story,
    overviewTitle: 'The brief and our approach',
    intro: 'Where would you look for a dermatologist? 103 of 189 respondents had never used telemedicine. In five interviews, people described trusting familiar doctors and referrals. We kept browsing and added specialty search. I built the shared controls for booking appointments and lab tests. I coordinated remote testing with six participants. The study covered 11 tasks. Nine findings led to six revisions that still need testing.',
    methodsInChapters: true,
    prototype: {
      url: 'https://www.figma.com/proto/BgAbbRNA9ygj3pcpBTMFgC/Connect-Aid-full-file?node-id=3331-38500&starting-point-node-id=3331%3A38487&scaling=scale-down&page-id=604%3A15',
      label: 'Open Figma prototype',
    },
    readingTime: 10,
    sections: [
      chapter('research', 'User research', [
        paragraph('We wanted to understand how people chose a doctor, when they would seek care online and what they needed afterwards. We collected 189 survey responses through Google Forms, documented five interviews and compared four healthcare apps. We organised the research together in FigJam and Miro.'),
        heading('What the survey told us'),
        paragraph('Of the 189 respondents, 103 selected “I have never used telemedicine.” When asked about concerns, 121 selected problems that could not be resolved online, 89 selected missing equipment for taking readings, 59 selected unfamiliar doctors and 51 selected data privacy. People could choose more than one answer.'),
        figure('survey-aggregate.webp', 4239, 3483,
          'Aggregate survey charts showing healthcare frustrations, telemedicine use and concerns about receiving care online.',
          'Of 189 respondents, 103 had never used telemedicine and 51 cited data privacy as a concern. The charts report answers to different questions.'),
        paragraph('Of the 189 respondents, 114 were aged 21–30 and none were over 60. Accounts of older relatives’ experiences were indirect.'),
        heading('What five interviews added'),
        paragraph('Some people already contacted their doctors by WhatsApp or phone without calling it telemedicine. They described trusting familiar doctors and their referrals. They also valued being able to share a report while worrying about who could see it. Those accounts helped explain why simply offering an online appointment would leave important questions unanswered.'),
        heading('Healthcare-app comparison'),
        paragraph('We reviewed Tata 1mg, DocOn, Practo and Apollo for service discovery, navigation and doctor information. Tata 1mg’s long Home page showed how much scrolling it could take to find a service. DocOn’s profiles brought experience, education and specialty together, giving us a concrete reference for the moment someone chooses an unfamiliar doctor.'),
        figure('competitive-analysis-original.webp', 8192, 3382,
          'The team’s comparison of Tata 1mg, DocOn, Practo and Apollo across services, interactions, visuals and content.',
          'Our four-app comparison board. Each column records what the team observed in that product.'),
      ]),
      chapter('synthesis', 'Research findings', [
        paragraph('We grouped interview notes and early ideas into twelve topics. Three findings shaped the prototype.'),
        points([
          {title: 'Give people a choice of care', body: 'Some needs would require an examination or a test. We kept clinic appointments and lab services alongside online consultations on Home.'},
          {title: 'Give people a reason to choose a doctor', body: 'Interviewees described relying on familiar doctors and referrals. We surfaced specialty, experience and patient feedback before asking someone to book.'},
          {title: 'Keep the record after the visit', body: 'A prescription or test report can become the starting point for another visit. We gave Records a permanent place in the main navigation.'},
        ]),
        figure('affinity-map-original.webp', 3894, 4875,
          'A team affinity map grouping research notes about doctor information, appointments, medicine, records and support.',
          'The notes link doctor selection, waiting times and follow-up. One idea was to let patients compare labs by price and distance, then share a report with their doctor.'),
        heading('From research to a care journey'),
        paragraph('We used two fictional personas to explore different constraints. Shekhar, a retired librarian, needed to arrange regular tests and find past reports independently. Rajesh needed to fit appointments around work and preferred Gujarati or Hindi. Shekhar’s scenario drew on accounts about older relatives.'),
        paragraph('The journey began with creating a profile and booking a doctor. From there it followed the consultation, a lab test and a return visit with the result. Mapping the last step showed why a report needed a predictable home even after the first booking was over.'),
        figure('journey-map-original.webp', 1440, 1138,
          'Team journey map from creating a profile through consultation, lab testing and a follow-up visit.',
          'The proposed journey moves from setting up a profile and booking a consultation to seeing the doctor, arranging a lab test and returning with the report.'),
      ]),
      chapter('sprint', 'How the sprint fit the eight weeks', [
        paragraph('Our research narrowed the brief to one connected care journey. We set aside five days to choose a direction and turn it into something patients could try.'),
        points([
          {title: 'Day 1 · Frame the problem', body: 'Map the care journey, write “How might we” questions and vote on the problems to tackle.'},
          {title: 'Day 2 · Explore alternatives', body: 'Sketch alternatives with Crazy 8s, discuss the ideas and select concepts to develop.'},
          {title: 'Day 3 · Storyboard the tasks', body: 'Connect the selected sketches into a sequence and begin the prototype.'},
          {title: 'Day 4 · Build the prototype', body: 'Make the selected screens interactive and prepare the tasks for review.'},
          {title: 'Day 5 · Rehearse the sessions', body: 'Check the prototype and prepare the agenda for the later participant sessions.'},
      ]),
        paragraph('After the sprint, we continued designing the screens, ran the participant sessions and refined the prototype.'),
      ]),
      chapter('direction', 'Priorities and scope', [
        paragraph('At the start of the sprint, we turned research findings into “How might we” questions about medicine information, records, language and independent use. Each team member voted on the questions they felt were most important to explore.'),
        figure('sprint-hmw-original.webp', 1620, 580,
          'How might we questions with highlighted prompts and red voting dots for medicine, records, independence, access and language.',
          'The stars highlight questions and the red dots record team votes.', {compact: true}),
        heading('Use impact and effort to choose what to prototype'),
        paragraph('We placed proposed features on an impact–effort matrix. Appointment scheduling and doctor reviews looked valuable and relatively straightforward to prototype. Records and language switching also mattered, but each affected several screens. Smart-device integration scored lower for impact and higher for effort, so we left it outside this prototype.'),
        figure('sprint-impact-original.webp', 1593, 1197,
          'Impact–effort matrix comparing appointment scheduling, doctor reviews, language support, records and smart-device integration.',
          'We estimated impact against effort. Scheduling looked like a quick win. Language switching and remote medicine delivery looked more demanding.'),
        paragraph('We moved forward with finding a doctor and reviewing the booking, choosing a lab test, and returning to records. These routes let us trace one care journey across the app.'),
      ]),
      chapter('alternatives', 'Sketches and storyboards', [
        heading('Crazy 8s in the sketchbook'),
        paragraph('We used Crazy 8s to sketch several ways into the main care tasks. We laid the sketches side by side, discussed the differences and voted on ideas for Home, language selection, consultations and lab tests.'),
        figure('sketch-crazy8s-cropped.webp', 1246, 560,
          'Original Crazy 8s sketches for Home, consultation, language, lab and profile routes, with coloured voting dots.',
          'The coloured dots show which ideas the team wanted to develop.', {compact: true}),
        heading('What happens if someone wants to change language later?'),
        paragraph('That question came up in our sketch critique. A language choice at setup would help on a first visit, but it left no obvious way to switch later. We kept the control on Home so a returning patient could find it again.'),
        figure('sketch-critique-original.webp', 1296, 1962,
          'Team critique notes discussing language choice, reviews and medicine reminders, including switching languages after setup.',
          'A language choice at setup covered the first visit. We kept it on Home so patients could change it later.'),
        heading('Turn a sketch into a lab-booking journey'),
        paragraph('Our solution sketches explored how to search for a test, compare labs by price and distance, and choose a date, location and report format. The storyboard then put those decisions in order, from finding a test to opening the saved booking.'),
        figure('sketch-solutions-original.webp', 1638, 1962,
          'Solution sketches for lab booking, language choice, medicine reminders, reviews and medicine ordering.',
          'The sketches work through choices within a task, including what someone needs to compare two labs.'),
        figure('sketch-storyboards-original.webp', 1848, 2432,
          'Hand-drawn storyboards for Home, language, profiles, lab tests, medicines and appointments.',
          'The lab route moves from search and lab selection to booking preferences, payment, confirmation and the saved booking.'),
      ]),
      chapter('system', 'Design system', [
        paragraph('Five of us were designing different parts of the same app. I built the core Figma library so a patient moving from a consultation to a lab booking would recognise the same headings, controls and actions.'),
        heading('Colour and typography'),
        systemFigure('palette-source.webp', 2480, 990,
          'ConnectAid palette with cyan, orange, neutrals, and colours for success, warning and error.',
          'ConnectAid Blue (#00A5CF) and Orange (#FB714E) anchored the palette. A neutral grey (#333333) supported text, with separate colours for status messages.'),
        systemFigure('type-source.webp', 2800, 1623,
          'Work Sans specimen and the original Figma scale with size and line height for headings, subheadings, titles and body text.',
          'The team used Work Sans throughout. Each text style paired a size with a line height, from 32/40 px for the largest heading to 12/16 px for small body text.'),
        heading('One button family across services'),
        paragraph('I organised the buttons by purpose, size and state. Primary, secondary, tertiary and link variants gave each action a clear place on a screen. Four sizes, from XS to LG, let the team reuse them in compact cards and larger actions. Destructive actions had their own variants.'),
        systemFigure('button-states-source.webp', 920, 500,
          'Four primary button examples in regular, hover, focused and inactive states.',
          'One primary button across four states. The focus ring marks keyboard focus, and the lighter fill shows the inactive state.'),
        figure('system-buttons-original.webp', 4334, 3208,
          'Figma button library showing blue and destructive variants by size, action hierarchy and interaction state.',
          'The original Figma board shows how those rules apply across the whole button family.'),
        heading('How the components work together'),
        paragraph('On the lab-test screen, someone can search or filter the list, compare preparation details and prices, then choose Add on the relevant card. The list demonstrates how the type hierarchy and button family support one task.'),
        {type: 'gallery', layout: 'components', visuals: [
          systemFigure('search-filters-source.webp', 984, 300,
            'Search field with All, Lab Tests and Scans filters on the lab-test list.',
            'Search and filters help the patient narrow the list.').visual,
          systemFigure('test-card-source.webp', 984, 500,
            'A CBC test card shows the price, preparation, collection option, details link and Add button.',
            'The CBC card separates information about the test from the action to add it.').visual,
        ]},
      ]),
      chapter('product', 'Put the care journey into the prototype', [
        paragraph('Home lets a patient start an online visit, clinic visit, medicine order or lab booking. We gave Records its own place in the bottom navigation so returning patients could retrieve past information without starting another booking.'),
        {type: 'figure', visual: {
          src: 'assets/cases/connectaid/home-en.png', width: 440, height: 850, phone: true,
          alt: 'Early English-language Home screen with four care services, a language control and bottom navigation.',
          caption: 'The early Home prototype brought the care services together in one place.',
        }},
      ]),
      chapter('testing', 'Usability testing', [
        paragraph('I coordinated remote, moderated sessions with six people. They attempted 11 tasks in the Figma prototype, including setting up a profile, choosing a language, booking consultations and lab tests, finding prescriptions and exploring the SOS feature. We recorded nine findings and made six changes.'),
        figure('testing-findings-original.webp', 1440, 1480,
          'The team’s nine observations on birth-date entry, navigation, language, the side panel, lab tests, the cart, doctor search, prescriptions and booking history.',
          'The nine notes cover date of birth, missed navigation, language preference, repeated taps, lab listings, cart placement, specialty search, prescriptions and past bookings.'),
        heading('Finding a doctor by specialty'),
        observation('Participants typed the specialty they needed into search. Our booking flow expected them to browse doctor categories.',
          'We added specialty search alongside category browsing. Someone looking for a dermatologist could start with the word they already had in mind.'),
        heading('Entering a birth date'),
        dateEntry,
        heading('Finding lab tests and keeping your place'),
        observation('People reached Popular Tests but struggled to find the full list.',
          'We linked View all beside Popular Tests to the full listing and kept the main booking entry.'),
        observation('People overlooked the bottom navigation and missed routes into their records.',
          'We made the active tab more prominent so the current destination was easier to pick out.'),
        figure('testing-enhancements-original.webp', 2880, 1620,
          'Original and revised screens showing the active tab and the link from Popular Tests to the full list.',
          'A blue line now marks the active tab. Patients can reach the full lab list from Popular Tests or the original booking tile. The revised screens still need another usability test.'),
        heading('Reaching the cart and opening the side panel'),
        points([
          {title: 'Cart placement', body: 'Adding items sent people scrolling back for the cart. We repositioned the control so it was closer to the task.'},
          {title: 'Side-panel response', body: 'People clicked again while the side panel was loading. We reduced the content underneath the overlay in Figma.'},
        ]),
        paragraph('Participants preferred English during these sessions, and some struggled to retrieve prescription details or past lab bookings. A follow-up study would need to check those tasks and measure the effect of the six revisions.'),
      ]),
      chapter('flow', 'Final screens and flows', [
        paragraph('The final prototype connects three moments in the same care journey. A patient can review a consultation, find a lab test and return to a prescription when they need it again.'),
        heading('Review a consultation before paying'),
        paragraph('The clinic and video booking summaries put the doctor, appointment time, selected patient and cost together. A person booking for a family member can check who the visit is for before confirming.'),
        gallery([clinic(), video()]),
        heading('Find a lab test'),
        paragraph('From Lab Services, View all beside Popular Tests opens the full list. The patient can search by name, filter tests and scans, and compare preparation, collection options and price before adding a test.'),
        gallery([labServices(), labList()]),
        heading('Return to a prescription'),
        paragraph('From Home, the patient opens Records and chooses Prescriptions. Each entry identifies the patient, doctor and date so the right document can be opened at a follow-up.'),
        gallery([home(), records(), prescriptions()]),
      ]),
    ],
  };
}
