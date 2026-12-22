import {mountReviewEvidence, openReviewEvidence} from './review-evidence.js?v=0d0f7e18981b';
export {openReviewEvidence};
import {mountSyringeRatingStudy} from './syringe-rating-study.js?v=fa0ab5182ec8';
import {mountDhanContent} from './dhan-drishti-content.js';
import {mountCaseSectionNav} from './case-section-nav.js?v=d5324d12606e';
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
    const caption = frame.querySelector('figcaption');
    frame.replaceChildren(); node('p', 'This process image is unavailable.', frame);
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

function mountPatientScreens(parent, chapters) {
  const root = node('div', undefined, parent, 'ja-patient');
  root.setAttribute('role','region');
  root.setAttribute('aria-label','Patient app walkthrough');
  const base = 'assets/cases/jan-aushadhi/patient-app/';
  const brand = node('div', undefined, root, 'ja-head');
  const mark = node('img', undefined, brand);
  mark.src = contentURL(base+'pmbjp.svg',{asset:true}).href;
  mark.alt = 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana';
  mark.width = 66; mark.height = 57;
  const select = node('select',undefined,brand);
  select.setAttribute('aria-label','Choose a part of the patient journey');
  const number = i => String(i + 1).padStart(2, '0');
  chapters.forEach(([name],i) => select.add(new Option(number(i)+'  '+name,String(i))));
  const stage = node('div',undefined,root,'ja-screen');
  const link = node('a',undefined,stage);
  link.dataset.caseImage = '';
  link.target = '_blank'; link.rel = 'noopener';
  const screen = node('img',undefined,link);
  screen.loading = 'lazy'; screen.decoding = 'async';
  const copy = node('div', undefined,root,'ja-copy');
  copy.setAttribute('aria-live','polite'); copy.setAttribute('aria-atomic','true');
  const title = node('h4',undefined,copy);
  const description = node('p',undefined,copy);
  const toggles = node('div',undefined,root,'ja-states');
  toggles.setAttribute('role','group');
  toggles.setAttribute('aria-label','View related screens');
  const actions = node('div',undefined,root,'ja-controls');
  const back = node('button',undefined,actions);
  const count = node('span',undefined,actions);
  const next = node('button',undefined,actions);
  for(const [button,d] of [[back,'M19 12H5m6-6-6 6 6 6'],[next,'M5 12h14m-6-6 6 6-6 6']]) {
    button.type = 'button';
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path'); path.setAttribute('d',d);
    svg.append(path); button.append(svg);
  }
  let step = 0;
  function render(idx) {
    step = (idx + chapters.length) % chapters.length;
    const [,heading,body,states] = chapters[step];
    select.value = String(step);
    title.textContent = heading; description.textContent = body;
    count.textContent = number(step) + ' / ' + number(chapters.length-1);
    back.setAttribute('aria-label', step ? 'Previous chapter' : 'Last chapter');
    next.setAttribute('aria-label', step === chapters.length-1 ? 'Restart walkthrough' : 'Next chapter');
    toggles.replaceChildren();
    function show(i) {
      const [name,label,alt] = states[i];
      const src = contentURL(base+name+'.png',{asset:true}).href;
      link.href = src; link.setAttribute('aria-label','Enlarge '+label+'. '+alt);
      screen.src = src; screen.alt = alt;
      screen.width = name==='mr'?320:name==='hi'?360:390;
      screen.height = name==='mr'?570:name==='hi'?720:830;
      [...toggles.children].forEach((btn,k) => btn.setAttribute('aria-pressed',String(i===k)));
    }
    states.forEach(([name,label],i) => {
      const btn = node('button',label,toggles); btn.type = 'button';
      if (name==='mr'||name==='hi') btn.lang = name;
      btn.addEventListener('click',()=>show(i));
    });
    show(0);
  }
  select.addEventListener('change',()=>render(Number(select.value)));
  back.addEventListener('click',()=>render(step-1));
  next.addEventListener('click',()=>render(step+1));
  render(0);
}


function evidenceBlocks(parent, blocks = [], {reader, cleanups} = {}) {
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    if (block.type === 'dhan-content') { mountDhanContent(parent, block.nodes, {reader, cleanups}); }
    else if (block.type === 'paragraph') node('p', block.text, parent, block.sourceNote ? 'story-body story-source-note' : 'story-body');
    else if (block.type === 'patient-screens') mountPatientScreens(parent, block.chapters);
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
  if (project.id === 'syringe' || project.id === 'connectaid') mountReviewEvidence(content, story);
  const designEntry = entries.find(entry => entry.section.id === 'case-overview');
  const heroActions = node('div', undefined, heroCopy, 'story-hero-actions');
  const shortcut = node('a', opening?.action || 'Follow the design process', heroActions, 'case-design-jump case-story-jump');
  shortcut.href = location.href;
  shortcut.addEventListener('click', event => {
    if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); designEntry.jump.click();
  });
  if (story?.appChapter) {
    const destination = entries.find(entry => entry.section.id === 'case-' + story.appChapter);
    if (destination) {
      const seeApp = node('button', 'See app screens', heroActions, 'normal-cta');
      seeApp.type = 'button';
      seeApp.addEventListener('click', () => {
        const tour = destination.section.querySelector('.ja-patient');
        if (!tour) return destination.jump.click();
        tour.querySelector('select').focus({preventScroll:true});
        reader.scrollTo({top:reader.scrollTop + tour.getBoundingClientRect().top - reader.getBoundingClientRect().top - 72,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      });
    }
  }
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
