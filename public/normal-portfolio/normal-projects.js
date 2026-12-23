import {DHAN_PROJECT, DHAN_CONTEXT, DHAN_PROCESS, DHAN_STORY, DHAN_COVER} from './dhan-drishti-case.js';
import {TEAR_PROJECT, TEAR_CONTEXT, TEAR_PROCESS, TEAR_COVER, TEAR_STORY} from './tear-case.js?v=20261110-tear';
// Normal-only additions. Evidence and image provenance live in
// docs/project-covers-task-20261104.md and assets/project-covers/SOURCE.json.
// Keep the shared garden catalogue independent.
export const NORMAL_PROJECTS = [{
  id: 'jan-aushadhi',
  title: 'Jan Aushadhi',
  status: 'Service design · Research and concept exploration',
  summary: 'A team exploration of medicine access through a health card and app, a dispensing kiosk and RFID packaging.',
  role: 'Our team studied pharmacy visits. I proposed the app and dispensing kiosk, designed the card and built the prototype with AI assistance.',
  available: true,
  sections: [],
}];

export const NORMAL_PROJECT_CATEGORIES = {'jan-aushadhi': ['research', 'interaction']};

// Keep this alternate entry in sync with the same case study as the reader.
import { NORMAL_PROJECT_CONTEXT as catalogue } from './project-catalogue.js?v=0d93db3cd989';
import jan from './reader-data/jan-aushadhi.json?v=e9bd59458950' with {type:'json'};
export const NORMAL_PROJECT_CONTEXT = {'jan-aushadhi':catalogue['jan-aushadhi']};
export const NORMAL_PROJECT_PROCESS = {'jan-aushadhi':jan.process};
export const NORMAL_PROJECT_STORIES = {'jan-aushadhi':jan.story};

// Owner-approved consistent-hierarchy thumbnails selected on 16 November 2026.
// Originals and deterministic derivative hashes live beside the cover files.
export const PROJECT_COVERS = {
  connectaid: {src: './assets/android-mockup/connectaid-home.webp', width: 1600, height: 838, alt: 'The ConnectAid home screen on a Google Pixel 8, with options to book care, order medicines and book lab tests.', caption: 'The home screen brings the four main care services together.'},
  giggles: {"src": "./assets/android-mockup/giggles-landscape.webp", "width": 1600, "height": 838, "alt": "Giggles board with four raised shape buttons, a phone, a die and four communication cards.", "caption": "The board pairs a phone question with physical shapes and communication cards."},
  'pixel-mania': {"src": "./assets/project-covers/evidence/pixel-mania-editorial.webp", "width": 1600, "height": 838, "alt": "A graphite iPad displays the Pixel Mania drawing board with a blue, pink and orange pixel heart.", "caption": "A heart drawn on the Pixel Mania board, where each tap changes a square’s colour."},
  syringe: {"src": "./assets/project-covers/evidence/syringe-studio-v2-editorial.webp", "width": 1600, "height": 838, "alt": "A 3D view of the 20 cc syringe with four curved finger rests around the black plunger.", "caption": "Four curved finger rests form a collar where the plunger enters the barrel."},
  'workplace-mode': {"src": "./assets/project-covers/evidence/workplace-drive-editorial.webp", "width": 1280, "height": 670, "alt": "From the back seat, the road ahead and the illuminated stereo are visible together.", "caption": "Road and stereo seen from the back seat. Context photograph by Eugene Krasnaok on Unsplash."},
  'jan-aushadhi': {"src": "./assets/cases/jan-aushadhi/patient-app/android/green-tile.webp", "width": 1280, "height": 670, "alt": "Two green phones showing the prescription on Home and a comparison of two Jan Aushadhi pharmacies.", "caption": "In this example, Park Lane has only the tablets. Market Road has both items."},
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
