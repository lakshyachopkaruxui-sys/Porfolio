import {mountChapterArt} from './chapter-art.js?v=2c991a8a0c34';
import {mountConnectAidEvidence} from './connectaid-finding.js?v=7d9f78ae2452';
import {openings} from './field-notes.js?v=b815ef4088b2';
import {installOverview, studyPlan} from './reading.js?v=9af2deb0d4d5';
import {mountSyringeRatingStudy} from './syringe-rating-study.js?v=79bc2c9f36e4';
import {mountDhanContent} from './dhan-drishti-content.js';
import {mountCaseSectionNav} from './case-section-nav.js?v=cb21b2952012';
import {mountCaseHeroArt} from './case-hero-art.js?v=20261110-approved-covers';
import {mountGigglesCover} from './cover-artwork.js?v=20261108-care-mockups';
import {mountCaseImageViewer} from './case-image-viewer.js?v=c4d5fd9a6db7';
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
  image.alt = visual.alt;
  image.width = visual.width; image.height = visual.height;
  image.style.maxWidth = `min(100%, ${visual.width}px)`; image.style.marginInline = 'auto';
  // WebKit can start a request the moment a connected image receives src.
  // Establish both its intrinsic size and lazy policy before that point.
  image.loading = link.href.endsWith('/android/receipt.png') ? 'eager' : 'lazy'; image.decoding = 'async';
  image.src = contentURL(visual.previewSrc, {asset: true})?.href || link.href;
  image.addEventListener('error', () => {
    // A failed preview must not remove the text reading or its source.
    const caption = frame.querySelector('figcaption');
    frame.replaceChildren();
    node('p', 'This process image is unavailable.', frame);
    if (caption) frame.append(caption);
  }, {once: true});
  if (source.pathname.includes('/giggles/evidence/teacher-') && visual.height / visual.width > 2.35) {
    frame.classList.add('teacher-scroll-figure');
    const handset = node('div', undefined, frame, 'teacher-handset');
    const screen = node('div', undefined, handset, 'teacher-viewport');
    screen.tabIndex = 0;
    screen.setAttribute('role', 'region');
    screen.setAttribute('aria-label', visual.caption + '. Scroll to read this screen.');
    screen.append(image);
    link.textContent = 'Open full-size image';
    link.dataset.scrollOriginal = '';
    frame.append(link);
    node('span', 'Scroll inside the phone', frame, 'teacher-scroll-hint');
  }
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
  image.fetchPriority = 'high';
  image.src = url;
  let timer;
  try {
    // Keep the same in-flight request if the written study is ready first.
    // The opening frame already reserves this image's aspect ratio.
    return await Promise.race([
      image.decode().then(() => image),
      new Promise(resolve => { timer = setTimeout(() => resolve(image), 280); }),
    ]);
  } catch { return null; }
  finally { clearTimeout(timer); }
}

