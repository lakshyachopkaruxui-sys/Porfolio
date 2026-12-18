import {addPreview, mountStudio} from './studio.js';
import {mountCampusGallery} from './campus-gallery.js?v=steady52';
import {addBoardInspector} from './board-inspector.js?v=06857cdbd045';
import {projectCardOpening, projectContribution} from './project-card-copy.js?v=hwwe20261218';
import {FEATURED_PROJECTS, COMPACT_FILTER_LABELS, VR_FILTER} from './work-filter-options.js?v=e940a183d138';
// This proposal consumes the audited catalog without changing shared source.
import {CASE_CONTEXT, normalProject} from './case-context.js?v=70ad9b604273';
import {mountToolkit} from './homepage-toolkit.js';
import {mountPortfolioAssistant} from './portfolio-extras.js?v=efaf34bca2e8';
import {mountResumeProfile} from './homepage-resume.js?v=71109d657ffd';
import {mountPortfolioMotion} from './portfolio-motion.js?v=1fb6391d7b51';
import {mountCaseMotion} from './case-motion.js?v=studio53';
import {getWelcomeIntro} from './welcome-intro.js?v=3abc6f9c3003';
import {mountPhotoCarousel} from './photo-carousel.js?v=20261104-carousel-fast';
import {
  NORMAL_PROJECTS, NORMAL_PROJECT_CONTEXT, READER_URLS,
  NORMAL_PROJECT_ARTIFACTS, NORMAL_PROJECT_CATEGORIES,
  PROJECT_COVERS,
} from './project-catalogue.js?v=aade4abfc0b0';
import {mountGigglesCover} from './cover-artwork.js?v=20261108-care-mockups';
import {mountProjectPreview} from './project-preview.js?v=08793c5187d1';

/** Keep browser tabs and the optional shell title aligned with the visible reader. */
export function createCaseTitleController(pageDocument) {
  const homepageTitle = pageDocument.title;
  return {
    show(title) {
      const name = typeof title === 'string' ? title.trim() : '';
      pageDocument.title = name === 'Dhan Drishti' ? `${name} | ${homepageTitle}` : name ? `${name} \u2014 ${homepageTitle}` : homepageTitle;
    },
    restore() { pageDocument.title = homepageTitle; },
  };
}

const caseTitles = createCaseTitleController(document);
// A successfully rendered case qualifies for an optional note on the later garden ride.
document.addEventListener('portfolio:project-open', () => {
  try { sessionStorage.setItem('visitor-read-normal-case', '1'); } catch {}
}, {once: true});

function optionalFeature(mount, fallback = null) {
  try { return mount(); }
  catch (error) { console.warn('An optional portfolio feature could not start.', error); return fallback; }
}

optionalFeature(() => mountToolkit(document.querySelector('#toolkit-board')));
const campusGallery = document.querySelector('.campus-gallery');
if (campusGallery) optionalFeature(() => mountCampusGallery(campusGallery));
const photoCarousels = [...document.querySelectorAll('[data-photo-carousel]')]
  .map(host => optionalFeature(() => mountPhotoCarousel(host)))
  .filter(Boolean);
const grid = document.querySelector('#project-grid');
const filters = document.querySelector('#project-filters');
const count = document.querySelector('#result-count');
const reader = document.querySelector('#case-reader');
const content = document.querySelector('#case-content');
const closeButton = document.querySelector('#close-case');
const motion = optionalFeature(() => mountPortfolioMotion(), {
  intro() {}, cancel() {}, captureProjects() {}, refreshProjects() {},
});
const welcome = getWelcomeIntro();
welcome.onReveal(() => { if (!location.hash) motion.intro({replay: true, fromWelcome: true}); });
welcome.onFinish(({shown, reason}) => {
  if (shown && reason !== 'completed') motion.cancel();
  // The welcome dialog can disappear without a document-level close event.
  // Recheck the hero frame after that modal has released the opening.
  for (const carousel of photoCarousels) carousel.refresh();
});
const caseMotion = optionalFeature(() => mountCaseMotion(reader), {cancel() {}, enter() {}});
const PROJECT_ORDER = ['connectaid', 'syringe', 'giggles', 'pixel-mania', 'workplace-mode', 'jan-aushadhi', 'tear', 'dhan-drishti'];
const RELATED_PROJECTS = {
  'dhan-drishti': ['workplace-mode', 'jan-aushadhi'],
  tear: ['pixel-mania', 'giggles'],
  connectaid: ['giggles', 'pixel-mania'], giggles: ['syringe', 'connectaid'],
  'pixel-mania': ['connectaid', 'giggles'], syringe: ['giggles', 'workplace-mode'],
  'workplace-mode': ['connectaid', 'syringe'],
  'jan-aushadhi': ['connectaid', 'syringe'],
};

