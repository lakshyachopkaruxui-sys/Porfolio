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
  ...(file.startsWith('later-') ? { previewSrc: `assets/cases/connectaid/evidence/${file.replace('.svg', '.preview.webp')}` } : {}),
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
  'Home · Updated product screen');
const records = () => screen('review-records.svg',
  'Health Records with categories for prescriptions, medications, test reports and consultation notes, plus Upload Health Records.',
  'Health Records · Updated product screen');
const prescriptions = () => screen('review-prescriptions.webp',
  'Prescriptions listing with the patient, prescribing doctor, date and View Prescription action for each entry.',
  'Prescriptions · Updated product screen');
const clinic = () => screen('review-clinic-summary.webp',
  'In-clinic consultation review with doctor information, appointment details, patient cards and total cost.',
  'Clinic review · Updated product screen');
const video = () => screen('review-video-summary.webp',
  'Video-consultation review showing the doctor, appointment time, patient choices and a separate fee breakdown.',
  'Video consultation · Updated product screen');
const labServices = () => screen('review-lab-services.webp',
  'Lab services with booking, packages, reports and nearby-lab entries, plus Popular Tests and its View all link.',
  'Lab services · Updated product screen');
const labList = () => screen('review-lab-test-list.webp',
  'Lab-test listing with search, All/Lab Tests/Scans filters, prices, preparation, collection options and Add actions.',
  'Tests and scans · Updated product screen');