// A change of plate reveals a detail worth looking for in the second artefact.
// Each drawing is an editorial cue. The images themselves stay untouched.
const observations = {
  connectaid: [
    'The first tap',
    'We sketched several ways into a consultation. In testing, people began by typing the specialty.',
    'M8 9L37 6 39 50 11 53ZM13 15L32 13 33 20 14 22ZM15 29l8-1m-8 6 5-1M47 17l18-2 1 21-14 2M51 21l9-1m-9 5 6-1M28 49l-1-18q1-5 4-2l3 11 3-2 4 2 3-1 4 5q1 5-2 12m-13 1-10-9q-2-5 5-2M25 26l-4-3m12 1 3-4'
  ],
  syringe: [
    'The finger rests',
    'Varun’s model shows the curved thumb rest and four finger supports. I kept the original 74 mm of plunger travel.',
    'M17 14q-5-10 4-9l20 19 15-13q6-3 8 4l-6 7q13 7 1 13l-8-2-1 8q-3 5-8 0l1-9-21-19ZM18 5q-12 2-13 18 1 6 9 5l12-12M34 21l-8 10m18 3-9 11L24 36l7-10M16 52l20-1m-15-4-6 5 6 4m10-9 6 4-6 5M46 25l8-8'
  ],
  giggles: [
    'Two places to look',
    'The phone shows the question. The reader takes the answer. During play, some children reached for the phone first.',
    'M6 13L63 9 67 48 10 53ZM24 19l22-1 1 12-22 1ZM27 21l15-1 1 7-15 1ZM29 36l13-1 1 10-13 1ZM12 18l7-1 1 7-7 1ZM50 16l8-1 1 7-7 1ZM14 37l6-1 1 7-6 1ZM51 35l7-1 1 6-7 1M13 4Q33 4 36 15l-6-4M36 15l1-6M60 55Q47 56 44 43l5 4M44 43l-1 7'
  ],
  'pixel-mania': [
    'Before the first pixel',
    'My Figma flow asks for a name before the tutorial. I took both steps out of the comparison board to isolate the act of drawing.',
    'M9 10L60 9 61 46 10 47ZM17 17l6 0 0 6 6 0 0-6 6 0 0 6 5 0 0 6-6 0 0 5-10 0 0-5-7 0ZM17 39l19-1M44 26l20 12-9 1 6 12-5 3-6-12-6 6ZM48 13l1 6m8-4-4 6'
  ],
  'workplace-mode': [
    'One driver’s delay',
    'A driver recalled checking the screen while waiting for a song to change. I used that delay to compare two ways of showing a pending request.',
    'M8 12l14-2 2 14-15 2ZM28 9l13 1-1 14-13-1ZM47 11l15-3 2 13-15 3ZM10 31l14-2 1 14-14 2ZM29 29l13-1 1 14-13 1ZM32 32l6-1m-6 5 5-1M26 37q-2-12 10-12 13-1 12 12-1 9-12 10-11 0-10-10M45 44l13 11 4-4-14-10'
  ],
  'jan-aushadhi': [
    'At the counter',
    'I designed the card in Hindi and English. In my proposal a scan identifies the patient, who chooses which prescription to share on their phone.',
    'M7 16Q5 12 13 12L58 7Q63 7 63 11L66 41Q67 45 62 45L14 51Q9 51 10 46ZM10 22l52-6M19 30a4 4 0 1 1 8-1 4 4 0 1 1-8 1M16 41q2-11 13-4l1 3ZM35 26l20-2m-20 7 13-1m-13 7 19-2M11 53l33-4'
  ],
  tear: [
    'On the other side',
    'While the seam is open, Ocean is a glimpse. Holding it open puts the visitor inside the scene, able to look around.',
    'M6 21q14-7 31 2 6 4 17-2l-5-9 8 4 8-5-3 11q-5 13-23 14Q14 41 6 21ZM14 24l2 0m-6 4 14 1 6-3m4 3q-7 13 9 6M10 46q5-5 11-1t12 0 13 0 13 0M22 8l1 4m-7-2 2 5m12-6-2 4'
  ],
  'dhan-drishti': [
    'When the mist stops',
    'In this concept the pump supplies the roots directly. The backup needs to keep the roots wet until someone can repair the pump.',
    'M5 23l59-2 1 5-58 2ZM11 29l1 23 50-1 1-23M34 21q-3-11-12-14 11 0 14 12 2-12 14-15-9 6-11 17M32 27q-5 6-5 16m9-16-3 10 2 6m5-16 4 12m0-12 6 9M17 42l5-4m-5 8 7-3M56 41l-5-2m5 7-6-3'
  ]
};
function showObservation(figure,caption,index,view) {
  const info=observations[figure.closest('#case-reader')?.dataset.project];
  if(index!==1 || !info) {
    caption.classList.remove('art-observation');
    caption.textContent=view.caption;
    return;
  }
  const [label,argument,stroke]=info;
  caption.classList.add('art-observation');
  caption.replaceChildren();
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 72 60');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',stroke);
  path.setAttribute('pathLength','1');
  svg.append(path);
  caption.append(svg);
  const wording=node('span',undefined,caption);
  node('strong',label,wording);
  wording.append(argument);
}

