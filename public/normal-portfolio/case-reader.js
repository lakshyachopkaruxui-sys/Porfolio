import {mountSyringeRatingStudy} from './syringe-rating-study.js?v=79bc2c9f36e4';
import {mountDhanContent} from './dhan-drishti-content.js';
import {mountCaseSectionNav} from './case-section-nav.js?v=efabce796bf1';
import {mountCaseHeroArt} from './case-hero-art.js?v=20261110-approved-covers';
import {mountGigglesCover} from './cover-artwork.js?v=20261108-care-mockups';
import {mountCaseImageViewer} from './case-image-viewer.js?v=d2d49b657f17';
import {mountCaseVideo} from './case-video.js?v=20261104-project-evidence';
import {mountPixelManiaSpecimen} from './pixel-mania-presentation.js?v=20261109-state-trace';

function node(tag, text, parent, className) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (className) item.className = className;
  parent?.append(item);
  return item;
}

// Evidence is authored locally, but a broken URL must neither stop a whole case
// nor create an executable or unexpected remote-media destination.
function contentURL(value, {asset = false} = {}) {
  if (typeof value !== 'string' || !value.trim() || /[\\\u0000-\u001f\u007f]/.test(value) || value.startsWith('//')) return null;
  try {
    const base = new URL(import.meta.url);
    const url = new URL(value, base);
    if (url.username || url.password) return null;
    if (!asset) {
      if (['http:', 'https:'].includes(url.protocol)) return url;
      // Relative paths also work in the isolated file-based renderer tests.
      return !/^[a-z][a-z\d+.-]*:/i.test(value) && url.protocol === base.protocol && url.origin === base.origin ? url : null;
    }
    if (/[\\\u0000-\u001f\u007f?#%]/.test(decodeURIComponent(value))) return null;
    if (decodeURIComponent(url.pathname).split('/').some(part => part === '.' || part === '..')) return null;
    const roots = ['./assets/', '../bicycle-world/assets/', '../bicycle-world/dist/assets/'].map(root => new URL(root, base));
    return roots.some(root => url.protocol === root.protocol && url.origin === root.origin && url.pathname.startsWith(root.pathname)) ? url : null;
  } catch { return null; }
}

function figure(parent, visual) {
  const frame = node('figure', undefined, parent, 'story-figure');
  const source = contentURL(visual?.src, {asset: true});
  if (!source) {
    node('p', 'This process image is unavailable.', frame);
    if (visual?.caption) node('figcaption', visual.caption, frame);
    return;
  }
  if (visual.phone) frame.classList.add('story-figure-phone');
  if (visual.kind || visual.personal) frame.classList.add('story-figure-photo');
  const link = node('a', undefined, frame);
  link.href = source.href;
  link.target = '_blank'; link.rel = 'noopener';
  link.setAttribute('aria-label', `Open full-size image: ${visual.alt}`);
  const image = node('img', undefined, link);
  image.src = contentURL(visual.previewSrc, {asset: true})?.href || link.href; image.alt = visual.alt;
  image.width = visual.width; image.height = visual.height;
  image.style.maxWidth = `min(100%, ${visual.width}px)`; image.style.marginInline = 'auto';
  image.loading = 'lazy'; image.decoding = 'async';
  image.addEventListener('error', () => {
    frame.replaceChildren(); node('p', 'This process image is unavailable.', frame);
    if (visual.caption) node('figcaption', visual.caption, frame);
  }, {once: true});
  if (visual.caption || visual.sourcePage) {
    const caption = node('figcaption', visual.caption, frame);
    if (visual.sourcePage) {
      const source = contentURL(visual.sourcePage);
      if (source && ['https:', 'http:'].includes(source.protocol)) {
        const credit = node('a', 'Source', caption, 'story-image-source');
        credit.href = source.href; credit.target = '_blank'; credit.rel = 'noopener';
        credit.setAttribute('aria-label', `Image source for ${visual.alt} (opens in a new tab)`);
      }
    }
  }
}

// Decode the opening evidence while the visitor's current surface is still visible.
export async function prepareCaseOpening(opening, fallbackUrl) {
  const first = opening?.views?.[0];
  const url = first ? contentURL(first.previewSrc || first.src, {asset: true})?.href : fallbackUrl;
  if (!url) return null;
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  let timer;
  try {
    // A slow image must never withhold the whole written case.
    return await Promise.race([
      image.decode().then(() => image),
      new Promise(resolve => { timer = setTimeout(() => resolve(null), 950); }),
    ]);
  } catch { return null; }
  finally { clearTimeout(timer); }
}

function mountOpeningEvidence(figure, opening, preparedImage) {
  const views = opening.views.filter(view => contentURL(view.src, {asset: true}));
  if (!views.length) return false;
  figure.classList.add('opening-evidence');
  const frame = node('a', undefined, figure, 'opening-evidence-frame');
  frame.dataset.caseImage = '';
  frame.style.setProperty('--opening-ratio', String(views[0].width / views[0].height));
  frame.target = '_blank';
  frame.rel = 'noopener';
  let image = preparedImage || new Image();
  image.className = 'opening-source';
  frame.append(image);
  image.decoding = 'async';
  const tabs = node('div', undefined, figure, 'opening-options');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Choose a project artifact');
  const caption = node('figcaption', undefined, figure);
  caption.setAttribute('aria-live', 'polite');
  let visibleIndex = 0;
  let revision = 0;
  function paint(index, decodedImage) {
    const view = views[index];
    const src = contentURL(view.src, {asset: true}).href;
    frame.href = contentURL(view.fullSrc, {asset: true})?.href || src;
    frame.setAttribute('aria-label', 'Enlarge image: ' + view.alt);
    frame.dataset.fit = view.fit || 'contain';
    if (decodedImage && decodedImage !== image) {
      decodedImage.className = image.className;
      const previous = image;
      image.replaceWith(decodedImage);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && previous.complete && previous.naturalWidth && previous.animate) {
        frame.querySelector('.artifact-wipe')?.remove();
        previous.classList.add('artifact-wipe');
        previous.alt = '';
        previous.setAttribute('aria-hidden','true');
        frame.append(previous);
        const wipe = previous.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],
          {duration:260,easing:'cubic-bezier(.22,.75,.2,1)',fill:'both'});
        wipe.finished.then(()=>previous.remove(),()=>previous.remove());
      }
      image = decodedImage;
    }
    image.alt = view.alt;
    image.width = view.width;
    image.height = view.height;
    const preview = contentURL(view.previewSrc, {asset: true})?.href || src;
    if (image.src !== preview) image.src = preview;
    caption.textContent = view.caption;
    visibleIndex = index;
  }
  function select(index) {
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  async function show(index) {
    const ticket = ++revision;
    select(index);
    if (index === visibleIndex) {
      figure.removeAttribute('aria-busy');
      caption.textContent = views[index].caption;
      return;
    }
    figure.setAttribute('aria-busy', 'true');
    const preview = new Image();
    preview.src = contentURL(views[index].previewSrc || views[index].src, {asset: true}).href;
    try {
      await preview.decode();
    } catch {
      if (ticket !== revision || !figure.isConnected) return;
      figure.removeAttribute('aria-busy');
      select(visibleIndex);
      caption.textContent = views[visibleIndex].caption + ' Couldn’t load ' + views[index].label + '. Select it again to retry.';
      return;
    }
    if (ticket !== revision || !figure.isConnected) return;
    paint(index, preview);
    figure.removeAttribute('aria-busy');
  }
  const buttons = views.length > 1 ? views.map((view, index) => {
    const button = node('button', view.label, tabs);
    button.type = 'button';
    button.addEventListener('click', () => show(index));
    button.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % views.length; break;
        case 'ArrowLeft': next = (index + views.length - 1) % views.length; break;
        case 'Home': next = 0; break;
        case 'End': next = views.length - 1; break;
        default: return;
      }
      event.preventDefault();
      buttons[next].focus({preventScroll: true});
      show(next);
    });
    return button;
  }) : [];
  if (!buttons.length) tabs.remove();
  paint(0);
  select(0);
  return true;
}

