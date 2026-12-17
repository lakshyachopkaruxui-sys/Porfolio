// Each opening points at an original artifact and a chapter from the authored case.
export const PRIMARY_CASE_OPENINGS = {
  connectaid: {
    intro: 'ConnectAid is a mobile healthcare prototype for patients and their families. A patient can book a doctor, arrange a lab test and find the report for their next visit.',
    ownership: 'I co-designed the app with four teammates, built our core Figma design system and coordinated the remote usability sessions.',
    action: 'Follow the design process',
    views: [
      {
        label: 'The app', src: 'assets/project-covers/evidence/connectaid-phone-editorial.webp',
        fullSrc: 'assets/cases/connectaid/evidence/review-home.webp',
        alt: 'ConnectAid on a phone, with options on Home for booking an online or in-clinic consultation.',
        caption: 'From Home, a patient can choose a consultation, order medicine or book a lab test.',
        width: 1600, height: 838, fit: 'cover',
      },
      {
        label: 'Early sketches', src: 'assets/cases/connectaid/evidence/sketch-crazy8s-cropped.webp',
        alt: 'The team’s hand-drawn alternatives for Home, consultations, language choice, lab services and profiles, marked with voting dots.',
        caption: 'During the sprint, we sketched ways into each service and voted on which ideas to develop.',
        width: 1246, height: 560,
      },
    ],
  },
  giggles: {
    intro: 'Giggles is a board game for autistic children to practise everyday phrases, recognise emotions and match shapes. A phone asks each question. The child answers on the board with a picture card or a shape button.',
    ownership: 'I built and wired the prototype, then programmed how it reads cards, gives hints and passes the turn. My teammates designed the screens, and I helped review them.',
    action: 'Follow the design process',
    views: [
      {
        label: 'The working board', src: 'assets/cases/giggles/field-visit/session-board-reader.jpg',
        alt: 'A hand holds an answer card beside the phone. The printed Giggles board has four raised shapes and a track for the players’ pawns.',
        caption: 'The phone holds the question. The reader beside it picks up the answer card.',
        width: 614, height: 460,
      },
      {
        label: 'Board in assembly', src: 'assets/cases/giggles/build-photos/IMG-20261007-WA0008.jpg',
        alt: 'The unfinished board on a workshop table, with orange holders, switches and exposed wiring.',
        caption: 'During assembly, the phone and card reader had their places before the printed artwork went on.',
        width: 960, height: 1280,
      },
    ],
  },
  syringe: {
    intro: 'We redesigned the grip of a 20 cc syringe for healthcare practitioners, especially those with smaller hands. The challenge was to keep the barrel steady with two fingers while the thumb reached for the plunger.',
    ownership: 'I designed the thumb rest, finger supports and barrel markings. Varun Panda modelled the selected form in Maya. We did the research and 3D printing together.',
    action: 'Follow the design process',
    views: [
      {
        label: 'Printed grip', src: 'assets/project-covers/evidence/syringe-editorial.webp',
        alt: 'A hand holds the printed 20 cc syringe sideways, showing the black plunger, clear barrel and finger flange.',
        caption: 'The printed grip places a curved rest under the thumb and a wider flange against the fingers.',
        width: 1600, height: 838, fit: 'cover',
      },
      {
        label: 'CAD detail', src: 'assets/cases/syringe/evidence/maya-contact-detail-1200.webp',
        alt: 'CAD detail of the syringe thumb rest and four-lobed flange.',
        caption: 'Varun’s Maya model shows how the rest and four-lobed flange meet the hand.',
        width: 1200, height: 675,
      },
    ],
  },
};
