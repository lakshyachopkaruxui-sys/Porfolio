const studies = {
  connectaid: {
    label: 'Preview booking', title: 'From home to clinic',
    decision: 'Patients need to know whether they’re booking a video call or travelling to a clinic. Compare the first choice with the details they can check before paying.',
    result: 'Six people tried 11 tasks. We identified nine issues and revised six parts of the prototype.',
    chapter: 'testing', action: 'See the usability findings',
    views: [
      ['Home', 'evidence/review-home.webp', 'Start with the type of appointment.'],
      ['Clinic summary', 'evidence/review-clinic-summary.webp', 'Check the location, time and fee together.']
    ]
  },
  syringe: {
    label: 'Inspect the grip', title: 'A steadier hold',
    decision: 'The wider finger support gives the hand a place to brace the barrel as the thumb moves the plunger. Drag through the product film to inspect the contact points.',
    result: 'Three practitioners rated grip security higher (2.3 → 7.0 out of 10), but dose-setting precision felt worse (6.7 → 5.0).',
    chapter: 'evaluation', action: 'Compare the ratings'
  },
  giggles: {
    label: 'Try a turn', title: 'A turn at the board',
    decision: 'A child hears a familiar situation, chooses a reply and gets feedback. Try a sample communication card.',
    result: 'Four participants surfaced eight issues, including the language barrier. Hindi and Marathi versions are proposed.',
    chapter: 'findings', action: 'See what testing revealed'
  },
  'pixel-mania': {
    label: 'Draw in pixels', title: 'One square at a time',
    decision: 'Tap a square to fill it. Tap it again to erase it. Try making a tiny heart with just a few marks.',
    result: 'A five-scene Figma prototype became a playable browser game for the exhibition.',
    chapter: 'exhibition', action: 'See the exhibition'
  },
  'workplace-mode': {
    label: 'Check playback', title: 'Did the track change?',
    decision: 'A voice command can sound successful while the wrong song is still playing. Compare what the driver sees before and after checking playback.',
    result: 'I turned our team research into an independent interface concept. It still needs testing with drivers.',
    chapter: 'states', action: 'Explore the interface states',
    views: [
      ['Requested', 'audio-refinement/unconfirmed-track.webp', 'City Morning is still on screen.'],
      ['Confirmed', 'audio-refinement/verified-track.webp', 'Open Coast confirms the switch.']
    ]
  },
  'jan-aushadhi': {
    label: 'Trace a request', title: 'Before the trip',
    decision: 'A customer wants to avoid travelling to a pharmacy only to find an empty shelf. Follow the proposed handoff from stock check to collection.',
    result: 'The service proposal connects stock confirmation to collection. A field pilot would show how reliably stores can fulfil requests.',
    chapter: 'proposed-journey', action: 'Follow the proposed journey',
    views: [
      ['Check stock', 'evidence/stock-confirmation-detail.webp', 'Confirm availability before travelling.'],
      ['Request', 'evidence/collection-request-detail.webp', 'Send a collection request.'],
      ['Collect', 'evidence/purchase-sequence-preview.webp', 'Complete the purchase at the store.']
    ]
  },
  tear: {
    label: 'Reveal the world', title: 'Through the room',
    decision: 'In the installation, two hands open a seam in a familiar room. Move the slider to reveal the forest behind it.',
    result: 'An early visitor’s response exposed a question for the next iteration. Can someone discover the opening gesture without instructions?',
    chapter: 'first-feedback', action: 'Read the first response'
  },
  'dhan-drishti': {
    label: 'Explore futures', title: 'Where could rice grow?',
    decision: 'Compare today’s paddy with three ways water, land and technology could reshape cultivation.',
    result: 'I developed four scenarios to explore trade-offs in rice cultivation. Each is a possibility to discuss, rather than a forecast.',
    chapter: 'concepts', action: 'Compare the concepts',
    views: [
      ['Today', 'visuals/era-present-v2-640.webp', 'Start with the open field.'],
      ['Smart paddy', 'visuals/concept-smart-paddy-v2-640.webp', 'What if sensors guided each irrigation decision?'],
      ['Aqua rice', 'visuals/concept-aqua-rice-640.webp', 'How could water support more than one crop?'],
      ['Vertical', 'visuals/concept-vertical-rice-640.webp', 'What if farms expanded upwards?']
    ]
  }
};