function mountDecisionSpread(parent, decision) {
  const spread = node('div', undefined, parent, 'case-decision');
  const exhibits = node('div', undefined, spread, 'decision-exhibits');
  for (const exhibit of decision.exhibits) {
    const source = contentURL(exhibit.src, {asset: true});
    if (!source) continue;
    const card = node('figure', undefined, exhibits, 'decision-exhibit');
    const link = node('a', undefined, card, 'decision-art');
    link.href = contentURL(exhibit.fullSrc, {asset: true})?.href || source.href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.caseImage = '';
    const aspect = exhibit.crop ? exhibit.crop[2] / exhibit.crop[3] : exhibit.width / exhibit.height;
    link.style.setProperty('--exhibit-ratio', String(aspect));
    link.setAttribute('aria-label', `Enlarge: ${exhibit.label}`);
    const viewport = node('span', undefined, link, 'decision-art-viewport');
    const image = node('img', undefined, viewport);
    image.src = source.href;
    image.width = exhibit.width;
    image.height = exhibit.height;
    image.alt = exhibit.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    if (exhibit.crop) {
      // Show the exact control without rerasterising the author's full evidence sheet.
      const [x, y, width, height] = exhibit.crop;
      viewport.classList.add('decision-art-detail');
      viewport.style.aspectRatio = `${width} / ${height}`;
      link.style.maxWidth = `${width}px`;
      image.style.width = `${exhibit.width / width * 100}%`;
      image.style.left = `${-x / width * 100}%`;
      image.style.top = `${-y / height * 100}%`;
    } else if (exhibit.fit === 'cover') {
      image.style.objectFit = 'cover';
    }
    const enlarge = node('span', '+', link, 'decision-enlarge');
    enlarge.setAttribute('aria-hidden', 'true');
    const caption = node('figcaption', undefined, card);
    node('strong', exhibit.label, caption);
    caption.append(' ', exhibit.caption);
  }
  if (decision.ratings) {
    const table = node('table', undefined, spread, 'decision-ratings');
    node('caption', 'Average pilot ratings out of 10 · Three practitioners', table);
    const head = node('tr', undefined, node('thead', undefined, table));
    for (const label of ['Handling measure', 'Standard', 'Prototype']) {
      node('th', label, head).scope = 'col';
    }
    const body = node('tbody', undefined, table);
    for (const [label, standard, prototype] of decision.ratings) {
      const row = node('tr', undefined, body);
      node('th', label, row).scope = 'row';
      node('td', standard, row);
      node('td', prototype, row);
    }
  }
  const conclusion = node('div', undefined, spread, 'decision-conclusion');
  node('h4', decision.conclusion.label, conclusion);
  node('p', decision.conclusion.text, conclusion);
}

