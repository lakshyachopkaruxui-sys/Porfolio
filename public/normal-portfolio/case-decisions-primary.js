// Pixel coordinates are taken from the team's original comparison sheet.
const dateStudy = 'assets/cases/connectaid/evidence/testing-input-search-original.webp';

export const PRIMARY_CASE_DECISIONS = {
  connectaid: {
    title: 'A birthday is a date you already know.',
    enter: 'Compare the date controls',
    exhibits: [
      {
        label: 'Original calendar', src: dateStudy, width: 2880, height: 1620,
        crop: [1838, 340, 275, 395],
        alt: 'The previous date-of-birth input displayed a calendar month with navigation arrows.',
        caption: 'In the moderated sessions, entering a birth date meant paging back through months to reach a year the person already knew.',
      },
      {
        label: 'Revised input', src: dateStudy, width: 2880, height: 1620,
        crop: [1219, 327, 381, 337],
        alt: 'The revised date input offers separate wheels for the day, month and year.',
        caption: 'We separated day, month and year so a patient could select each part directly. The booking flow could then continue.',
      },
    ],
    conclusion: {label: 'Still to test', text: 'Can someone enter a birth date accurately on their first attempt? The team documented six revisions after testing. Follow-up sessions would establish their effect.'},
    target: 'testing', action: 'Read the six-session testing record',
  },
  giggles: {
    title: 'One screen had to work from three seats.',
    enter: 'See the board from the table',
    exhibits: [
      {
        label: 'The board layout', src: 'assets/cases/giggles/final-documentation/board-layout.webp', width: 1055, height: 1055,
        alt: 'Top-down plan of the Giggles board, with one horizontal phone position inside the track.',
        caption: 'The phone sat inside the track, facing one side. It could show a single player a question while the board held the physical answers.',
      },
      {
        label: 'At the shared table', src: 'assets/cases/giggles/field-visit/session-answer-decks.jpg', width: 614, height: 460,
        alt: 'The board and its phone on the classroom table, with two decks of answer cards beside it.',
        caption: 'During the group game at Vishwansh Foundation, the board had to turn so the next child could see the prompt. Here is the actual session setup.',
      },
    ],
    conclusion: {label: 'Next prototype', text: 'I would compare a rotating phone stand with mirrored displays. Can each player see the question from their seat while the board stays still? Both ideas await classroom testing.'},
    target: 'testing', action: 'Read the observations from the visit',
  },
  syringe: {
    title: 'Where should a larger grip support the hand?',
    enter: 'Compare the grip concepts',
    exhibits: [
      {
        label: 'Lakshya’s contact surfaces', src: 'assets/cases/syringe/evidence/lakshya-sketches-1600.webp', width: 1600, height: 558,
        fullSrc: 'assets/cases/syringe/evidence/lakshya-sketches-original.png', crop: [1, 2, 816, 366],
        alt: 'Lakshya’s sketches of reshaped finger flanges, a curved thumb rest and grip ridges.',
        caption: 'I reworked the places a practitioner already touches. We selected this direction and kept the existing plunger travel for our printed prototype.',
      },
      {
        label: 'Varun’s palm support', src: 'assets/cases/syringe/evidence/varun-sketches-1600.webp', width: 1600, height: 568,
        fullSrc: 'assets/cases/syringe/evidence/varun-sketches-original.png', crop: [798, 20, 802, 432],
        alt: 'Varun’s alternative sketch of a wider side wing supporting the palm when holding the syringe.',
        caption: 'Varun explored a wing that brought the palm into the grip. He then modelled the selected concept in Maya, and we worked together on the print.',
      },
    ],
    ratings: [
      ['Grip security', '2.3', '7.0'],
      ['Physical effort', '4.0', '4.0'],
      ['Dose-setting confidence', '6.7', '5.0'],
    ],
    conclusion: {label: 'What the pilot leaves open', text: 'Three practitioners handled both syringes in the same order. The printed barrel leaked under pressure. Delivered volume still needs to be measured.'},
    target: 'evaluation', action: 'Inspect the handling pilot',
  },
};
