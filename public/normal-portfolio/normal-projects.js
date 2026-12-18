import {DHAN_PROJECT, DHAN_CONTEXT, DHAN_PROCESS, DHAN_STORY, DHAN_COVER} from './dhan-drishti-case.js';
import {TEAR_PROJECT, TEAR_CONTEXT, TEAR_PROCESS, TEAR_COVER, TEAR_STORY} from './tear-case.js?v=20261110-tear';
// Normal-only additions. Evidence and image provenance live in
// docs/project-covers-task-20261104.md and assets/project-covers/SOURCE.json.
// Keep the shared garden catalogue independent.
import {enrichJanResearchStory} from './project-research-evidence.js?v=20261109-evidence-pass';
import {enrichJanConceptStory} from './jan-concept-data.js?v=20261109-evidence-pass';
export const NORMAL_PROJECTS = [{
  id: 'jan-aushadhi',
  title: 'Jan Aushadhi',
  status: 'Service design · Research and concept exploration',
  summary: 'A team exploration of medicine access through a health card and app, a dispensing kiosk and RFID packaging.',
  role: 'I helped guide research and concept discussions in our four-person team. We carried out the fieldwork, synthesis and concept development together.',
  available: true,
  sections: [],
}];

export const NORMAL_PROJECT_CATEGORIES = {'jan-aushadhi': ['research', 'interaction']};

export const NORMAL_PROJECT_CONTEXT = {
  'jan-aushadhi': {
    type: 'Academic service-design research and concept exploration',
    team: 'Four-person academic team · MIT Institute of Design',
    timeline: '2025 team project · November 2026 interface explorations',
    role: NORMAL_PROJECTS[0].role,
    methods: ['Contextual inquiry', 'Stakeholder interviews and questionnaires', 'Journey and ecosystem mapping', 'Concept exploration', 'Proposed service-flow mapping', 'New AI-assisted interface walkthroughs'],
    question: 'What makes buying affordable medicines difficult beyond their price?',
    artifactCaption: 'AI-generated illustration of our proposed health card and a collection app with fictional prescription details.',
    overviewSections: [
      {id: 'context', title: 'Medicine access beyond the price', body: ['Our four-person team studied prescription information, medicine prices, stock uncertainty and repeated visits. We shared research and concept development; Lakshya helped guide the discussions.']},
      {id: 'direction', title: 'Three directions, one selected service concept', body: ['We developed a unified health card and app, a dispensing kiosk alternative, and RFID-enabled packaging. We developed the shared card and app further. New November 2026 interface walkthroughs explore collection and a separate kiosk-learning exercise.'], limitation: 'Service concept only; new walkthroughs use simulated data and have not been evaluated with participants. No live prescription, stock, payment or dispensing service is connected.'},
    ],
  },
};

export const NORMAL_PROJECT_PROCESS = {
  'jan-aushadhi': {
    steps: [
      ['Understand the purchase journey', 'Study the experience of patients, caregivers and the people supporting medicine access.'],
      ['Connect the service issues', 'Map prescription clarity, trust, stock uncertainty and the effort of returning for medicines.'],
      ['Explore and develop concepts', 'Generate fifteen ideas, develop three directions and take the unified health card and app further.'],
      ['Extend into interface walkthroughs', 'New November 2026 AI-assisted explorations make selected collection tasks and kiosk recovery reviewable.'],
      ['Evaluate with people', 'Review the service with pharmacy staff, then observe patients and caregivers. Participant evaluation is still ahead.', true],
    ],
    tools: [
      ['Research synthesis', 'We compared interviews, observations and questionnaire responses to find recurring problems in medicine purchases.'],
      ['Journey and ecosystem maps', 'Mapping connects the purchase experience to caregivers, pharmacy teams and stock availability.'],
      ['Concept-flow exploration', 'A proposed card, prescription, selection and payment journey gives the next design phase a starting point.'],
      ['HTML, CSS and JavaScript · November 2026', 'New AI-assisted interface explorations use fictional data and controlled service states. Software checks are separate from participant evaluation.'],
    ],
  },
};

