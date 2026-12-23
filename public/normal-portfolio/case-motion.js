// Keep the visible crop and its print details together through a case change.
export function mountCaseMotion(reader) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => document.hidden || reduced.matches || document.documentElement.classList.contains('reduce-motion') || !Element.prototype.animate;
  const ease = 'cubic-bezier(.36,0,.24,1)';
  let active;

  function cancel() {
    const run = active;
    if (!run) return;
    active = null;
    for (const effect of run.effects) effect.cancel();
    run.layer.remove();
  }
  function motion(run, element, frames, duration) {
    const effect = element.animate(frames,{duration,easing:ease,fill:'both'});
    run.effects.push(effect);
    return effect.finished.catch(() => {});
  }
  function photoAt(link) {
    const card = link?.closest('.project-card,.story-related-card');
    return link?.closest('.field-entry')?.querySelector('img') ||
      card?.querySelector('.project-art > img') || card?.querySelector('.project-art img') ||
      link?.closest('#project-workbench')?.querySelector('.grip-photo img');
  }
  const opening = () => reader.querySelector('.story-hero-art img:not(.artifact-wipe)');
  const frameOf = image => image?.closest('.opening-evidence-frame,.inspect-print,.project-art') || image;
  function visible(r) {
    if (!r || r.width < 12 || r.height < 12) return false;
    const height = Math.min(r.bottom,innerHeight)-Math.max(0,r.top);
    return height > Math.min(70,r.height/3) && r.right > 0 && r.left < innerWidth;
  }
  function take(image) {
    if (!image?.complete || !image.naturalWidth) return null;
    const frame = frameOf(image);
    const rect = frame.getBoundingClientRect();
    if (!visible(rect)) return null;
    const art = frame.matches('#project-grid:not([data-format="index"],[data-format="notes"]) .project-art') &&
      frame.querySelector(':scope > .print-detail') ? frame : null;
    const style = getComputedStyle(image);
    const edge = getComputedStyle(frame);
    return {
      rect, art, url:image.currentSrc || image.src, fit:style.objectFit, position:style.objectPosition,
      radius:edge.borderRadius, background:style.backgroundColor === 'rgba(0, 0, 0, 0)' ? edge.backgroundColor : style.backgroundColor
    };
  }
  function make(source, host) {
    const layer=document.createElement('div');
    layer.className='case-paper';
    layer.setAttribute('aria-hidden','true');
    layer.inert=true;
    const paper=document.createElement('div');
    paper.className='case-paper-surface';
    layer.append(paper);
    let print;
    if (source) {
      if (source.art) {
        // Restrict the moving copy to the cached art. Leave interactive controls,
        // live media, focus targets and element identifiers in the original.
        print=document.createElement('div');
        print.className=Array.from(source.art.classList).filter(c=>c.startsWith('art-')).join(' ')+' project-art';
        for (const child of source.art.querySelectorAll(':scope > img,:scope > .print-detail')) {
          const part=child.cloneNode(true);
          if (part.tagName==='IMG') {
            part.removeAttribute('srcset');
            part.src=child.currentSrc || child.src;
            part.loading='eager';
            part.style.objectFit=source.fit;
            part.style.objectPosition=source.position;
          }
          print.append(part);
        }
        for (const node of print.querySelectorAll('[id]')) node.removeAttribute('id');
      } else {
        print=new Image();
        print.alt='';
        print.src=source.url;
        Object.assign(print.style,{objectFit:source.fit,objectPosition:source.position,backgroundColor:source.background});
      }
      const r=source.rect;
      print.classList.add('project-print-flight');
      Object.assign(print.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',
        borderRadius:source.radius,transformOrigin:'center'});
      layer.append(print);
    }
    host.append(layer);
    active={layer,paper,print,source,effects:[]};
    return active;
  }

  async function cover(link, chapter=false, waiting) {
    cancel();
    if (quiet()) return;
    // Once a slow request has covered the source, dissolve the mark
    // directly into the story. Reintroducing the thumbnail here flashes it.
    const covered=waiting?.open;
    const run=make(covered ? null : take(photoAt(link)),reader.open?reader:document.body);
    run.layer.dataset.phase='cover';
    run.chapter=chapter;
    // A chapter already has a short reading jump. Never wait for its hero.
    if (covered && !chapter) {
      const marks=[...waiting.children];
      await Promise.all(marks.map(node=>motion(run,node,[{opacity:1},{opacity:0}],125)));
      for (const effect of run.effects) if (marks.includes(effect.effect.target)) effect.cancel();
    } else if (!chapter) await motion(run,run.paper,[{opacity:0},{opacity:1}],130);
  }
  async function land(run, image, host) {
    if (active!==run) return;
    if (run.layer.parentElement!==host) host.append(run.layer);
    const target=frameOf(image);
    const dest=target?.getBoundingClientRect();
    run.layer.dataset.phase=run.chapter?'evidence':'land';
    const jobs=[];
    if (run.print && visible(dest)) {
      // Keep both crops on one centreline. Each scales uniformly, so the
      // phone and the product retain their aspect ratio even across formats.
      const o=run.source.rect;
      const dx=dest.left+dest.width/2-o.left-o.width/2;
      const dy=dest.top+dest.height/2-o.top-o.height/2;
      const scale=Math.min(dest.width/o.width,dest.height/o.height);
      const back=Math.min(o.width/dest.width,o.height/dest.height);
      jobs.push(motion(run,run.paper,[{opacity:1},{opacity:0}],440));
      jobs.push(motion(run,run.print,[
        {transform:'translate(0,0) scale(1)',opacity:1},
        {opacity:1,offset:.48},
        {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:0}
      ],560));
      jobs.push(motion(run,target,[
        {translate:(-dx)+'px '+(-dy)+'px',scale:back,opacity:0},
        {opacity:0,offset:.38},{opacity:1,offset:.88},
        {translate:'0 0',scale:1,opacity:1}
      ],560));
      if (!image.complete && target.matches('.opening-evidence-frame')) {
        const fallback=new Image();
        fallback.alt='';
        fallback.src=run.source.url;
        fallback.className='case-transition-preview';
        image.before(fallback);
        const clean=()=>fallback.remove();
        image.addEventListener('load',clean,{once:true});
        image.addEventListener('error',clean,{once:true});
        setTimeout(clean, 4500);
      }
    } else {
      // The destination may be text, or its photo may be offscreen. Keep the
      // visible note in place as the requested evidence comes into focus.
      const duration=run.chapter?330:380;
      jobs.push(motion(run,run.paper,[{opacity:1},{opacity:0}],duration));
      if (run.print) jobs.push(motion(run,run.print,[
        {opacity:1,scale:1},{opacity:0,scale:.98}
      ],duration));
      else if (visible(dest)) jobs.push(motion(run,target,[
        {opacity:.72,scale:.98},{opacity:1,scale:1}
      ],duration));
    }
    await Promise.all(jobs);
    if (active===run) cancel();
  }
  // Safari's toolbars can change the viewport height while the cover is
  // landing. A width change, unlike a toolbar adjustment, changes the crop.
  let viewportWidth = window.innerWidth;
  function onResize() {
    if (window.innerWidth === viewportWidth) return;
    viewportWidth = window.innerWidth;
    cancel();
  }
  const interrupts=[[window,'wheel'],[window,'pointerdown'],[window,'touchmove'],[window,'keydown'],
    [window,'pagehide'],[document,'visibilitychange']];
  window.addEventListener('resize', onResize, {passive:true});
  for (const [target,type] of interrupts) target.addEventListener(type,cancel,{passive:true});
  reduced.addEventListener('change',cancel);
  return {
    cover,cancel,
    enter() {
      if (active) void land(active,active.chapter?null:opening(),reader);
    },
    async coverReturn() {
      cancel();
      if (quiet()) return;
      const run=make(take(opening()),reader);
      run.layer.dataset.phase='return-cover';
      run.chapter=!run.print;
      if (run.print) await motion(run,run.paper,[{opacity:0},{opacity:1}],130);
    },
    revealList(link) {
      const run=active;
      if (!run) return;
      document.body.append(run.layer);
      // Measure only once the original focus and scroll have been restored.
      requestAnimationFrame(()=>{if (active===run) void land(run,photoAt(link),document.body)});
    },
    destroy() {
      cancel();
      window.removeEventListener('resize', onResize);
      reduced.removeEventListener('change',cancel);
      for (const [target,type] of interrupts) target.removeEventListener(type,cancel);
    }
  };
}
