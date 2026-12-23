// Use the same pilot rows as the full case-study table.
import {measures, SYRINGE_RATINGS} from './syringe-pilot.js';

export function mountSyringeRatingStudy(content, story) {
  const chart = content.querySelector('#case-evaluation .story-figure');
  const ratingRows = story?.sections.find(section => section.id === 'evidence')?.blocks.find(block => block.type === 'table')?.rows;
  if (!chart || !ratingRows) return;
  const readings = SYRINGE_RATINGS.map(([attribute]) => ratingRows.find(row => row[0] === attribute));
  if (readings.some(row => !row || ![row[1], row[2]].every(value => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 10))) return;

  const study = document.createElement('section');
  study.id = 'syringe-rating-study';
  study.dataset.reviewPanel='ratings';
  study.setAttribute('aria-labelledby', 'syringe-rating-title');
  study.innerHTML = `
    <div class="handling-study-photo">
      <img alt="The printed prototype held between thumb and fingertips, with the marked barrel visible." width="1280" height="720" loading="lazy" decoding="async">
      <span>Printed 20 cc prototype</span>
    </div>
    <div class="handling-study-content">
      <h4 id="syringe-rating-title">What changed in the hand?</h4>
      <div class="handling-measures" role="group" aria-label="Compare handling measures"></div>
      <label class="handling-all">All 21 ratings<select></select></label>
      <div class="handling-scale" aria-hidden="true">
        <div class="handling-axis"><i class="handling-range"></i><i class="handling-mark standard"></i><i class="handling-mark prototype"></i></div>
        <div class="handling-ticks"><span>0</span><span>5</span><span>10</span></div>
      </div>
      <div class="handling-readout" aria-live="polite" aria-atomic="true">
        <div class="handling-pair">
          <div><span class="handling-key">Standard syringe</span><strong data-standard></strong></div>
          <div><span class="handling-key">Printed prototype</span><strong data-prototype></strong></div>
        </div>
        <p class="handling-observation"></p>
      </div>
      <p class="handling-footnote">Mean ratings out of ten. Three practitioners tried the standard syringe first. Higher means more favourable. The pilot measured impressions, including perceived force and precision.</p>
    </div>`;
  const photo = study.querySelector('img');
  photo.src = new URL('./assets/cases/syringe/evidence/prototype-in-hand.webp', import.meta.url).href;
  const buttons = study.querySelector('.handling-measures');
  const select = study.querySelector('select');
  for (const [name] of readings) select.append(new Option(name, name));
  // A conservative bound on the number of favourable paired comparisons.
  // Allow for both means being rounded to one decimal, and use the full ten
  // points as an upper bound even if the bottom of the scale was one.
  const bound = document.createElement('details');
  bound.className='pilot-bound';
  const summary=document.createElement('summary');
  summary.textContent='Could one person explain the increase?';
  const explanation=document.createElement('p');
  const caveat=document.createElement('p');
  caveat.textContent='This calculation assumes the same three people rated both syringes and each mean gives them equal weight. Their individual scores are unavailable. The fixed order may have influenced their ratings.';
  bound.append(summary,explanation,caveat);
  const choose = attribute => {
    select.value = attribute;
    const measure = measures.find(item => item.attribute === attribute);
    const [, standard, prototype, change] = readings.find(row => row[0] === attribute);
    for (const button of buttons.children) button.setAttribute('aria-pressed', String(button.dataset.handlingMeasure === measure?.label));
    const difference=Number(prototype)-Number(standard);
    bound.hidden=(difference-0.1)*3<=10;
    bound.open=false;
    explanation.textContent='The mean rose by '+difference.toFixed(1)+' points. One person moving across an entire ten-point scale could lift a three-person mean by at most 10 ÷ 3, about 3.33 points. Even allowing for rounding, at least two people must have rated this attribute more favourably. We cannot tell whether all three did.';
    study.style.setProperty('--standard', Number(standard) * 10 + '%');
    study.style.setProperty('--prototype', Number(prototype) * 10 + '%');
    study.style.setProperty('--zoom', measure?.zoom ?? 1);
    study.style.setProperty('--origin', measure?.origin ?? '50% 50%');
    study.querySelector('[data-standard]').textContent = standard;
    study.querySelector('[data-prototype]').textContent = prototype;
    const observation = study.querySelector('.handling-observation');
    const delta = document.createElement('strong');
    delta.textContent = change === '0.0' ? 'No change. ' : change + (Math.abs(Number(prototype) - Number(standard)).toFixed(1) === '1.0' ? ' point. ' : ' points. ');
    const context = {
      'Measurement readability': 'The scale was easier to read, yet perceived dose precision fell from 6.7 to 5.0.',
      'Pain level': 'The mean rating was more favourable for pain. It does not show how much pain any person felt.',
      'Finger strain': 'The higher mean reflects a more favourable rating for finger strain.',
      'Hand fatigue': 'On this scale a higher score means a more favourable impression of hand fatigue.',
      'Usage strain': 'The slightly lower mean is less favourable for strain during use.',
      'Thumb strain': 'The higher score reflects greater thumb comfort. Physical effort stayed at 4.0.',
      'Plunger force': 'This is a rating of perceived force. No instrument measured the force required.',
      'Safety feeling': 'These scores reflect perceived safety. The printed channel leaked under pressure.',
      'User confidence': 'All three tried the print second. Familiarity could have affected confidence.'
    };
    const direction = Number(prototype) > Number(standard) ? 'higher' : 'lower';
    observation.replaceChildren(delta, measure?.observation || context[attribute] ||
      'The mean rating for ' + attribute.toLowerCase() + ' was ' + direction + ' with the printed prototype.');
  };
  for (const measure of measures) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.handlingMeasure = measure.label;
    button.textContent = measure.label;
    button.addEventListener('click', () => choose(measure.attribute));
    buttons.append(button);
  }
  select.addEventListener('change', () => choose(select.value));
  choose(measures[0].attribute);
  chart.before(study,bound);
  // Keep the original chart's full-size viewer and the following 21-row table.
  const original = chart.querySelector('a');
  if (original) {
    chart.classList.add('handling-original');
    original.setAttribute('aria-label', 'Open the original pilot chart');
    const label = document.createElement('span');
    label.className = 'handling-original-label';
    label.textContent = 'Open the original pilot chart';
    original.append(label);
  }
}
