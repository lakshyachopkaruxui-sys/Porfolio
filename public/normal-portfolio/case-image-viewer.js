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
    return !view.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('reduce-motion');
  }
  function originOf(link) {
    // When a preview is a crop, animate from its visible frame. The image
    // itself can be several times the size of that frame.
    if (link?.parentElement?.classList.contains('finding-study')) return link.querySelector('.finding-crop') || link;
    if (link?.matches('.opening-evidence-frame,.decision-art')) return link;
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
        {duration:540,easing:'cubic-bezier(.22,.75,.2,1)',direction:'reverse',fill:'both'});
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
  // At actual size a source can be several thousand pixels wide. Preserve
  // the chosen point instead of jumping to a blank corner of the sheet.
  function setMode(actual, point) {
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
    if (actual && point) {
      const box = image.getBoundingClientRect();
      const frame = stage.getBoundingClientRect();
      stage.scrollLeft = box.left - frame.left + box.width * point.x - stage.clientWidth / 2;
      stage.scrollTop = box.top - frame.top + box.height * point.y - stage.clientHeight / 2;
    }
    status.textContent = actual ? 'Original size. Scroll or use arrow keys to inspect the image.' : 'Image fitted to the window.';
    image.title = actual ? 'Fit image' : 'Select a detail to enlarge it';
  }

  function inspectPoint(event) {
    if (event.target !== image || returning || event.defaultPrevented ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (actualSize) { setMode(false); return; }
    const rect = image.getBoundingClientRect();
    const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    if (!scale) return;
    const x = .5 + (event.clientX - rect.left - rect.width / 2) / (image.naturalWidth * scale);
    const y = .5 + (event.clientY - rect.top - rect.height / 2) / (image.naturalHeight * scale);
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    setMode(true, {x, y});
    stage.focus({preventScroll:true});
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
    listen(modeButton, 'click', () => {
      setMode(!actualSize);
      // The stage accepts native arrow-key panning immediately after zoom.
      if (actualSize) stage.focus({preventScroll:true});
    });
    // Native scrolling and browser pinch zoom remain available on touch.
    // The two existing toolbar actions are the keyboard equivalents.
    listen(stage, 'click', inspectPoint);
    listen(stage, 'keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || image.hidden) return;
      if (!['Enter',' ','+','=','-','0'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === '+' || event.key === '=' ? true
        : event.key === '-' || event.key === '0' ? false : !actualSize;
      setMode(next, {x:.5, y:.5});
    });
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
    candidate.draggable = false;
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
      : sourceCaption && [...sourceCaption.childNodes]
        .filter(child => !child.matches?.('.board-reading,.ja-face-controls'))
        .map(child => child.textContent?.trim()).filter(Boolean).join(' ');
    caption.textContent = captionText || original.alt;
    caption.scrollTop = 0;
    caption.tabIndex = -1;
    setMode(false);
    const start = originOf(link).getBoundingClientRect();
    try { viewer.showModal(); }
    catch { returnLink = null; link.focus({preventScroll: true}); return; }
    opened = true;
    // Only introduce another Tab stop when the caption actually scrolls.
    caption.tabIndex = caption.scrollHeight > caption.clientHeight + 1 ? 0 : -1;
    lastLink = link;
    if (!view.history.state?.caseImageViewer) view.history.pushState({...view.history.state, caseImageViewer:true}, '', view.location.href);
    if (ready && image.animate && start.width > 0 && start.bottom > 0 && start.top < view.innerHeight &&
        motionAllowed()) {
      const end = image.getBoundingClientRect();
      if (end.width && end.height) enlargement = image.animate([
        {transform: transformAt(start, end)},
        {transform: 'none'},
      ], {duration: 540, easing: 'cubic-bezier(.22,.75,.2,1)', fill:'both'});
    }
    if (!ready) status.textContent = 'This image could not load. An original image link is available.';
  }

  // Decoding a detailed board can take time on a phone. If another control
  // wins focus during the download, do not open a dialog over it.
  function cancelPending(event) {
    if (!pendingLink || pendingLink.contains(event.target) && event.type !== 'keydown') return;
    if (event.type === 'keydown') {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
    }
    imageRequest++;
    clearPending();
  }
  listen(document, 'pointerdown', cancelPending);
  listen(document, 'focusin', cancelPending);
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
