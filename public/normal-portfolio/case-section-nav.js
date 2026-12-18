/** Keep a case study's sticky chapter links in sync with its reading surface. */
export function mountCaseSectionNav({scroller, nav, sections = []} = {}) {
  if (!scroller || !nav) return () => {};
  const view = scroller.ownerDocument?.defaultView || globalThis.window;
  const requestFrame = view?.requestAnimationFrame?.bind(view) || globalThis.requestAnimationFrame;
  const cancelFrame = view?.cancelAnimationFrame?.bind(view) || globalThis.cancelAnimationFrame;
  const sticky = nav.closest?.('.story-index') || nav.parentElement || nav;
  const targets = new Map(Array.from(sections).filter(item => item?.id).map(item => [item.id, item]));
  const entries = Array.from(nav.querySelectorAll('[data-section-target]'))
    .map(link => ({link, section: targets.get(link.getAttribute('data-section-target'))}))
    .filter(entry => entry.section);
  if (!entries.length) return () => {};

  const position = sticky.querySelector?.(':scope > p');
  if (position) position.classList.add('chapter-position');

  let disposed = false;
  let frame = null;
  let headingReveal;
  let travelFrame = null;
  let current;
  let anchor = null;
  const cleanups = [];
  const toolbar = scroller.querySelector('.reader-portfolio-bar');
  const index = toolbar && createChapterIndex(scroller, toolbar, nav, sticky, entries);
  const offset = () => (toolbar?.offsetHeight || 0) + (index ? 0 : sticky.getBoundingClientRect().height) + 16;

  function revealLink(link) {
    if (nav.scrollWidth <= nav.clientWidth || !nav.scrollTo) return;
    const bounds = nav.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    const inset = 8;
    let left = nav.scrollLeft;
    if (item.left < bounds.left + inset) left += item.left - bounds.left - inset;
    else if (item.right > bounds.right - inset) left += item.right - bounds.right + inset;
    if (left !== nav.scrollLeft) nav.scrollTo({left: Math.max(0, left), behavior: 'auto'});
  }

  function select(entry) {
    if (disposed || current === entry || (!index && !entry)) return;
    for (const item of entries) {
      const active = item === entry;
      item.link.classList.toggle('is-current', active);
      if (active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
    current = entry;
    if (position && !index) {
      const chapter = entries.indexOf(entry) + 1;
      position.textContent = `${chapter} / ${entries.length}`;
      position.title = `Section ${chapter} of ${entries.length}`;
    }
    if (index) index.setPosition(entry, entries.indexOf(entry) + 1);
    else revealLink(entry.link);
  }

  function update() {
    if (disposed) return;
    const range = scroller.scrollHeight - scroller.clientHeight;
    toolbar?.style.setProperty('--chapter-progress', String(range > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / range)) : 0));
    if (travelFrame !== null) return;
    // Late media can change the height of earlier chapters after a shortcut.
    // Preserve the requested reading position until the visitor takes control.
    if (anchor) {
      const delta = anchor.position.getBoundingClientRect().top
        - scroller.getBoundingClientRect().top - offset();
      if (Math.abs(delta) > 1) {
        scroller.scrollTo({top: Math.max(0, scroller.scrollTop + delta), behavior: 'instant'});
      }
      select(anchor.entry);
      return;
    }
    const threshold = scroller.getBoundingClientRect().top + offset() + 2;
    let active = index ? null : entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top <= threshold) active = entry;
    }
    const remaining = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    if (scroller.scrollTop > 0 && remaining <= 2) active = entries.at(-1);
    select(active);
  }

  function schedule() {
    if (disposed || frame !== null) return;
    if (!requestFrame) { update(); return; }
    frame = requestFrame(() => { frame = null; update(); });
  }

  for (const entry of entries) {
    const activate = event => {
      if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      index?.dismiss();
      const choice = entry.link.reviewChoice;
      delete entry.link.reviewChoice;
      const position = choice?.closest('details') || entry.section;
      const top = Math.max(0, scroller.scrollTop + position.getBoundingClientRect().top
        - scroller.getBoundingClientRect().top - offset());
      const heading = choice || entry.section.querySelector('h2, h3, h4') || entry.section;
      // Every target is focusable without becoming an extra Tab stop.
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.focus({preventScroll: true});
      anchor = {entry, heading, position};
      select(entry);
      cancelFrame?.(travelFrame);
      travelFrame = null;
      headingReveal?.cancel();
      const quiet = view.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        scroller.ownerDocument.documentElement.classList.contains('reduce-motion');
      if (quiet || !requestFrame) {
        scroller.scrollTo({top, behavior:'instant'});
        return;
      }
      // Keep a long jump short enough to read without racing past intervening chapters.
      const distance = top - scroller.scrollTop;
      const start = top - Math.sign(distance) * Math.min(Math.abs(distance), scroller.clientHeight * .55);
      const since = view.performance.now();
      const move = now => {
        if (!anchor || disposed) return;
        const t = Math.min(1,(now-since)/330);
        scroller.scrollTo({top:start+(top-start)*(1-(1-t)**3),behavior:'instant'});
        if (t < 1) travelFrame = requestFrame(move);
        else {travelFrame = null; schedule();}
      };
      travelFrame = requestFrame(move);
    };
    entry.link.addEventListener('click', activate);
    cleanups.push(() => entry.link.removeEventListener('click', activate));
  }

  function releaseAnchor() { anchor = null; if (travelFrame !== null) cancelFrame?.(travelFrame); travelFrame = null; }
  function onKey(event) {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar', 'Escape'].includes(event.key)) releaseAnchor();
  }
  function onFocus(event) {
    if (anchor && event.target !== anchor.heading) releaseAnchor();
  }
  for (const name of ['wheel', 'touchstart', 'pointerdown']) {
    scroller.addEventListener(name, releaseAnchor, {passive: true, capture: true});
    cleanups.push(() => scroller.removeEventListener(name, releaseAnchor, true));
  }
  scroller.addEventListener('keydown', onKey, true);
  scroller.addEventListener('focusin', onFocus);
  cleanups.push(() => scroller.removeEventListener('keydown', onKey, true));
  cleanups.push(() => scroller.removeEventListener('focusin', onFocus));
  scroller.addEventListener('scroll', schedule, {passive: true});
  scroller.addEventListener('load', schedule, true);
  view?.addEventListener?.('resize', schedule, {passive: true});
  cleanups.push(() => scroller.removeEventListener('scroll', schedule));
  cleanups.push(() => scroller.removeEventListener('load', schedule, true));
  cleanups.push(() => view?.removeEventListener?.('resize', schedule));
  const Resize = view?.ResizeObserver || globalThis.ResizeObserver;
  const observer = Resize ? new Resize(schedule) : null;
  observer?.observe(nav);
  if (toolbar) observer?.observe(toolbar);
  if (!index && sticky !== nav) observer?.observe(sticky);
  observer?.observe(scroller);
  for (const entry of entries) observer?.observe(entry.section);
  scroller.ownerDocument?.fonts?.ready?.then(schedule, () => {});
  update();
  schedule();

  return () => {
    if (disposed) return;
    disposed = true;
    headingReveal?.cancel();
    releaseAnchor();
    cleanups.forEach(cleanup => cleanup());
    index?.dispose();
    observer?.disconnect();
    if (frame !== null) cancelFrame?.(frame);
    frame = null;
  };
}