function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  parent.append(el);
  return el;
}
function button(parent, label, run) {
  const el = add(parent, 'button', label, 'studio-button');
  el.type = 'button';
  el.addEventListener('click', run);
  return el;
}
function slider(parent, label, max, value, update) {
  const control = add(parent, 'input');
  control.type = 'range';
  control.max = max;
  control.value = value;
  control.setAttribute('aria-label', label);
  control.oninput = () => update(Number(control.value));
  return control;
}
function scene(parent, id, study) {
  const base = './assets/cases/' + id + '/';
  const stage = add(parent, 'div', '', 'studio-stage');
  const controls = add(parent, 'div', '', 'studio-controls');
  const caption = add(parent, 'p', '', 'studio-caption');
  caption.setAttribute('aria-live', 'polite');
  function photo(path, alt) {
    const img = add(stage, 'img');
    img.alt = alt;
    img.src = base + path;
    return img;
  }
  if (study.views) {
    const frames = study.views.map(([label, path, desc]) => photo(path, label + '. ' + desc));
    function select(index) {
      frames.forEach((frame, i) => {
        frame.hidden = i !== index;
        controls.children[i].setAttribute('aria-pressed', i === index);
      });
      caption.textContent = study.views[index][2];
    }
    study.views.forEach(([label], i) => button(controls, label, () => select(i)));
    select(0);
  } else if (id === 'syringe') {
    const film = add(stage, 'video');
    film.muted = film.playsInline = true;
    film.poster = base + 'evidence/syringe-studio-v2.webp';
    film.src = base + 'evidence/syringe-studio-v2.mp4';
    const seek = slider(controls, 'Inspect the grip', 150, 0, t => {
      film.currentTime = t / 10;
      caption.textContent = t < 48 ? 'Full barrel' : t < 121 ? 'Plunger reach' : 'Finger support';
    });
    seek.disabled = true;
    film.onloadedmetadata = () => { seek.disabled = false; };
    film.onerror = () => {
      controls.hidden = true;
      photo('evidence/printed-prototype-grip.webp', 'The grip in hand');
      film.remove();
      caption.textContent = 'Printed prototype';
    };
    caption.textContent = 'Full barrel';
  } else if (id === 'tear') {
    photo('earlier-shadow-room-tear-preview.webp', 'The room');
    const forest = photo('forest-narration-detail.webp', 'The forest');
    function reveal(value) {
      forest.style.clipPath = 'inset(0 ' + (50 - value / 2) + '%)';
    }
    reveal(32);
    slider(controls, 'Open the seam', 100, 32, reveal);
    caption.textContent = 'Slide to open the seam';
  } else if (id === 'giggles') {
    photo('tutorial/board.jpg', 'Giggles classroom game');
    const prompt = add(parent, 'strong', 'A friend gives you a gift.');
    controls.before(prompt);
    button(controls, 'Please stop.', () => { caption.textContent = 'That sets a boundary. How could you show appreciation?'; });
    button(controls, 'Thank you!', () => { caption.textContent = 'Yes! You’ve thanked your friend for the gift.'; });
  } else {
    const grid = add(stage, 'div', '', 'pixel-sketch');
    for (let i = 0; i < 36; i++) {
      const cell = button(grid, '', () => cell.setAttribute('aria-pressed', cell.getAttribute('aria-pressed') !== 'true'));
      cell.setAttribute('aria-label', 'Row ' + (1 + Math.floor(i / 6)) + ', column ' + (i % 6 + 1));
      cell.setAttribute('aria-pressed', 'false');
    }
    button(controls, 'Clear drawing', () => {
      for (const cell of grid.children) cell.setAttribute('aria-pressed', 'false');
    });
  }
}
export function addPreview(article, project, link) {
  const study = studies[project.id];
  if (!study) return;
  const row = add(link.parentElement, 'div', '', 'studio-actions');
  row.append(link);
  const trigger = button(row, study.label, () => {
    const dialog = add(document.body, 'dialog', '', 'studio-dialog');
    dialog.dataset.study = project.id;
    dialog.setAttribute('aria-labelledby', 'studio-title');
    const head = add(dialog, 'header');
    add(head, 'strong', project.title);
    button(head, 'Close ×', () => dialog.close());
    const layout = add(dialog, 'div', '', 'studio-layout');
    const panel = add(layout, 'div', '', 'studio-panel');
    const copy = add(layout, 'div', '', 'studio-copy');
    add(copy, 'h2', study.title).id = 'studio-title';
    add(copy, 'p', study.decision);
    add(copy, 'p', study.result, 'studio-result');
    button(copy, 'Read case study →', () => {
      dialog.close();
      link.click();
    });
    scene(panel, project.id, study);
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  });
  trigger.setAttribute('aria-haspopup', 'dialog');
}
export function addFinding(parent, id, entries) {
  const study = studies[id];
  if (!study) return;
  const note = add(parent, 'div', '', 'studio-result');
  add(note, 'p', study.result);
  const destination = entries.find(entry => entry.section.id === 'case-' + study.chapter);
  if (destination) button(note, study.action + ' ↓', () => destination.jump.click());
}

