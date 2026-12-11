// Adapted from the owner's preserved nine-section HFID interactive case study.
// Source and transfer record: docs/serene-source-coverage-20261104.md.
const paragraph = text => ({type: 'paragraph', text});
const heading = text => ({type: 'heading', text});
const points = items => ({type: 'points', items});
const base = 'assets/cases/syringe/evidence/';
const figure = (file, width, height, alt, caption, preview) => ({
  type: 'figure', visual: {src: base + file, width, height, alt, caption, ...(preview ? {previewSrc: base + preview} : {})},
});
const gallery = visuals => ({type: 'gallery', visuals: visuals.map(item => item.visual)});
const chapter = (id, title, blocks) => ({id, title, body: [], blocks});

export const SYRINGE_RATINGS = [
  ['Grip security against slipping', '2.3', '7.0', '+4.7'],
  ['Thumb strain', '2.0', '6.7', '+4.7'],
  ['Glove usability', '2.0', '6.0', '+4.0'],
  ['Finger strain', '3.0', '6.3', '+3.3'],
  ['Secure hold', '3.7', '6.7', '+3.0'],
  ['One-hand use', '2.7', '5.7', '+3.0'],
  ['Hand stability', '3.3', '6.0', '+2.7'],
  ['Measurement readability', '4.0', '6.0', '+2.0'],
  ['Pain level', '4.0', '5.7', '+1.7'],
  ['Hand fatigue', '3.3', '5.0', '+1.7'],
  ['Wrist posture', '3.7', '5.3', '+1.6'],
  ['Overall comfort', '4.3', '5.7', '+1.4'],
  ['Overall design', '5.7', '6.3', '+0.6'],
  ['User confidence', '5.7', '6.0', '+0.3'],
  ['Physical effort', '4.0', '4.0', '0.0'],
  ['Safety feeling', '5.7', '5.7', '0.0'],
  ['Plunger force', '4.3', '4.0', '−0.3'],
  ['Usage strain', '5.0', '4.7', '−0.3'],
  ['Plunger control', '5.3', '5.0', '−0.3'],
  ['Plunger smoothness', '6.3', '5.3', '−1.0'],
  ['Perceived dose-setting precision', '6.7', '5.0', '−1.7'],
];