// Text stays native at reading size. The linked, enlargeable illustration stays intact.
function setStudioPanel(frame, src) {
  frame.querySelector('.studio-panel')?.remove();
  const key = /\/decisions\/(connectaid|giggles|jan-aushadhi)\.svg/.exec(src)?.[1];
  if (!key) return;
  const panel = document.createElement('span');
  panel.className = 'studio-panel';
  panel.setAttribute('aria-hidden', 'true');
  const add = (el, text, cls) => {
    const child=document.createElement('span');
    child.className=cls;
    if(text) child.textContent=text;
    el.append(child);
    return child;
  };
  if (key==='connectaid') {
    add(panel,'Search by specialty','studio-heading');
    add(panel,'Type a specialty','studio-query');
    for(const [label, action] of [['Before','Start at the tiles'],['Revision','Book from search']]) {
      const line=add(panel,'','studio-step');
      add(line,label,'studio-stage');
      add(line,action,'studio-result');
    }
  } else if (key==='giggles') {
    add(panel,'Who needed a hint?','studio-heading');
    for (const [name, kind] of [['Right on the first try','check'],['Right after a hint','hint']]) {
      const row=add(panel,'','studio-score');
      add(row,'','studio-'+kind);
      add(row,name,'studio-result');
      add(row,'1 point','studio-points');
    }
  } else {
    add(panel,'Tablets + ORS','studio-heading');
    add(panel,'Example','studio-example');
    for(const [name, distance, items, rate, status] of [['Park Lane','600 m','Tablets','₹12','ORS missing'],['Market Road','1.2 km','Tablets + ORS','₹20','Both listed']]){
      const stop=add(panel,'','studio-pharmacy');
      add(stop,name,'studio-branch');
      add(stop,distance,'studio-distance');
      add(stop,items,'studio-items');
      add(stop,rate,'studio-price');
      add(stop,status,'studio-stock');
    }
  }
  frame.prepend(panel);
}

