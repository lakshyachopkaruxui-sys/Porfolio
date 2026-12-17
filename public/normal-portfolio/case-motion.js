// Let the print a visitor chose connect the work index to its case-study opener.
export function mountCaseMotion(reader) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = new Set();
  let sheet;
  const quiet = () => reduced.matches || document.documentElement.classList.contains('reduce-motion');

  function cancel() {
    for (const effect of effects) effect.cancel();
    effects.clear();
    sheet?.remove();
    sheet = null;
  }
  function animate(element, frames, duration, finish) {
    if (!element?.animate || quiet()) return;
    const effect = element.animate(frames, {duration, easing: 'cubic-bezier(.22,.75,.2,1)'});
    effects.add(effect);
    effect.onfinish = () => { effects.delete(effect); finish?.(); };
  }
  function photoAt(link) {
    const card = link?.closest('.project-card, .story-related-card');
    if (card) return card.querySelector('.project-art img, img');
    const bench = link?.closest('#project-workbench');
    return bench?.querySelector('.bench-print[data-place="front"] img');
  }
  function visible(rect) {
    return rect?.width > 12 && rect.height > 12 && rect.bottom > 16 &&
      rect.top < innerHeight - 16 && rect.right > 0 && rect.left < innerWidth;
  }
  function take(image) {
    const rect = image?.getBoundingClientRect();
    return !quiet() && image?.complete && image.naturalWidth && visible(rect)
      ? {url: image.currentSrc, rect} : null;
  }
  function travel(source, target, host) {
    const dest = target?.getBoundingClientRect();
    if (!source || !visible(dest) || quiet()) return;
    const from = source.rect;
    const frame = document.createElement('div');
    frame.className = 'project-print-flight';
    frame.setAttribute('aria-hidden','true');
    const print = new Image();
    print.src = source.url;
    frame.append(print);
    Object.assign(frame.style,{left:dest.left+'px',top:dest.top+'px',width:dest.width+'px',height:dest.height+'px'});
    host.append(frame);
    sheet = frame;
    const start = 'translate('+ (from.left-dest.left) +'px,'+(from.top-dest.top)+'px) scale('+ from.width/dest.width +','+from.height/dest.height+')';
    animate(frame,[{transform:start,opacity:1},{opacity:.98,offset:.46},{transform:'none',opacity:0}],460,()=>frame.remove());
  }
  const interrupt = [[reader,'wheel'],[reader,'touchstart'],[window,'resize'],[window,'pagehide']];
  for (const [target,type] of interrupt) target.addEventListener(type,cancel,{passive:true});
  reduced.addEventListener('change',cancel);
  return {
    cancel,
    enter(link) {
      cancel();
      if (!reader.open || reader.scrollTop > 1 || quiet()) return;
      travel(take(photoAt(link)),reader.querySelector('.story-hero-art img'),reader);
      animate(reader.querySelector('.story-hero-copy'),[{transform:'translateY(18px)'},{transform:'none'}],380);
    },
    departing() { return take(reader.querySelector('.story-hero-art img')); },
    returnTo(link, source) {
      cancel();
      if (reader.open || quiet()) return;
      travel(source,photoAt(link),document.body);
      animate(link.closest('.project-copy,.bench-copy') || link,[{transform:'translateY(-7px)'},{transform:'none'}],260);
    },
    destroy() {
      cancel();
      reduced.removeEventListener('change',cancel);
      for (const [target,type] of interrupt) target.removeEventListener(type,cancel);
    }
  };
}
