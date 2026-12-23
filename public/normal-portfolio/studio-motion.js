const reduced = matchMedia('(prefers-reduced-motion: reduce)');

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