function evidenceBlocks(parent, blocks = [], {reader, cleanups} = {}) {
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    if (block.type === 'dhan-content') { mountDhanContent(parent, block.nodes, {reader, cleanups}); }
    else if (block.type === 'paragraph') node('p', block.text, parent, block.sourceNote ? 'story-body story-source-note' : 'story-body');
    else if (block.type === 'decision-spread') mountDecisionSpread(parent, block);
    else if (block.type === 'heading') node('h4', block.text, parent, 'story-block-heading');
    else if (block.type === 'supporting-artifacts') {
      const details = node('details', undefined, parent, 'story-disclosure');
      node('summary', block.title, details);
      const body = node('div', undefined, details, 'story-disclosure-body');
      evidenceBlocks(body, block.blocks, {reader, cleanups});
    }
    else if (block.type === 'details') {
      const disclosure = node('section', undefined, parent, 'story-disclosure');
      node('h4', block.title, disclosure);
      const body = node('div', undefined, disclosure, 'story-disclosure-body');
      evidenceBlocks(body, block.blocks, {reader, cleanups});
    }
    else if (block.type === 'list') {
      const list = node('ul', undefined, parent, 'story-block-list');
      block.items.forEach(text => node('li', text, list));
    } else if (block.type === 'points') {
      const points = node('div', undefined, parent, 'story-points');
      block.items.forEach((point, position) => {
        const row = node('div', undefined, points);
        node('span', String(position + 1).padStart(2, '0'), row, 'story-point-number');
        node('h4', point.title, row); node('p', point.body, row);
      });
    } else if (block.type === 'comparison') {
      const comparison = node('div', undefined, parent, 'story-comparison');
      const before = node('div', undefined, comparison);
      node('h4', block.beforeTitle || 'Earlier direction', before); node('p', block.before, before);
      const after = node('div', undefined, comparison);
      node('h4', block.afterTitle || 'What changed', after); node('p', block.after, after);
      if (block.note) node('p', block.note, parent, 'story-comparison-note');
    } else if (block.type === 'table') {
      if (block.caption) node('p', block.caption, parent, 'story-table-title').setAttribute('aria-hidden', 'true');
      const wrap = node('div', undefined, parent, 'story-table-scroll');
      wrap.tabIndex = 0; wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', block.caption || 'Project data table');
      const table = node('table', undefined, wrap, 'story-data-table');
      const headers = block.headers || block.columns || [];
      const stackOnNarrowScreens = headers.length > 2 && block.layout !== 'numeric';
      const showCellLabels = stackOnNarrowScreens || block.layout === 'numeric';
      table.classList.toggle('story-table-records', stackOnNarrowScreens);
      table.classList.toggle('story-table-numeric', block.layout === 'numeric');
      if (block.caption) node('caption', block.caption, table, 'visually-hidden');
      const thead = node('thead', undefined, table);
      const head = node('tr', undefined, thead);
      const body = node('tbody', undefined, table);
      // Preserve table navigation when a narrow screen lays each record out vertically.
      if (showCellLabels) {
        table.setAttribute('role', 'table');
        thead.setAttribute('role', 'rowgroup');
        head.setAttribute('role', 'row');
        body.setAttribute('role', 'rowgroup');
      }
      headers.forEach(label => {
        const th = node('th', label, head);
        th.scope = 'col';
        if (showCellLabels) th.setAttribute('role', 'columnheader');
      });
      (block.rows || []).forEach(row => {
        const tr = node('tr', undefined, body);
        if (showCellLabels) tr.setAttribute('role', 'row');
        row.forEach((text, column) => {
          const cell = node(column === 0 ? 'th' : 'td', undefined, tr);
          if (column === 0) cell.scope = 'row';
          if (showCellLabels) {
            cell.setAttribute('role', column === 0 ? 'rowheader' : 'cell');
            if (stackOnNarrowScreens || column > 0) {
              const label = node('span', headers[column], cell, 'story-cell-label');
              label.setAttribute('aria-hidden', 'true');
            }
          }
          cell.append(String(text));
        });
      });
    } else if (block.type === 'sources') {
      const list = node('ul', undefined, parent, 'story-block-list story-sources');
      for (const item of block.items || []) {
        const href = contentURL(item.href);
        if (!href || !['https:', 'http:'].includes(href.protocol)) continue;
        const row = node('li', undefined, list);
        const link = node('a', item.title, row);
        link.href = href.href; link.target = '_blank'; link.rel = 'noopener';
        link.setAttribute('aria-label', `${item.title} (opens in a new tab)`);
        if (item.note) node('p', item.note, row);
      }
    } else if (block.type === 'video') {
      cleanups.push(mountCaseVideo({parent, reader, media: block}));
    } else if (block.type === 'pixel-specimen') {
      cleanups.push(mountPixelManiaSpecimen({parent, block}));
    } else if (block.type === 'gallery') {
      const layout = block.layout === 'photos' ? 'story-photo-grid' : block.layout === 'components' ? 'story-component-grid' : 'story-phone-spread';
      const group = node('div', undefined, parent, `story-media-group ${layout}`);
      block.visuals.forEach(visual => figure(group, visual));
    } else if (block.type === 'figure') {
      const visuals = [block.visual];
      if (block.visual.phone) {
        while (blocks[index + 1]?.type === 'figure' && blocks[index + 1].visual.phone) visuals.push(blocks[++index].visual);
      }
      const group = node('div', undefined, parent, visuals.length > 1 ? 'story-media-group story-phone-spread' : 'story-media-group');
      visuals.forEach(visual => figure(group, visual));
    }
  }
}

