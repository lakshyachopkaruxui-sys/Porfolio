// Each opening points to the section containing the underlying project evidence.
export const SECONDARY_CASE_OPENINGS = {
  'pixel-mania': {
    intro: 'I made each square on my drawing board its own colour picker. One tap paints it blue. Getting to magenta takes four.',
    ownership: 'I drew the assets, built five scenes in Figma and used AI-assisted coding for the browser game. Exhibition visitors tried the board on an iPad and left written feedback.',
    action: 'Follow the design process',
    views: [
      {
        label: 'Drawing board',
        src: 'assets/project-covers/evidence/pixel-mania-editorial.webp',
        alt: 'The Pixel Mania drawing board on an iPad, with a pixel heart on the grid.',
        caption: 'The grid is the canvas. Each tap advances one square through the same five-colour sequence.',
        width: 1600, height: 838, fit: 'cover',
      },
      {
        label: 'First screen',
        src: 'assets/cases/pixel-mania/figma-exports/game-intro.webp',
        alt: 'Original Pixel Mania entry screen with the title, a name field and a start button.',
        caption: 'In my Figma prototype, players enter a name before learning how to paint their first square.',
        width: 1440, height: 1024,
      },
    ],
  },
  'workplace-mode': {
    intro: 'I interviewed drivers with my team, then built two desktop prototypes for changing music while following a route. Both still need driver testing.',
    ownership: 'I recruited drivers, conducted interviews and analysed responses with three teammates. We collected 34 survey responses and interviewed 13 drivers. The groups may overlap.',
    action: 'Follow the research and design',
    views: [
      {
        label: 'Dashboard prototype',
        src: 'assets/cases/workplace-mode/audio-refinement/playback-status.webp',
        alt: 'Desktop dashboard prototype showing route guidance and media controls together.',
        caption: 'The prototype keeps the route and the media controls on the same screen. The journey and playback are simulated.',
        width: 1506, height: 960,
      },
      {
        label: 'Research board',
        src: 'assets/cases/workplace-mode/evidence/affinity-map-preview.webp',
        fullSrc: 'assets/cases/workplace-mode/evidence/affinity-map-original.jpg',
        alt: 'Original team affinity map with driver research notes grouped into seven clusters.',
        caption: 'Our team grouped notes from the fieldwork on this board before choosing an interaction to explore.',
        width: 1600, height: 1841,
      },
    ],
  },
  'jan-aushadhi': {
    intro: 'I mapped medicine purchases with three teammates, then built a simulation showing when a pharmacy can confirm an order is ready.',
    ownership: 'I interviewed people at pharmacies and helped develop our health card and app concept. My later walkthrough uses fictional prescriptions and simulated stock.',
    action: 'Follow the fieldwork',
    views: [
      {
        label: 'Field visit',
        src: 'assets/cases/jan-aushadhi/fieldwork/interview-visit-preview.webp',
        fullSrc: 'assets/cases/jan-aushadhi/fieldwork/interview-visit.webp',
        alt: 'Lakshya with an older interview participant and two children during the pharmacy fieldwork.',
        caption: 'During fieldwork we asked how people found out whether their medicine was in stock.',
        width: 1800, height: 1350,
      },
      {
        label: 'Purchase map',
        src: 'assets/cases/jan-aushadhi/evidence/purchase-sequence.webp',
        alt: 'The team’s purchase map branches from a stockout to waiting, visiting another pharmacy or asking about an alternative.',
        caption: 'When a medicine was unavailable, a purchase could branch into waiting, looking elsewhere or asking about an alternative.',
        width: 1840, height: 1875,
      },
    ],
  },
  tear: {
    intro: 'I designed a two-handed pull to open a passage between worlds. One visitor needed a spoken cue, then repeated the gesture in later worlds.',
    ownership: 'I designed the gesture, environments and story for my Immersive Media Design final. I directed the subsequent AI-assisted build and checked the revised route on desktop.',
    action: 'Follow the design process',
    views: [
      {
        label: 'Opening a seam',
        src: 'assets/cases/tear/earlier-shadow-room-tear-preview.webp',
        fullSrc: 'assets/cases/tear/earlier-shadow-room-tear.png',
        alt: 'A lit room and a framed picture are visible through a jagged opening in a violet landscape.',
        caption: 'An early prototype lets a visitor glimpse the room before deciding whether to cross.',
        width: 1280, height: 720,
      },
      {
        label: 'Inside Ocean',
        src: 'assets/cases/tear/current-desktop-ocean.png',
        alt: 'A first-person desktop view of fish swimming above a sandy floor in Ocean.',
        caption: 'Once across, a desktop visitor can look around inside the world. This is Ocean.',
        width: 1280, height: 900,
      },
    ],
  },
  'dhan-drishti': {
    intro: 'I explored four ways to grow rice. In my aeroponic concept, one clogged nozzle could interrupt the supply of nutrient mist to the roots.',
    ownership: 'I independently reviewed the literature, mapped trends and wrote four future scenarios. I illustrated four speculative cultivation systems. Their cost and performance remain untested.',
    action: 'Follow the research process',
  },
};