export function mountStudio(grid, filters) {
  const all = filters.querySelector('[data-filter="all"]');
  const more = button(grid.parentElement, 'Explore all 8 projects ↓', () => {
    all.click();
    const next = grid.children[3]?.querySelector('.project-link');
    next?.focus({preventScroll:true});
    grid.children[3]?.scrollIntoView({block:'center'});
  });
  more.classList.add('studio-more');
  grid.after(more);
  const compact = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('studio-scrolled', !entry.isIntersecting);
  });
  compact.observe(document.querySelector('#top'));
  const title = document.querySelector('#hero-title');
  const portrait = document.querySelector('.hero-portrait');
  if (!title || !portrait || !all) return;
  title.replaceChildren('I design for ');
  function highlight(id, label, url) {
    const word = button(title, label, () => {
      if (!grid.querySelector('[data-project="' + id + '"]')) all.click();
      grid.querySelector('[data-project="' + id + '"] .studio-actions button')?.click();
    });
    word.setAttribute('aria-haspopup', 'dialog');
    const media = add(portrait, id === 'syringe' ? 'video' : 'img', '', 'studio-overlay');
    media.setAttribute('aria-hidden','true');
    if (id === 'syringe') {
      media.muted = media.playsInline = media.loop = true;
      media.preload = 'none';
      media.poster = './assets/cases/syringe/evidence/syringe-studio-v2.webp';
    }
    function show() {
      if (url && !media.hasAttribute('src')) media.src = url;
      media.classList.add('is-shown');
      if (media.play && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData)
        media.play().catch(() => {});
    }
    function hide() {
      media.classList.remove('is-shown');
      media.pause?.();
    }
    word.onpointerenter = event => { if (event.pointerType === 'mouse') show(); };
    word.onfocus = () => { if (word.matches(':focus-visible')) show(); };
    word.onpointerleave = word.onblur = word.onclick = hide;
  }
  highlight('connectaid', 'screens', grid.querySelector('[data-project="connectaid"] .project-art img')?.src || './assets/cases/connectaid/evidence/review-home.webp');
  title.append(' and the ');
  highlight('syringe', 'things we hold', './assets/cases/syringe/evidence/syringe-studio-v2.mp4');
  title.append('.');
}
