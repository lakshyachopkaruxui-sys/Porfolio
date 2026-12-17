// Each opening points to the section containing the underlying project evidence.
export const SECONDARY_CASE_OPENINGS = {
  'pixel-mania': {
    intro: 'Pixel Mania is a drawing game for anyone who wants to make something with pixels. Players tap squares on a blank board to change their colour. They choose what to draw and when it is finished.',
    ownership: 'I designed the game, drew its assets and built the five-scene prototype in Figma. I then used AI-assisted coding to bring the drawing board to the browser.',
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
    intro: 'Workplace Mode explores how private and commercial drivers in India use the dashboard. The desktop prototype lets someone change the music while keeping the route in view.',
    ownership: 'I co-authored the driver study with three teammates, recruited drivers, conducted interviews and analysed the responses. I later designed and built the playback prototype.',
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
    intro: 'Jan Aushadhi pharmacies sell lower-cost generic medicines in India. We studied how patients and caregivers find the medicines on a prescription and plan a visit to collect them.',
    ownership: 'I interviewed people and mapped the purchase journey with three teammates. We developed a health-card concept together. I later built a walkthrough of the collection steps.',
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
    intro: 'TEAR is an interactive dream for desktop and VR. Visitors pull open a seam in an ordinary room and cross into Ocean, Shadow and Forest.',
    ownership: 'I designed the two-hand gesture, the worlds and the story for my Immersive Media Design final. I continued the project independently, directing the AI-assisted build and reviewing each revision.',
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
    intro: 'Dhan Drishti is a design-futures study of rice farming. I explored how changes in water supply, labour and growing technology might affect the work farmers do and the choices they keep.',
    ownership: 'I carried out the study independently, from reviewing the literature and mapping trends to writing four scenarios and illustrating four possible ways to grow rice.',
    action: 'Follow the research process',
  },
};