export const NORMAL_PROJECT_STORIES = {
  'jan-aushadhi': {
    overviewTitle: 'The brief and our approach',
    intro: 'When is it worth making the trip? One caregiver contacted the pharmacy before travelling. Uncertain questionnaire counts prevent us from estimating how common this was. Our team proposed a health card and app. I built a walkthrough separating the customer’s request from the pharmacy’s confirmation. The walkthrough uses fictional prescriptions and stock. A field pilot would need to measure staff workload, waiting time and cost.',
    readingTime: 11,
    prototype: {url: './design/jan-kiosk-lab-20261108/card-app.html', label: 'Try the card/app walkthrough'},
    sections: [
      {
        id: 'context', title: 'User research',
        body: [
          'We visited Jan Aushadhi pharmacies and used observation, interviews and questionnaires to study medicine purchases. We included patients, caregivers and pharmacy teams, with questionnaires for users, non-users, pharmacy operators and doctors.',
          'Our research brought together confusion about prescription names, uncertain stock, repeat visits and trust in the service. These findings describe the purchase experience; they do not measure the effect of a new kiosk.',
        ],
        points: [
          {title: 'Prescription confusion → a clear review', body: 'Keep prescription, medicine and permitted quantity together so someone can check what they are collecting. Unclear information still needs pharmacy help.'},
          {title: 'Stock uncertainty → verified availability', body: 'Show a reliable stock result before payment and explain unavailable items. Checking before travel still needs a channel beyond the on-site kiosk.'},
          {title: 'Help already matters → retain a handoff', body: 'Keep staff help visible when someone cannot identify a medicine, sign in or complete collection. An unattended machine cannot replace that support.'},
        ],
      },
      {
        id: 'direction', title: 'Service concepts',
        body: [
          'We explored fifteen early ideas and developed three concept directions. Our team selected the health card and app. Kiosk dispensing and RFID packaging remained alternatives.',
          'The later kiosk interface exercise was chosen to broaden my experience with an unfamiliar interface type, not because research had proved it better than the card/app concept.',
        ],
        limitation: 'The concepts use illustrations and simulated interface tasks. Field evaluation with patients and pharmacy staff is still ahead.',
      },
      {
        id: 'proposed-journey', title: 'Kiosk learning exploration',
        body: ['I chose a separate kiosk interface exercise because I had less experience designing for that format and wanted to broaden my design perspective. My AI-assisted prototype simulates choosing prescription items, checking stock, paying and collecting an order or asking for help. It is separate from our original team’s selected card/app concept.'],
        flow: {
          label: 'New interface simulation · November 2026',
          steps: [
            {title: 'Use the prepared account', body: 'The lab models card/PIN entry with a demo action. It never asks for a real card or PIN. Someone without access can request staff help.'},
            {title: 'Review the prepared items', body: 'Choose fictional items within fixed limits and check the simulated stock result before payment.'},
            {title: 'Review and simulate payment', body: 'Edit quantities without losing the selection. Pending or unknown payment keeps the same reference while the result is checked.'},
            {title: 'Collect or get help', body: 'A confirmed result can lead to collection. Missing stock, uncertain payment or failed collection has a staff-supported route; no machine actually dispenses anything.'},
          ],
        },
        limitation: 'Identity, prescriptions, items, stock, payment and collection are simulated. No real financial transaction, medical recommendation, wallet service or dispensing is connected.',
      },
      {
        id: 'next', title: 'What needs a field pilot',
        body: ['We developed the health-card and app concept from our fieldwork. My later walkthrough tests the logic of a collection request using fictional data. A field pilot would start with pharmacy staff, then patients and caregivers. We have yet to measure changes in cost or waiting time.'],
        points: [
          {title: 'Review the concepts with pharmacy staff', body: 'Compare the card/app, kiosk and package-identity roles. Check stock ownership, staff handoffs, permitted collection and the reliability of each information source.'},
          {title: 'Evaluate the selected journey', body: 'Observe patients and caregivers using the prepared card/app collection task. Keep concept comprehension, interface usability and the separate kiosk learning tasks distinct.'},
          {title: 'Operational evaluation', body: 'A later pilot would need to examine stock accuracy, fulfilment, staff workload, purchase time and actual spending against a baseline.'},
          {title: 'What I learned', body: 'A cheaper medicine is only useful if someone can understand the options, find it in stock and get help when needed. Those service gaps need attention alongside the kiosk screen.'},
        ],
      },
    ],
  },
};

