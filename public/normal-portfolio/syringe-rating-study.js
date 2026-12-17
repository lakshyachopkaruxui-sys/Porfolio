// Use the same pilot rows as the full case-study table.
const measures = [
  {
    attribute: 'Grip security against slipping', label: 'Grip security', origin: '43% 41%', zoom: 1.16,
    observation: 'The three practitioners rated the printed grip more secure against slipping.',
  },
  {
    attribute: 'Physical effort', label: 'Physical effort', origin: '50% 50%', zoom: 1,
    observation: 'The extra finger support did not change how much effort the three practitioners felt they used.',
  },
  {
    attribute: 'Perceived dose-setting precision', label: 'Dose precision', origin: '64% 44%', zoom: 1.32,
    observation: 'Practitioners felt less precise setting a dose with the print. The pilot did not measure the amount delivered.',
  },
];

export function mountSyringeRatingStudy(content, story) {
  const chart = content.querySelector('#case-evaluation .story-figure');
  const ratingRows = story?.sections.find(section => section.id === 'evidence')?.blocks.find(block => block.type === 'table')?.rows;
  if (!chart || !ratingRows) return;
  const readings = measures.map(measure => ratingRows.find(row => row[0] === measure.attribute));
  if (readings.some(row => !row || ![row[1], row[2]].every(value => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 10))) return;

  const study = document.createElement('section');
  study.id = 'syringe-rating-study';
  study.setAttribute('aria-labelledby', 'syringe-rating-title');
  study.innerHTML = `
    <div class="handling-study-photo">
      <img alt="The printed prototype held between thumb and fingertips, with the marked barrel visible." width="1280" height="720" loading="lazy" decoding="async">
      <span>Printed 20 cc prototype</span>
    </div>
    <div class="handling-study-content">
      <h4 id="syringe-rating-title">What changed in the hand?</h4>
      <div class="handling-measures" role="group" aria-label="Compare handling measures"></div>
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
      <p class="handling-footnote">Mean ratings out of 10 from three practitioners. Higher is more favourable.</p>
    </div>`;
  const photo = study.querySelector('img');
  photo.src = new URL('./assets/cases/syringe/evidence/prototype-in-hand.webp', import.meta.url).href;
  const buttons = study.querySelector('.handling-measures');
  const choose = index => {
    const measure = measures[index];
    const [, standard, prototype] = readings[index];
    for (const button of buttons.children) button.setAttribute('aria-pressed', String(button.dataset.handlingMeasure === measure.label));
    study.style.setProperty('--standard', Number(standard) * 10 + '%');
    study.style.setProperty('--prototype', Number(prototype) * 10 + '%');
    study.style.setProperty('--zoom', measure.zoom);
    study.style.setProperty('--origin', measure.origin);
    study.querySelector('[data-standard]').textContent = standard;
    study.querySelector('[data-prototype]').textContent = prototype;
    study.querySelector('.handling-observation').textContent = measure.observation;
  };
  for (const [index, measure] of measures.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.handlingMeasure = measure.label;
    button.textContent = measure.label;
    button.addEventListener('click', () => choose(index));
    buttons.append(button);
  }
  choose(0);
  chart.before(study);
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