/** A full reading surface with semantic content and optional interactive views. */
export function renderCaseStudy({reader, content, project, context, process, story, opening, preparedImage, artifact, artifactUrl, related, onRelated, mountCardTurn}) {
  const cleanups = [];
  const dispose = () => {
    for (const cleanup of cleanups.splice(0)) {
      try { cleanup(); } catch { /* A failed optional widget cannot retain other media or listeners. */ }
    }
  };
  try {
  content.replaceChildren();
  reader.dataset.project = project.id;
  const hero = node('header', undefined, content, 'story-hero');
  hero.id = 'case-top';
  const heroCopy = node('div', undefined, hero, 'story-hero-copy');
  const heroArt = node('figure', undefined, hero, 'story-hero-art case-hero-visual');
  const hasEvidence = opening?.views?.length && mountOpeningEvidence(heroArt, opening, preparedImage);
  if (opening) hero.classList.add('story-evidence-hero');
  const heroPresentation = hasEvidence ? null : mountCaseHeroArt(heroArt, {project, artifact, artifactUrl});
  const heroCaption = hasEvidence ? null : heroPresentation?.caption || context.artifactCaption || artifact.caption;
  if (project.id === 'dhan-drishti' && !hasEvidence) {
    const credit = node('figcaption', 'Paddy photograph by Sandhiya Rangasami (cropped). ', heroArt);
    node('a', 'Original photograph', credit).href = 'https://commons.wikimedia.org/wiki/File:Rice_paddies_closeup_view.jpg';
    credit.append(' / ');
    node('a', 'CC BY 4.0', credit).href = 'https://creativecommons.org/licenses/by/4.0/';
  } else if (heroCaption) node('figcaption', heroCaption, heroArt);
  node('p', project.status, heroCopy, 'story-status');
  const title = node('h2', project.title, heroCopy); title.id = 'case-title'; title.tabIndex = -1;
  node('p', opening?.intro || project.summary, heroCopy, 'story-intro');
  if (opening?.ownership) {
    const role = node('div', undefined, heroCopy, 'opening-ownership');
    node('h3', 'My contribution', role);
    node('p', opening.ownership, role);
  }
  if (story?.award || project.id === 'giggles') {
    const award = story?.award;
    node('p', `${award?.title || 'Best Project'} · ${award?.event || 'Meraki pre-grad show'}`, heroCopy, 'story-award');
  }
  const facts = node('dl', undefined, content, 'story-facts');
  for (const [label, value] of [['Project type', context.type || project.status], ['Duration', context.timeline], ['Team', context.team]]) {
    if (!value) continue;
    const group = node('div', undefined, facts, label === 'My contribution' ? 'story-role' : '');
    node('dt', label, group); node('dd', value, group);
  }
  if (!opening?.ownership && !story?.omitContribution) {
  const contribution = node('section', undefined, content, 'story-contribution');
  node('h3', 'My contribution', contribution);
  node('p', project.role, contribution);
  }
  const spreads = {
    'pixel-mania': ['One square becomes a drawing', [
      ['figma-exports/sketch-board.webp','Make room for the drawing','My early sketch puts the canvas in the centre and moves the controls to its edges.'],
      ['figma-exports/game-tutorial.webp','Teach one rule','The tutorial shows how repeated taps change the colour of a square.'],
      ['figma-exports/game-board.webp','Hand over the board','The same rule works across the grid. The player decides what to draw and when to stop.']]],
    'workplace-mode': ['What plays when the reply goes missing?', [
      ['audio-refinement/unconfirmed-track-detail.webp','A request goes unanswered','The driver asks for Open coast. With no reply, my prototype keeps City morning as the last confirmed track.'],
      ['audio-refinement/verified-track-detail.webp','Check without skipping again','Checking playback asks the simulated player what is playing. Its reply confirms Open coast without a second skip.']]],
    'jan-aushadhi': ['Before a patient makes the trip', [
      ['fieldwork/interview-visit.webp','Listen at the pharmacy','During fieldwork, one caregiver described calling ahead before travelling for medicines.'],
      ['evidence/purchase-sequence.webp','Find the point of uncertainty','Our purchase map shows what happens when stock runs out: wait, look elsewhere, or ask about an alternative.'],
      ['evidence/stock-confirmation-detail.webp','Confirm before collection','In our proposed service, the operator checks and prepares the medicine before sending a pickup message.']]],
    tear: ['Building a forest you can step into', [
      ['forest-ground-early.jpg','The first clearing','Tall grasses left bare strips across the foreground. Crossing the threshold exposed the gaps.'],
      ['forest-ground-revised.jpg','Bring the ground closer','Shorter grasses fill the gaps around the pond, carrying the landscape towards the viewer.'],
      ['final-forest-20261110.png','Inside the world','In the desktop prototype, water, rocks and deer give the clearing landmarks to explore.']]],
    'dhan-drishti': ['Who controls the water?', [
      ['visuals/era-present-v2.webp','The starting condition','This illustration places a farmer beside a dry inlet. The equipment is there, but water is out of reach.'],
      ['visuals/future-probable-v2.webp','A future of dependence','In one scenario, the farmer waits at a locked pump while a service operator checks the system.'],
      ['visuals/future-preferred-v2.webp','A future with local control','In my preferred scenario the farmer operates the handwheel. An advisor can help while the decision stays in the field.']]],
    syringe: ['From my sketch to the printed grip', [
      ['evidence/lakshya-sketches-1600.webp','Sketching the contact points','I explored where the thumb could rest and how two fingers could steady the barrel.'],
      ['evidence/maya-contact-detail-1200.webp','Giving the grip a shape','Varun modelled the curved thumb rest and the four-lobed finger support.'],
      ['evidence/prototype-contact.webp','Holding the printed part','We printed the grip so practitioners could try the support with their own hands.']]],
    giggles: ['One turn on the Giggles board', [
      ['field-visit/session-board-reader.jpg','Read the question','The phone gives the prompt. For a communication turn, the answer is a physical card.'],
      ['final-documentation/communication-cards.webp','Choose a response','The child chooses a phrase and taps its card on the reader beside the phone.'],
      ['evidence/child-correct.webp','See what happens','The phone confirms a correct response before the turn passes on.']]],
    connectaid: ['Entering a birth date', [
      ['evidence/birth-date-calendar.webp','The original form','Moving from the current month to a birth year meant stepping back through the calendar.'],
      ['evidence/birth-date-wheels.webp','The revised form','Separate day, month and year controls let patients go straight to the year they need.']]]
  };
  if (spreads[project.id]) {
    const [heading, plates] = spreads[project.id];
    const spread = node('section', undefined, content, 'field-spread');
    node('h3', heading, spread);
    const row = node('div', undefined, spread, 'field-plates');
    for (const [file, label, detail] of plates) {
      const plate = node('figure', undefined, row);
      const link = node('a', undefined, plate);
      link.href = contentURL('assets/cases/' + project.id + '/' + file, {asset:true}).href;
      link.dataset.caseImage = '';
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', 'Enlarge image: ' + label);
      const img = node('img', undefined, link);
      img.alt = label;
      img.loading = 'lazy';
      img.src = link.href;
      const caption = node('figcaption', undefined, plate);
      node('strong', label, caption);
      caption.append(detail);
    }
  }
  const layout = node('div', undefined, content, 'story-layout');
  const aside = node('aside', undefined, layout, 'story-index');
  node('p', 'Jump to', aside);
  const nav = node('nav', undefined, aside);
  nav.setAttribute('aria-label', 'Case-study sections');
  const main = node('div', undefined, layout, 'story-narrative');
  const entries = [];
  function section(id, title) {
    const section = node('section', undefined, main, 'story-section');
    section.id = `case-${id}`;
    const heading = node('h3', title, section); heading.tabIndex = -1;
    // One authored title names both the destination and its navigation link.
    const jump = node('a', title, nav);
    jump.href = location.href;
    jump.dataset.sectionTarget = section.id;
    entries.push({section, jump});
    return section;
  }
  const overview = section('overview', story?.overviewTitle || 'Overview');
  node('p', story?.intro || project.summary, overview, 'story-body story-overview-intro');
  if (story?.introBlocks?.length) evidenceBlocks(overview, story.introBlocks, {reader, cleanups});
  if (story?.communicationTurn?.length && mountCardTurn) mountCardTurn(overview, story.communicationTurn);
  const processSection = node('div', undefined, overview, 'story-process-summary');
  node('h4', 'Process at a glance', processSection);
  const sequence = node('ol', undefined, processSection, 'story-process');
  process.steps.forEach(([title, description, planned], index) => {
    const step = node('li', undefined, sequence, planned ? 'is-planned' : '');
    node('span', planned ? 'Next' : String(index + 1).padStart(2, '0'), step, 'story-step-number');
    const copy = node('div', undefined, step);
    node('h4', title, copy); node('p', description, copy);
    if (project.id === 'connectaid' && index < process.steps.length - 1) node('span', '→', step, 'story-phase-connector').setAttribute('aria-hidden', 'true');
  });
  // Project-specific context belongs with the overview, before the evidence chapters.
  if (story?.overviewBlocks?.length) evidenceBlocks(overview, story.overviewBlocks, {reader, cleanups});
  const sections = story?.sections || project.sections;
  for (const item of sections) {
    const panel = section(item.id, item.title);
    if (item.blocks?.length) evidenceBlocks(panel, item.blocks, {reader, cleanups});
    const personalReflection = item.figures?.some(visual => visual.personal);
    if (personalReflection) panel.classList.add('story-personal-reflection');
    const bodyParent = personalReflection ? node('div', undefined, panel, 'story-reflection-copy') : panel;
    for (const paragraph of item.body || []) node('p', paragraph, bodyParent, 'story-body');
    if (item.points?.length) {
      const points = node('div', undefined, panel, 'story-points');
      item.points.forEach((point, index) => {
        const row = node('div', undefined, points);
        node('span', String(index + 1).padStart(2, '0'), row, 'story-point-number');
        const copy = node('div', undefined, row);
        node('h4', point.title, copy); node('p', point.body, copy);
      });
    }
    if (item.flow) {
      if (item.flow.label) node('h4', item.flow.label, panel, 'story-flow-label');
      const flow = node('ol', undefined, panel, 'story-flow');
      item.flow.steps.forEach(step => {
        const row = node('li', undefined, flow);
        node('h4', step.title, row); node('p', step.body, row);
      });
    }
    if (item.states?.length) {
      const stateExplorer = node('div', undefined, panel, 'story-states');
      const controls = node('div', undefined, stateExplorer, 'story-state-controls');
      controls.setAttribute('role', 'group'); controls.setAttribute('aria-label', 'Explore interaction states');
      const stateView = node('div', undefined, stateExplorer, 'story-state-view');
      const stateTitle = node('h4', undefined, stateView);
      const stateContext = node('p', undefined, stateView);
      const stateResponse = node('p', undefined, stateView, 'story-state-response');
      const buttons = item.states.map((state, index) => {
        const button = node('button', state.name, controls); button.type = 'button';
        button.setAttribute('aria-pressed', String(index === 0));
        const show = () => { stateTitle.textContent = state.name; stateContext.textContent = state.context; stateResponse.textContent = state.response; };
        button.addEventListener('click', () => { buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button))); show(); });
        if (index === 0) show();
        return button;
      });
    }
    if (item.comparison) {
      const comparison = node('div', undefined, panel, 'story-comparison');
      const before = node('div', undefined, comparison); node('h4', 'Earlier direction', before); node('p', item.comparison.before, before);
      const after = node('div', undefined, comparison); node('h4', 'What changed', after); node('p', item.comparison.after, after);
      if (item.comparison.note) node('p', item.comparison.note, panel, 'story-comparison-note');
    }
    const versions = context.comparisons?.[item.id];
    if (versions?.length) {
      const comparison = node('div', undefined, panel, 'story-version-explorer');
      const controls = node('div', undefined, comparison, 'story-state-controls');
      controls.setAttribute('role', 'group'); controls.setAttribute('aria-label', 'Compare interface versions');
      const frame = node('figure', undefined, comparison, 'story-figure story-figure-phone');
      const link = node('a', undefined, frame); link.target = '_blank'; link.rel = 'noopener';
      const image = node('img', undefined, link); image.loading = 'lazy'; image.decoding = 'async';
      const caption = node('figcaption', undefined, frame);
      const buttons = versions.map((version, index) => {
        const button = node('button', version.label, controls); button.type = 'button';
        button.setAttribute('aria-pressed', String(index === 0));
        const show = () => {
          const source = contentURL(version.src, {asset: true});
          if (!source) {
            link.removeAttribute('href'); image.removeAttribute('src'); image.hidden = true;
            caption.textContent = 'This process image is unavailable.'; return;
          }
          image.hidden = false;
          link.href = source.href;
          link.setAttribute('aria-label', `Open full-size image: ${version.alt}`);
          image.src = link.href; image.alt = version.alt; image.width = version.width; image.height = version.height;
          caption.textContent = version.caption;
        };
        button.addEventListener('click', () => { buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button))); show(); });
        if (index === 0) show();
        return button;
      });
    }
    if (item.figures?.length) {
      const isPhoneSpread = item.figures.length > 1 && item.figures.every(visual => visual.phone);
      const media = node('div', undefined, panel, isPhoneSpread ? 'story-media-group story-phone-spread' : 'story-media-group');
      item.figures.forEach(visual => figure(media, visual));
    }
    if (item.evidence) node('p', item.evidence, panel, 'story-note');
    if (item.limitation) node('p', item.limitation, panel, 'story-note');
  }
  if (!story?.methodsInChapters) {
    const toolSection = section('tools', 'Tools and methods');
    const tools = node('dl', undefined, toolSection, 'story-tools story-tools-visible');
    process.tools.forEach(([name, description]) => {
      const row = node('div', undefined, tools, 'story-tool-row');
      node('dt', name, row);
      node('dd', description, row);
    });
    const methodList = node('ul', undefined, toolSection, 'story-methods');
    context.methods.forEach(method => node('li', method, methodList));
  }
  const topLink = node('a', 'Top', aside, 'story-top-link');
  node('span', '↑', topLink, 'story-top-arrow').setAttribute('aria-hidden', 'true');
  topLink.href = location.href;
  const goTop = event => {
    if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    title.focus({preventScroll: true});
    reader.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };
  topLink.addEventListener('click', goTop);
  cleanups.push(() => topLink.removeEventListener('click', goTop));
  if (project.id === 'syringe') mountSyringeRatingStudy(content, story);
  const designEntry = entries.find(entry => entry.section.id === 'case-overview');
  const heroActions = node('div', undefined, heroCopy, 'story-hero-actions');
  const shortcut = node('a', opening?.action || 'Follow the design process', heroActions, 'case-design-jump case-story-jump');
  shortcut.href = location.href;
  shortcut.addEventListener('click', event => {
    if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); designEntry.jump.click();
  });
  const turn = project.id === 'giggles' && content.querySelector('.giggles-turn');
  if (turn) {
    const playTurn = node('button', 'Try one turn', heroActions, 'normal-cta');
    playTurn.type = 'button';
    playTurn.addEventListener('click', () => {
      turn.querySelector('.giggles-turn-question').focus({preventScroll: true});
      turn.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  if (contentURL(story?.playable?.url)) {
    const play = node('a', story.playable.label || 'Play the game', heroActions, 'case-prototype-link case-play-link');
    play.href = story.playable.url;
    play.target = '_blank'; play.rel = 'noopener';
    play.setAttribute('aria-label', `${story.playable.label || 'Play the game'} (opens in a new tab)`);
  }
  if (contentURL(story?.prototype?.url)) {
    const prototype = node('a', story.prototype.label || 'Open prototype', heroActions, 'case-prototype-link');
    prototype.href = story.prototype.url;
    prototype.target = '_blank'; prototype.rel = 'noopener';
    prototype.setAttribute('aria-label', `${story.prototype.label || 'Open prototype'} (opens in a new tab)`);
  }
  const foot = node('footer', undefined, content, 'story-related');
  node('h3', 'Other projects', foot);
  const relatedGrid = node('div', undefined, foot, 'story-related-grid project-grid');
  for (const item of related) {
    if (!contentURL(item.href)) continue;
    const link = node('a', undefined, relatedGrid, 'story-related-card');
    link.href = item.href;
    const coverURL = contentURL(item.cover?.src, {asset: true});
    if (coverURL) {
      const frame = node('figure', undefined, link, `project-art art-${item.id} is-project-cover`);
      frame.style.aspectRatio = `${item.cover.width} / ${item.cover.height}`;
      const image = node('img', undefined, frame);
      image.src = coverURL.href;
      image.alt = item.cover.alt; image.width = item.cover.width; image.height = item.cover.height;
      image.loading = 'lazy'; image.decoding = 'async';
      if (item.id === 'giggles') mountGigglesCover(frame);
    }
    node('strong', item.title, link); node('span', item.status, link);
    link.addEventListener('click', event => {
      if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); onRelated(item.id, link);
    });
  }
  cleanups.push(mountCaseSectionNav({scroller: reader, nav, sections: entries.map(entry => entry.section)}));
  cleanups.push(mountCaseImageViewer({root: content, reader}));
  const progress = document.querySelector('#case-progress');
  const update = () => {
    const span = reader.scrollHeight - reader.clientHeight;
    if (progress) progress.value = span > 0 ? Math.round(reader.scrollTop / span * 100) : 100;
  };
  let frame = null;
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = null; update(); }); };
  reader.addEventListener('scroll', onScroll, {passive: true});
  cleanups.push(() => { reader.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); });
  update();
  frame = requestAnimationFrame(() => { frame = null; update(); });
  return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}
