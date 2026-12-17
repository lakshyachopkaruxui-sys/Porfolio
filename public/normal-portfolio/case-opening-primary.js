// Each opening points at an original artifact and a chapter from the authored case.
export const PRIMARY_CASE_OPENINGS = {
  connectaid: {
    intro: 'ConnectAid is a mobile healthcare prototype for patients and their families. A patient can book a doctor, arrange a lab test and find the report for their next visit.',
    ownership: 'I co-designed the app with four teammates, built our core Figma design system and coordinated the remote usability sessions.',
    target: 'overview',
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
    intro: 'Players answered phone prompts with physical cards. During our teacher-supported visit, the three children playing together had to turn the board for each person to see the next prompt.',
    ownership: 'I built the electronics and programmed the game rules. My teammates designed the screens, and I helped review them.',
    target: 'testing',
    action: 'Read the field observations',
    views: [
      {
        label: 'Board in use', src: 'assets/cases/giggles/field-visit/session-board-reader.jpg',
        alt: 'A player holds a card over the reader beside the phone on the physical Giggles board.',
        caption: 'At Vishwansh Foundation, a player offers an answer card to the reader beside the phone.',
        width: 614, height: 460, fit: 'cover',
      },
      {
        label: 'Answer cards', src: 'assets/cases/giggles/field-visit/session-answer-cards.jpg',
        alt: 'A hand near the communication answer cards arranged beside the working Giggles board.',
        caption: 'Communication prompts have physical answer cards that the player selects and scans.',
        width: 614, height: 460, fit: 'cover',
      },
    ],
  },
  syringe: {
    intro: 'In a three-practitioner pilot, average grip-security ratings rose from 2.3 to 7.0 out of 10. Average confidence in setting a dose fell from 6.7 to 5.0.',
    ownership: 'I designed the selected grip. Varun modelled it in Maya, and we shared the research and 3D-print work.',
    target: 'evaluation',
    action: 'Compare the pilot ratings',
    views: [
      {
        label: 'Printed grip', src: 'assets/cases/syringe/evidence/printed-prototype-grip.webp',
        alt: 'A hand holds the syringe prototype with the thumb on its curved rest and fingers against its flange.',
        caption: 'The printed grip places a curved rest under the thumb and a wider flange against the fingers.',
        width: 720, height: 1280, fit: 'cover',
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
