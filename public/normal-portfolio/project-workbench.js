import {measures, SYRINGE_RATINGS} from './syringe-pilot.js';
// The three original photographs remain mounted while visitors move between them.
const bench = document.getElementById('project-workbench');
if (bench) {
  const tabs = [...bench.querySelectorAll('[data-bench-tab]')];
  const panels = [...bench.querySelectorAll('[data-bench-panel]')];
  const prints = [...bench.querySelectorAll('[data-bench-print]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pilot = bench.querySelector('.bench-pilot');
  const controls = pilot.querySelector('.pilot-controls');
  const buttons = measures.map((measure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = measure.label;
    button.addEventListener('click', () => showRating(index));
    controls.append(button);
    return button;
  });

  function showRating(index) {
    const measure = measures[index];
    const [, standard, prototype] = SYRINGE_RATINGS.find(row => row[0] === measure.attribute);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    for (const [name, value] of Object.entries({standard, prototype})) {
      const output = pilot.querySelector('[data-reading="' + name + '"]');
      output.textContent = value;
      output.parentElement.style.setProperty('--rating', Number(value) / 10);
    }
    pilot.querySelector('.pilot-note').textContent = measure.observation;
  }
  showRating(0);
  let lift;
  let entrance;

  function select(index) {
    const id = tabs[index].dataset.benchTab;
    if (bench.dataset.selection === id) return;
    const prior = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    bench.dataset.selection = id;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[i].inert = !active;
      if (active) panels[i].removeAttribute('aria-hidden');
      else panels[i].setAttribute('aria-hidden', 'true');
      prints[i].dataset.place = active ? 'front' : i === (index + 1) % tabs.length ? 'left' : 'right';
      prints[i].setAttribute('aria-label', (active ? 'Read ' : 'Show ') + tab.textContent);
    });
    lift?.cancel();
    entrance?.cancel();
    if (!motion.matches && typeof prints[index].animate === 'function') {
      // Lift follows a curved path while each print travels to its new slot.
      lift = prints[index].animate([{translate: '0 0'}, {translate: '0 -10px', offset: .4}, {translate: '0 0'}],
        {duration: 420, easing: 'cubic-bezier(.2,.7,.24,1)'});
      entrance = panels[index].animate([{transform: 'translateX(' + (index > prior ? 9 : -9) + 'px)'}, {transform: 'translateX(0)'}],
        {duration: 240, easing: 'cubic-bezier(.22,.8,.32,1)'});
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const targets = {ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1};
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      select(targets[event.key]);
      tabs[targets[event.key]].focus({preventScroll: true});
    });
    prints[index].addEventListener('click', () => {
      if (tab.getAttribute('aria-selected') === 'true') panels[index].querySelector('a').click();
      else select(index);
    });
  });
  motion.addEventListener('change', () => { if (motion.matches) { lift?.cancel(); entrance?.cancel(); } });
}

if (bench && window.PointerEvent) {
  const stage = bench.querySelector('.bench-stage');
  const tabs = [...bench.querySelectorAll('[data-bench-tab]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hint = document.createElement('span');
  hint.className = 'bench-gesture-hint';
  hint.textContent = 'Slide the prints to explore';
  stage.after(hint);
  let drag, suppressClick = false;
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,active:false};
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX-drag.x, dy=event.clientY-drag.y;
    if (!drag.active) {
      if (Math.abs(dy)>9 && Math.abs(dy)>Math.abs(dx)) { drag=null; return; }
      if (Math.abs(dx)<8) return;
      stage.setPointerCapture(event.pointerId);
      drag.active=true;
      stage.classList.add('is-dragging');
    }
    if (!reduced.matches) {
      const offset = Math.max(-70,Math.min(70,dx*.45));
      stage.style.setProperty('--pull',offset+'px');
      stage.style.setProperty('--cant',offset*.055+'deg');
    }
  });
  function finish(event) {
    if (!drag || event.pointerId!==drag.id) return;
    const dx=event.clientX-drag.x;
    const choose=event.type==='pointerup' && drag.active && Math.abs(dx)>34;
    suppressClick=drag.active;
    drag=null;
    stage.classList.remove('is-dragging');
    stage.style.removeProperty('--pull');
    stage.style.removeProperty('--cant');
    if(stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (choose) {
      const index=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true');
      tabs[(index+(dx<0?1:-1)+tabs.length)%tabs.length].click();
    }
  }
  stage.addEventListener('pointerup',finish);
  stage.addEventListener('pointercancel',finish);
  stage.addEventListener('lostpointercapture',event => {
    if (event.target === stage) finish(event);
  });
  stage.addEventListener('click',event=>{
    if (!suppressClick || event.detail===0) return;
    event.preventDefault();event.stopImmediatePropagation();suppressClick=false;
  },true);
}
