// Each exhibit comes from the project's source material or its running prototype.
export const SECONDARY_CASE_DECISIONS = {
  'pixel-mania': {
    title: 'One square does the drawing and the colour picking',
    enter: 'Trace the drawing interaction',
    exhibits: [
      {
        label: 'The paper sketch',
        src: 'assets/cases/pixel-mania/figma-exports/sketch-board.webp',
        alt: 'Pencil sketch of a rectangular drawing grid with controls arranged around its edges.',
        width: 1280, height: 807,
        caption: 'My sketch put the board in the centre and the controls at the edges. The next question was how a square should take colour.',
      },
      {
        label: 'The working board',
        src: 'assets/cases/pixel-mania/evidence/board-demo-poster.webp',
        alt: 'A heart painted on the working board. The guide above it shows how many clicks produce each colour.',
        width: 1440, height: 1024,
        caption: 'I made each square cycle through five colours. A player could start drawing immediately, although reaching magenta took four taps on every new square.',
      },
    ],
    conclusion: {
      label: 'What the exhibition left open',
      text: 'One visitor found the experience time-consuming. A matched drawing task could separate the effort of repeated taps from the wait before the board opens.',
    },
    target: 'iteration', action: 'Inspect the painting alternatives',
  },
  'workplace-mode': {
    title: 'Check what is playing before sending Next again',
    enter: 'Trace a lost track change',
    exhibits: [
      {
        label: 'The response is lost',
        src: 'assets/cases/workplace-mode/audio-refinement/unconfirmed-track-detail.webp',
        fullSrc: 'assets/cases/workplace-mode/audio-refinement/unconfirmed-track.webp',
        alt: 'Playback receipt for Open coast says the result is unknown. A Check playback state button appears.',
        width: 736, height: 428,
        caption: 'In my prototype, Next requests Open coast. When its reply is lost, the display keeps City morning as the last confirmed track.',
      },
      {
        label: 'The player answers',
        src: 'assets/cases/workplace-mode/audio-refinement/verified-track-detail.webp',
        fullSrc: 'assets/cases/workplace-mode/audio-refinement/verified-track.webp',
        alt: 'A refreshed receipt confirms that Open coast is playing and says the command was not repeated.',
        width: 736, height: 270,
        caption: 'Check playback state asks the simulated player what is playing. Its reply confirms Open coast without sending another command that might skip a second song.',
      },
    ],
    conclusion: {
      label: 'Next driver check',
      text: 'Can a driver tell what happened and choose a way to recover? These screens show the modelled behaviour. Driver comprehension and distraction still need evaluation.',
    },
    target: 'constraints', action: 'Inspect failure and recovery',
  },
  'jan-aushadhi': {
    title: 'Who can promise a medicine is ready?',
    enter: 'Follow a collection request',
    exhibits: [
      {
        label: 'The patient asks',
        src: 'assets/cases/jan-aushadhi/evidence/collection-request-detail.webp',
        fullSrc: 'assets/cases/jan-aushadhi/concepts-20261108/kendra-storyboard-source.png',
        alt: 'Original storyboard panels show an order placed by phone and the pharmacy operator receiving the request.',
        width: 844, height: 490,
        caption: 'One caregiver already contacted the pharmacy before travelling. Our team’s proposed app gives that question a route to the Kendra operator. Report storyboard, page 62.',
      },
      {
        label: 'The pharmacy confirms',
        src: 'assets/cases/jan-aushadhi/evidence/stock-confirmation-detail.webp',
        fullSrc: 'assets/cases/jan-aushadhi/concepts-20261108/kendra-storyboard-source.png',
        alt: 'The operator checks the medicine and then issues a ready-for-pickup message in the same storyboard.',
        width: 844, height: 443,
        caption: 'In the next panels, the operator checks the stock and prepares the order before sending the pickup message. The customer-facing answer depends on that work.',
      },
    ],
    conclusion: {
      label: 'Service dependency',
      text: 'The storyboard is a proposal. A field pilot would need to establish who keeps availability current, and what a caregiver hears when the operator cannot confirm stock.',
    },
    target: 'selected-service', action: 'Inspect the card and app workflow',
  },
  tear: {
    title: 'Give Shadow a landscape of its own',
    enter: 'Compare the two Shadow worlds',
    exhibits: [
      {
        label: 'The course concept',
        src: 'assets/cases/tear/submission-shadow.png',
        alt: 'Early course concept of a violet low-poly landscape with angular forms and floating platforms.',
        width: 2048, height: 689,
        caption: 'This early concept survives in my course documentation. As I reviewed the journey, Shadow needed a stronger identity of its own beside Forest.',
      },
      {
        label: 'The revised world',
        src: 'assets/cases/tear/final-shadow-20261110.png',
        alt: 'Desktop prototype view of Shadow with a red sky, volcanic peaks and lava cutting across the terrain.',
        width: 1280, height: 720,
        caption: 'I directed the volcanic revision, refining the mountain silhouette and asking that lava follow the terrain. This is the resulting desktop prototype.',
      },
    ],
    conclusion: {
      label: 'What remains to test',
      text: 'A new headset session could test whether visitors can distinguish Shadow from Forest and describe how each feels. These captures document the visual change.',
    },
    target: 'shadow', action: 'Read the Shadow iteration',
  },
  'dhan-drishti': {
    title: 'What a failed pump would mean for a rice farmer',
    enter: 'Trace the pump failure',
    exhibits: [
      {
        label: 'The proposed root chamber',
        src: 'assets/cases/dhan-drishti/visuals/roots-in-mist.webp',
        alt: 'Concept visualisation of a rice plant with exposed roots suspended inside a mist-filled chamber.',
        width: 1408, height: 768,
        caption: 'I explored suspending roots in a chamber supplied by a pump and nozzles. In that scenario, an interruption cuts the roots off from their nutrient supply.',
      },
      {
        label: 'A fault on the farm',
        src: 'assets/cases/dhan-drishti/visuals/night-alert-study-detail.webp',
        fullSrc: 'assets/cases/dhan-drishti/assets/speculative-journey.png',
        alt: 'Two panels from the speculative farmer journey show a pump warning at night and a technician making a repair.',
        width: 662, height: 443,
        caption: 'In my imagined season, a night alert leads to local repair. Drawing that sequence made time to respond, access to parts and responsibility for repairs part of the design.',
      },
    ],
    conclusion: {
      label: 'Speculative design',
      text: 'Both images illustrate a proposed system. The next check is to walk through a pump failure with farmers and technicians. Growing performance and water savings remain unmeasured.',
    },
    target: 'scenario', action: 'Follow the farmer’s imagined season',
  },
};
