import {SYRINGE_RATINGS} from './syringe-pilot.js';
export {SYRINGE_RATINGS};
// Adapted from the owner's preserved nine-section HFID interactive case study.
// Source and transfer record: docs/serene-source-coverage-20261104.md.
const paragraph = text => ({type: 'paragraph', text});
const points = items => ({type: 'points', items});
const base = 'assets/cases/syringe/evidence/';
const figure = (file, width, height, alt, caption, preview) => ({
  type: 'figure', visual: {src: base + file, width, height, alt, caption, ...(preview ? {previewSrc: base + preview} : {})},
});
const gallery = visuals => ({type: 'gallery', visuals: visuals.map(item => item.visual)});
const chapter = (id, title, blocks) => ({id, title, body: [], blocks});



/** Retain the full HFID research, concept, prototype and evaluation arc. */
export function enrichSyringeStory(story) {
  const existingReflection = story.sections.find(section => section.id === 'reflection');
  return {
    ...story,
    overviewTitle: 'The brief and our approach',
    intro: 'What did a better grip cost? At a Pune hospital, 16 of 25 respondents reported pain after extended use. Twelve found the thumb rest small or painful. I curved the thumb rest, added four rounded finger supports and wrapped the major markings around the barrel. Three practitioners tried both syringes in the same order. The print leaked under pressure. We did not measure delivered doses.',
    methodsInChapters: true,
    readingTime: 6,
    sections: [
      chapter('challenge', 'Why the 20 cc syringe?', [
        paragraph('To draw fluid with one hand, a practitioner must steady the barrel between two fingers while reaching for the plunger with the thumb. We measured 74 mm of plunger travel on the 20 cc syringe. For comparison, our hand-size reference gave an 80 mm thumb-to-index span for a smaller Indian female hand. That left little room to reach and keep a steady grip.'),
        paragraph('We asked which parts of the syringe we could reshape to make that grip more secure while keeping the dose markings in sight.'),
      ]),
      chapter('research', 'Where the hand struggled', [
        paragraph('We surveyed 25 people at Vishwaraj Hospital in Pune. Sixteen reported pain after extended use. Twelve described the thumb rest as too small or painful, and six reported a slippery barrel.'),
        paragraph('Our hospital survey included 15 doctors, five students, three nurses, one pharmacist and one other respondent. We also reviewed nine published studies, measured four commercial syringe sizes and used published Indian hand dimensions to check reach and clearance. The Quick Exposure Check scored the wrist and hand at 32, the shoulder and arm at 20, and the back at 16.'),
        figure('affinity-map-original.png', 12448, 6976,
          'Research notes grouped by pressure, grip, pain, syringe size and hand position.',
          'We grouped observations about grip, pressure, markings and pain alongside reports of no difficulty. Some notes concern 50 cc syringes. Our redesign focused on 20 cc.', 'affinity-map-1600.webp'),
        paragraph('We separated two problems. A different surface could support the thumb or help gloved fingers stay in place. Reducing the force needed to push fluid would also require work on the plunger mechanism. We chose to prototype the contact surfaces first.'),
      ]),
      chapter('alternatives', 'Two ways to support the hand', [
        {
          type: 'decision-spread',
          exhibits: [
            {label: 'My contact-point sketches', src: base + 'lakshya-sketches-1600.webp', width: 1600, height: 558,
              fullSrc: base + 'lakshya-sketches-original.png', crop: [1, 2, 816, 366],
              alt: 'Lakshya’s sketches of a rounded finger flange and a curved thumb rest.',
              caption: 'I reshaped the surfaces a practitioner already touches, including the thumb rest and the two-finger grip.'},
            {label: 'Varun’s palm-support sketches', src: base + 'varun-sketches-1600.webp', width: 1600, height: 568,
              fullSrc: base + 'varun-sketches-original.png', crop: [798, 20, 802, 432],
              alt: 'Varun’s sketch of a side wing that extends from the barrel to support the palm.',
              caption: 'Varun explored a broader wing that would bring the palm into the grip.'},
          ],
          conclusion: {label: 'The direction we took', text: 'We chose my contact-point concept. It let us change how the hand met the syringe while retaining the existing plunger mechanism and its 74 mm travel.'},
        },
      ]),
      chapter('solution', 'Designing the thumb rest, flange and markings', [
        points([
          {title: 'Give the thumb a place to settle', body: 'I curved the plunger rest inward so the thumb pad could sit in it while pushing. Rounded surfaces beneath the flange also support the thumb when drawing fluid.'},
          {title: 'Give gloved fingers a purchase', body: 'Four rounded flange lobes let the fingers approach from different angles. Ridges on the transparent barrel give the grip texture while keeping the fluid visible.'},
          {title: 'Keep the dose visible as the barrel turns', body: 'Major graduations wrap all the way around the barrel. Shorter, thinner marks indicate the smaller increments, leaving space between readings.'},
        ]),
        figure('final-concept-original.png', 1280, 915,
          'Side and top views of the selected design showing the barrel markings and butterfly flange.',
          'The selected concept combines the thumb rest, four-lobed finger support and barrel markings.', 'final-concept.webp'),
      ]),
      chapter('prototype', 'From sketch to a physical grip', [
        paragraph('Varun modelled the selected concept in Autodesk Maya. We worked together on the 3D print, which let us place real fingers against the flange and thumb rest.'),
        gallery([
          figure('maya-contact-detail-2400.webp', 2400, 1350,
            'Maya close-up of the curved thumb rest and four-lobed flange.',
            'Varun’s model places a curved thumb rest behind the finger flange.', 'maya-contact-detail-1200.webp'),
          figure('prototype-contact.webp', 720, 1280,
            'Fingers hold the translucent, lobed flange around the black plunger.',
            'On the printed prototype, the lobes give the fingers a surface to brace against.'),
        ]),
        {
          type: 'video', src: base + 'syringe-studio-v2.mp4', poster: base + 'syringe-studio-v2.webp', width: 1920, height: 1080,
          alt: 'The 20 cc syringe turns in 3D, then the camera moves in to show the curved finger rests where they meet the barrel.',
          caption: 'A closer look at the rounded edges and translucent finish of the four finger rests.',
        },
      ]),
      chapter('evaluation', 'Testing the grip with three practitioners', [
        paragraph('Three healthcare practitioners rated the standard syringe and the prototype across 21 attributes on a ten-point scale. Each person tried both devices. The team used the same order for everyone, so familiarity or novelty could have influenced the scores.'),
        figure('pilot-rating-comparison.svg', 1200, 890,
          'Standard syringe and prototype pilot ratings. Grip security rose from 2.3 to 7.0, physical effort stayed at 4.0, and perceived dose-setting precision fell from 6.7 to 5.0.',
          'Mean ratings out of ten from three practitioners. Grip security rose from 2.3 to 7.0, perceived dose precision fell from 6.7 to 5.0 and effort stayed at 4.0. Higher scores reflect a more favourable impression.'),
        paragraph('On average, the markings scored higher for readability and lower for perceived dose precision. The prototype dispensed fluid, but the printed channel leaked under pressure. We did not measure the volume delivered or the force needed to push the plunger.'),
      ]),
      chapter('evidence', 'The full handling ratings', [
        {type: 'table', layout: 'numeric', caption: 'Mean practitioner ratings across 21 attributes. Higher scores indicate a more favourable impression.',
          headers: ['Attribute', 'Standard syringe', 'Prototype', 'Change in points'],
          rows: [...SYRINGE_RATINGS.map(row => [...row]), ['Mean across all attributes', '4.14', '5.62', '+1.48']],
        },
      ]),
      chapter('conference', 'Presenting the research at HWWE 2026', [
        paragraph('I presented our syringe grip research at the Humanising Work & Work Environment conference at UPES School of Design in Dehradun. Publication of the paper is pending.'),
        figure('hwwe-presentation.webp', 1280, 721, 'Lakshya receiving his presentation certificate beside the projected slides.', 'Receiving my certificate after presenting the research at UPES.'),
        gallery([
          figure('hwwe-at-upes.webp', 960, 1280, 'Lakshya at the HWWE 2026 conference sign.', 'At the UPES School of Design in Dehradun.'),
          figure('hwwe-badge.webp', 960, 1280, 'Lakshya’s conference badge on the illustrated HWWE tote.', 'My conference badge and tote from HWWE 2026.'),
          figure('hwwe-campus.webp', 960, 1280, 'A tree-lined road on the UPES campus under cloudy skies.', 'The campus on the day of my visit.'),
        ]),
      ]),
      chapter('reflection', 'What I would change next', [
        paragraph('I would fix the leaking channel first. Then I would ask practitioners to set and deliver the same dose with each syringe, alternate which device they try first, and weigh the fluid they deliver. That would tell us whether better-looking markings help people complete the task accurately.'),
        paragraph('I would also revisit the fit. The finger contact and spaces between the grip ribs measured 16 mm. A later check against the 22.23 mm reference for a larger middle finger showed that both needed more room. Testing smaller and larger hands and measuring plunger force would help us distinguish fit from effort.'),
        ...(existingReflection?.figures || []).map(visual => ({type: 'figure', visual})),
        paragraph('Varun and I presented the research and printed prototype at Meraki.'),
      ]),
    ],
  };
}