/** Retain the full HFID research, concept, prototype and evaluation arc. */
export function enrichSyringeStory(story) {
  const existingReflection = story.sections.find(section => section.id === 'reflection');
  return {
    ...story,
    intro: 'This project redesigns a standard 20 cc syringe for healthcare practitioners, with particular attention to people with smaller hands. The 3D-printed concept uses a concave thumb rest, a wider finger flange and a textured, transparent barrel grip with clearer dose markings. These features aim to support a steadier hold while drawing or dispensing fluid and make the dose easier to read.',
    outcome: {
      title: 'What the prototype showed',
      text: 'Three practitioners rated the redesigned grip more favourably. They gave physical effort the same score and felt less precise setting a dose. The printed barrel also leaked under pressure. Those results gave us a clear priority for the next prototype.',
      target: 'evaluation',
    },
    readingTime: 6,
    sections: [
      chapter('challenge', 'Why the 20 cc syringe?', [
        paragraph('To draw fluid with one hand, a practitioner must steady the barrel between two fingers while reaching for the plunger with the thumb. We measured 74 mm of plunger travel on the 20 cc syringe. For comparison, our hand-size reference gave an 80 mm thumb-to-index span for a smaller Indian female hand. That left little room to reach and keep a steady grip.'),
        paragraph('We asked which parts of the syringe we could reshape to make that grip more secure while keeping the dose markings in sight.'),
      ]),
      chapter('research', 'Where the hand struggled', [
        paragraph('We surveyed 25 people at Vishwaraj Hospital in Pune. Sixteen reported pain after extended use. Twelve described the thumb rest as too small or painful, and six reported a slippery barrel. A posture assessment also gave the wrist and hand the highest exposure score of the regions we assessed.'),
        figure('affinity-map-original.png', 12448, 6976,
          'Research notes grouped by pressure, grip, pain, syringe size and hand position.',
          'How we grouped practitioner feedback before choosing which contact points to redesign.', 'affinity-map-1600.webp'),
        paragraph('We separated two problems. A different surface could support the thumb or help gloved fingers stay in place. Reducing the force needed to push fluid would also require work on the plunger mechanism. We chose to prototype the contact surfaces first.'),
      ]),
      chapter('alternatives', 'Two ways to support the hand', [
        paragraph('I sketched changes to the parts the thumb and fingers already touch. Varun Panda explored a larger wing that would bring the palm into the grip. We chose my component-level concept and carried its thumb rest, flange, grip and scale markings into the model. The plunger mechanism and 74 mm stroke stayed the same.'),
        figure('lakshya-sketches-original.png', 11187, 3900,
          'Lakshya’s sketches of thumb rests, curved flanges, grip ridges and wraparound scale markings.',
          'My sketches explored how each part meets the hand.', 'lakshya-sketches-1600.webp'),
        figure('varun-sketches-original.png', 10080, 3576,
          'Varun’s sketches showing a palm-support wing and several full-syringe profiles.',
          'Varun’s alternative explored how a broader wing would change the entire grip.', 'varun-sketches-1600.webp'),
      ]),
      chapter('solution', 'What changed on the syringe', [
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
        paragraph('Varun modelled the selected concept in Autodesk Maya. We worked together on the 3D print, which let us place real fingers against the flange and thumb rest. The prototype could dispense fluid, but the printed channel leaked under pressure during testing.'),
        gallery([
          figure('maya-contact-detail-2400.webp', 2400, 1350,
            'Maya close-up of the curved thumb rest and four-lobed flange.',
            'Varun’s Maya model shows the intended thumb and finger contact.', 'maya-contact-detail-1200.webp'),
          figure('prototype-contact.webp', 720, 1280,
            'A hand pressing the black thumb rest while two fingers steady the printed transparent flange.',
            'The physical print shows how those features fit between the fingers.'),
        ]),
        {
          type: 'video', src: base + 'syringe-showcase.mp4', poster: base + 'syringe-video-poster.jpg', width: 1280, height: 720,
          alt: 'Concept film showing the syringe from several angles and in a hand.',
          caption: 'The syringe concept in motion.',
        },
      ]),
      chapter('evaluation', 'A steadier grip, less confidence setting a dose', [
        paragraph('Three healthcare practitioners rated the standard syringe and the prototype across 21 attributes on a ten-point scale. Each person tried both devices. The team used the same order for everyone, so familiarity or novelty could have influenced the scores.'),
        figure('pilot-rating-comparison.svg', 1200, 890,
          'Standard syringe and prototype pilot ratings. Grip security rose from 2.3 to 7.0, physical effort stayed at 4.0, and perceived dose-setting precision fell from 6.7 to 5.0.',
          'Handling ratings from three practitioners. Higher scores mean a more favourable impression.'),
        paragraph('Grip security rose from 2.3 to 7.0 out of 10, and thumb comfort rose from 2.0 to 6.7. Practitioners also found the markings easier to read, yet felt less precise setting a dose, down from 6.7 to 5.0. Physical effort stayed at 4.0. We did not measure the amount of fluid delivered or the force required.'),
      ]),
      chapter('reflection', 'What I would change next', [
        paragraph('I would fix the leaking channel first. Then I would ask practitioners to set and deliver the same dose with each syringe, alternate which device they try first, and weigh the fluid they deliver. That would tell us whether better-looking markings help people complete the task accurately.'),
        paragraph('I would also revisit the fit. The finger contact and spaces between the grip ribs measured 16 mm. A later check against the 22.23 mm reference for a larger middle finger showed that both needed more room. Testing smaller and larger hands and measuring plunger force would help us distinguish fit from effort.'),
        ...(existingReflection?.figures || []).map(visual => ({type: 'figure', visual})),
        paragraph('Varun and I presented the research and printed prototype at Meraki.'),
      ]),
      chapter('evidence', 'Study details and full ratings', [
        heading('Who took part'),
        paragraph('The survey included 15 doctors, five students, three nurses, one pharmacist and one other respondent. The three anonymous prototype raters were healthcare practitioners. The survey and prototype pilot answered different questions.'),
        heading('How we checked fit'),
        paragraph('We reviewed nine published studies, measured four commercial syringe sizes and used published Indian hand dimensions to check reach for smaller hands and clearance for larger fingers. The Quick Exposure Check scores were 32 for the wrist and hand, 20 for the shoulder and arm, and 16 for the back.'),
        {type: 'table', caption: 'Mean practitioner ratings across 21 attributes. Higher scores indicate a more favourable impression.',
          headers: ['Attribute', 'Standard syringe', 'Prototype', 'Change in points'],
          rows: [...SYRINGE_RATINGS.map(row => [...row]), ['Mean across all attributes', '4.14', '5.62', '+1.48']],
        },
      ]),
    ],
  };
}
