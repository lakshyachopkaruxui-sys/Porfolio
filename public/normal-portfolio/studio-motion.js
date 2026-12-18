// The floating rule belongs to the navigation, so each link keeps a stable hit area.
const nav = document.querySelector('.site-header nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (nav) {
  const links = [...nav.querySelectorAll('a')];
  const rule = document.createElement('span');
  rule.className = 'studio-nav-rule';
  rule.setAttribute('aria-hidden','true');
  nav.append(rule);
  let preview;
  function align() {
    const link = preview || nav.querySelector('a[aria-current]:not([aria-current="false"])');
    rule.hidden = !link;
    if (!link) return;
    const box = link.getBoundingClientRect(), base = nav.getBoundingClientRect();
    rule.style.width = Math.min(32,box.width*.7)+'px';
    rule.style.transform = 'translateX('+(box.left-base.left+(box.width-parseFloat(rule.style.width))/2)+'px)';
  }
  for (const link of links) {
    link.addEventListener('pointerenter', e=>{if(e.pointerType==='mouse'){preview=link;align();}});
    link.addEventListener('focus',()=>{preview=link;align();});
  }
  function reset() {preview=null;align();}
  nav.addEventListener('pointerleave',reset);
  nav.addEventListener('focusout',reset);
  new MutationObserver(align).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  new ResizeObserver(() => requestAnimationFrame(align)).observe(nav);
  document.fonts.ready.then(align);
  align();
}

for (const grid of document.querySelectorAll('#project-grid, .library-preview, .play-preview, .personal-photo-frame, .personal-portrait')) {
  let art, frame=0, x=0, y=0;
  function flatten() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if(art){art.style.removeProperty('--lean-x');art.style.removeProperty('--lean-y');}
    art=null;
  }
  grid.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reduced.matches) return;
    const next = grid.id === 'project-grid'
      ? event.target.closest('.project-card')?.querySelector('.project-art')
      : grid;
    if(next!==art){flatten();art=next;}
    if(!art) return;
    x=event.clientX;y=event.clientY;
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const box=art.getBoundingClientRect();
      const clamp=n=>Math.max(-1,Math.min(1,n));
      art.style.setProperty('--lean-y',clamp((x-box.left)/box.width*2-1)*2.8+'deg');
      art.style.setProperty('--lean-x',clamp(1-(y-box.top)/box.height*2)*2.2+'deg');
    });
  },{passive:true});
  grid.addEventListener('pointerleave',flatten);
  grid.addEventListener('pointerdown',flatten);
  reduced.addEventListener('change',flatten);
}
