// The nine sticky notes on testing-findings-original.webp, in reading order.
// Coordinates are relative to an 800px-wide rendering of the original board.
const notes = [
  ['Date of birth', 62, 351, 144,
    'The calendar made entering a birth date difficult.',
    'We replaced the calendar with separate day, month and year controls.',
    'Can a patient enter the correct date on the first attempt?'],
  ['Bottom navigation', 200, 351, 129,
    'Participants overlooked the navigation along the bottom.',
    'We added a blue line above the active tab.',
    'Can someone identify the current tab and find their records from here?'],
  ['Language', 338, 351, 129,
    'Participants preferred English and hesitated to change the language.',
    null,
    'Would people who usually read in another language find and use the switch?'],
  ['Side panel', 477, 351, 175,
    'People tapped again while waiting for the side panel to open.',
    'We reduced the content underneath the overlay in Figma.',
    'Do people still tap twice while the panel opens on a phone?'],
  ['Lab test list', 615, 351, 129,
    'People struggled to find the full list of available lab tests.',
    'We linked “View all” beside Popular Tests to the full list.',
    'Can someone find a test that is missing from Popular Tests?'],
  ['Cart placement', 131, 549, 120,
    'Adding an item could take several scrolls.',
    'We moved the cart control closer to where people add items.',
    'Can someone add a second test without scrolling back?'],
  ['Doctor search', 269, 549, 160,
    'People typed the specialty they needed instead of browsing categories.',
    'We let people search by specialty while keeping the category list.',
    'Can a patient find a dermatologist by typing the specialty?'],
  ['Prescription details', 408, 549, 207,
    'People missed the bottom navigation and struggled to retrieve prescriptions.',
    null,
    'Does the more prominent active tab help a patient find an earlier prescription?'],
  ['Past lab bookings', 546, 549, 144,
    'People had trouble locating tests they had already booked.',
    null,
    'Can a patient retrieve a previous booking without starting a new one?']
];

const address = name => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

function disclosure(kind, summary, prompt) {
  const panel = document.createElement('details');
  panel.className = 'review-evidence';
  panel.dataset.reviewPanel = kind;
  const title = document.createElement('summary');
  title.textContent = summary;
  const select = document.createElement('select');
  select.setAttribute('aria-label', prompt);
  panel.append(title, select);
  select.addEventListener('change', () => {
    const section = panel.closest('.story-section');
    if (!section || !select.selectedOptions.length) return;
    const url = new URL(location.href);
    url.searchParams.set('chapter', section.id.slice(5) + '--review-' + address(select.selectedOptions[0].text));
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  });
  return {panel, select};
}

// Keep the source figure and caption intact. The full-size viewer copies the
// caption verbatim, so controls belong outside its text.
function findings(original) {
  const {panel, select} = disclosure('findings', 'Explore the nine findings', 'Usability finding');
  for (const revised of [true, false]) {
    const group = document.createElement('optgroup');
    group.label = revised ? 'Prototype revised' : 'Follow-up needed';
    notes.forEach(([name,,,,, change], index) => {
      if (Boolean(change) === revised) group.append(new Option(name, String(index)));
    });
    select.append(group);
  }
  const response = document.createElement('div');
  response.setAttribute('aria-live','polite');
  response.setAttribute('aria-atomic','true');
  response.className = 'review-response';
  const crop = document.createElement('span');
  crop.className = 'review-note';
  crop.setAttribute('aria-hidden', 'true');
  // The same asset is already used by the source figure. No second download.
  const image = document.createElement('img');
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = original.href;
  crop.append(image);
  const observation = document.createElement('p');
  const revision = document.createElement('p');
  const next = document.createElement('p');
  response.append(crop, observation, revision, next);
  panel.append(response);
  function render() {
    const [, x, y, height, observed, change, question] = notes[Number(select.value)];
    crop.style.aspectRatio = '120 / ' + height;
    image.style.left = -x / 120 * 100 + '%';
    image.style.top = -y / height * 100 + '%';
    observation.textContent = observed;
    revision.hidden = !change;
    revision.textContent = change || '';
    const lead = document.createElement('strong');
    lead.textContent = change ? 'Still to test' : 'Open question';
    next.replaceChildren(lead, question);
  }
  select.addEventListener('change', render);
  render();
  original.after(panel);
  return panel;
}

