import {mountNote} from './notes.js?v=b1ffe767e18d';
import {installDemo} from './studio.js?v=c778fd5bedad';
import {mountCampusGallery} from './campus-gallery.js?v=8b801370b24c';
import {projectCardOpening, projectContribution} from './project-card-copy.js?v=hwwe20261218';
import {FEATURED_PROJECTS, COMPACT_FILTER_LABELS, VR_FILTER} from './work-filter-options.js?v=e940a183d138';
// This proposal consumes the audited catalog without changing shared source.
import {CASE_CONTEXT, normalProject} from './case-context.js?v=70ad9b604273';

import {mountPortfolioAssistant} from './portfolio-extras.js?v=bef738afb64f';
import {mountResumeProfile} from './homepage-resume.js?v=bf737aa79d16';
import {mountPortfolioMotion} from './portfolio-motion.js?v=debac7b3f046';
import {mountCaseMotion} from './case-motion.js?v=9e21891c3ba0';
import {getWelcomeIntro} from './welcome-intro.js?v=4bad67503621';

import {
  NORMAL_PROJECTS, NORMAL_PROJECT_CONTEXT, READER_URLS,
  NORMAL_PROJECT_ARTIFACTS, NORMAL_PROJECT_CATEGORIES,
  PROJECT_COVERS,
} from './project-catalogue.js?v=227602a47aa2';
import {mountGigglesCover} from './cover-artwork.js?v=20261108-care-mockups';
import {mountProjectPreview} from './project-preview.js?v=f0c515b580a6';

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

