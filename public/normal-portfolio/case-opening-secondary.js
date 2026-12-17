// Each opening points to the section containing the underlying project evidence.
export const SECONDARY_CASE_OPENINGS = {
  'pixel-mania': {
    intro: 'One square, five colours. At our exhibition, visitors used the same drawing board to write names and invent patterns. One visitor also found it time-consuming.',
    ownership: 'I designed the visual system, assets and Figma prototype, then used AI-assisted coding to build the browser version.',
    target: 'exhibition',
    action: 'See what visitors made',
    views: [
      {
        label: 'Visitor artwork',
        src: 'assets/cases/pixel-mania/evidence/visitor-artwork.webp',
        alt: 'An exhibition visitor spelled Payal across the grid in blue and magenta squares.',
        caption: 'A visitor chose to write a name. The game supplied the colour rule and left the drawing up to them.',
        width: 1280, height: 959,
      },
      {
        label: 'Exhibition',
        src: 'assets/cases/pixel-mania/evidence/exhibition-drawing.webp',
        alt: 'Two visitors look at the exhibition iPad as one draws a symmetrical pattern.',
        caption: 'Another visitor used exactly the same rule to build a symmetrical pattern on the iPad.',
        width: 720, height: 1280,
      },
    ],
  },
  'workplace-mode': {
    intro: 'A driver kept checking the screen when a song change lagged. Could showing that the button press went through help, even before the next track starts?',
    ownership: 'I worked on the driver study with three co-authors, then built two ways to show the delay. Both still need testing with drivers.',
    target: 'states',
    action: 'Compare the playback feedback',
    views: [
      {
        label: 'Status message',
        src: 'assets/cases/workplace-mode/audio-refinement/playback-status.webp',
        alt: 'The prototype keeps route guidance visible while a status message reports that the track change is still pending.',
        caption: 'After pressing Next, the map stays on screen and City morning remains the last confirmed track.',
        width: 1506, height: 960,
      },
      {
        label: 'Action receipt',
        src: 'assets/cases/workplace-mode/audio-refinement/playback-receipt.webp',
        alt: 'The same prototype with a receipt beneath the media controls showing that Open coast was requested and playback is still unconfirmed.',
        caption: 'Same delay, same route. The receipt separates what the driver asked for from what the player has confirmed.',
        width: 1506, height: 1035,
      },
    ],
  },
  'jan-aushadhi': {
    intro: 'One caregiver contacted the pharmacy before travelling. That detail shaped a service concept for checking medicine availability before leaving home.',
    ownership: 'I shared fieldwork and concept development with three teammates in 2025. In 2026 I explored the proposed collection journey in a separate walkthrough.',
    target: 'direction',
    action: 'See why we chose the card and app',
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
        caption: 'Our original purchase map shows what a stockout could mean for the next step. Project report, page 16.',
        width: 1840, height: 1875,
      },
    ],
  },
  tear: {
    intro: 'Pinch with both hands and pull to open a seam between worlds. In the original session, one visitor needed help to start, then repeated the gesture in the next worlds.',
    ownership: 'I designed the gesture, environments and narrative. I directed the later AI-assisted implementation and reviewed each iteration.',
    target: 'doorway',
    action: 'Explore the two-hand gesture',
    views: [
      {
        label: 'Open seam',
        src: 'assets/cases/tear/earlier-shadow-room-tear-preview.webp',
        fullSrc: 'assets/cases/tear/earlier-shadow-room-tear.png',
        alt: 'An opening in the shadow world reveals the room beyond it in an early TEAR prototype.',
        caption: 'Early prototype. Opening the seam gives the visitor a glimpse of the next world before they cross.',
        width: 1919, height: 1079,
      },
      {
        label: 'Return to the room',
        src: 'assets/cases/tear/final-room-20261110.png',
        alt: 'In the final room, a seam is visible between the desk and the sofa.',
        caption: 'The last scene returns to the room. A seam remains between the desk and sofa.',
        width: 1280, height: 720,
      },
    ],
  },
  'dhan-drishti': {
    intro: 'If rice could grow with its roots in mist, who would keep the pump running? I used that question to explore how new growing systems could change a farmer’s work.',
    ownership: 'I carried out the secondary research, wrote four future scenarios and developed four speculative cultivation concepts.',
    target: 'system',
    action: 'Inspect the roots-in-mist concept',
  },
};
