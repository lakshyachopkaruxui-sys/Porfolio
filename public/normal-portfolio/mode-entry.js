import { decorateModeSelectors, portfolioModeURLs } from './mode-selector.js?v=20261122-soft';

decorateModeSelectors(document, { mode: 'portfolio', pageURL: location.href });

const playURL = portfolioModeURLs(location.href).play;
for (const link of document.querySelectorAll('[data-play-mode-link]')) {
  link.href = playURL;
  if (playURL.endsWith('/play-on-desktop')) {
    if (link.matches('.portfolio-primary-action')) link.textContent='Ride through the garden';
    else link.setAttribute('aria-label','Play mode · Ride through the garden');
  }
}

if (playURL.endsWith('/play-on-desktop')) {
  const note=document.querySelector('.play-connection-note');
  if (note?.firstChild?.nodeType===Node.TEXT_NODE)
    note.firstChild.nodeValue='Swipe between four stops on your phone. For the full 3D ride, use an iPad or computer. ';
}

const header = document.querySelector('.site-header');
const navigation = header?.querySelector(':scope > nav');
const selector = header?.querySelector(':scope > .header-preferences') || header?.querySelector(':scope > [data-mode-switch]');
if (navigation && selector) {
  const twoRowHeader = window.matchMedia('(max-width: 960px)');
  // On phones the selector sits on the logo row, before the section links.
  // Keep tab order and focus consistent when the viewport crosses that boundary.
  function matchVisualOrder() {
    const next = twoRowHeader.matches ? navigation : null;
    if (selector.nextElementSibling === next) return;
    const focused = document.activeElement;
    header.insertBefore(selector, next);
    if (selector.contains(focused) && document.activeElement !== focused) {
      focused.focus({ preventScroll: true });
    }
  }
  matchVisualOrder();
  twoRowHeader.addEventListener('change', matchVisualOrder);
}

// Preserve the explicit Play gesture while the persistent shell loads the world.
document.addEventListener('click',event=>{
  if(!event.isTrusted||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest?.('a[href]');if(!link)return;
  try{const url=new URL(link.href,location.href);
    if(url.origin===location.origin&&url.pathname.startsWith('/bicycle-world/'))window.parent.__unlockPortfolioNarration?.();
  }catch{}
},{capture:true});
