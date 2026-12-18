let viewerSequence = 0;

/** Enlarge existing case figures without taking visitors out of the reading flow. */
export function mountCaseImageViewer({root, reader} = {}) {
  if (!root || !reader) return () => {};
  const document = root.ownerDocument || globalThis.document;
  const view = document?.defaultView || globalThis.window;
  let viewer;
  let stage;
  let image;
  let caption;
  let modeButton;
  let status;
  let errorNotice;
  let originalLink;
  let returnLink;
  let returnScroll = 0;
  let sourceSize = {};
  let actualSize = false;
  let disposed = false;
  let opened = false;
  let imageRequest = 0;
  let pendingLink;
  let pendingTimer;
  const clearPending = () => {
    clearTimeout(pendingTimer);
    pendingLink?.removeAttribute('aria-busy');
    pendingLink = null;
  };
  const cleanups = [];

  function create(tag, className, parent, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    parent?.append(item);
    return item;
  }

  function listen(target, name, handler) {
    target.addEventListener(name, handler);
    cleanups.push(() => target.removeEventListener(name, handler));
  }

  let enlargement;
  let returning = false;
  let lastLink;
  let waitingForBack = false;
  function motionAllowed() {
    return !view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function originOf(link) {
    return link?.querySelector('img') || link?.closest('figure')?.querySelector('.teacher-viewport');
  }
  function transformAt(source, target) {
    const scale = Math.min(source.width / target.width, source.height / target.height);
    const dx = source.left + source.width / 2 - target.left - target.width / 2;
    const dy = source.top + source.height / 2 - target.top - target.height / 2;
    return 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
  }
  function animateReturn() {
    if (!opened || returning) return;
    returning = true;
    const origin = originOf(returnLink)?.getBoundingClientRect();
    if (!motionAllowed() || !image.animate || image.hidden || !origin?.width) { finishClose(); return; }
    if (enlargement && !actualSize) {
      enlargement.reverse();
    } else {
      const end = image.getBoundingClientRect();
      enlargement = image.animate([{transform:transformAt(origin,end)}, {transform:'none'}],
        {duration: 540,easing:'cubic-bezier(.22,.75,.2,1)',direction:'reverse',fill:'both'});
    }
    viewer.dataset.returning = '';
    enlargement.finished.then(() => finishClose(), () => { if (returning) finishClose(); });
  }
  function requestReturn() {
    if (returning || waitingForBack) return;
    if (view.history.state?.caseImageViewer) {
      waitingForBack = true;
      view.history.back();
    } else animateReturn();
  }
  function historyChanged(event) {
    if (opened && !event.state?.caseImageViewer) {
      event.stopImmediatePropagation();
      waitingForBack = false;
      animateReturn();
    } else if (!opened && event.state?.caseImageViewer && lastLink?.isConnected && reader.open) {
      event.stopImmediatePropagation();
      lastLink.click();
    }
  }
  view.addEventListener('popstate', historyChanged, true);
  function setMode(actual) {
    if (returning) return;
    enlargement?.cancel();
    enlargement = null;
    actualSize = actual;
    stage.dataset.view = actual ? 'actual' : 'fit';
    modeButton.textContent = actual ? 'Fit image' : 'Actual size';
    modeButton.setAttribute('aria-label', actual ? 'Fit image to the window' : 'Actual size: show image at original size');
    if (actual) {
      const width = image.naturalWidth || sourceSize.width;
      image.style.width = width > 0 ? `${width}px` : 'auto';
    } else image.style.removeProperty('width');
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
    status.textContent = actual ? 'Original size. Scroll to inspect the image.' : 'Image fitted to the window.';
  }

  function finishClose({restoreFocus = true} = {}) {
    if (!opened) return;
    returning = false;
    waitingForBack = false;
    delete viewer.dataset.returning;
    enlargement?.cancel();
    enlargement = null;
    opened = false;
    if (viewer.open) viewer.close();
    if (reader.open) {
      reader.scrollTop = returnScroll;
      if (restoreFocus) {
        const target = returnLink?.isConnected ? returnLink : root.querySelector('#case-title') || reader;
        target.focus({preventScroll: true});
      }
    }
    returnLink = null;
  }

  function ensureViewer() {
    if (viewer) return true;
    viewer = create('dialog', 'case-image-viewer');
    if (typeof viewer.showModal !== 'function') { viewer.remove(); viewer = null; return false; }
    const titleId = `case-image-viewer-title-${++viewerSequence}`;
    viewer.setAttribute('aria-labelledby', titleId);
    const header = create('header', 'case-image-viewer-header', viewer);
    const title = create('h2', 'case-image-viewer-title', header, 'Project image');
    title.id = titleId;
    const actions = create('div', 'case-image-viewer-actions', header);
    modeButton = create('button', 'case-image-viewer-mode', actions, 'Actual size');
    modeButton.type = 'button';
    const closeButton = create('button', 'case-image-viewer-close', actions, 'Back to case study');
    closeButton.type = 'button';
    closeButton.setAttribute('autofocus', '');
    stage = create('div', 'case-image-viewer-stage', viewer);
    stage.tabIndex = 0;
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', 'Enlarged project image');
    image = create('img', 'case-image-viewer-image', stage);
    image.decoding = 'async';
    errorNotice = create('p', 'case-image-viewer-error', stage, 'This image could not load. ');
    errorNotice.hidden = true;
    originalLink = create('a', undefined, errorNotice, 'Open original image');
    originalLink.target = '_blank';
    originalLink.rel = 'noopener';
    caption = create('p', 'case-image-viewer-caption', viewer);
    status = create('span', 'case-image-viewer-status', viewer);
    status.setAttribute('role', 'status');
    listen(modeButton, 'click', () => setMode(!actualSize));
    listen(closeButton, 'click', requestReturn);
    listen(viewer, 'cancel', event => {
      event.preventDefault();
      event.stopPropagation();
      requestReturn();
    });
    // A native close event can arrive after another click has reopened this dialog.
    listen(viewer, 'close', () => { if (!viewer.open) finishClose(); });
    reader.append(viewer);
    return true;
  }

  async function activate(event) {
    if (disposed || event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target?.closest?.('.story-figure a, a[data-case-image]');
    if (!link || !root.contains(link)) return;
    const original = link.querySelector('img') || (link.hasAttribute('data-scroll-original') && link.closest('figure').querySelector('.teacher-viewport img'));
    if (!original) return;
    let source;
    try {
      source = new URL(link.href, view?.location?.href);
      if (!['http:', 'https:'].includes(source.protocol) || source.origin !== view.location.origin) return;
    } catch { return; }
    if (!ensureViewer()) return;
    event.preventDefault();
    if (pendingLink === link || viewer.open) return;
    clearPending();
    pendingLink = link;
    const revision = ++imageRequest;
    pendingTimer = setTimeout(() => {
      if (revision === imageRequest) link.setAttribute('aria-busy', 'true');
    }, 180);
    const candidate = new Image();
    candidate.className = 'case-image-viewer-image';
    candidate.alt = original.alt;
    candidate.decoding = 'async';
    candidate.src = source.href;
    let ready = true;
    try { await candidate.decode(); } catch { ready = false; }
    if (disposed || revision !== imageRequest || !reader.open || !link.isConnected) return;
    clearPending();
    returnLink = link;
    returnScroll = reader.scrollTop;
    sourceSize = {width: original.naturalWidth, height: original.naturalHeight};
    if (ready) {
      image.replaceWith(candidate);
      image = candidate;
      image.width = image.naturalWidth;
      image.height = image.naturalHeight;
    }
    image.hidden = !ready;
    errorNotice.hidden = ready;
    modeButton.disabled = !ready;
    originalLink.href = source.href;
    const sourceCaption = link.closest('figure')?.querySelector('figcaption');
    // Specimen labels and descriptions occupy separate visual rows. Preserve
    // their word boundary when the viewer presents them as one line of text.
    const captionText = sourceCaption?.matches?.('.pixel-specimen-item-caption')
      ? Array.from(sourceCaption.children).map(part => part.textContent?.trim()).filter(Boolean).join(' ')
      : sourceCaption?.textContent?.trim();
    caption.textContent = captionText || original.alt;
    setMode(false);
    const start = originOf(link).getBoundingClientRect();
    try { viewer.showModal(); }
    catch { returnLink = null; link.focus({preventScroll: true}); return; }
    opened = true;
    lastLink = link;
    if (!view.history.state?.caseImageViewer) view.history.pushState({...view.history.state, caseImageViewer:true}, '', view.location.href);
    if (ready && image.animate && start.width > 0 && start.bottom > 0 && start.top < view.innerHeight &&
        !view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const end = image.getBoundingClientRect();
      if (end.width && end.height) enlargement = image.animate([
        {transform: transformAt(start, end)},
        {transform: 'none'},
      ], {duration: 540, easing: 'cubic-bezier(.22,.75,.2,1)', fill:'both'});
    }
    if (!ready) status.textContent = 'This image could not load. An original image link is available.';
  }

  function cancelPending(event) {
    if (!pendingLink || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    imageRequest++;
    clearPending();
  }
  document.addEventListener('keydown', cancelPending, true);
  root.addEventListener('click', activate);
  return () => {
    if (disposed) return;
    disposed = true;
    imageRequest++;
    clearPending();
    view.removeEventListener('popstate', historyChanged, true);
    document.removeEventListener('keydown', cancelPending, true);
    root.removeEventListener('click', activate);
    finishClose({restoreFocus: false});
    cleanups.forEach(cleanup => cleanup());
    viewer?.remove();
    viewer = null;
  };
}
