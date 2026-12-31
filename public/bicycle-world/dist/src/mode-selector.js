/** Shared two-destination navigation. The displayed page owns selection state. */

const selectorStates = new WeakMap();
const movingSelectors = new Set();
const lifecycleWindows = new WeakSet();


function cancelSwitch(state) {
  state.view.clearTimeout(state.timer);
  state.timer = null;
  movingSelectors.delete(state);
  state.host.dataset.visualMode = state.host.dataset.mode;
  delete state.host.dataset.modeMoving;
}

function bindWindowLifecycle(view) {
  if (!view?.addEventListener || lifecycleWindows.has(view)) return;
  lifecycleWindows.add(view);
  view.addEventListener('pagehide', () => {
    for (const state of movingSelectors) {
      if (state.view === view) cancelSwitch(state);
    }
  });
  view.addEventListener('pageshow', () => {
    for (const host of view.document.querySelectorAll('[data-mode-switch]')) {
      host.dataset.visualMode = host.dataset.mode;
      delete host.dataset.modeMoving;
      const state = selectorStates.get(host);
      if (state) cancelSwitch(state);
    }
  });
}

function bindModeClick(host) {
  const view = host.ownerDocument?.defaultView;
  const state = {host, view, timer: null, navigationHandled: false};
  selectorStates.set(host, state);
  bindWindowLifecycle(view);
  host.addEventListener('click', event => {
    const link = event.target.closest?.('[data-mode-link]');
    if (!link || link.parentElement !== host) {
      event.stopImmediatePropagation();
      return;
    }
    if (link.dataset.modeLink === host.dataset.mode) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0;
    if (modified) {
      if (state.timer !== null) cancelSwitch(state);
      event.stopImmediatePropagation();
      return;
    }
    if (state.timer !== null) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    // Let the selector move while the destination request starts.
    // Play owns saving the ride, audio cleanup and any exit confirmation.
    if (state.navigationHandled) event.preventDefault();
    if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    host.dataset.visualMode = link.dataset.modeLink;
    movingSelectors.add(state);
    state.timer = view.setTimeout(() => cancelSwitch(state), 240);
  }, true);
  return state;
}

export function portfolioModeURLs(pageURL) {
  const page = new URL(pageURL);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(page.hostname);
  if (local && ['4186', '4187'].includes(page.port)) {
    const portfolio = new URL('/normal-portfolio/', page);portfolio.port = '4187';
    const play = new URL('/dist/', page);play.port = '4186';
    return {portfolio: portfolio.href, play: play.href};
  }
  const marker = page.pathname.includes('/normal-portfolio/') ? '/normal-portfolio/' : '/bicycle-world/';
  const prefix = page.pathname.includes(marker) ? page.pathname.split(marker)[0] : '';
  const destination = pathname => {
    const target = new URL('/', page);
    // A pathname starting with // must not be interpreted as a new authority.
    target.pathname = pathname;
    target.search = ''; target.hash = '';
    return target.href;
  };
  return {
    portfolio: destination(`${prefix}/normal-portfolio/`),
    play: destination(`${prefix}/bicycle-world/dist/`),
  };
}

export function decorateModeSelectors(root, {mode = 'play', pageURL = globalThis.location?.href || import.meta.url, navigationHandled = false} = {}) {
  const urls = portfolioModeURLs(pageURL);
  const hosts = [...root.querySelectorAll('[data-mode-switch]')];
  for (const host of hosts) {
    host.classList.add('mode-selector');
    host.dataset.mode = mode;
    if (!host.dataset.modeMoving) host.dataset.visualMode = mode;
    host.setAttribute('role', 'group');host.setAttribute('aria-label', 'Portfolio version');
    host.removeAttribute('aria-checked');host.removeAttribute('type');
    if (host.dataset.modeReady !== 'true') {
      host.innerHTML = '<span class="mode-selector-plate" aria-hidden="true"></span><a data-mode-link="portfolio">Portfolio</a><a data-mode-link="play">Play</a>';
      host.dataset.modeReady = 'true';
    }
    const state = selectorStates.get(host) || bindModeClick(host);
    state.navigationHandled = navigationHandled;
    for (const link of host.querySelectorAll('[data-mode-link]')) {
      const selected = link.dataset.modeLink === mode;
      link.href = urls[link.dataset.modeLink];
      if (selected) link.setAttribute('aria-current', 'page');else link.removeAttribute('aria-current');
      if(mode==='play'&&!selected){
        const garden=host.id==='back';
        const name=garden?'Switch to portfolio':'Open portfolio';
        if(link.textContent!==name)link.innerHTML=garden?'<span>Switch to portfolio</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>':'<span>Open portfolio</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
        link.setAttribute('aria-label',name+' · leave Play Mode');
        link.title='Leave Play Mode for the standard portfolio'+(garden?' (P)':'');
        if(garden)link.setAttribute('aria-keyshortcuts','P');
        continue;
      }
      link.setAttribute('aria-label', link.textContent);
      link.title = selected ? `Current version: ${link.textContent}` : `Switch to ${link.textContent}`;
    }
  }
  if(mode==='play')for(const bar of root.querySelectorAll('.room-action-bar,.cloud-gallery-header-actions')){
    const map=bar.querySelector('[data-room-map]');
    if(map&&map!==bar.firstElementChild)bar.prepend(map);
  }
  if(mode==='play')for(const host of hosts){
    const rail=host.parentElement;
    if(!rail?.matches?.('nav,.reader-top')||rail.dataset.trailBar)continue;
    rail.dataset.trailBar='true';
    // The map already offers both Ride there and Open now for every stop.
    // Keep a single entry to those destinations and the selected room's exit.
    const places=rail.querySelector('.room-places-slot,[data-works-places],[data-about-places]');
    if(places)places.hidden=true;
    const back=rail.querySelector('[data-room-return],.close-button');
    const map=rail.querySelector('[data-room-map]');
    if(back){
      if(back.id==='help-close')back.textContent='Close guide';
      rail.prepend(back);
    }
    if(map)rail.prepend(map);
    rail.append(host);
  }
  return hosts;
}