function mountOpeningEvidence(figure, opening, preparedImage) {
  const views = opening.views.filter(view => contentURL(view.src, {asset: true}));
  if (!views.length) return false;
  figure.classList.add('opening-evidence');
  const frame = node('a', undefined, figure, 'opening-evidence-frame');
  frame.dataset.caseImage = '';
  (()=>{const el=frame;if(el.closest('#case-reader')?.dataset.project!=='syringe')return;
 const mark=document.createElement('span');mark.className='grip-contour';mark.setAttribute('aria-hidden','true');el.append(mark)})();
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
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('reduce-motion') && previous.complete && previous.naturalWidth && previous.animate) {
        frame.querySelector('.artifact-wipe')?.remove();
        previous.classList.add('artifact-wipe');
        previous.alt = '';
        previous.setAttribute('aria-hidden','true');
        frame.append(previous);
        const wipe = previous.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],
          {duration:300,easing:'cubic-bezier(.22,.75,.2,1)',fill:'both'});
        wipe.finished.then(()=>previous.remove(),()=>previous.remove());
      }
      image = decodedImage;
    }
    setStudioPanel(frame,src);
    image.alt = view.alt;
    image.width = view.width;
    image.height = view.height;
    const preview = contentURL(view.previewSrc, {asset: true})?.href || src;
    if (image.src !== preview) image.src = preview;
    showObservation(figure,caption,index,view);
    figure.dataset.activeView = String(index);
    visibleIndex = index;
  }
  function select(index) {
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  async function show(index) {
    const ticket = ++revision;
    figure.querySelector('figcaption')?.classList.remove('art-retry');
    select(index);
    if (index === visibleIndex) {
      figure.removeAttribute('aria-busy');
      showObservation(figure,caption,index,views[index]);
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
      caption.classList.remove('art-observation');
      caption.classList.add('art-retry');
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
    image.width = exhibit.width;
    image.height = exhibit.height;
    image.alt = exhibit.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = source.href;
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
      const disclosure = node('details', undefined, parent, 'story-disclosure');
      node('summary', block.title, disclosure);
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
      const stackOnNarrowScreens = headers.length >= 2 && block.layout !== 'numeric';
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
  if(project.id==='dhan-drishti'){
    opening={...opening,views:[
      {label:'Paddy',src:'./assets/project-covers/evidence/dhan-drishti-paddy-editorial.webp',width:1280,height:670,fit:'cover',alt:'Green rice plants and grain heads in the field.',caption:'Paddy photograph by Sandhiya Rangasami (cropped).'},
      {label:'Roots',src:'./assets/cases/dhan-drishti/visuals/roots-in-mist.webp',width:1408,height:768,fit:'contain',alt:'Concept drawing showing rice roots suspended above a nutrient mist.',caption:'A concept drawing of the pump supplying mist to exposed roots.'},{"label": "Failure", "src": "assets/decisions/dhan-drishti.svg", "alt": "Scenario comparison. A paddy can be irrigated manually. In the imagined mist chamber a second pump is needed.", "caption": "In my mist chamber scenario, the backup buys time for a repair. How long it must last is still an open question.", "width": 800, "height": 420, "fit": "contain"}
    ]};
  }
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
  node('p', project.status || context.type, heroCopy, 'story-status');
  const title = node('h2', (project.id==='syringe'?'20 cc Syringe':project.title).replace(/(\d) cc\b/g, '$1\u00a0cc'), heroCopy); title.id = 'case-title'; title.tabIndex = -1;
  const summary = node('dl', undefined, heroCopy, 'story-intro project-brief');
  summary.setAttribute('aria-label', 'Project summary');
  const brief = openings[project.id];
  for (const key of ['what', 'why', 'how']) {
    const pair = node('div', undefined, summary);
    node('dt', key[0].toUpperCase() + key.slice(1), pair);
    node('dd', brief[key], pair);
    pair.dataset.question = key;
  }
  if (story?.award || project.id === 'giggles') {
    const award = story?.award;
    node('p', `${award?.title || 'Best Project'} · ${award?.event || 'Meraki pre-grad show'}`, heroCopy, 'story-award');
  }
  const layout = node('div', undefined, content, 'story-layout');
  const aside = node('aside', undefined, layout, 'story-index');
  node('p', 'Jump to', aside);
  const nav = node('nav', undefined, aside);
  nav.setAttribute('aria-label', 'Case-study sections');
  const main = node('div', undefined, layout, 'story-narrative');
  const entries = [];
  const plan=studyPlan[project.id];
  function section(id, title) {
    const supporting=id!=='overview' && !plan.chapters.includes(id);
    const section = node(supporting?'details':'section', undefined, main, 'story-section');
    if(supporting){
      section.classList.add('chapter-note');
      section.addEventListener('toggle',()=>{
        if(!section.open)for(const video of section.querySelectorAll('video'))video.pause();
      });
    }
    section.id = `case-${id}`;
    const heading = node('h3', title, supporting?node('summary',undefined,section):section); heading.tabIndex = -1;
    section.setAttribute('aria-labelledby', heading.id = section.id + '-heading');
    // One authored title names both the destination and its navigation link.
    const jump = node('a', title, nav);
    jump.href = location.href;
    jump.dataset.sectionTarget = section.id;
    entries.push({section, jump});
    return section;
  }
  const overview = section('overview', plan.title);
  node('p', story?.intro || project.summary, overview, 'story-body story-overview-intro');
  if (story?.introBlocks?.length) evidenceBlocks(overview, story.introBlocks, {reader, cleanups});
  if (story?.communicationTurn?.length && mountCardTurn) mountCardTurn(overview, story.communicationTurn);
  // Project-specific context belongs with the overview, before the evidence chapters.
  if (story?.overviewBlocks?.length) evidenceBlocks(overview, story.overviewBlocks, {reader, cleanups});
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
  const sections = story?.sections || project.sections;
  for (const item of sections) {
    const panel = section(item.id, plan.headings[item.id] || item.title);
    if (plan.headings[item.id]) panel.dataset.originalTitle = item.title;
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
  const topLink = node('a', 'Top', aside, 'story-top-link');
  node('span', '↑', topLink, 'story-top-arrow').setAttribute('aria-hidden', 'true');
  topLink.href = location.href;
  const goTop = event => {
    if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.delete('chapter');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    title.focus({preventScroll: true});
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
    reader.scrollTo({top: 0, behavior:quiet ? 'instant' : 'smooth'});
  };
  topLink.addEventListener('click', goTop);
  cleanups.push(() => topLink.removeEventListener('click', goTop));
  if (project.id === 'syringe') mountSyringeRatingStudy(content, story);
  if (project.id === 'connectaid') mountConnectAidEvidence(content, story);
  const designEntry = entries.find(entry => entry.section.id === 'case-overview');
  const heroActions = node('div', undefined, heroCopy, 'story-hero-actions');
  node('button', 'Role and findings', heroActions, 'case-design-jump case-story-jump').type='button';
  // Use the project's own hosted URL in both places. Keep this reader
  // and its current position available while the experience is open.
  const tear=project.id==='tear';
  const original=contentURL(tear ? story?.prototype?.url :
    project.id==='pixel-mania' ? story?.playable?.url : undefined);
  if(original?.protocol==='https:'){
    const label=tear ? 'Visit TEAR' : 'Play Pixel Mania';
    const visit=parent=>{
      const link=node('a',undefined,parent,'project-visit');
      link.href=original.href;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.setAttribute('aria-label',label+' (opens in a new tab)');
      link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4"/><path d="M10 7.7l6.5 4.3L10 16.3Z" fill="currentColor" stroke="none"/></svg>';
      link.append(label);
      return link;
    };
    const entry=visit(heroActions);
    const last=entries.find(e=>e.section.id==='case-'+plan.chapters.at(-1)).section;
    const finish=node('div',undefined,last,'project-finish');
    const exit=visit(finish);
    if(tear){
      const tip=node('span','TEAR requires a desktop or Meta Quest.',heroActions,'project-device');
      tip.id='tear-devices';
      entry.setAttribute('aria-describedby',tip.id);
      const help=node('p','Use a mouse and keyboard on desktop, or hand tracking in Meta Quest Browser.',finish,'project-device');
      help.id='tear-instructions';
      exit.setAttribute('aria-describedby',help.id);
    }
  }
  installOverview({project,content,layout,heroActions,entries,opening,context,cleanups,hasOriginal:!!original});


  const resources = node('div', undefined, content, 'study-resources');
  designEntry.section.querySelector('.study-credit')?.after(resources);
  const turn = project.id === 'giggles' && content.querySelector('.giggles-turn');
  if (turn) {
    const playTurn = node('button', 'Play a full communication turn', resources, 'normal-cta');
    playTurn.type = 'button';
    playTurn.addEventListener('click', () => {
      turn.querySelector('.giggles-turn-question').focus({preventScroll: true});
      turn.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  if (!original && contentURL(story?.playable?.url)) {
    const play = node('a', story.playable.label || 'Play the game', resources, 'case-prototype-link case-play-link');
    play.href = story.playable.url;
    play.target = '_blank'; play.rel = 'noopener';
    play.setAttribute('aria-label', `${story.playable.label || 'Play the game'} (opens in a new tab)`);
  }
  if (story?.screenChapter) {
    const target = entries.find(entry => entry.section.id === 'case-' + story.screenChapter.id);
    if (target) {
      const screens = node('a', story.screenChapter.label, resources, 'case-prototype-link');
      screens.href = target.jump.href;
      screens.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        target.jump.click();
      });
    }
  }
  if (!original && contentURL(story?.prototype?.url)) {
    const prototype = node('a', story.prototype.label || 'Open prototype', resources, 'case-prototype-link');
    prototype.href = story.prototype.url;
    prototype.target = '_blank'; prototype.rel = 'noopener';
    prototype.setAttribute('aria-label', `${story.prototype.label || 'Open prototype'} (opens in a new tab)`);
  }
  if (!resources.children.length) resources.remove();
  const questions = {
    connectaid:'Can someone book a doctor straight from search?',
    syringe:'Does a more secure grip make it easier to set a dose?',
    giggles:'What does a teacher miss when two players get the same score?',
    'pixel-mania':'How many taps does it take to draw a name in magenta?',
    'workplace-mode':'Did the song change, or did the screen just register a tap?',
    'jan-aushadhi':'Would you walk further to collect both medicines?',
    tear:'Can you peek into a world without stepping through?',
    'dhan-drishti':'Who gets the mist running again if a pump fails at night?'
  };
  const foot = node('footer', undefined, content, 'story-related');
  node('h3', 'More projects', foot);
  const relatedGrid = node('div', undefined, foot, 'story-related-grid project-grid');
  // Reserve the full artwork boxes but start related-project transfers only
  // when the visitor approaches the end, including on deep links.
  const loadCovers = [];
  for (const item of related) {
    if (!contentURL(item.href)) continue;
    const link = node('a', undefined, relatedGrid, 'story-related-card');
    link.href = item.href;
    const coverURL = contentURL(item.cover?.src, {asset: true});
    if (coverURL) {
      const frame = node('figure', undefined, link, `project-art art-${item.id} is-project-cover`);
      frame.style.aspectRatio = `${item.cover.width} / ${item.cover.height}`;
      const image = node('img', undefined, frame);

      image.alt = item.cover.alt; image.width = item.cover.width; image.height = item.cover.height;
      image.loading = 'lazy'; image.decoding = 'async';
      loadCovers.push(() => {
        image.src = coverURL.href;
        if (item.id === 'giggles') mountGigglesCover(frame);
      });
    }
    node('strong', item.title, link); node('span', questions[item.id] || item.status, link);
    link.addEventListener('click', event => {
      if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); onRelated(item.id, link);
    });
  }
  const revealCovers = () => loadCovers.splice(0).forEach(load => load());
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        near.disconnect();
        revealCovers();
      }
    }, {root:reader,rootMargin:'1500px 0px'});
    near.observe(foot);
    foot.addEventListener('focusin',revealCovers);
    cleanups.push(() => {
      near.disconnect();
      foot.removeEventListener('focusin',revealCovers);
    });
  } else revealCovers();
  mountChapterArt(project.id,content);
  mountDecisionTrail(reader,layout,project.id,entries,cleanups);
  cleanups.push(mountCaseSectionNav({scroller: reader, nav, sections: entries.map(entry => entry.section)}));
  cleanups.push(mountCaseImageViewer({root: content, reader}));
  return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}

