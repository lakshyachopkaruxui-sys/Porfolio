// Homepage copy and artwork. Shared project data also serves Play and the case studies.
export const studioCards = {
  "connectaid": {
    title: "ConnectAid",
    summary: "I built the design system for a healthcare app. People tried to find doctors by typing a specialty, so we added that option.",
    type: "Healthcare UX",
    artwork: `
            <span class="print-detail search-study" aria-hidden="true">
              <span class="field-strip"><img src="./assets/cases/connectaid/evidence/testing-input-search-original.webp" width="2880" height="1620" loading="lazy" decoding="async" alt=""></span>
              <span class="specialty-note">Search by specialty</span>
              <svg viewBox="0 0 80 66" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="M78 60C42 62 10 44 17 5M6 17Q13 9 18 3L25 21M13 33Q21 55 48 59"/></svg>
            </span>`
  },
  "syringe": {
    title: "20 cc Syringe",
    summary: "I redesigned the grip for smaller hands. In a three-person pilot, the average rating rose for grip security and fell for dose-setting precision.",
    type: "Ergonomics · HWWE 2026",
    artwork: `
            <span class="print-detail grip-study" aria-hidden="true">
              <span class="grip-paper"><img src="./assets/cases/syringe/evidence/lakshya-sketches-1600.webp" loading="lazy" decoding="async" width="1600" height="558" alt=""></span>
            </span>`
  },
  "giggles": {
    title: "Giggles",
    summary: "I built the electronics for a classroom game for autistic children. Field testing showed that a sensor could trigger before a child finished counting.",
    type: "Physical computing",
    artwork: `
            <span class="print-detail board-study">
              <img src="./assets/cases/giggles/field-visit/session-board-reader.jpg" loading="lazy" decoding="async" width="614" height="460" alt="A hand on the Giggles reader during classroom testing.">
              <span aria-hidden="true">Field test</span>
            </span>`
  },
  "pixel-mania": {
    title: "Pixel Mania",
    summary: "I designed a drawing game where each tap changes a square’s colour. One gesture is easy to learn, but slow for filling large areas.",
    type: "Interaction design",
    artwork: `
            <span class="print-detail tile-study" aria-hidden="true">
              <svg viewBox="0 0 164 126" fill="none" stroke="#1746a1" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 6Q49 36 94 16M72 12l24 3-13 15M16 10q16 17 36 15"/>
                <path d="M15 55L142 49l1 28-127 6Z" fill="#fffaee" stroke="#392e49"/>
                <path d="M41 54L42 82 68 81 67 53Z" fill="#3300ff" stroke="none"/>
                <path d="M67 53L68 81 93 80 92 52Z" fill="#ff5200" stroke="none"/>
                <path d="M92 52L93 80 118 79 117 51Z" fill="#c2ef34" stroke="none"/>
                <path d="M117 51L118 79 144 77 142 49Z" fill="#ff00f5" stroke="none"/>
                <path stroke="#392e49" stroke-width="1.7" d="M15 55L142 49l1 28-127 6ZM41 54L42 82M68 81 67 53M93 80 92 52M117 51l1 28"/>
              </svg><span>Five colours</span></span>`
  },
  "workplace-mode": {
    title: "Workplace Mode",
    summary: "After interviewing 13 drivers, I built two ways to show a delayed song change while directions stay in view.",
    type: "Automotive HMI",
    artwork: `
            <span class="print-detail car-study">
              <span class="last-song"><span class="album-cut"><img src="./assets/cases/workplace-mode/audio-refinement/unconfirmed-track.webp" alt="" width="836" height="994" loading="lazy" decoding="async"></span><span><span class="car-prefix">Last </span>Confirmed<strong>City morning</strong></span></span>
              <svg aria-hidden="true" viewBox="0 0 140 30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M26 8 16 15 26 22ZM15 8V22M114 8 124 15 114 22ZM125 8V22"/><rect x="52" y="0" rx="7" width="36" height="30" stroke="none" fill="#4a6767"/><path d="M68 9V21M73 9V21" stroke="#071b21"/></svg>
              <span class="requested">Requested<strong>Open coast</strong></span>
            </span>`
  },
  "jan-aushadhi": {
    title: "Jan Aushadhi",
    summary: "Our team explored how to spare families a wasted pharmacy trip. I prototyped a pickup request that staff could confirm before anyone travels.",
    type: "Service design",
    artwork: `
            <span class="print-detail pickup-study"><img src="./assets/cases/jan-aushadhi/evidence/stock-confirmation-detail.webp" alt="A pharmacist confirms that the medicines are ready for pickup." width="844" height="443" loading="lazy" decoding="async"><span>One less trip?</span></span>`
  },
  "tear": {
    title: "TEAR",
    summary: "I designed a gesture that opens a seam between dream worlds. The first visitor needed one prompt, then repeated it without help.",
    type: "Immersive interaction",
    artwork: `
            <span class="print-detail seam-study"><img src="./assets/cases/tear/final-ocean-20261110.png" alt="A seam in the forest reveals the Ocean world." width="1280" height="720" loading="lazy" decoding="async"></span>`
  },
  "dhan-drishti": {
    title: "Dhan Drishti",
    summary: "I mapped four possible futures for rice farming. In each one, I asked who could turn on the pump when a crop needed water.",
    type: "Design futures",
    artwork: `
            <span class="print-detail root-study"><img src="./assets/cases/dhan-drishti/visuals/roots-in-mist.webp" alt="Suspended rice roots in a fine mist." width="1408" height="768" loading="lazy" decoding="async"><span aria-hidden="true">Roots in mist<svg viewBox="0 0 120 58" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8q24 43 104 28m-18-9 21 8-16 14M5 12q8 17 35 23"/></svg></span></span>`
  },
};