/** Reuse the authored chapter links, including jumps triggered from a case's opening. */
function createChapterIndex(reader, toolbar, nav, originalIndex, entries) {
  const doc = reader.ownerDocument;
  const dialog = doc.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return null;
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'chapter-launcher';
  button.append('Chapters ');
  const count = doc.createElement('span');
  count.className = 'chapter-launcher-count';
  button.append(count);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'case-chapters');
  toolbar.append(button);

  const caseName = toolbar.querySelector('#reader-project-label')?.textContent?.trim();
  dialog.id = 'case-chapters';
  dialog.className = 'case-chapters';
  dialog.setAttribute('aria-labelledby', 'case-chapters-title');
  const header = doc.createElement('header');
  const heading = doc.createElement('h2');
  heading.id = 'case-chapters-title';
  heading.textContent = caseName ? caseName + ' chapters' : 'Case study chapters';
  const close = doc.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  header.append(heading, close);

  const list = doc.createElement('ol');
  for (const [i, entry] of entries.entries()) {
    entry.name = entry.link.textContent.trim();
    const item = doc.createElement('li');
    const number = doc.createElement('span');
    number.setAttribute('aria-hidden', 'true');
    number.className = 'chapter-number';
    number.textContent = String(i + 1).padStart(2, '0');
    entry.link.prepend(number);
    item.append(entry.link);
    list.append(item);
  }
  nav.append(list);
  const opening = originalIndex.querySelector('.story-top-link');
  if (opening) {
    opening.textContent = 'Back to opening';
    nav.prepend(opening);
  }
  dialog.append(header, nav);
  reader.append(dialog);
  originalIndex.remove();

  let currentEntry;
  function dismiss() {
    if (dialog.open) dialog.close();
    button.setAttribute('aria-expanded', 'false');
  }
  function launch() {
    if (dialog.open) return;
    if (opening) opening.hidden = reader.scrollTop < 1;
    dialog.showModal();
    button.setAttribute('aria-expanded', 'true');
    const active = currentEntry?.link || entries[0].link;
    active.focus({preventScroll: true});
    const top = active.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (currentEntry) nav.scrollTop += top - 12;
    else nav.scrollTop = 0;
  }
  button.addEventListener('click', launch);
  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  // The existing top link focuses the title, which must be outside the modal first.
  opening?.addEventListener('click', dismiss, true);
  return {
    setPosition(entry, number) {
      currentEntry = entry;
      count.textContent = entry ? number + ' / ' + entries.length : String(entries.length);
      button.setAttribute('aria-description', entry
        ? 'Current section: ' + entry.name
        : 'Choose a section in this case study.');
      const name = entry?.name || caseName || '';
      const label = toolbar.querySelector('#reader-project-label');
      if (label && label.textContent !== name) label.textContent = name;
    },
    dismiss,
    dispose() {
      dismiss();
      opening?.removeEventListener('click', dismiss, true);
      button.remove();
      dialog.remove();
    },
  };
}