// Start below-fold enhancements before the visitor reaches them. Static copy
// remains readable when a slow network delays the interactive toolkit.
const toolkit = document.querySelector('#toolkit-board');
if (toolkit) {
  const enhance = () => import('./homepage-toolkit.js?v=3c58d34b933b')
    .then(({mountToolkit}) => mountToolkit(toolkit))
    .catch(() => {}); // Keep the static toolkit on a failed optional import.
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void enhance();
    }, {rootMargin:'1000px 0px'});
    observer.observe(toolkit);
  } else void enhance();
}
const campusGallery = document.querySelector('.campus-gallery');
if (campusGallery) optionalFeature(() => mountCampusGallery(campusGallery));
const photoCarousels = [];
const photoHosts = document.querySelectorAll('[data-photo-carousel]');
if (photoHosts.length) import('./photo-carousel.js?v=20261104-carousel-fast').then(({mountPhotoCarousel}) => {
  for (const host of photoHosts) {
    const carousel = optionalFeature(() => mountPhotoCarousel(host));
    if (carousel) photoCarousels.push(carousel);
  }
}).catch(() => {});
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
const caseMotion = optionalFeature(() => mountCaseMotion(reader), {cancel() {}, enter() {}, cover() {}, coverReturn() {}, revealList() {}});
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
  const filterFromUrl = () => normalizeProjectFilter(new URL(location.href).searchParams.get('filter') || 'all');
  let active = filterFromUrl();
  let returnFocus = null;
  let returnScroll = 0;
  let currentProject = null;
  let disposeStory = null;
  let readerRevision = 0;
  let pendingProject = null;
  // The old page stays usable while fast transitions prepare. Slower
  // requests get the same LC loading surface as a cross-document navigation.
  const waiting = node('dialog', undefined, document.body, 'folio-wait');
  waiting.id = 'case-loading';
  const openingStatus = node('span', '', waiting, 'wait-title');
  openingStatus.id = 'loading-title';
  waiting.setAttribute('aria-labelledby', openingStatus.id);
  openingStatus.setAttribute('role','status');
  const cancelLoad = node('button', 'Cancel', waiting, 'wait-cancel');
  cancelLoad.type = 'button';
  let statusTimer;
  function clearPending() {
    clearTimeout(statusTimer);
    pendingProject = null;
    if (waiting.open) waiting.close();
    openingStatus.textContent = '';
  }
  function cancelOpening(event) {
    event.preventDefault();
    if (!pendingProject) return;
    readerRevision++;
    caseMotion.cancel();
    clearPending();
    if (reader.open && history.state?.normalPortfolioCase) history.back();
    else closeProject();
  }
  cancelLoad.addEventListener('click', cancelOpening);
  waiting.addEventListener('cancel', cancelOpening);
  const readingProgress = new Map();
  const stories = new Map();
  let closingToWork = false;
  function loadStory(id) {
    if (!stories.has(id)) {
      const story = Promise.all([
        import('./case-reader.js?v=5d3169adcaf7'),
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

  const formats = document.querySelector('.work-format');
  const buttons = [...formats.querySelectorAll('button[data-format]')];
  const views = new Map(buttons.map(button => [button.dataset.format, button]));
  const currentView = () => grid.dataset.format || 'gallery';
  const cardLauncher = (id, evidence=false) => cards.get(id)?.querySelector(
    currentView() === 'notes' ? '.field-entry a' :
    currentView() === 'index' && evidence ? '.quick-evidence' : '.project-link');
  let applyingView = false;

  // Share the browsing context without forwarding unrelated tracking parameters.
  function sharePath(id, chapter) {
    const url = new URL('./', import.meta.url);
    if (currentView() !== 'gallery' || new URL(location.href).searchParams.has('view'))
      url.searchParams.set('view', currentView());
    if (active !== 'all') url.searchParams.set('filter', active);
    if (chapter) url.searchParams.set('chapter', chapter);
    url.hash = 'project-' + id;
    return url.href;
  }

  function syncLinks() {
    for (const card of grid.querySelectorAll('.project-card[data-project]')) {
      const id = card.dataset.project;
      const link = card.querySelector('.project-link');
      if (link) link.href = sharePath(id);
      const evidence=card.querySelector('.quick-evidence');
      if(evidence)evidence.href=sharePath(id,evidence.dataset.chapter);
      const note = card.querySelector('.field-entry a');
      if (note) note.href = sharePath(id, new URL(note.href).searchParams.get('chapter'));
    }
  }

  // The previous page remains interactive while a case loads. A later selection
  // must win even when the first request finishes after a slow download.
  function abandonPendingOpen() {
    if (!pendingProject || reader.open) return;
    readerRevision++;
    clearPending();
    caseMotion.cancel();
    returnFocus = null;
  }

  function updateListing(explicitView = false) {
    abandonPendingOpen();
    const url = new URL(location.href);
    url.searchParams.delete('chapter');
    if (active === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', active);
    if (explicitView || currentView() !== 'gallery') url.searchParams.set('view', currentView());
    url.hash = 'work';
    history.replaceState(null, '', url);
  }

  // Studio owns the visual layout. Capture its result after the button handler,
  // and reuse that handler on history navigation without writing another URL.
  for (const button of buttons) button.setAttribute('aria-controls','project-grid');
  formats.addEventListener('click', event => {
    if (!event.target.closest('button[data-format]') || applyingView || reader.open) return;
    for (const preview of previews) preview.pause();
    updateListing(true);
    syncLinks();
  });
  formats.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !buttons.includes(event.target)) return;
    const index = buttons.indexOf(event.target);
    const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:buttons.length-1}[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    const button = buttons[(next + buttons.length) % buttons.length];
    button.focus({preventScroll:true});
    button.click();
  });

  function applyView(view) {
    if (grid.dataset.format === view) return;
    if (view === 'gallery' && !grid.dataset.format) {
      grid.dataset.format = view;
      return;
    }
    applyingView = true;
    try { views.get(view).click(); }
    finally { applyingView = false; }
    syncLinks();
  }

  // Upgrade the server-rendered cards in place. Decoded covers stay in the DOM
  // during startup, including when the catalogue arrives over a slow connection.
  const cards = new Map([...grid.querySelectorAll('.project-card[data-project]')]
    .map(card => [card.dataset.project, card]));
  const enhanced = new WeakSet();

  function prepareCard(sourceProject) {
    const project = normalProject(sourceProject);
    const article = cards.get(project.id) || node('article', undefined, null, 'project-card');
    if (enhanced.has(article)) return article;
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
    let warmup;
    const cancelWarmup = () => clearTimeout(warmup);
    const prepare = () => {
      cancelWarmup();
      if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType) || stories.has(project.id)) return;
      warmup = setTimeout(() => {
        if (link.isConnected && !reader.open && !pendingProject) void loadStory(project.id).catch(() => {});
      }, 120);
    };
    link.addEventListener('pointerenter', prepare);
    link.addEventListener('pointerleave', cancelWarmup);
    link.addEventListener('focus', prepare);
    link.addEventListener('blur', cancelWarmup);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      visitStudy(project.id, link);
    });
    installDemo(copy, project.id); enhanced.add(article);
    return article;
  }

  const picker = document.querySelector('#work-type');
  function render(filter, updateUrl = false, animate = false) {
    const before = motion.captureProjects(grid);
    for (const preview of previews) preview.dispose();
    previews = [];
    active = normalizeProjectFilter(filter);
    grid.dataset.filter = active;
    if (picker) picker.value = active;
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
      // A reused card may have been detached when notes were first selected.
      if (currentView() === 'notes') mountNote(article);
      if (article.dataset.project !== 'connectaid') {
        const preview = optionalFeature(() => mountProjectPreview(
          article.querySelector('.project-link'), article.querySelector('.project-art'), article.dataset.project));
        if (preview) previews.push(preview);
      }
    });
    motion.refreshProjects(grid, before, {animate});
    const label = PROJECT_FILTERS.find(filter => filter.id === active).label;
    count.textContent = `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} · ${label}`;
    if (updateUrl) updateListing();
    syncLinks();
  }

  // All deliberate openings share one history policy. Back restores a reading
  // position, whereas choosing a project again from Work opens at the beginning.
  function visitStudy(id, launcher, chapter) {
    if (!PROJECTS.some(item => item.id === id) || pendingProject === id || closingToWork) return;
    if (reader.open && currentProject === id) return;
    const url = new URL(location.href);
    url.searchParams.delete('chapter');
    url.hash = 'project-' + id;
    if (typeof chapter === 'string' && /^[a-z0-9-]{1,80}$/.test(chapter)) url.searchParams.set('chapter', chapter);
    readingProgress.delete(id);
    const entering = !reader.open;
    if (entering && !pendingProject) {
      returnScroll = window.scrollY;
      returnFocus = launcher?.isConnected && launcher !== document.body
        ? launcher : cardLauncher(id);
      const context = {project:id, scroll:returnScroll, format:currentView(),
        evidence:Boolean(returnFocus?.matches('.quick-evidence'))};
      history.replaceState({...history.state, workReturn:context}, '', location.href);
    }
    const state = history.state;
    if (!entering && !pendingProject && launcher?.matches?.('.story-related-card')) {
      const y = launcher.getBoundingClientRect().top - reader.getBoundingClientRect().top;
      const prior = new URL(location.href);
      prior.searchParams.delete('chapter');
      history.replaceState({...state, relatedReturn:{id,y}}, '', prior);
    }
    const depth = pendingProject ? (state?.normalCaseDepth || 1)
      : entering ? 1 : (state?.normalCaseDepth || 0) + 1;
    history[pendingProject ? 'replaceState' : 'pushState']({
      normalPortfolioCase:true, normalCaseDepth:depth
    }, '', url);
    openProject(id);
  }
  document.addEventListener('portfolio:open-study', event => {
    const {id,chapter,launcher} = event.detail || {};
    visitStudy(id, launcher || cardLauncher(id), chapter);
  });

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
      // A direct /work/ link already shows the project's static introduction.
      if (window.frameElement?.hasAttribute('data-awaiting-case')) return;
      openingStatus.textContent = 'Opening ' + project.title + '…';
      if (!waiting.open) waiting.showModal();
    }, 280);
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
    let openReviewEvidence;
    let rendered = false;
    try {
      let timeout;
      let result;
      const loading = loadStory(id);
      try {
        result = await Promise.race([loading, new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Loading timed out.')), 20000);
        })]);
      } catch (error) {
        if (stories.get(id) === loading) stories.delete(id);
        throw error;
      } finally { clearTimeout(timeout); }
      const [renderer, {opening, story, process}, mountCardTurn] = result;
      const {renderCaseStudy, prepareCaseOpening} = renderer;
      openReviewEvidence = renderer.openReviewEvidence;
      if (!isCurrent()) return;
      // Chapter links should not wait for an offscreen hero to download.
      const hasChapter = new URL(location.href).searchParams.has('chapter');
      const preparedImage = hasChapter || navigator.connection?.saveData ? null
        : await prepareCaseOpening(opening, artPath(artifact, id));
      if (!isCurrent()) return;
      // Keep the old page visible during fetch and decode. Cover it only once
      // we can synchronously commit the next page under the same sheet.
      // Never start a loader during the final 130 ms cover animation.
      clearTimeout(statusTimer);
      const launcher = reader.open ? document.activeElement : returnFocus;
      if (launcher || reader.open) await caseMotion.cover(launcher, hasChapter);
      if (!isCurrent()) return;
      commit();
      disposeStory = renderCaseStudy({
        reader, content, project, context: contexts[id], opening, process,
        story, preparedImage, mountCardTurn, artifact, artifactUrl: artPath(artifact, id),
        related: (RELATED_PROJECTS[id] || []).map(relatedId => {
          const related = PROJECTS.find(item => item.id === relatedId);
          return related ? {...related, cover: PROJECT_COVERS[relatedId], href: sharePath(relatedId)} : null;
        }).filter(Boolean),
        onRelated: visitStudy,
      });
      rendered = true;
    } catch (error) {
      if (readerRevision !== revision) return;
      if (pendingProject) commit();
      console.error('This case study could not render.', error);
      disposeStory = null;
      content.replaceChildren();
      const heading = node('h2', project.title, content); heading.id = 'case-title'; heading.tabIndex = -1;
      node('p', 'The study could not load. Try again or read the project summary.', content);
      const retry = node('button','Try again',content,'normal-cta');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        currentProject = null;
        openProject(id);
      });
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
      const top = Math.max(78, Math.min(saved.y, reader.clientHeight - 100));
      reader.scrollTop += related.getBoundingClientRect().top - reader.getBoundingClientRect().top - top;
      // Preserve the return location across repeated Back and Forward actions,
      // but do not let an old related card displace a later chapter jump.
      const release = () => {
        if (history.state?.relatedReturn?.id === saved.id && location.hash === '#project-' + id) {
          const state = {...history.state};
          delete state.relatedReturn;
          history.replaceState(state, '', location.href);
        }
      };
      related.addEventListener('blur', release, {once:true});
    }
    const visibleHeading = reader.scrollTop > reader.clientHeight * .5
      ? [...content.querySelectorAll('section h3,section h4')].find(h => {
          const rect = h.getBoundingClientRect();
          return rect.height && rect.top >= 60 && rect.top < reader.clientHeight;
        }) : null;
    if (visibleHeading) visibleHeading.tabIndex = -1;
    (related || visibleHeading || content.querySelector('#case-title'))?.focus({preventScroll: true});
    caseMotion.enter();
    if (rendered) {
      const chapter = new URL(location.href).searchParams.get('chapter');
      if (chapter && /^[a-z0-9-]{1,100}$/.test(chapter)) {
        const section = chapter.split('--')[0];
        const target = reader.querySelector('[data-section-target="case-' + section + '"]');
        requestAnimationFrame(() => {
          if (!reader.open || readerRevision !== revision) return;
          // Use the existing chapter controls and their native scroll correction.
          if (!target) return;
          target.reviewChoice = openReviewEvidence(content, chapter);
          target.click();
        });
      }
    }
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
    // Dismiss the current study’s overlays before returning the background
    // page to the accessibility tree. Browser Back can bypass their own buttons.
    for (const modal of document.querySelectorAll('#case-reader dialog[open],.studio-modal[open]')) modal.close();
    if (currentProject) readingProgress.set(currentProject, reader.scrollTop);
    returning = true;
    await caseMotion.coverReturn();
    if (readerRevision !== revision) return;
    returning = false;
    // Shared URLs have no launch element. Return to the corresponding work,
    // or the section heading if a filter intentionally excludes that project.
    if (!returnFocus?.isConnected && location.hash === '#work') {
      returnFocus = cardLauncher(currentProject);
      returnScroll = 0;
    }
    caseMotion.revealList(returnFocus);
    reader.close();
    disposeStory?.(); disposeStory = null;
    window.scrollTo({top: returnScroll, behavior: 'instant'});
    if (returnFocus?.isConnected) {
      const launcher = returnFocus;
      const listingUrl = location.href;
      let listingScroll = returnScroll;
      launcher.focus({preventScroll: true});
      const rect = launcher.getBoundingClientRect();
      // The grid may have reflowed during rotation or a tablet split-view resize.
      if (rect.top < 74 || rect.bottom > innerHeight - 20) {
        const card = launcher.closest('.project-card');
        const target = card && card.offsetHeight < innerHeight - 170 ? card : launcher;
        target.scrollIntoView({block:'center',behavior:'instant'});
        listingScroll = window.scrollY;
      }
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
      const heading = document.querySelector('#work-title');
      const listing = document.querySelector('#work');
      heading.focus({preventScroll: true});
      listing.scrollIntoView({block: 'start', behavior: 'instant'});
      // Some engines restore the external link’s previous scroll after popstate.
      requestAnimationFrame(() => {
        if (!reader.open && location.hash === '#work' && document.activeElement === heading)
          listing.scrollIntoView({block: 'start', behavior: 'instant'});
      });
    }
  }

  function closeProject() {
    if (history.state?.normalPortfolioCase) {
      if (closingToWork) return;
      closingToWork = true;
      history.go(-(history.state.normalCaseDepth || 1));
    } else {
      const url = new URL(location.href);
      url.searchParams.delete('chapter');
      url.hash = 'work';
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      restorePage();
    }
  }

  function route() {
    // Leave a chain that began at a direct case URL in one step. Replacing
    // the original entry avoids sending Back straight into that chain again.
    if (closingToWork && !history.state?.normalPortfolioCase && location.hash.startsWith('#project-')) {
      const url = new URL(location.href);
      url.searchParams.delete('chapter');
      url.hash='work';
      history.replaceState(null, '', url);
    }
    closingToWork = false;
    const listing = new URL(location.href);
    const params = listing.searchParams;
    const nextFilter = filterFromUrl();
    if (params.has('filter') && nextFilter !== params.get('filter')) params.delete('filter');
    if (params.has('view') && !views.has(params.get('view'))) params.delete('view');
    const id = location.hash.startsWith('#project-') ? location.hash.slice(9) : null;
    const validProject = id && PROJECTS.some(project => project.id === id);
    if (!validProject) {
      if (id !== null) listing.hash = 'work';
      if (params.has('chapter')) params.delete('chapter');
    }
    if (listing.href !== location.href) history.replaceState(history.state, '', listing);
    if (nextFilter !== active) render(nextFilter);
    const origin = history.state?.workReturn;
    applyView(params.get('view') || (views.has(origin?.format) ? origin.format : 'gallery'));
    // A shared finding has no previous listing state. Return to the finding
    // link in the requested view when the visitor leaves the reader.
    if (validProject && !history.state?.normalPortfolioCase && !reader.open && currentView()==='index' && params.has('chapter')) {
      returnFocus=cardLauncher(id,true);
      returnScroll=0;
    }
    if (validProject && openProject(id)) return;
    if (origin && !returnFocus?.isConnected) {
      returnFocus = cardLauncher(origin.project,origin.evidence);
      returnScroll = origin.scroll;
    }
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
    onOpenProject: visitStudy,
  }));
  document.querySelector('#reader-back').addEventListener('click', closeProject);
  closeButton.addEventListener('click', closeProject);
  reader.addEventListener('cancel', event => { event.preventDefault(); closeProject(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pendingProject && !waiting.open) cancelOpening(event);
  });
  window.addEventListener('pagehide', () => {
    if (pendingProject) { readerRevision++; clearPending(); caseMotion.cancel(); }
  });
  window.addEventListener('pageshow', event => { if (event.persisted) route(); });
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
  render(active);
  document.querySelector('#load-error').hidden = true;
  if (picker) {
    for (const button of filters.querySelectorAll('button[data-filter]')) {
      const label = button.getAttribute('aria-label') || button.textContent.trim();
      const key = button.dataset.filter;
      const count = visibleProjects(key).length;
      picker.add(new Option((COMPACT_FILTER_LABELS[key] || label) + ' (' + count + ')', key));
    }
    picker.value = active;
    picker.onchange = () => render(picker.value, true, true);
    picker.parentElement.hidden = false;
    filters.hidden = true;
  } else filters.hidden = false;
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
          event.preventDefault();
          visitStudy(link.hash.slice(9), link); return;
        }
        const legacySections = {approach: 'work', highlights: 'work', life: 'about', questions: 'contact'};
        const target = document.getElementById(legacySections[link.hash.slice(1)] || link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        abandonPendingOpen();
        const next = new URL(location.href);
        next.searchParams.delete('chapter');
        next.hash = link.hash;
        history.replaceState(null, '', next);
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