NORMAL_PROJECT_STORIES['jan-aushadhi'] = enrichJanResearchStory(NORMAL_PROJECT_STORIES['jan-aushadhi']);
NORMAL_PROJECT_STORIES['jan-aushadhi'] = enrichJanConceptStory(NORMAL_PROJECT_STORIES['jan-aushadhi']);

// Owner-approved consistent-hierarchy thumbnails selected on 16 November 2026.
// Originals and deterministic derivative hashes live beside the cover files.
export const PROJECT_COVERS = {
  connectaid: {src: './assets/android-mockup/connectaid-home.webp', width: 1600, height: 838, alt: 'The ConnectAid home screen on a Google Pixel 8, with options to book care, order medicines and book lab tests.', caption: 'The home screen brings the four main care services together.'},
  giggles: {"src": "./assets/android-mockup/giggles-landscape.webp", "width": 1600, "height": 838, "alt": "Giggles board with four raised shape buttons, a phone, a die and four communication cards.", "caption": "The board pairs a phone question with physical shapes and communication cards."},
  'pixel-mania': {"src": "./assets/project-covers/evidence/pixel-mania-editorial.webp", "width": 1600, "height": 838, "alt": "A graphite iPad displays the Pixel Mania drawing board with a blue, pink and orange pixel heart.", "caption": "A heart drawn on the Pixel Mania board, where each tap changes a square’s colour."},
  syringe: {"src": "./assets/project-covers/evidence/syringe-studio-v2-editorial.webp", "width": 1600, "height": 838, "alt": "A 3D view of the 20 cc syringe with four curved finger rests around the black plunger.", "caption": "Four curved finger rests form a collar where the plunger enters the barrel."},
  'workplace-mode': {"src": "./assets/project-covers/evidence/workplace-drive-editorial.webp", "width": 1280, "height": 670, "alt": "From the back seat, the road ahead and the illuminated stereo are visible together.", "caption": "Road and stereo seen from the back seat. Context photograph by Eugene Krasnaok on Unsplash."},
  'jan-aushadhi': {"src": "./assets/project-covers/evidence/jan-aushadhi-work.webp", "width": 1280, "height": 670, "alt": "Outdoor field-visit photograph of the Jan Aushadhi researcher and participants.", "caption": "A photograph from our field research on access to medicines."},
};

// Listing and case-opening covers share the approved composition; the original
// research, interface, build and test artifacts remain in the case-study body.
export const NORMAL_PROJECT_ARTIFACTS = {
  connectaid: PROJECT_COVERS.connectaid,
  giggles: PROJECT_COVERS.giggles,
  'pixel-mania': PROJECT_COVERS['pixel-mania'],
  syringe: PROJECT_COVERS.syringe,
  'workplace-mode': PROJECT_COVERS['workplace-mode'],
  'jan-aushadhi': PROJECT_COVERS['jan-aushadhi'],
};

NORMAL_PROJECTS.push(TEAR_PROJECT);
NORMAL_PROJECT_CATEGORIES.tear = ['interaction', 'ar-vr'];
NORMAL_PROJECT_CONTEXT.tear = TEAR_CONTEXT;
NORMAL_PROJECT_PROCESS.tear = TEAR_PROCESS;
NORMAL_PROJECT_STORIES.tear = TEAR_STORY;
PROJECT_COVERS.tear = TEAR_COVER;
NORMAL_PROJECT_ARTIFACTS.tear = TEAR_COVER;

NORMAL_PROJECTS.push(DHAN_PROJECT);
NORMAL_PROJECT_CATEGORIES['dhan-drishti'] = ['research', 'interaction'];
NORMAL_PROJECT_CONTEXT['dhan-drishti'] = DHAN_CONTEXT;
NORMAL_PROJECT_PROCESS['dhan-drishti'] = DHAN_PROCESS;
NORMAL_PROJECT_STORIES['dhan-drishti'] = DHAN_STORY;
PROJECT_COVERS['dhan-drishti'] = DHAN_COVER;
NORMAL_PROJECT_ARTIFACTS['dhan-drishti'] = DHAN_COVER;
