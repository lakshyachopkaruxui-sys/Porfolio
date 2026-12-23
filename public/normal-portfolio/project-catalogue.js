// Authored project catalogue. scripts/verify-studio.mjs checks it against the reader.
export const NORMAL_PROJECTS = [
  {
    "id": "jan-aushadhi",
    "title": "Jan Aushadhi",
    "status": "Service design · Research and concept exploration",
    "summary": "Would you travel 600 metres for one medicine or 1.2 kilometres for both? I designed a pickup comparison that shows what each trip would leave on the list.",
    "role": "Our team studied pharmacy visits. I proposed the app and dispensing kiosk, designed the card and built the prototype with AI assistance.",
    "available": true,
    "sections": []
  },
  {
    "id": "tear",
    "title": "TEAR",
    "status": "Immersive experience · Working prototype",
    "summary": "An interactive dream for desktop and VR. Visitors open a seam by hand and cross from an ordinary room into three imagined worlds.",
    "role": "I designed the two-hand gesture, environments and story. I directed the AI-assisted prototyping and selected the assets for the experience.",
    "available": true,
    "sections": [
      {
        "id": "premise",
        "title": "A doorway you choose to open",
        "body": [
          "Pinch a seam, pull reality apart and decide whether to cross. A familiar room leads through Ocean, Shadow and Forest before returning with an unanswered question."
        ]
      }
    ]
  },
  {
    "id": "dhan-drishti",
    "title": "Dhan Drishti",
    "status": "Speculative design · Rice farming",
    "summary": "A secondary-research study of future rice farming, explored through four scenarios and four cultivation concepts.",
    "role": "I completed this case study independently, from the secondary research to the four future scenarios and cultivation concepts.",
    "available": true,
    "sections": []
  }
];
export const NORMAL_PROJECT_CONTEXT = {
  "jan-aushadhi": {
    "type": "Academic service-design research and concept exploration",
    "team": "Team research at MIT Institute of Design",
    "timeline": "2025 team study, December 2026 app",
    "role": "Our team studied pharmacy visits. I proposed the app and dispensing kiosk, designed the card and built the prototype with AI assistance.",
    "methods": [
      "Contextual inquiry",
      "Stakeholder interviews and questionnaires",
      "Journey and ecosystem mapping",
      "Concept exploration",
      "Proposed service-flow mapping",
      "Android app prototyping"
    ],
    "question": "What makes buying affordable medicines difficult beyond their price?",
    "artifactCaption": "In this example, Park Lane has only the tablets. Market Road has both items.",
    "overviewSections": [
      {
        "id": "context",
        "title": "Medicine access beyond the price",
        "body": [
          "Our team traced how families obtained medicines. I proposed the patient app and dispensing kiosk and designed the bilingual card."
        ]
      },
      {
        "id": "direction",
        "title": "Three directions, one selected service concept",
        "body": [
          "The patient prototype shows partial pickup and permission for one view. The dispensing kiosk is in progress. RFID packaging remains a concept."
        ],
        "limitation": "The patient app is a prototype. A pharmacy pilot is the next step."
      }
    ]
  },
  "tear": {
    "type": "Immersive interaction and storytelling",
    "team": "Independent course project · Continued self-directed development",
    "role": "I designed the two-hand gesture, environments and story, selected the assets and directed AI-assisted implementation.",
    "methods": [
      "Immersive interaction design",
      "Environment and narrative direction",
      "AI-assisted prototyping",
      "Recorded participant session",
      "Informal headset feedback",
      "Desktop walkthrough"
    ],
    "question": "What if leaving a dream began with your hands?",
    "overviewSections": [
      {
        "id": "concept",
        "title": "Pull reality apart",
        "body": [
          "A dream journey opened by hand: curiosity becomes wonder, fear and uncertain relief."
        ]
      },
      {
        "id": "iteration",
        "title": "Designing for presence",
        "body": [
          "Feedback reshaped the forest floor, volcanic atmosphere and first-person dream narration."
        ],
        "limitation": "Informal feedback and prototype checks; latest Quest 3S validation remains pending."
      }
    ]
  },
  "dhan-drishti": {
    "type": "Academic design-futures study",
    "timeline": "3 weeks",
    "methods": [
      "Secondary research",
      "Weak-signal scanning",
      "STEEP",
      "PESTEL-based driver mapping",
      "Uncertainty exploration",
      "Futures cone",
      "Speculative design",
      "Scenario and journey construction",
      "Google NotebookLM"
    ],
    "artifactCaption": "Rice panicles in a paddy field. Photograph by Sandhiya Rangasami."
  }
};
export const NORMAL_PROJECT_CATEGORIES = {
  "jan-aushadhi": [
    "research",
    "interaction"
  ],
  "tear": [
    "interaction",
    "ar-vr"
  ],
  "dhan-drishti": [
    "research",
    "interaction"
  ]
};
export const NORMAL_PROJECT_ARTIFACTS = {
  "connectaid": {
    "src": "./assets/android-mockup/connectaid-home.webp",
    "width": 1600,
    "height": 838,
    "alt": "The ConnectAid home screen on a Google Pixel 8, with options to book care, order medicines and book lab tests.",
    "caption": "The home screen brings the four main care services together."
  },
  "giggles": {
    "src": "./assets/android-mockup/giggles-landscape.webp",
    "width": 1600,
    "height": 838,
    "alt": "Giggles board with four raised shape buttons, a phone, a die and four communication cards.",
    "caption": "The board pairs a phone question with physical shapes and communication cards."
  },
  "pixel-mania": {
    "src": "./assets/project-covers/evidence/pixel-mania-editorial.webp",
    "width": 1600,
    "height": 838,
    "alt": "A graphite iPad displays the Pixel Mania drawing board with a blue, pink and orange pixel heart.",
    "caption": "A heart drawn on the Pixel Mania board, where each tap changes a square’s colour."
  },
  "syringe": {
    "src": "./assets/project-covers/evidence/syringe-studio-v2-editorial.webp",
    "width": 1600,
    "height": 838,
    "alt": "A 3D view of the 20 cc syringe with four curved finger rests around the black plunger.",
    "caption": "Four curved finger rests form a collar where the plunger enters the barrel."
  },
  "workplace-mode": {
    "src": "./assets/project-covers/evidence/workplace-drive-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "From the back seat, the road ahead and the illuminated stereo are visible together.",
    "caption": "Road and stereo seen from the back seat. Context photograph by Eugene Krasnaok on Unsplash."
  },
  "jan-aushadhi": {
    "src": "./assets/cases/jan-aushadhi/patient-app/android/green-tile.webp",
    "width": 1280,
    "height": 670,
    "alt": "Two green phones showing the prescription on Home and a comparison of two Jan Aushadhi pharmacies.",
    "caption": "In this example, Park Lane has only the tablets. Market Road has both items."
  },
  "tear": {
    "src": "./assets/project-covers/evidence/tear-hands-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "Two hands pull apart a room like paper, revealing a sunlit forest.",
    "caption": "AI-generated concept cover illustrating the two-handed gesture in TEAR."
  },
  "dhan-drishti": {
    "src": "./assets/project-covers/evidence/dhan-drishti-paddy-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "Rice panicles bend above green leaves in a paddy field.",
    "caption": "Rice paddies closeup view by Sandhiya Rangasami. Cropped for this cover."
  }
};
export const PROJECT_COVERS = {
  "connectaid": {
    "src": "./assets/android-mockup/connectaid-home.webp",
    "width": 1600,
    "height": 838,
    "alt": "The ConnectAid home screen on a Google Pixel 8, with options to book care, order medicines and book lab tests.",
    "caption": "The home screen brings the four main care services together."
  },
  "giggles": {
    "src": "./assets/android-mockup/giggles-landscape.webp",
    "width": 1600,
    "height": 838,
    "alt": "Giggles board with four raised shape buttons, a phone, a die and four communication cards.",
    "caption": "The board pairs a phone question with physical shapes and communication cards."
  },
  "pixel-mania": {
    "src": "./assets/project-covers/evidence/pixel-mania-editorial.webp",
    "width": 1600,
    "height": 838,
    "alt": "A graphite iPad displays the Pixel Mania drawing board with a blue, pink and orange pixel heart.",
    "caption": "A heart drawn on the Pixel Mania board, where each tap changes a square’s colour."
  },
  "syringe": {
    "src": "./assets/project-covers/evidence/syringe-studio-v2-editorial.webp",
    "width": 1600,
    "height": 838,
    "alt": "A 3D view of the 20 cc syringe with four curved finger rests around the black plunger.",
    "caption": "Four curved finger rests form a collar where the plunger enters the barrel."
  },
  "workplace-mode": {
    "src": "./assets/project-covers/evidence/workplace-drive-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "From the back seat, the road ahead and the illuminated stereo are visible together.",
    "caption": "Road and stereo seen from the back seat. Context photograph by Eugene Krasnaok on Unsplash."
  },
  "jan-aushadhi": {
    "src": "./assets/cases/jan-aushadhi/patient-app/android/green-tile.webp",
    "width": 1280,
    "height": 670,
    "alt": "Two green phones showing the prescription on Home and a comparison of two Jan Aushadhi pharmacies.",
    "caption": "In this example, Park Lane has only the tablets. Market Road has both items."
  },
  "tear": {
    "src": "./assets/project-covers/evidence/tear-hands-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "Two hands pull apart a room like paper, revealing a sunlit forest.",
    "caption": "AI-generated concept cover illustrating the two-handed gesture in TEAR."
  },
  "dhan-drishti": {
    "src": "./assets/project-covers/evidence/dhan-drishti-paddy-editorial.webp",
    "width": 1280,
    "height": 670,
    "alt": "Rice panicles bend above green leaves in a paddy field.",
    "caption": "Rice paddies closeup view by Sandhiya Rangasami. Cropped for this cover."
  }
};
export const READER_URLS = {
  "pixel-mania": "./reader-data/pixel-mania.json?v=823d67e948e5",
  "syringe": "./reader-data/syringe.json?v=4545559112c1",
  "connectaid": "./reader-data/connectaid.json?v=c8bb0bd1c6a7",
  "giggles": "./reader-data/giggles.json?v=b770039535f6",
  "workplace-mode": "./reader-data/workplace-mode.json?v=413da5f8fc07",
  "jan-aushadhi": "./reader-data/jan-aushadhi.json?v=e9bd59458950",
  "tear": "./reader-data/tear.json?v=164ad2569e7a",
  "dhan-drishti": "./reader-data/dhan-drishti.json?v=bb185193e858"
};