// Present the decision trail at the boundary between the project introduction
// and its longer record. All links reuse the chapter reader's navigation.
function mountDecisionTrail(reader,layout,id,entries,cleanups) {
  const trails = {
  "jan-aushadhi": [
    {
      "chapter": "case-service-models",
      "label": "From call to counter",
      "detail": "Our flow model showed that stock could change between a family’s phone call and their visit to the pharmacy."
    },
    {
      "chapter": "case-opportunity",
      "label": "The missing sachet",
      "detail": "In my example, ₹12 buys only the tablets, so the receipt keeps the missing ORS in view."
    },
    {
      "chapter": "case-next",
      "label": "One trip or two?",
      "detail": "I’d ask caregivers what they expect to collect and pay, then check whether one visit actually fills the prescription."
    }
  ],
  "syringe": [
    {
      "chapter": "case-research",
      "label": "Pain after extended use",
      "detail": "In our survey covering several syringe sizes, 16 of 25 people at Vishwaraj Hospital reported pain after extended use."
    },
    {
      "chapter": "case-solution",
      "label": "Reversing the grip",
      "detail": "I curved the thumb rest for pushing and rounded the underside of the flange for drawing fluid."
    },
    {
      "chapter": "case-evaluation",
      "label": "The leaking prototype",
      "detail": "Three practitioners rated the grip more secure but felt less precise setting a dose, and the print leaked under pressure."
    }
  ],
  "giggles": [
    {
      "chapter": "case-feedback",
      "label": "Two ways to score",
      "detail": "I gave one point for a correct answer on the first try or after a hint."
    },
    {
      "chapter": "case-testing",
      "label": "Help at the table",
      "detail": "At Vishwansh Foundation, teachers guided early attempts, so completing a turn couldn’t tell us whether a child played independently."
    },
    {
      "chapter": "case-findings",
      "label": "Where children reached",
      "detail": "Some players reached for the phone to answer, so I’d test a matching symbol on the prompt, deck and tray."
    }
  ],
  "connectaid": [
    {
      "chapter": "case-synthesis",
      "label": "A return visit",
      "detail": "We gave Records a permanent tab so patients returning for a report could skip the booking steps."
    },
    {
      "chapter": "case-testing",
      "label": "A missed tab",
      "detail": "In sessions with six people, some missed the bottom bar, so we thickened the line above the active tab."
    },
    {
      "chapter": "case-reflection",
      "label": "Last month’s prescription",
      "detail": "The marker points to Home at launch, so I’d test whether patients can find a prescription without naming Records."
    }
  ],
  "pixel-mania": [
    {
      "chapter": "case-exhibition",
      "label": "A name in blue",
      "detail": "A visitor spelled “Payal” in blue, the first colour in the cycle, and I wondered how much the order mattered."
    },
    {
      "chapter": "case-iteration",
      "label": "The cost of magenta",
      "detail": "I calculated that filling 18 blank squares in magenta takes 72 taps by cycling or 19 with a palette."
    },
    {
      "chapter": "case-reflection",
      "label": "A single wrong square",
      "detail": "I’d time both filling a block and repairing one square to see when choosing a colour once helps."
    }
  ],
  "workplace-mode": [
    {
      "chapter": "case-task",
      "label": "Waiting for a song",
      "detail": "One driver recalled checking the screen repeatedly during a slow song change, which gave me a specific delay to investigate."
    },
    {
      "chapter": "case-constraints",
      "label": "Avoiding a second skip",
      "detail": "When a reply goes missing, my dashboard lets drivers check what’s playing without sending another skip."
    },
    {
      "chapter": "case-reflection",
      "label": "Does the panel help?",
      "detail": "I’d drop the extra panel if drivers identify the last confirmed song just as accurately with the status message alone."
    }
  ],
  "tear": [
    {
      "chapter": "case-first-feedback",
      "label": "A spoken cue",
      "detail": "One desktop visitor repeated the pull after a spoken cue, so I kept the gesture and added visible instructions."
    },
    {
      "chapter": "case-forest",
      "label": "Looking down in Forest",
      "detail": "Headset visitors noticed bare ground, so I varied the grass height and filled the gaps beside the pond."
    },
    {
      "chapter": "case-evaluation",
      "label": "Turning in the headset",
      "detail": "I checked movement on desktop, but I still need to measure frame times while turning in Forest on Quest 3S."
    }
  ],
  "dhan-drishti": [
    {
      "chapter": "case-scenario",
      "label": "A night without mist",
      "detail": "I imagined a pump failing after dark to trace who could restore the spray before the backup ran out."
    },
    {
      "chapter": "case-literature",
      "label": "What the sources supported",
      "detail": "A review flagged clogged misters, but I couldn’t verify how long rice roots tolerate a break in the spray."
    },
    {
      "chapter": "case-next",
      "label": "The repair clock",
      "detail": "I’d compare the time a grower and technician need to restore the spray with how long the backup lasts."
    }
  ]
};
  const choices = {
    "jan-aushadhi":["Before the second trip", "patient-app","selected-service","next"],
    "syringe":["What changed in the hand", "prototype","reflection"],
    "giggles":["What a point can hide", "interaction","reflection"],
    "connectaid":["Coming back for a report", "product","reflection"],
    "pixel-mania":["One colour, many taps", "interaction","reflection"],
    "workplace-mode":["Did the track change?", "findings","reflection"],
    tear:["Learning to cross", "doorway","current-result","reflection"],
    "dhan-drishti":["Buying time for a repair", "concepts","next"]
  };
  const main=layout.querySelector('.story-narrative');
  if(!main||!trails[id]||!choices[id])return;
  const [question,...keep]=choices[id];
  const linked=trails[id].map(step=>entries.find(e=>e.section.id===step.chapter));
  if(linked.some(e=>!e))return;
  const create=(parent,tag,classname,text)=>{
    const n=document.createElement(tag);
    n.className=classname;
    if(tag==='button') n.type='button';
    if(text)n.textContent=text;
    parent.append(n);
    return n;
  };
  const bar=document.createElement('div');
  bar.className='reading-choice';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Reading depth');
  const short=create(bar,'button','brief-mode','Key decisions');
  const full=create(bar,'button','full-mode','Full study');
  main.prepend(bar);
  const trail=document.createElement('section');
  trail.className='ink-trail';
  trail.setAttribute('aria-label','Key decisions with links to the evidence');
  bar.after(trail);
  create(trail,'h3','ink-question',question);
  const list=create(trail,'ol','ink-rows');
  const active=new URL(location.href).searchParams.has('chapter');
  let compact=false, back;
  for(const {section} of entries) {
    if(main.contains(section)&&!keep.includes(section.id.slice(5)))section.classList.add('detailed-record');
  }
  function setReading(value){
    compact=value;
    layout.classList.toggle('short-journey',compact);
    trail.hidden=!compact;
    short.setAttribute('aria-pressed',String(compact));
    full.setAttribute('aria-pressed',String(!compact));
    back?.remove();back=null;
    reader.dispatchEvent(new Event('scroll'));
  }
  function reveal(el){
    el.focus({preventScroll:true});
    const top=reader.scrollTop+el.getBoundingClientRect().top-reader.querySelector('.reader-portfolio-bar').getBoundingClientRect().bottom-24;
    reader.scrollTo({top,behavior:'instant'});
  }
  function skim(){
    if(!compact){
      const u=new URL(location.href);
      if(u.searchParams.has('chapter')){u.searchParams.delete('chapter');history.replaceState(history.state,'',u)}
      setReading(true);
    }
  }
  short.addEventListener('click',()=>{skim();reveal(short)});
  full.addEventListener('click',()=>{setReading(false);reveal(full)});
  // Capture before chapter geometry, focus or scroll offsets are measured.
  for(const entry of entries){
    entry.jump.addEventListener('click',event=>{
      if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      if(compact && main.contains(entry.section))setReading(false);
      else if(back){back.remove();back=null;}
    },true);
  }
  trails[id].forEach((point,k)=>{
    const entry=linked[k];
    const item=create(list,'li','ink-point');
    const link=create(item,'button','ink-link');
    link.setAttribute('aria-controls',point.chapter);
    create(link,'span','ink-index','0'+(k+1)).setAttribute('aria-hidden','true');
    const copy=create(link,'span','ink-copy');
    create(copy,'strong','ink-label',point.label);
    create(copy,'span','ink-detail',point.detail);
    create(link,'span','ink-arrow','↘').setAttribute('aria-hidden','true');
    link.addEventListener('click',()=>{
      entry.jump.click();
      const h=entry.section.querySelector('h3');
      back=create(entry.section,'button','evidence-return trail-return','← Back to key decisions');
      h.after(back);
      back.addEventListener('click',()=>{skim();reveal(link)});
    });
  });
  setReading(!active);
  // On a history restore the original scroll position belongs to a specific depth.
  const onBeforePrint=()=>layout.classList.remove('short-journey');
  const onAfterPrint=()=>layout.classList.toggle('short-journey',compact);
  window.addEventListener('beforeprint',onBeforePrint);
  window.addEventListener('afterprint',onAfterPrint);
  cleanups.push(()=>{window.removeEventListener('beforeprint',onBeforePrint);window.removeEventListener('afterprint',onAfterPrint)});
}
