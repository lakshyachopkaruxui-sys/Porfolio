// A lightweight practice map. The full 3D ride stays paused behind the guide.
export function mountGardenGuide(dialog, reducedMotion) {
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const canvas = dialog.querySelector('#practice-path');
  const ctx = canvas.getContext('2d');
  const status = dialog.querySelector('#practice-status');
  let position = .48, frame = 0;

  function select(tab) {
    cancelAnimationFrame(frame);
    if(frame)status.textContent='Where shall we ride?';
    frame=0;
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    }
    if (tab === tabs[0]) paint();
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length,
        Home:0, End:tabs.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      select(tabs[next]);
      tabs[next].focus();
    });
  }
  function point(t) {
    return {x:18+424*t, y:145-28*Math.sin(t*2*Math.PI)+15*Math.sin(t*3*Math.PI)};
  }
  function path(color,width) {
    ctx.beginPath();
    for(let i=0;i<=80;i++){const p=point(i/80);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function polygon(points,fill) {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function tree(x,y,s) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.fillStyle='#9da879';ctx.beginPath();ctx.ellipse(4,1,15,4,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#73563b';ctx.fillRect(-2,-15,4,16);
    polygon([[-15,-8],[0,-42],[15,-8]],'#557a56');polygon([[0,-42],[15,-8],[0,-12]],'#37644a');
    polygon([[-11,-20],[0,-48],[11,-20]],'#739164');ctx.restore();
  }
  function paint() {
    if (!ctx) return;
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,460,260);
    ctx.fillStyle='#dbe2bf';ctx.fillRect(0,0,460,260);
    polygon([[0,0],[245,0],[205,44],[129,62],[61,87],[0,85]],'#c2d1a5');
    polygon([[460,144],[460,260],[153,260],[256,207],[367,196]],'#cbd6ac');
    // The water crosses beneath the first destination on the practice route.
    ctx.beginPath();ctx.moveTo(27,-15);ctx.bezierCurveTo(145,49,42,143,139,280);
    ctx.strokeStyle='#7caaa3';ctx.lineWidth=39;ctx.stroke();
    ctx.strokeStyle='#9bc4bb';ctx.lineWidth=32;ctx.stroke();
    for(const [x,y,s] of [[31,72,.76],[63,80,.57],[177,52,.57],[153,67,.88],[201,78,.64],[283,46,.73],[307,56,.52],[440,119,.85],[405,209,.8],[432,219,1],[37,219,.79],[189,225,.66]])tree(x,y,s);
    path('#b5ae84',23);path('#efe0b7',20);
    ctx.save();const bridge=point(.16);ctx.translate(bridge.x,bridge.y);ctx.rotate(-.14);
    ctx.fillStyle='#c1996c';ctx.fillRect(-24,-11,48,22);ctx.fillStyle='#b85d49';
    for(const y of [-12,10]){ctx.fillRect(-25,y,50,3);for(const x of [-24,0,22])ctx.fillRect(x,y-4,3,7);}
    ctx.restore();
    ctx.fillStyle='#d2be92';ctx.fillRect(350,77,49,30);
    polygon([[343,79],[371,58],[405,78],[399,82],[349,82]],'#bb634c');
    ctx.fillStyle='#476352';ctx.fillRect(368,89,10,18);ctx.fillRect(356,88,7,8);ctx.fillRect(386,88,7,8);
    ctx.setLineDash([2,6]);path('#a29470',1.7);ctx.setLineDash([]);
    const p=point(position);ctx.save();ctx.translate(p.x,p.y);
    ctx.fillStyle='#fff9e9';ctx.strokeStyle='#375746';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(0,-8,16,0,2*Math.PI);ctx.fill();ctx.stroke();
    ctx.lineWidth=1.7;for(const x of [-7,7]){ctx.beginPath();ctx.arc(x,-6,4,0,2*Math.PI);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(-7,-6);ctx.lineTo(-3,-13);ctx.lineTo(1,-6);ctx.lineTo(-7,-6);ctx.moveTo(1,-6);ctx.lineTo(5,-12);ctx.lineTo(7,-6);ctx.moveTo(5,-12);ctx.lineTo(4,-15);ctx.lineTo(7,-15);ctx.moveTo(-5,-13);ctx.lineTo(-1,-13);ctx.stroke();ctx.restore();
  }
  function travel(target,label) {
    cancelAnimationFrame(frame);
    const from=position, start=performance.now();
    const duration=reducedMotion()?0:Math.max(300,Math.abs(target-from)*1450);
    function step(now) {
      if(!dialog.open || document.getElementById('guide-page-ride').hidden)return;
      const t=duration?Math.min(1,(now-start)/duration):1;
      position=from+(target-from)*t*t*(3-2*t);paint();
      if(t<1)frame=requestAnimationFrame(step);
      else {frame=0;status.textContent=label?'You reached '+label+'.':'Woody reached your spot.';}
    }
    status.textContent='Riding…';step(start);
  }
  canvas.addEventListener('click',event=>{
    const bounds=canvas.getBoundingClientRect();
    travel(Math.max(0,Math.min(1,((event.clientX-bounds.left)*460/bounds.width-18)/424)));
  });
  dialog.querySelectorAll('[data-practice-stop]').forEach(button=>button.addEventListener('click',
    ()=>travel(Number(button.dataset.practiceStop),button.textContent==='Bridge'?'the bridge':'Works')));
  dialog.addEventListener('close',()=>cancelAnimationFrame(frame));
  return ()=>{position=.48;status.textContent='Where shall we ride?';select(tabs[0]);};
}
