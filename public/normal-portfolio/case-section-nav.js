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
  let travelFrame = null;
  let current;
  let anchor = null;
  const cleanups = [];
  const toolbar = scroller.querySelector('.reader-portfolio-bar');
  const index = toolbar && createChapterIndex(scroller, toolbar, nav, sticky, entries, select);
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
    for (const item of (current === undefined ? entries : [current,entry])) {
      if (!item) continue;
      const active = item === entry;
      item.link.classList.toggle('is-current', active);
      if (active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
    current?.link.guide?.removeAttribute('aria-current');
    entry?.link.guide?.setAttribute('aria-current','location');
    current = entry;
    if (position && !index) {
      const chapter = entries.indexOf(entry) + 1;
      position.textContent = `${chapter} / ${entries.length}`;
      position.title = `Section ${chapter} of ${entries.length}`;
    }
    if (index) index.setPosition(entry, entries.indexOf(entry) + 1);
    else revealLink(entry.link);
  }

  const progress = scroller.querySelector('#case-progress');
  // Keep progress changes on one small compositor layer. A custom
  // property on the toolbar would invalidate all of its descendants.
  const line = toolbar && scroller.ownerDocument.createElement('span');
  if (line) {
    line.className='reading-progress-line';
    line.setAttribute('aria-hidden','true');
    toolbar.append(line);
    cleanups.push(() => line.remove());
  }
  let lastRatio, stops, measuredHeight, measuredWidth;
  function invalidate() { stops = null; schedule(); }

  function update() {
    if (disposed) return;
    const height = scroller.scrollHeight;
    const range = height - scroller.clientHeight;
    const top = scroller.scrollTop;
    const ratio = range > 0 ? Math.max(0, Math.min(1,top/range)) : 0;
    updateLocation(range,top,height);
    // Keep all layout reads ahead of progress writes, including on jumps.
    if (lastRatio !== ratio) {
      lastRatio = ratio;
      if (line) line.style.transform = 'scaleX('+ratio+')';
      const percent = Math.round(100*ratio);
      if (progress && progress.value !== percent) progress.value = percent;
    }
  }

  function updateLocation(range,top,height) {
    if (travelFrame !== null) return;
    // Late media can change the height of earlier chapters after a shortcut.
    // Preserve the requested reading position until the visitor takes control.
    // Browser scroll anchoring may adjust scrollTop as lazy images resolve.
    // A changed reading surface still belongs to the requested destination.
    if (anchor && anchor.extent === range && Math.abs(scroller.scrollTop - anchor.top) > 4) {
      // During initial focus a browser may centre a deep heading before the
      // last layout pass. Preserve a nearby focused destination while it settles.
      // Explicit pointer, keyboard or wheel input still releases it immediately.
      const focused = scroller.ownerDocument.activeElement === anchor.heading;
      // Sticky controls can be auto-centred on focus. Wait for the pointer
      // before dropping the destination of a short programmatic jump.
      const distance = Math.abs(scroller.scrollTop - anchor.top);
      if (!focused || distance >= scroller.clientHeight || view.performance.now() > anchor.settleUntil) releaseAnchor();
    }
    if (anchor) {
      const delta = anchor.target.getBoundingClientRect().top
        - scroller.getBoundingClientRect().top - offset();
      if (Math.abs(delta) > 1) {
        scroller.scrollTo({top: Math.max(0, scroller.scrollTop + delta), behavior: 'instant'});
      }
      anchor.top = scroller.scrollTop;
      anchor.extent = range;
      select(anchor.entry);
      return;
    }
    // Keep the current page visible in the picker even if a browser centres
    // the sticky toolbar when the launcher receives keyboard focus.
    if (toolbar?.querySelector('.chapter-launcher[aria-expanded="true"]')) return;
    // A heading in the top quarter is already the reader's current chapter.
    // Leave room for a sticky bar on short screens and cap it for tall screens.
    // Cache chapter offsets in reader coordinates. Rebuild after font,
    // media, viewport and disclosure changes, never for plain scrolling.
    // A collapsing mobile address bar changes the visible height, not
    // the positions of headings in the document. Only rebuild the offsets
    // after a reflow, a width change, or an observed chapter resize.
    if (!stops || measuredHeight !== height || measuredWidth !== scroller.clientWidth) {
      measuredHeight = height;
      measuredWidth = scroller.clientWidth;
      const origin = scroller.getBoundingClientRect().top - top;
      stops = [];
      for (const entry of entries) {
        const rect = entry.section.getBoundingClientRect();
        if (rect.height) stops.push({entry, y:rect.top-origin});
      }
    }
    const threshold = top + Math.max(offset() + 2, Math.min(210, scroller.clientHeight * .25));
    let active = index ? null : entries[0];
    for (const stop of stops) {
      if (stop.y > threshold) break;
      active = stop.entry;
    }
    if (top > 0 && range-top <= 2 && stops.length) active = stops.at(-1).entry;
    // A copied URL should not point to an outdated destination after scrolling.
    if (current !== active && scroller.open && current) {
      const url = new URL(location.href);
      if (url.searchParams.has('chapter')) {
        url.searchParams.delete('chapter');
        history.replaceState(history.state, '', url);
      }
    }
    select(active);
  }

  function schedule() {
    if (disposed || frame !== null) return;
    if (!requestFrame) { update(); return; }
    frame = requestFrame(() => { frame = null; update(); });
  }

  // Use the authored option name in the share link. Regrouping the research
  // or reordering a table must never silently point a reader at the wrong item.
  function addressOf(option) {
    return 'review-' + option.text.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  }
  function linkReview(entry) {
    const panel=entry.section.querySelector('[data-review-panel]');
    const picker=panel?.querySelector('select');
    if(!picker)return;
    const updateLink=()=>{
      if(!scroller.open || !picker.selectedOptions[0])return;
      const url=new URL(location.href);
      url.searchParams.set('chapter',entry.section.id.slice(5)+'--'+addressOf(picker.selectedOptions[0]));
      history.replaceState(history.state,'',url);
    };
    const byShortcut=event=>{if(event.target.closest('[data-handling-measure]'))updateLink()};
    panel.addEventListener('click',byShortcut);
    picker.addEventListener('change',updateLink);
    cleanups.push(()=>{
      panel.removeEventListener('click',byShortcut);
      picker.removeEventListener('change',updateLink);
    });
    entry.restoreReview=slug=>{
      const option=Array.from(picker.options).find(item=>addressOf(item)===slug);
      if(!option)return null;
      picker.value=option.value;
      picker.dispatchEvent(new Event('change',{bubbles:true}));
      return panel;
    };
  }

  // An excursion from a sketch or a comparison can span many screens. Keep
  // one return point at its destination, outside the persistent toolbar.
  let returnControl;
  function placeReturn(source, entry, target) {
    returnControl?.remove();
    returnControl=null;
    if(!source || !source.isConnected) return target;
    const fromPair=source.closest('.study-pair');
    const rect=source.getBoundingClientRect();
    const y=rect.top-scroller.getBoundingClientRect().top;
    const button=scroller.ownerDocument.createElement('button');
    button.type='button';
    button.className='evidence-return';
    const text=source.closest('.study-methods')?'Back to the process':fromPair?'Back to the comparison':'Back to role and findings';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 34 22"><path d="M4 9Q25 5 29 10T21 18L14 18M12 2L3 9l9 6M4 10L12 3"/></svg>';
    button.append(text);
    returnControl=button;
    button.addEventListener('click',()=>{
      if(!source.isConnected)return;
      releaseAnchor();
      button.remove();
      returnControl=null;
      const url=new URL(location.href);
      url.searchParams.delete('chapter');
      history.replaceState(history.state,'',url);
      const top=Math.max(offset(),Math.min(y,scroller.clientHeight-source.offsetHeight-18));
      const delta=source.getBoundingClientRect().top-scroller.getBoundingClientRect().top-top;
      scroller.scrollTo({top:scroller.scrollTop+delta,behavior:'instant'});
      source.focus({preventScroll:true});
      if(source.animate && !view.matchMedia('(prefers-reduced-motion: reduce)').matches &&
          !scroller.ownerDocument.documentElement.classList.contains('reduce-motion')){
        source.animate([{opacity:.6},{opacity:1}],{duration:220});
      }
      invalidate();
    });
    const context=target.closest('details.study-credit');
    if(context){
      context.before(button);
      return button;
    }
    if(target.hasAttribute('data-review-panel')){
      target.before(button);
      return button;
    }
    const title=entry.section.querySelector('h3');
    if(title && !title.closest('summary')) title.after(button);
    else if(entry.section.firstElementChild)entry.section.firstElementChild.after(button);
    return target;
  }

  for (const entry of entries) {
    linkReview(entry);
    const activate = event => {
      if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      index?.dismiss();
      // Search results can jump to a paragraph or table row within a chapter.
      const slug = entry.link.dataset.reading;
      delete entry.link.dataset.reading;
      if (slug) {
        const board = [...entry.section.querySelectorAll('.board-reading')].find(note => note.dataset.reading === slug);
        entry.match = entry.restoreReview?.(slug) || board?.querySelector('summary,h4') || entry.topics?.find(topic=>topic.slug===slug)?.el;
      }
      let target = entry.match || entry.section;
      const source = entry.link.returnSource;
      delete entry.link.returnSource;
      target.closest('.book-leaf')?.showResearch?.();
      const reading = target.closest('.board-reading');
      const topic = target.hasAttribute('data-review-panel') ? slug :
        reading?.dataset.reading || entry.topics?.find(row=>row.el===target)?.slug;
      if (topic) {
        const url = new URL(location.href);
        url.searchParams.set('chapter', entry.section.id.slice(5) + '--' + topic);
        history.replaceState(history.state, '', url);
      }
      for (let details = target.closest('details'); details; details = details.parentElement.closest('details')) details.open = true;
      target=placeReturn(source, entry, target);
      const top = Math.max(0, scroller.scrollTop + target.getBoundingClientRect().top
        - scroller.getBoundingClientRect().top - offset());
      const heading = entry.match || entry.section.querySelector('h2, h3, h4') || entry.section;
      entry.match = null;
      // Every target is focusable without becoming an extra Tab stop.
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.focus({preventScroll: true});
      forgetContact();
      anchor = {entry, heading, target, top, extent:scroller.scrollHeight-scroller.clientHeight, settleUntil:view.performance.now()+1300};
      select(entry);
      cancelFrame?.(travelFrame);
      travelFrame = null;
      const quiet = view.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        scroller.ownerDocument.documentElement.classList.contains('reduce-motion');
      if (quiet || !requestFrame) {
        scroller.scrollTo({top, behavior:'instant'});
        anchor.top = scroller.scrollTop;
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
        else {travelFrame = null; anchor.top = scroller.scrollTop; schedule();}
      };
      travelFrame = requestFrame(move);
    };
    entry.link.addEventListener('click', activate);
    cleanups.push(() => entry.link.removeEventListener('click', activate));
  }

  // Safari may dispatch both pointerdown and touchstart before it knows
  // whether contact on Chapters will be a tap or a vertical swipe.
  let contact = null;
  function forgetContact() {
    if (!contact) return;
    const {button} = contact;
    button.removeEventListener('touchmove',forgetContact,true);
    button.removeEventListener('touchcancel',forgetContact,true);
    button.removeEventListener('pointercancel',forgetContact,true);
    button.removeEventListener('click',finishTap,true);
    contact = null;
  }
  function finishTap(event) {
    anchor = contact.destination;
    forgetContact();
    releaseAnchor(event);
  }
  function releaseAnchor(event) {
    const button = event?.target?.closest?.('.chapter-launcher');
    const touching = event?.type === 'touchstart' ||
      (event?.type === 'pointerdown' && event.pointerType === 'touch');
    if (contact && touching && contact.button === button) return;
    forgetContact();
    if (button && touching && anchor) {
      // Pause immediately. Only an actual tap can finish the jump.
      contact = {button, destination:anchor};
      anchor = null;
      if (travelFrame !== null) cancelFrame?.(travelFrame);
      travelFrame = null;
      const passive = {capture:true, passive:true};
      button.addEventListener('touchmove',forgetContact,passive);
      button.addEventListener('touchcancel',forgetContact,passive);
      button.addEventListener('pointercancel',forgetContact,passive);
      button.addEventListener('click',finishTap,true);
      schedule();
      return;
    }
    // Opening the chapter menu during a jump must preserve its destination,
    // even when a late-loading image has moved it down the page.
    if (anchor && button && event.type !== 'wheel') {
      const top = scroller.scrollTop + anchor.target.getBoundingClientRect().top
        - scroller.getBoundingClientRect().top - offset();
      scroller.scrollTo({top:Math.max(0,top),behavior:'instant'});
      if (travelFrame !== null) cancelFrame?.(travelFrame);
      travelFrame=null;
      anchor.top=scroller.scrollTop;
      anchor.extent=scroller.scrollHeight-scroller.clientHeight;
      select(anchor.entry);
      return;
    }
    anchor = null; if (travelFrame !== null) cancelFrame?.(travelFrame); travelFrame = null; }
  function onKey(event) {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar', 'Escape'].includes(event.key)) releaseAnchor();
  }
  function onFocus(event) {
    if (anchor && event.target !== anchor.heading) releaseAnchor(event);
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
  const observer = Resize ? new Resize(changes => {
    if (changes.some(change => change.target !== scroller)) invalidate();
    else schedule();
  }) : null;
  observer?.observe(nav);
  if (toolbar) observer?.observe(toolbar);
  if (!index && sticky !== nav) observer?.observe(sticky);
  observer?.observe(scroller);
  for (const entry of entries) observer?.observe(entry.section);
  scroller.ownerDocument?.fonts?.ready?.then(invalidate, () => {});
  const requested = new URL(location.href).searchParams.get('chapter');
  const [chapter, reading] = (requested || '').split('--');
  const destination = chapter && entries.find(entry => entry.section.id === 'case-' + chapter);
  if (!destination && requested !== null) {
    const url = new URL(location.href);
    url.searchParams.delete('chapter');
    history.replaceState(history.state, '', url);
  }
  if (destination && !history.state?.relatedReturn) {
    const frame = requestFrame(() => {
      if (disposed || !scroller.open) return;
      if (reading) destination.link.dataset.reading = reading;
      destination.link.click();
    });
    cleanups.push(() => cancelFrame?.(frame));
  }
  update();
  schedule();

  return () => {
    if (disposed) return;
    disposed = true;
    releaseAnchor();
    cleanups.forEach(cleanup => cleanup());
    index?.dispose();
    observer?.disconnect();
    if (frame !== null) cancelFrame?.(frame);
    frame = null;
  };
}


/** Reuse the authored chapter links, including jumps triggered from a case's opening. */
function createChapterIndex(reader, toolbar, nav, originalIndex, entries, selectEntry) {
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
  // Keep Tab order in sync with the visual order after a related-study jump.
  toolbar.insertBefore(button, toolbar.querySelector('#portfolio-assistant'));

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


  markStoryParts(reader.dataset.project,entries.map(entry=>entry.section));
  const list = doc.createElement('ol');

  for (const [i, entry] of entries.entries()) {
    entry.name = entry.link.textContent.trim();
    entry.href = entry.link.href;
    // Use the authored headings and diagram summaries. A stable name lets a
    // shared link open the same topic even when other topics are reordered.
    const used = new Set([entry.name.toLowerCase()]);
    entry.topics = [];
    for (const el of entry.section.querySelectorAll('h4,h5,.board-reading > summary,.story-disclosure > summary,.study-credit > summary,.study-material > summary')) {
      if (el.closest('.story-comparison,[aria-hidden="true"],.visually-hidden,[hidden]:not(.story-layout,.story-section)')) continue;
      const text=el.textContent.replace(/\s+/g,' ').trim();
      if (!text || used.has(text.toLowerCase())) continue;
      used.add(text.toLowerCase());
      const base='topic-'+text.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,48).replace(/-+$/,'');
      let slug=el.dataset.topicSlug || el.closest('.board-reading')?.dataset.reading || base;
      let suffix=2;
      while (entry.topics.some(t=>t.slug===slug)) slug=base+'-'+suffix++;
      entry.topics.push({el,text,slug});
    }
    if(entry.section.dataset.partStart){
      const band=doc.createElement('li');
      band.setAttribute('role','presentation');
      band.className='part-heading';
      const title=doc.createElement('div');
      title.setAttribute('role','heading');
      title.setAttribute('aria-level','3');
      title.textContent=entry.section.dataset.partStart;
      band.append(title);
      list.append(band);
    }
    const item = doc.createElement('li');
    const number = doc.createElement('span');
    number.setAttribute('aria-hidden', 'true');
    number.className = 'chapter-number';
    number.textContent = String(i + 1).padStart(2, '0');
    entry.link.prepend(number);
    entry.item = item;
    item.append(entry.link);
    list.append(item);
  }
  nav.append(list);
  const opening = originalIndex.querySelector('.story-top-link');
  if (opening) {
    opening.textContent = 'Opening';
    nav.prepend(opening);
  }
  const controls = doc.createElement('div');
  controls.className = 'chapter-controls';
  const search = doc.createElement('input');
  search.type = 'search';
  search.placeholder = 'Search chapters and diagrams';
  search.enterKeyHint = 'go';
  search.setAttribute('autocomplete','off');
  list.id = 'chapter-results';
  search.setAttribute('aria-controls', list.id);
  search.setAttribute('aria-label', search.placeholder);
  const results = doc.createElement('span');
  results.setAttribute('role','status');
  const clear=doc.createElement('button');
  clear.type='button';
  clear.className='chapter-reset';
  clear.textContent='All chapters';
  clear.hidden=true;
  controls.append(search,results,clear);
  let selected;
  function direct(entry, hit) {
    const slug=hit.el.closest('.board-reading')?.dataset.reading || entry.topics.find(t=>t.el===hit.el)?.slug;
    const url=new URL(entry.href);
    if (slug) url.searchParams.set('chapter',entry.section.id.slice(5)+'--'+slug);
    return url.href;
  }
  function excerpt(hit,term) {
    const span=doc.createElement('span');
    span.className='chapter-excerpt';
    if (!term) {span.textContent=hit.text;return span;}
    const at=hit.text.toLowerCase().indexOf(term);
    const start=at<30 ? 0 : hit.text.lastIndexOf(' ',at-25)+1;
    const limit=Math.max(start+104,at+term.length+30);
    const nextSpace=hit.text.indexOf(' ',limit);
    const end=nextSpace<0?hit.text.length:nextSpace;
    const mark=doc.createElement('mark');
    mark.textContent=hit.text.slice(at,at+term.length);
    span.append((start?'…':'')+hit.text.slice(start,at),mark,hit.text.slice(at+term.length,end)+(end<hit.text.length?'…':''));
    return span;
  }
  function expand(entry,open) {
    if (!entry.toggle) return;
    entry.toggle.setAttribute('aria-expanded',String(open));
    entry.parts.hidden=!open;
    // Build links on demand, including the extra passages in long chapters.
    if (!open || entry.parts.childElementCount) return;
    for (const hit of entry.more) {
      const link=doc.createElement('a');
      link.href=direct(entry,hit);
      link.append(excerpt(hit,entry.term));
      link.addEventListener('click',event=>{
        if (event.button || event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        entry.match=hit.el;
        entry.link.click();
      });
      entry.parts.append(link);
    }
  }
  function filter() {
    const term=search.value.trim().toLowerCase();
    nav.toggleAttribute('data-search',Boolean(term));
    clear.hidden=!term;
    let visible=0,hits=0;
    for (const entry of entries) {
      entry.link.href=entry.href;
      entry.match=null;
      entry.term=term;
      entry.preview?.remove();
      entry.toggle?.remove();
      entry.parts?.remove();
      entry.toggle=null;
      entry.parts=null;
      if (term) {
        const segments=entry.segments ||= [...entry.section.querySelectorAll('p,h4,h5,figcaption,th,td,li,summary')]
          .filter(el=>!el.matches('.chapter-note > summary') && !el.closest('[aria-hidden="true"],[hidden]:not(.story-section,.story-layout),.reading-lane,.chapter-evidence,.visually-hidden'))
          .map(el=>({el,text:[...el.childNodes].filter(n=>!n.matches?.('.story-cell-label,.board-reading')).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim()}));
        entry.more=segments.filter(hit=>hit.text.toLowerCase().includes(term));
        if (!entry.name.toLowerCase().includes(term) && !entry.section.dataset.methodLabel?.toLowerCase().includes(term) && !entry.section.dataset.readPart?.toLowerCase().includes(term) && !entry.section.dataset.originalTitle?.toLowerCase().includes(term)) {
          const hit=entry.more.shift();
          entry.item.hidden=!hit;
          if (!hit) continue;
          entry.match=hit.el;
          entry.link.href=direct(entry,hit);
          entry.preview=excerpt(hit,term);
          entry.link.append(entry.preview);
        }
      } else entry.more=reader.dataset.project==='jan-aushadhi'?[]:entry.topics;
      entry.item.hidden=false;
      visible++;
      hits+=1+entry.more.length;
      if (!entry.more.length) continue;
      const toggle=entry.toggle=doc.createElement('button');
      toggle.type='button';
      toggle.className='topic-toggle';
      const n=entry.more.length;
      toggle.textContent=term?n+' more':n+(n===1?' topic':' topics');
      toggle.setAttribute('aria-label',toggle.textContent+(term?(n===1?' match':' matches'):'')+' in '+entry.name);
      toggle.setAttribute('aria-expanded','false');
      const parts=entry.parts=doc.createElement('div');
      parts.hidden=true;
      parts.id=entry.section.id+'-topics';
      parts.className='chapter-topics';
      toggle.setAttribute('aria-controls',parts.id);
      toggle.addEventListener('click',()=>expand(entry,parts.hidden));
      entry.item.append(toggle,parts);
    }
    results.textContent=!term?'':visible?hits+(hits===1?' match':' matches')+' in '+visible+(visible===1?' chapter':' chapters'):'No matches. Try a shorter word.';
    nav.scrollTop=0;
  }
  clear.addEventListener('click',()=>{
    selected=null;
    search.value='';
    filter();
    search.focus({preventScroll:true});
  });
  // Keep the list context for a second visit. The normal chapter links remain
  // the single path responsible for focus, history and opening hidden details.
  list.addEventListener('click',event=>{
    const entry=entries.find(row=>row.link===event.target.closest('a'));
    if (entry && !(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey))
      selected={entry,el:entry.match,query:search.value};
  },true);
  search.addEventListener('input', filter);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      entries.find(entry => !entry.item.hidden)?.link.click();
    }
  });

  // Keep native Tab / Shift+Tab. Arrow keys move through matching chapters
  // without stepping through the other reader controls between results.
  dialog.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const inSearch = event.target === search;
    const key = event.key;
    if (!inSearch && key === '/') {
      event.preventDefault();
      search.focus({preventScroll:true});
      search.select();
      return;
    }
    if (!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(key)) return;
    if (inSearch && key !== 'ArrowDown' && key !== 'ArrowUp') return;
    const owner=entries.find(row=>row.item.contains(event.target));
    if (!owner?.toggle && (key==='ArrowRight' || key==='ArrowLeft')) return;
    if (owner?.toggle && (key==='ArrowRight' || key==='ArrowLeft')) {
      event.preventDefault();
      const open=key==='ArrowRight';
      expand(owner,open);
      (open ? owner.parts.firstElementChild : owner.link).focus();
      return;
    }
    const results = entries.filter(row=>!row.item.hidden).flatMap(row=>[
      row.link,...(row.parts && !row.parts.hidden ? row.parts.children : [])
    ]);
    if (!results.length) return;
    const index = results.indexOf(owner?.toggle===event.target ? owner.link : event.target);
    if (!inSearch && index < 0) return;
    event.preventDefault();
    if (index === 0 && key === 'ArrowUp') {
      search.focus({preventScroll:true});
      return;
    }
    const last = results.length - 1;
    const next = key === 'Home' ? 0 : key === 'End' ? last :
      key === 'ArrowDown' ? Math.min(index+1,last) : inSearch ? last : index-1;
    const link = results[next];
    link.focus({preventScroll:true});
    // Scroll only this list. Scrolling all ancestors shifts the study beneath
    // the dialog on browsers that also scroll the outer reading surface.
    const bounds = nav.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.top < bounds.top + 8) nav.scrollTop += row.top - bounds.top - 8;
    else if (row.bottom > bounds.bottom - 8) nav.scrollTop += row.bottom - bounds.bottom + 8;
  });

  const shortcuts = doc.createElement('div');
  shortcuts.className = 'study-shortcuts';
  const glance = doc.createElement('button');
  glance.type = 'button';
  glance.textContent = 'Role and findings';
  glance.addEventListener('click',()=>{
    dismiss();
    reader.querySelector('.case-design-jump')?.click();
  });
  const share = doc.createElement('button');
  share.type = 'button';
  share.setAttribute('aria-live','polite');
  const manual = doc.createElement('input');
  manual.type = 'text';
  manual.readOnly = true;
  manual.hidden = true;
  manual.setAttribute('aria-label','Link to copy');
  share.addEventListener('click',async()=>{
    const link = new URL(location.href);
    const chapter = currentEntry?.section.id.slice(5);
    if (!chapter) link.searchParams.delete('chapter');
    else if (link.searchParams.get('chapter')?.split('--')[0] !== chapter) link.searchParams.set('chapter',chapter);
    try {
      await navigator.clipboard.writeText(link.href);
      share.textContent = 'Link copied';
    } catch {
      manual.value = link.href;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  });
  if (reader.querySelector('.case-design-jump')) shortcuts.append(glance);
  shortcuts.append(share,manual);
  dialog.append(header, controls, nav, shortcuts);
  reader.append(dialog);
  originalIndex.remove();

  let currentEntry;
  let returnTop = 0;
  // In the full-screen portfolio frame, only the shell's visual viewport
  // shrinks and pans when Safari raises the keyboard. Standalone readers
  // and unrelated embeds should continue using their own window.
  const view = doc.defaultView;
  const shellViewport = view.frameElement?.id === 'portfolio-app' ? view.parent.visualViewport : null;
  const viewport = shellViewport ?? view.visualViewport;
  function fitMenu() {
    if (!dialog.open) return;
    const height = Math.floor(viewport?.height ?? doc.defaultView.innerHeight);
    const short = height <= 455;
    const raised = viewport && viewport.scale === 1 && viewport.height < doc.defaultView.innerHeight - 60;
    dialog.classList.toggle('above-keys',Boolean(raised));
    dialog.style.setProperty('--menu-height',height+'px');
    dialog.style.setProperty('--menu-top',(viewport?.offsetTop || 0)+'px');
    if (dialog.classList.contains('short-menu') !== short) {
      dialog.classList.toggle('short-menu',short);
      (short ? nav : dialog).append(shortcuts);
      if (short) list.before(results);
      else clear.before(results);
      if (short) search.placeholder='Search chapters';
      else search.placeholder='Search chapters and diagrams';
    }
  }
  function observeMenu(on) {
    const op=on?'addEventListener':'removeEventListener';
    doc.defaultView[op]('resize',fitMenu);
    viewport?.[op]('resize',fitMenu);
    viewport?.[op]('scroll',fitMenu);
  }
  function dismiss() {
    if (dialog.open) {
      observeMenu(false);
      dialog.close();
      if (reader.open && Math.abs(reader.scrollTop - returnTop) > 1) {
        reader.scrollTo({top:returnTop,behavior:'instant'});
      }
      // The chosen search match is read by activate() in this dispatch.
      queueMicrotask(() => {
        for (const entry of entries) {
          entry.match = null;
          if (entry.link.href !== entry.href) entry.link.href = entry.href;
        }
      });
    }
    button.setAttribute('aria-expanded', 'false');
  }
  function launch() {
    if (dialog.open) return;

    // Prefer a pending explicit jump over coordinates from an unfinished layout.
    const addressed = new URL(location.href).searchParams.get('chapter')?.split('--')[0];
    const requestedEntry = addressed && entries.find(e=>e.section.id === 'case-'+addressed);
    if (requestedEntry && requestedEntry !== currentEntry) selectEntry(requestedEntry);
    if (selected?.entry !== currentEntry) selected=null;
    search.value = selected?.query || '';
    filter();
    returnTop = reader.scrollTop;
    if (opening) opening.hidden = returnTop < 1;
    manual.hidden = true;
    share.textContent = currentEntry ? 'Copy chapter link' : 'Copy project link';
    dialog.showModal();
    observeMenu(true);
    fitMenu();
    button.setAttribute('aria-expanded', 'true');
    let active = currentEntry?.link || entries.find(row => !row.section.hidden)?.link || entries[0].link;
    const requested=new URL(location.href).searchParams.get('chapter')?.split('--')[1];
    const destination=selected?.el || currentEntry?.topics.find(t=>t.slug===requested)?.el;
    const part=destination && currentEntry ? currentEntry.more.findIndex(row=>row.el===destination) : -1;
    if (part>=0) {
      expand(currentEntry,true);
      active=currentEntry.parts.children[part];
      active.setAttribute('aria-current','location');
    }
    active.focus({preventScroll: true});
    // Centre the active topic while starting on a complete row. A clipped
    // half-line just beneath the search field looks like a second input.
    if (currentEntry || active !== entries[0].link) {
      const start = nav.getBoundingClientRect().top - nav.scrollTop;
      const top = active.getBoundingClientRect().top - start;
      const ideal = Math.max(0, top - (nav.clientHeight - active.offsetHeight) / 2);
      const starts = [...nav.querySelectorAll('li:not([hidden]) > a, .chapter-topics button, .chapter-topics a')]
        .filter(node => node.getClientRects().length)
        .map(node => node.getBoundingClientRect().top - start)
        .filter(y => y <= top + 1 && y >= top + active.offsetHeight - nav.clientHeight + 12);
      const first = starts.reduce((best,y) => Math.abs(y-ideal)<Math.abs(best-ideal) ? y : best,top);
      nav.scrollTop = ideal < 20 ? 0 : Math.max(0,first-3);
    } else nav.scrollTop = 0;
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
      // Let the visible text provide the name for speech activation.
      button.setAttribute('aria-description', entry
        ? 'Section ' + number + ' of ' + entries.length + '. ' + entry.name
        : 'Choose from ' + entries.length + ' chapters in this case study.');
      const name = entry?.name || caseName || '';
      const label = toolbar.querySelector('#reader-project-label');
      if (label && label.textContent !== name) label.textContent = name;
    },
    dismiss,
    dispose() {
      observeMenu(false);
      dismiss();
      opening?.removeEventListener('click', dismiss, true);
      button.remove();
      dialog.remove();
    },
  };
}


