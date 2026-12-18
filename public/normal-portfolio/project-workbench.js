import {measures, SYRINGE_RATINGS} from './syringe-pilot.js';
const pilot = document.querySelector('#project-workbench .bench-pilot');
if (pilot) {
  const controls = pilot.querySelector('.pilot-controls');
  const buttons = measures.map((measure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = measure.label;
    button.addEventListener('click', () => showRating(index));
    controls.append(button);
    return button;
  });

  function showRating(index) {
    const measure = measures[index];
    const [, standard, prototype] = SYRINGE_RATINGS.find(row => row[0] === measure.attribute);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    for (const [name, value] of Object.entries({standard, prototype})) {
      const output = pilot.querySelector('[data-reading="' + name + '"]');
      output.textContent = value;
      output.parentElement.style.setProperty('--rating', Number(value) / 10);
    }
    pilot.querySelector('.pilot-note').textContent = measure.observation;
  }
  showRating(0);
}
