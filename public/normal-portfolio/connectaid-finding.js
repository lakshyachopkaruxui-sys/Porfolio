// The nine sticky notes on testing-findings-original.webp, in reading order.
// Coordinates are relative to an 800px-wide rendering of the original board.
const notes = [
  ['Date of birth', 62, 351, 144,
    'The calendar made entering a birth date difficult.',
    'We replaced the calendar with separate day, month and year controls.',
    'Can a patient enter the correct date on the first attempt?'],
  ['Bottom navigation', 200, 351, 129,
    'Participants overlooked the navigation along the bottom.',
    'We made the existing blue line above the active tab thicker.',
    'From Home, can someone find a past prescription without a hint?'],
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
    'The search box already mentioned specialties. We added a way to start booking from that search and kept the category list.',
    'What does someone try first when the task names a dermatologist? What changes when it leaves the specialty open?'],
  ['Prescription details', 408, 549, 207,
    'People missed the bottom navigation and struggled to retrieve prescriptions.',
    null,
    'Does the more prominent active tab help a patient find an earlier prescription?'],
  ['Past lab bookings', 546, 549, 144,
    'People had trouble locating tests they had already booked.',
    null,
    'Can a patient retrieve a previous booking without starting a new one?']
];

export function mountConnectAidEvidence(content, story) {
  const original = content.querySelector('#case-testing .story-figure > a[href$="/testing-findings-original.webp"]');
  const image = original?.querySelector('img');
  if (!image || !story) return;
  const board = original.parentElement;
  if (board.classList.contains('finding-study')) return;
  board.classList.add('finding-study');
  board.dataset.reviewPanel='findings';
  board.setAttribute('aria-label','Compare usability findings and revisions');
  const label = document.createElement('label');
  label.className = 'finding-picker';
  label.textContent = 'Explore the nine findings';
  const select = document.createElement('select');
  label.append(select);
  const copy = document.createElement('div');
  copy.className = 'finding-text';
  copy.setAttribute('aria-live', 'polite');
  copy.setAttribute('aria-atomic', 'true');
  const observation = document.createElement('p');
  observation.className = 'finding-observation';
  const revision = document.createElement('p');
  const followup = document.createElement('p');
  copy.append(observation, revision, followup);
  const crop = document.createElement('span');
  crop.className = 'finding-crop';
  crop.append(image);
  original.append(crop, 'Open full board ↗');
  original.setAttribute('aria-label', 'Open full board of nine usability findings');
  original.before(label);
  original.after(copy);
  function render() {
    const [name, x, y, height, observed, change, question] = notes[Number(select.value)];
    // Preserve the original source link and typed transcription even on small screens.
    crop.style.setProperty('--note-height', height);
    image.style.left = -x / 120 * 100 + '%';
    image.style.top = -y / height * 100 + '%';
    image.alt = name + '. ' + observed;
    observation.textContent = observed;
    revision.hidden = !change;
    revision.textContent = change || '';
    const next = document.createElement('strong');
    next.textContent = change ? 'Still to test' : 'Open question';
    followup.replaceChildren(next, question);
  }
  for (const revised of [true, false]) {
    const group = document.createElement('optgroup');
    group.label = revised ? 'Prototype revised' : 'Follow-up needed';
    notes.forEach(([name,,,,, change], index) => {
      if (Boolean(change) === revised) group.append(new Option(name, String(index)));
    });
    select.append(group);
  }
  // Match the first visible finding to the example below. The reader
  // can still select a different finding from a direct chapter link.
  const featured=notes.findIndex(([title])=>title==='Doctor search');
  if(featured>=0)select.value=String(featured);
  select.addEventListener('change', render);
  render();
}
