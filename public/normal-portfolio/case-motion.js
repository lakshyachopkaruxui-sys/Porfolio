// The paper and the print have separate lifetimes. The print stays opaque
// until it is resting over the photograph that will replace it.
export function mountCaseMotion(reader) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => reduced.matches || document.documentElement.classList.contains('reduce-motion');
  const ease = 'cubic-bezier(.42,0,.26,1)';
  let active;

  function cancel() {
    const run = active;
    active = null;
    if (!run) return;
    for (const effect of run.effects) effect.cancel();
    if (run.hiddenTarget) run.hiddenTarget.style.visibility=run.targetVisibility;
    run.layer.remove();
  }
  function motion(run, element, frames, duration) {
    const effect = element.animate(frames,{duration,easing:ease,fill:'both'});
    run.effects.push(effect);
    return effect.finished.catch(() => {});
  }
  function photoAt(link) {
    const card = link?.closest('.project-card,.story-related-card');
    return card?.querySelector('.project-art img,img') ||
      link?.closest('#project-workbench')?.querySelector('.grip-photo img');
  }
  function visible(r) {
    return r?.width > 12 && r.height > 12 && r.bottom > 12 && r.top < innerHeight-12 &&
      r.right > 0 && r.left < innerWidth;
  }
  function take(image) {
    const rect=image?.getBoundingClientRect();
    if (!image?.complete || !image.naturalWidth || !visible(rect)) return null;
    return {url:image.currentSrc,rect,fit:getComputedStyle(image).objectFit};
  }
  function box(r) {
    return {left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'};
  }
  function make(source,host) {
    const layer=document.createElement('div');
    layer.className='case-paper';
    layer.setAttribute('aria-hidden','true');
    const paper=document.createElement('div');
    paper.className='case-paper-surface';
    layer.append(paper);
    let print;
    if (source) {
      print=new Image();
      print.alt='';
      print.className='project-print-flight';
      print.src=source.url;
      Object.assign(print.style,box(source.rect),{objectFit:source.fit});
      layer.append(print);
    }
    host.append(layer);
    active={layer,paper,print,source,effects:[]};
    return active;
  }
  async function cover(link) {
    cancel();
    if (quiet() || !Element.prototype.animate) return;
    const run=make(take(photoAt(link)),reader.open?reader:document.body);
    run.layer.dataset.phase='cover';
    await motion(run,run.paper,[{opacity:0},{opacity:1}],240);
  }
  async function land(run,target,host) {
    // Reparent before the browser paints the new modal, keeping the same print.
    host.append(run.layer);
    const dest=target?.getBoundingClientRect();
    run.layer.dataset.phase='land';
    const jobs=[motion(run,run.paper,[{opacity:1},{opacity:0}],480)];
    if (run.print && visible(dest)) {
      run.hiddenTarget=target;
      run.targetVisibility=target.style.visibility;
      target.style.visibility="hidden";
      jobs.push(motion(run,run.print,[box(run.source.rect),box(dest)],630));
      // If the case image is slow, keep this real image behind it at the destination.
      if (!target.complete || !target.naturalWidth) {
        const frame=target.parentElement;
        frame.style.backgroundImage='url('+JSON.stringify(run.source.url)+')';
        frame.style.backgroundSize='contain';
        frame.style.backgroundRepeat='no-repeat';
        frame.style.backgroundPosition='center';
        target.addEventListener('load',()=>frame.style.removeProperty('background-image'),{once:true});
      }
    } else if (run.print) {
      // The artifact is below the fold. Let the sheet itself carry the change.
      jobs.push(motion(run,run.print,[{opacity:1},{opacity:0}],480));
    }
    await Promise.all(jobs);
    if (active!==run) return;
    if (run.print && visible(dest)) {
      target.style.visibility=run.targetVisibility;
      run.layer.dataset.phase='settle';
      await motion(run,run.print,[{opacity:1},{opacity:0}],240);
    }
    if (active===run) cancel();
  }
  const interrupts=[[reader,'wheel'],[reader,'touchstart'],[window,'resize'],[window,'pagehide']];
  for (const [target,type] of interrupts) target.addEventListener(type,cancel,{passive:true});
  reduced.addEventListener('change',cancel);
  return {
    cover,cancel,
    enter() {
      if (!active) return;
      void land(active,reader.querySelector('.story-hero-art img'),reader);
    },
    async coverReturn() {
      cancel();
      if (quiet() || !Element.prototype.animate) return;
      const run=make(null,reader);
      run.layer.dataset.phase='return-cover';
      await motion(run,run.paper,[{opacity:0},{opacity:1}],220);
    },
    revealList() {
      const run=active;
      if (!run) return;
      document.body.append(run.layer);
      run.layer.dataset.phase='return-reveal';
      motion(run,run.paper,[{opacity:1},{opacity:0}],440).then(()=>{
        if (active===run) cancel();
      });
    },
    destroy() {
      cancel();
      reduced.removeEventListener('change',cancel);
      for(const [target,type] of interrupts) target.removeEventListener(type,cancel);
    }
  };
}