function node(tag, text, parent, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  parent?.append(element);
  return element;
}

async function start() {
  if (!grid || !filters || !count || !reader || !content || !closeButton) return;
  const [{PROJECTS: sharedProjects}, catalog, {PROJECT_ARTIFACTS: sharedArtifacts}] = await Promise.all([
    import('../bicycle-world/src/project-data.js'),
    import('../bicycle-world/src/project-catalog.js'),
    import('../bicycle-world/src/project-artifacts.js'),
  ]);
  // Immersive headset work belongs to Normal's extended catalogue. Keep the
  // garden's shared filters independent so this addition cannot create empty tabs there.
  const PROJECT_FILTERS = [...catalog.PROJECT_FILTERS, VR_FILTER];
  const normalizeProjectFilter = id => PROJECT_FILTERS.some(filter => filter.id === id) ? id : 'all';
  const {projectsForFilter} = catalog;
  // Normal-mode additions remain independent of the garden's audited catalogue.
  const PROJECTS = [...sharedProjects, ...NORMAL_PROJECTS];
  const PROJECT_ARTIFACTS = {...sharedArtifacts, ...NORMAL_PROJECT_ARTIFACTS};
  const contexts = {...CASE_CONTEXT, ...NORMAL_PROJECT_CONTEXT};
  const filterFromUrl = () => normalizeProjectFilter(new URL(location.href).searchParams.get('filter') || 'featured');
  let active = filterFromUrl();
  let returnFocus = null;
  let returnScroll = 0;
  let currentProject = null;
  let disposeStory = null;
  let readerRevision = 0;
  let pendingProject = null;
  const openingStatus = node('p', '', document.body, 'case-open-status');
  openingStatus.setAttribute('role', 'status');
  openingStatus.hidden = true;
  let statusTimer;
  function clearPending() {
    clearTimeout(statusTimer);
    pendingProject = null;
    openingStatus.hidden = true;
    openingStatus.textContent = '';
  }
  const readingProgress = new Map();
  const stories = new Map();
  let closingToWork = false;
  function loadStory(id) {
    if (!stories.has(id)) {
      const story = Promise.all([
        import('./case-reader.js?v=studio53'),
        fetch(new URL(READER_URLS[id], import.meta.url)).then(response => {
          if (!response.ok) throw new Error('Case study data unavailable: ' + response.status);
          return response.json();
        }),
        id === 'giggles'
          ? import('./giggles-card-turn.js?v=8a0f4489311c').then(module => module.mountGigglesCardTurn).catch(() => null)
          : null,
      ]).catch(error => { stories.delete(id); throw error; });
      stories.set(id, story);
    }
    return stories.get(id);
  }
  let previews = [];
  const artPath = (artifact, id) => NORMAL_PROJECT_ARTIFACTS[id]
    ? new URL(artifact.src, import.meta.url).href
    : new URL(artifact.src.replace(/^\.\//, ''), new URL('../bicycle-world/', import.meta.url)).href;

  function visibleProjects(filter) {
    if (filter === 'featured') return PROJECTS.filter(project => FEATURED_PROJECTS.has(project.id));
    const additions = NORMAL_PROJECTS.filter(project => filter === 'all'
      || NORMAL_PROJECT_CATEGORIES[project.id]?.includes(filter));
    const shared = catalog.PROJECT_FILTERS.some(item => item.id === filter) ? projectsForFilter(filter) : [];
    return [...shared, ...additions];
  }

  const sharePath = id => new URL('./work/' + id + '/', import.meta.url).href;

  function projectUrl(id) {
    const url = new URL(location.href);
    if (active === 'featured') url.searchParams.delete('filter');
    else url.searchParams.set('filter', active);
    url.hash = `project-${id}`;
    return url.pathname + url.search + url.hash;
  }

  // Upgrade the server-rendered cards in place. Decoded covers stay in the DOM
  // during startup, including when the catalogue arrives over a slow connection.
  const cards = new Map([...grid.querySelectorAll('.project-card[data-project]')]
    .map(card => [card.dataset.project, card]));
  const enhanced = new WeakSet();

  function prepareCard(sourceProject) {
    const project = normalProject(sourceProject);
    const article = cards.get(project.id) || node('article', undefined, null, 'project-card');
    if (enhanced.has(article)) {
      article.querySelector('.project-link').href = sharePath(project.id);
      return article;
    }
    let layout = article.querySelector('.project-layout');
    if (!layout) {
      layout = node('div', undefined, article, 'project-layout');
      const oldLink = article.querySelector(':scope > a.project-link');
      if (oldLink) {
        layout.append(...oldLink.childNodes);
        oldLink.replaceWith(layout);
      }
    }
    article.dataset.project = project.id;
    cards.set(project.id, article);
    const cover = PROJECT_COVERS[project.id];
    const artifact = cover || PROJECT_ARTIFACTS[project.id];
    let figure = layout.querySelector('.project-art');
    if (artifact && !figure) {
      figure = node('figure', undefined, layout, `project-art art-${project.id}${cover ? ' is-project-cover' : ''}`);
      if (cover) figure.style.aspectRatio = `${cover.width} / ${cover.height}`;
      const image = node('img', undefined, figure);
      image.alt = artifact.alt;
      image.width = artifact.width;
      image.height = artifact.height;
      image.loading = ['connectaid', 'giggles'].includes(project.id) ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.src = cover ? new URL(cover.src, import.meta.url).href : artPath(artifact, project.id);
      if (project.id === 'connectaid' && !cover) {
        image.src = new URL('./assets/cases/connectaid/home-en.png', import.meta.url).href;
        image.alt = 'ConnectAid home screen with consultations, medicines and lab tests.';
        image.width = 440; image.height = 850;
        const companion = node('img', undefined, figure, 'project-companion');
        companion.src = new URL('./assets/cases/connectaid/records.png', import.meta.url).href;
        companion.alt = 'ConnectAid health-records screen.';
        companion.width = 440; companion.height = 850;
        companion.loading = 'eager'; companion.decoding = 'async';
      }
    }
    if (figure && project.id === 'giggles' && cover) mountGigglesCover(figure);
    const copy = layout.querySelector('.project-copy') || node('div', undefined, layout, 'project-copy');
    let link = copy.querySelector('a.project-case-label');
    if (!link) {
      const context = contexts[project.id];
      const opening = projectCardOpening(project.id, context?.type || project.subtitle || project.status, project.summary);
      const meta = node('p', undefined, copy, 'project-meta');
      node('span', opening.category, meta);
      if (opening.evidence) {
        node('span', ' · ', meta, 'visually-hidden');
        node('span', opening.evidence, meta, 'project-evidence-type');
      }
      const heading = node('div', undefined, copy, 'project-heading');
      node('h3', project.title, heading).id = `title-${project.id}`;
      node('p', opening.summary, copy, 'project-summary');
      if (opening.recognition) node('p', opening.recognition, copy, 'paper-selection');
      node('p', projectContribution(project.id, context?.role || project.role), copy, 'project-contribution');
      if (context?.timeline) node('p', context.timeline, copy, 'card-timeline');
      link = node('a', 'Read case study', copy, 'project-link project-case-label');
      node('span', ` for ${project.title}`, link, 'visually-hidden');
    }
    link.href = sharePath(project.id);
    const prepare = () => { if (!navigator.connection?.saveData) void loadStory(project.id).catch(() => {}); };
    link.addEventListener('pointerenter', prepare, {once: true});
    link.addEventListener('focus', prepare, {once: true});
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (pendingProject === project.id) return;
      returnFocus = link;
      returnScroll = window.scrollY;
      history[pendingProject ? 'replaceState' : 'pushState']({normalPortfolioCase: true}, '', projectUrl(project.id));
      openProject(project.id);
    });
    if (project.id === 'giggles') addBoardInspector(link);
    addPreview(article, project, link);
    enhanced.add(article);
    return article;
  }

  function render(filter, updateUrl = false, animate = false) {
    const before = motion.captureProjects(grid);
    for (const preview of previews) preview.dispose();
    previews = [];
    active = normalizeProjectFilter(filter);
    grid.dataset.filter = active;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === active));
    }
    const projects = visibleProjects(active)
      .slice().sort((a, b) => PROJECT_ORDER.indexOf(a.id) - PROJECT_ORDER.indexOf(b.id));
    const visibleCards = projects.map(prepareCard);
    for (const article of [...grid.children]) {
      if (!visibleCards.includes(article)) article.remove();
    }
    visibleCards.forEach((article, index) => {
      if (grid.children[index] !== article) grid.insertBefore(article, grid.children[index] || null);
      if (['pixel-mania', 'syringe', 'giggles'].includes(article.dataset.project)) {
        const preview = optionalFeature(() => mountProjectPreview(
          article.querySelector('.project-link'), article.querySelector('.project-art'), article.dataset.project));
        if (preview) previews.push(preview);
      }
    });
    motion.refreshProjects(grid, before, {animate});
    const label = PROJECT_FILTERS.find(filter => filter.id === active).label;
    count.textContent = `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} · ${label}`;
    if (updateUrl) {
      const url = new URL(location.href);
      if (active === 'featured') url.searchParams.delete('filter');
      else url.searchParams.set('filter', active);
      url.hash = 'work';
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }

  function openProject(id) {
    const sourceProject = PROJECTS.find(item => item.id === id);
    if (!sourceProject) return false;
    if (returning) { returning=false; readerRevision++; caseMotion.cancel(); }
    const summaryURL = id === 'dhan-drishti' ? new URL('./dhan-drishti-reading.html', import.meta.url).href : new URL(`../bicycle-world/dist/projects.html#project-${id}`, import.meta.url).href;
    if (typeof reader.showModal !== 'function') { location.assign(summaryURL); return true; }
    if (pendingProject === id) return true;
    if (reader.open && currentProject === id) {
      if (pendingProject) {
        readerRevision++;
        caseMotion.cancel();
        clearPending();
      }
      return true;
    }
    for (const preview of previews) preview.pause();
    caseMotion.cancel();
    const project = normalProject(sourceProject);
    if (reader.open && currentProject) readingProgress.set(currentProject, reader.scrollTop);
    clearPending();
    pendingProject = project.id;
    const revision = ++readerRevision;
    const artifact = PROJECT_ARTIFACTS[id];
    statusTimer = setTimeout(() => {
      if (revision !== readerRevision) return;
      (reader.open ? reader : document.body).append(openingStatus);
      openingStatus.textContent = 'Opening ' + project.title + '…';
      openingStatus.hidden = false;
    }, 240);
    void fillReader({id, project, artifact, summaryURL, revision});
    return true;
  }

  async function fillReader({id, project, artifact, summaryURL, revision}) {
    const isCurrent = () => readerRevision === revision && pendingProject === id;
    function commit() {
      clearPending();
      disposeStory?.(); disposeStory = null;
      currentProject = project.id;
      document.querySelector('#reader-project-label').textContent = project.title;
      caseTitles.show(project.title);
    }
    let rendered = false;
    try {
      const [{renderCaseStudy, prepareCaseOpening}, {opening, story, process}, mountCardTurn] = await loadStory(id);
      if (!isCurrent()) return;
      const preparedImage = await prepareCaseOpening(opening, artPath(artifact, id));
      if (!isCurrent()) return;
      // Keep the old page visible during fetch and decode. Cover it only once
      // we can synchronously commit the next page under the same sheet.
      const launcher = reader.open ? document.activeElement : returnFocus;
      if (launcher || reader.open) await caseMotion.cover(launcher);
      if (!isCurrent()) return;
      commit();
      disposeStory = renderCaseStudy({
        reader, content, project, context: contexts[id], opening, process,
        story, preparedImage, mountCardTurn, artifact, artifactUrl: artPath(artifact, id),
        related: (RELATED_PROJECTS[id] || []).map(relatedId => {
          const related = PROJECTS.find(item => item.id === relatedId);
          return related ? {...related, cover: PROJECT_COVERS[relatedId], href: sharePath(relatedId)} : null;
        }).filter(Boolean),
        onRelated(nextId, link) {
          readingProgress.delete(nextId);
          const state = history.state;
          // The viewport can change height as figures decode. Restore this
          // actual project at its former reading position on browser Back.
          const y = link.getBoundingClientRect().top - reader.getBoundingClientRect().top;
          history.replaceState({...state, relatedReturn: {id: nextId, y}}, '', location.href);
          const depth = state?.normalPortfolioCase ? (state.normalCaseDepth || 1) + 1 : 0;
          history.pushState({normalPortfolioCase: depth > 0, normalCaseDepth: depth}, '', projectUrl(nextId));
          openProject(nextId);
        },
      });
      rendered = true;
    } catch (error) {
      if (readerRevision !== revision) return;
      if (pendingProject) commit();
      console.error('This case study could not render.', error);
      disposeStory = null;
      content.replaceChildren();
      const heading = node('h2', project.title, content); heading.id = 'case-title'; heading.tabIndex = -1;
      node('p', 'This case study could not open. You can read its project summary instead.', content);
      node('a', 'Read project summary', content).href = summaryURL;
    }
    if (!reader.open) {
      try { reader.showModal(); }
      catch { location.assign(summaryURL); return; }
    }
    reader.scrollTop = readingProgress.get(id) || 0;
    const saved = history.state?.relatedReturn;
    const related = saved && [...content.querySelectorAll('.story-related-card')].find(link => link.href === sharePath(saved.id));
    if (related && Number.isFinite(saved.y)) {
      reader.scrollTop += related.getBoundingClientRect().top - reader.getBoundingClientRect().top - saved.y;
    }
    (related || content.querySelector('#case-title'))?.focus({preventScroll: true});
    caseMotion.enter();
    if (window.parent !== window) {
      window.parent.postMessage({type: 'lakshya:case-ready', id}, location.origin);
    }
    if (rendered) { try { document.dispatchEvent(new CustomEvent('portfolio:project-open', {detail:{id:project.id}})); } catch { /* Analytics is optional. */ } }
  }

  let returning = false;
  async function restorePage() {
    if (returning) return;
    const revision = ++readerRevision;
    clearPending();
    caseTitles.restore();
    caseMotion.cancel();
    if (!reader.open) return;
    if (currentProject) readingProgress.set(currentProject, reader.scrollTop);
    returning = true;
    await caseMotion.coverReturn();
    if (readerRevision !== revision) return;
    returning = false;
    reader.close();
    disposeStory?.(); disposeStory = null;
    window.scrollTo({top: returnScroll, behavior: 'instant'});
    caseMotion.revealList(returnFocus);
    if (returnFocus?.isConnected) {
      const launcher = returnFocus;
      const listingUrl = location.href;
      const listingScroll = returnScroll;
      launcher.focus({preventScroll: true});
      // The browser can move focus to the document while restoring a #work fragment.
      // Reclaim the original card only if the visitor has not moved to another control.
      requestAnimationFrame(() => {
        if (reader.open || location.href !== listingUrl || !launcher.isConnected) return;
        if (document.activeElement === document.body || document.activeElement === launcher) {
          launcher.focus({preventScroll: true});
          window.scrollTo({top: listingScroll, behavior: 'instant'});

        }
      });
    } else {
      document.querySelector('#work-title').focus({preventScroll: true});
      document.querySelector('#work').scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }

  function closeProject() {
    if (history.state?.normalPortfolioCase) {
      if (closingToWork) return;
      closingToWork = true;
      history.go(-(history.state.normalCaseDepth || 1));
    } else {
      const url = new URL(location.href);
      url.hash = 'work';
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      restorePage();
    }
  }

  function route() {
    closingToWork = false;
    const nextFilter = filterFromUrl();
    if (nextFilter !== active) render(nextFilter);
    const id = location.hash.startsWith('#project-') ? location.hash.slice(9) : null;
    if (id && openProject(id)) return;
    restorePage();
  }

  for (const filter of PROJECT_FILTERS) {
    let button = filters.querySelector(`button[data-filter="${filter.id}"]`);
    if (!button) {
      button = node('button', undefined, filters);
      const shortLabel = COMPACT_FILTER_LABELS[filter.id];
      if (shortLabel) {
        button.setAttribute('aria-label', filter.label);
        node('span', filter.label, button, 'filter-label-full').setAttribute('aria-hidden', 'true');
        node('span', shortLabel, button, 'filter-label-short').setAttribute('aria-hidden', 'true');
      } else button.textContent = filter.label;
    }
    button.type = 'button';
    button.dataset.filter = filter.id;
    button.setAttribute('aria-controls', 'project-grid');
    button.addEventListener('click', event => {
      if (active !== filter.id) render(filter.id, true, event.detail > 0);
    });
  }
  const boundSectionLinks = new WeakSet();
  // Optional resume enrichment must not delay the work grid or direct case links.
  void fetch('./resume-content.json').then(response => {
    if (!response.ok) throw new Error('Resume content unavailable');
    return response.json();
  }).then(resume => {
    if (resume) {
      mountResumeProfile(resume);
      bindSectionLinks();
    }
  }).catch(() => null);
  optionalFeature(() => mountPortfolioAssistant(document.querySelector('#portfolio-assistant'), {
    onOpenProject(id, launcher) {
      returnFocus = launcher; returnScroll = window.scrollY;
      history.pushState({normalPortfolioCase: true}, '', projectUrl(id)); openProject(id);
    },
  }));
  document.querySelector('#reader-back').addEventListener('click', closeProject);
  closeButton.addEventListener('click', closeProject);
  reader.addEventListener('cancel', event => { event.preventDefault(); closeProject(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pendingProject && !reader.open) {
      event.preventDefault();
      closeProject();
    }
  });
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
  render(active);
  mountStudio(grid, filters);
  document.querySelector('#load-error').hidden = true;
  filters.hidden = false;
  // The initial case or section must not stack another modal over its greeting.
  // In-page routes remain immediate and never replay the startup animation.
  bindSectionLinks();
  await welcome.finished;
  route();
  welcome.finished.then(({shown}) => { if (!shown && !location.hash) motion.intro(); });
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && new URL(location.href).searchParams.get('motion-review') === '1') {
    import('./motion-review.js?v=20261104-personal-space').then(({mountMotionReview}) => mountMotionReview(motion, welcome)).catch(error => console.warn('Motion review is unavailable.', error));
  }

  function bindSectionLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      if (boundSectionLinks.has(link) || link.closest?.('#case-reader')) return;
      boundSectionLinks.add(link);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        if (link.hash.startsWith('#project-')) {
          event.preventDefault(); returnFocus = link; returnScroll = window.scrollY;
          history.pushState({normalPortfolioCase: true}, '', projectUrl(link.hash.slice(9)));
          openProject(link.hash.slice(9)); return;
        }
        const legacySections = {approach: 'work', highlights: 'work', life: 'about', questions: 'contact'};
        const target = document.getElementById(legacySections[link.hash.slice(1)] || link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        history.replaceState(null, '', location.pathname + location.search + link.hash);
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
        // The introduction is sticky within Work, so its visual position is not the page top.
        if (target.id === 'top') window.scrollTo({top: 0, behavior});
        else target.scrollIntoView({block: 'start', behavior});
        const heading = target.matches('h1,h2') ? target : target.querySelector('h2');
        const focusTarget = heading || target;
        focusTarget.tabIndex = -1; focusTarget.focus({preventScroll: true});
      });
    });
  }
}

start().catch(error => {
  console.error('Portfolio proposal could not load its project collection.', error);
  if (count) count.textContent = 'Project collection unavailable';
  const fallback = document.querySelector('#load-error');
  if (!fallback) return;
  fallback.hidden = false;
  const notice = fallback.querySelector('[data-collection-status]');
  if (notice) notice.textContent = 'The interactive collection could not load.';
});