/** Preserve the approved case's complete arc while keeping its artifacts next to the decisions. */
export function enrichConnectAidStory(story) {
  return {
    ...story,
    intro: 'ConnectAid is a mobile healthcare app prototype that brings everyday care into one place. Patients can find a doctor by specialty, book an in-person or online consultation, order medicines, book lab tests and return to their health records for follow-up care.',
    outcome: {
      title: 'What testing changed',
      text: 'People typed a specialty into search when we expected them to browse doctor categories. We added specialty search while keeping the browse route. It was one of six changes we made after testing the prototype.',
      target: 'testing',
    },
    prototype: {
      url: 'https://www.figma.com/proto/BgAbbRNA9ygj3pcpBTMFgC/Connect-Aid-full-file?node-id=3331-38500&starting-point-node-id=3331%3A38487&scaling=scale-down&page-id=604%3A15',
      label: 'Open Figma prototype',
    },
    readingTime: 7,
    sections: [
      chapter('challenge', 'The problem with stopping at booking', [
        paragraph('An appointment can be just the first step. A doctor might request a lab test and need the report at a follow-up. We asked how someone arranging care for themselves or a family member could move between those steps and still find the information from their last visit.'),
        paragraph('During this eight-week project, I co-designed the app, built our shared Figma design system and coordinated remote usability testing. Research synthesis, sketching and decisions about the prototype were team efforts.'),
      ]),
      chapter('research', 'How people chose care', [
        paragraph('We collected 189 survey responses, documented five interviews and reviewed Tata 1mg, DocOn, Practo and Apollo. The survey showed how common a concern was. The interviews helped us understand the decisions behind it.'),
        points([
          {title: 'Some problems still needed an in-person visit', body: '121 of 189 respondents worried about problems that could not be resolved virtually. We gave clinic appointments and lab tests a place on Home alongside online consultations.'},
          {title: 'Knowing the doctor mattered', body: '59 respondents reported concern about unfamiliar doctors. Interviewees described relying on doctors they knew and on referrals. We showed specialty, experience and patient feedback before the booking decision.'},
        ]),
        figure('survey-aggregate.webp', 4239, 3483,
          'Team survey charts covering previous telemedicine use, healthcare frustrations and concerns about online care.',
          'The survey allowed multiple selections. Of 189 respondents, 114 were aged 21–30 and none were over 60. Independent use by older adults remained a question for further research.'),
      ]),
      chapter('synthesis', 'Map the visit through to follow-up', [
        paragraph('We grouped the research notes and mapped a patient creating a profile, booking a consultation, seeing a doctor, arranging a test and returning with the result. Mapping the last step changed what we put in the main navigation. A report needed a predictable home even after its booking was over.'),
        figure('journey-map-original.webp', 1440, 1138,
          'Team journey map from profile creation through a consultation, a lab test and a follow-up visit.',
          'The team’s proposed care journey. The fifth step shows why retrieving an earlier report mattered.'),
        {type: 'supporting-artifacts', title: 'See the research behind the journey map', blocks: [
          figure('affinity-map-original.webp', 3894, 4875, 'Team notes grouped around doctor information, appointments, reports and follow-up care.', 'The team grouped the interview notes and early ideas into twelve topics.'),
          figure('competitive-analysis-original.webp', 8192, 3382, 'Comparison of Tata 1mg, DocOn, Practo and Apollo.', 'DocOn’s profiles showed experience, education and specialty. That gave us an example to consider alongside interviewees’ concerns about unfamiliar doctors.'),
        ]},
      ]),
      chapter('direction', 'Choose what to prototype', [
        paragraph('In our five-day design sprint, we voted on questions and compared ideas by impact and effort. We focused on finding a doctor, reviewing a booking, arranging a test and retrieving records. Smart-device integration stayed outside the prototype.'),
        figure('sprint-impact-original.webp', 1593, 1197,
          'Impact and effort matrix comparing appointment scheduling, records, language support and smart-device integration.',
          'The team judged appointment scheduling easier to explore, while records and language support would need work across several screens.'),
      ]),
      chapter('alternatives', 'Sketch the routes before building screens', [
        paragraph('We sketched several ways to enter a service from Home. In critique, a teammate raised a practical question about language choice. How would someone change it after setup? We kept the language control on Home so it remained available on a return visit.'),
        figure('sketch-crazy8s-cropped.webp', 1246, 560,
          'Early Home, language, consultation and lab sketches with coloured team voting dots.',
          'The team compared these quick sketches before connecting the selected ideas into task flows.', {compact: true}),
        paragraph('For the lab route, the storyboard linked finding a test, comparing labs, choosing booking details and returning to a saved booking. That sequence gave the team a concrete journey to prototype.'),
        figure('sketch-storyboards-original.webp', 1848, 2432,
          'Original hand-drawn storyboards for Home, language, profiles, lab tests, medicines and appointments.',
          'The lab storyboard follows a test from search through confirmation and the saved booking.'),
      ]),
      chapter('system', 'Build a shared visual language', [
        paragraph('I built the Figma foundations the five of us could reuse across services. Work Sans styles established a shared text hierarchy. Button variants defined how primary and secondary actions looked when available, focused or inactive.'),
        systemFigure('button-states-source.webp', 920, 500,
          'Original Figma primary button in regular, hover, focus and inactive states.',
          'A detail from my component library. The same action states could be reused on a booking screen or a lab-test card.'),
      ]),
      chapter('product', 'Put the care journey into the prototype', [
        paragraph('Home lets a patient start an online visit, clinic visit, medicine order or lab booking. We gave Records its own place in the bottom navigation so returning patients could retrieve past information without starting another booking.'),
        gallery([home(), records()]),
      ]),
      chapter('testing', 'What people tried and what we changed', [
        paragraph('I coordinated remote, moderated testing. Six people attempted 11 tasks covering setup, consultations, medicines, lab tests and records, among other flows. The team documented nine findings and made six changes.'),
        heading('Finding a doctor'),
        observation('People typed a specialty into search. Our booking flow expected them to browse doctor categories.',
          'We added search by specialty and kept category browsing. A patient looking for a dermatologist could now start with the word they already had in mind.'),
        figure('testing-input-search-original.webp', 2880, 1620,
          'Original before-and-after board showing the change from calendar to date selectors and the added doctor-specialty search.',
          'The team’s before-and-after screens show specialty search and a second revision for entering a date of birth.'),
        heading('Finding a lab test'),
        observation('People reached Popular Tests but struggled to find the full list.',
          'We linked View all beside Popular Tests to the complete test list. The original booking entry remained available.'),
        figure('testing-enhancements-original.webp', 2880, 1620,
          'Original refinement board showing the added lab-list entry and a stronger active indicator in the bottom navigation.',
          'Two changes to navigation. The lab list gained an entry where people looked for it, and the active bottom tab became more visible.'),
        paragraph('The other revisions addressed birth-date entry, the bottom navigation, a cart control that required repeated scrolling and a slow Figma side panel that prompted repeated clicks. Participants also missed prescription details and lab-booking history. We still needed to check whether they could retrieve those records after the changes.'),
      ]),
      chapter('flow', 'Walk through the revised screens', [
        heading('Book a visit'),
        paragraph('Before paying, the patient can review the doctor, appointment time, person being booked and total fee. The online and clinic versions share this structure.'),
        gallery([clinic(), video()]),
        heading('Find a test or return to a record'),
        paragraph('From Lab Services, View all opens the searchable list of tests and scans. After a visit, a patient can open Records and choose Prescriptions. Each entry identifies the patient, doctor and date so they can choose the right document.'),
        gallery([labServices(), labList(), prescriptions()]),
      ]),
      chapter('later', 'A later review of contrast and booking', [
        paragraph('In October 2026 we revisited the original screens. White button text on cyan measured 2.88:1. The darker action blue in the revised screens measured 7.63:1 with white text. Those figures apply to this colour pair.'),
        gallery([
          screen('consult.webp', 'Original consultation review using the brighter cyan actions.', 'Original clinic booking review'),
          clinic(),
        ]),
        paragraph('The review also identified two questions before paying. Is the booking for me or a family member? Have I chosen a payment method? We proposed one patient selector and a payment action that becomes available after method selection. Both are proposals awaiting testing.'),
        {type: 'supporting-artifacts', title: 'See the proposed booking changes', blocks: [
          figure('later-patient-proposal.svg', 1200, 585, 'A single patient selector with options for the account holder or a family member.', 'One selected person per booking.'),
          figure('later-payment-proposal.svg', 1200, 1030, 'Confirmation is unavailable until the patient chooses a payment method.', 'The payment proposal shows when confirmation becomes available.'),
        ]},
      ]),
      chapter('reflection', 'What the next test should answer', [
        paragraph('The clearest lesson for me was watching someone type a specialty. We had designed a logical category list, but the person already had a search term. Keeping both routes respected that difference.'),
        paragraph('Six changes are documented. We have yet to run a comparable retest, so we cannot say how much easier the tasks became. I would ask new participants to find a specialist, book a lab test and retrieve a prescription, then compare completion and assistance against the earlier design. I would include older adults and people who prefer languages other than English, two groups the first study did not establish coverage for.'),
      ]),
    ],
  };
}