// Preserve the project's reading order. The boundaries name an editorial
// part, not a new chapter, so saved references retain the same addresses.
const studyParts = {
  connectaid: [
    ['overview','The decision'],['research','Patient research'],['sprint','Design exploration'],
    ['system','The patient experience'],['testing','Testing and iterations'],['reflection','Evidence and open questions']
  ],
  tear: [
    ['overview','The decision'],['doorway','The interaction'],['first-feedback','Visitor feedback'],
    ['journey','Design iterations'],['current-result','The revised experience'],['evaluation','Evidence and open questions']
  ],
  'pixel-mania': [
    ['overview','The decision'],['ideation','Design exploration'],['interaction','The drawing experience'],
    ['exhibition','Exhibition feedback'],['iteration','Design iterations'],['reflection','Evidence and open questions']
  ],
  syringe: [
    ['overview','The decision'],['research','Field research'],['alternatives','The grip in use'],
    ['prototype','Design iterations'],['evaluation','Pilot evidence'],['reflection','Open questions']
  ],
  giggles: [
    ['overview','The decision'],['challenge','Classroom needs'],['product','The game experience'],
    ['architecture','Building the game'],['testing','Classroom evidence'],['next','Proposed changes']
  ],
  'jan-aushadhi': [
    ['overview','The decision'],['context','Field research'],['service-models','Mapping the service'],
    ['opportunity','The patient experience'],['relationships','System design'],['next','Evidence and open questions']
  ],
  'workplace-mode': [
    ['overview','The decision'],['research','Driver research'],['task','Choosing the task'],
    ['states','Prototype comparison'],['reflection','Evidence and open questions']
  ],
  'dhan-drishti': [
    ['overview','The decision'],['research','Research and signals'],['uncertainty','Possible futures'],
    ['concepts','Design exploration'],['scenario','The imagined experience'],['reflection','Evidence and open questions']
  ]
};
function markStoryParts(project,sections){
  const starts=new Map(studyParts[project]||[]);
  let name,needsHeading;
  for(const section of sections){
    const id=section.id.replace(/^case-/,'');
    if(starts.has(id)){
      name=id==='overview' && section.querySelector('.study-methods') ? 'Design process' : starts.get(id);
      needsHeading=true;
      section.dataset.partStart=name;
    }
    if(!name)continue;
    section.dataset.readPart=name;
    if(!needsHeading || section.localName==='details')continue;
    needsHeading=false;
    if(!section.querySelector(':scope > .study-closing,:scope > .ja-kicker')){
      section.dataset.partTitle=section.dataset.methodLabel || name;
    }
  }
}