const readingNotes = {
  'Measurement readability': 'The scale was easier to read, yet perceived dose precision fell from 6.7 to 5.0.',
  'Pain level': 'The mean rating was more favourable for pain. It does not show how much pain any person felt.',
  'Finger strain': 'The higher mean reflects a more favourable rating for finger strain.',
  'Hand fatigue': 'A higher score means a more favourable impression of hand fatigue.',
  'Usage strain': 'The slightly lower mean is less favourable for strain during use.',
  'Thumb strain': 'The higher score reflects greater thumb comfort. Physical effort stayed at 4.0.',
  'Plunger force': 'This is a rating of perceived force. No instrument measured the force required.',
  'Safety feeling': 'These scores reflect perceived safety. The printed channel leaked under pressure.',
  'User confidence': 'All three tried the print second. Familiarity could have affected confidence.'
};

function ratings(study, story) {
  const source = story?.sections?.find(section => section.id === 'evidence')?.blocks?.find(block => block.type === 'table');
  const rows = source?.rows.filter(([name]) => name !== 'Mean across all attributes');
  if (rows?.length !== 21 || rows.some(([,a,b]) => ![a,b].every(n => isFinite(Number(n)) && n >= 0 && n <= 10))) return null;
  const {panel, select} = disclosure('ratings', 'Explore all 21 ratings', 'Practitioner rating');
  for (const [name] of rows) select.append(new Option(name, name));
  const controls = study.querySelector('.handling-measures');
  const buttons = [...controls.querySelectorAll('[data-handling-measure]')];
  const names = {
    'Grip security': 'Grip security against slipping',
    'Physical effort': 'Physical effort',
    'Dose precision': 'Perceived dose-setting precision'
  };
  const observation = study.querySelector('.handling-observation');
  // Keep the original controls responsible for their own photo framing,
  // rating values, and wording. Mirror only the selected name into the picker.
  for (const button of buttons) {
    button.addEventListener('click', () => {
      select.value = names[button.dataset.handlingMeasure];
      if (panel.open) render();
    });
  }
  function render() {
    const [name, standard, printed, change] = rows[select.selectedIndex];
    const shortcut = buttons.find(b => names[b.dataset.handlingMeasure] === name);
    if (shortcut && shortcut.getAttribute('aria-pressed') !== 'true') {
      shortcut.click();
      return;
    }
    // Only new attributes need to drive the existing scale and photo.
    if (!shortcut) {
      for (const button of buttons) button.setAttribute('aria-pressed','false');
      study.style.setProperty('--standard', Number(standard) * 10 + '%');
      study.style.setProperty('--prototype', Number(printed) * 10 + '%');
      study.style.setProperty('--zoom', '1');
      study.style.setProperty('--origin', '50% 50%');
      study.querySelector('[data-standard]').textContent = standard;
      study.querySelector('[data-prototype]').textContent = printed;
      const direction = Number(printed) > Number(standard) ? 'higher' : 'lower';
      observation.textContent = readingNotes[name] || 'The mean rating for ' + name.toLowerCase() + ' was ' + direction + ' with the printed prototype.';
    }
    observation.querySelector('.review-delta')?.remove();
    const delta = document.createElement('strong');
    delta.className = 'review-delta';
    delta.textContent = change === '0.0' ? 'No change. ' : change + (/^[+−-]?1\.0$/.test(change) ? ' point. ' : ' points. ');
    observation.prepend(delta);
  }
  select.addEventListener('change', render);
  const interpretation = document.createElement('p');
  interpretation.textContent = 'With three equally weighted ratings out of ten, one person could change a mean by at most 3.33 points. The larger gains for grip security, thumb comfort and use with gloves each require at least two improved ratings. We cannot tell if the same people improved across measures, or whether dosing improved.';
  panel.append(interpretation);
  controls.after(panel);
  return panel;
}

// Call once the production reader and its original three-button study exist.
export function mountReviewEvidence(content, story) {
  const installed = content.querySelector('details.review-evidence');
  if (installed) return installed;
  const board = content.querySelector('#case-testing .story-figure > a[href$="/testing-findings-original.webp"]');
  if (board) return findings(board);
  const study = content.querySelector('#case-evaluation #syringe-rating-study');
  return study ? ratings(study, story) : null;
}

// Resolve only authored choices. The calling router owns scrolling, focus & history.
export function openReviewEvidence(content, chapter) {
  const panel = content.querySelector('details.review-evidence');
  if (!panel) return null;
  const section = panel.closest('.story-section').id.slice(5);
  const select = panel.querySelector('select');
  const option = [...select.options].find(o => section + '--review-' + address(o.text) === chapter);
  if (!option) return null;
  panel.open = true;
  select.value = option.value;
  select.dispatchEvent(new Event('change', {bubbles: true}));
  return select;
}
