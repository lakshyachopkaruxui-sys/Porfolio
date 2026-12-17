(() => {
  'use strict';

  // Local composition QA can use a complete document instead of the shell's
  // provisional child frame. Public navigation remains unchanged.
  const localReviewQuery=/(?:\?|&)local-review=standalone(?:&|$)/.test(location.search||'') ||
    /(?:\?|&)welcome-layout=(?:field-guide|gallery|panorama)(?:&|$)/.test(location.search||'');
  if (['localhost','127.0.0.1','[::1]'].includes(location.hostname) &&
      (['4186','4187'].includes(location.port)||localReviewQuery)) return;

  if (window.portfolioPlayBlocked && location.pathname.startsWith('/bicycle-world/')) return;
  const route = () => location.pathname + location.search + location.hash;
  if (self === top) {
    // Pass the requested location to the shell without changing this document's
    // base URL while the browser is still resolving images and module scripts.
    const entry = new URLSearchParams({open: route()});
    location.replace('/#' + entry);
    return;
  }

  const replace = history.replaceState.bind(history);
  const stored = parent.history.state;
  if (stored?.portfolioShellRoute === route()) {
    replace(stored.portfolioShellChildState ?? null,'',location.href);
  }

  function notify(action = 'replace') {
    const update = {type:'lakshya:route',route:route(),state:history.state,action,title:document.title};
    if (location.pathname.startsWith('/normal-portfolio/') && typeof parent.portfolioRecordChildRoute === 'function') {
      parent.portfolioRecordChildRoute(window, update);
    } else parent.postMessage(update, location.origin);
  }
  // The outer document owns the single history entry. This also survives a
  // refresh, where the browser recreates the embedded browsing context.
  history.pushState = function (...args) { replace(...args); notify('push'); };
  history.replaceState = function (...args) { replace(...args); notify(); };
  window.portfolioShellNavigate = url => {
    const quiet = document.documentElement.classList.contains('reduce-motion');
    parent.postMessage({type:'lakshya:navigate',route:new URL(url,location.href).href,quiet},location.origin);
  };
  addEventListener('message',event => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'lakshya:restore') return;
    const next = new URL(event.data.route,location.href);
    if (next.origin !== location.origin || next.pathname !== location.pathname) return;
    replace(event.data.state ?? null,'',next.href);
    dispatchEvent(new PopStateEvent('popstate',{state:event.data.state ?? null}));
  });
  for (const event of ['popstate','hashchange','pageshow','DOMContentLoaded']) {
    addEventListener(event,() => notify());
  }
  if (document.querySelector('title')) {
    new MutationObserver(() => notify()).observe(document.querySelector('title'),{childList:true,subtree:true,characterData:true});
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href,location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === '/' && !url.search && !url.hash && event.button === 0 &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      parent.postMessage({type:'lakshya:entrance'},location.origin);
    } else if (link.target === '_top') {
      link.target = '_self';
    }
  },true);
  document.addEventListener('click',event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.download || link.target === '_blank') return;
    const next = new URL(link.href,location.href);
    if (next.origin !== location.origin ||
        !/^\/(normal-portfolio|bicycle-world\/dist)\//.test(next.pathname) ||
        /\.[^/]+$/.test(next.pathname) && !next.pathname.endsWith('.html') ||
        next.pathname === location.pathname) return;
    event.preventDefault();
    window.portfolioShellNavigate(next.href);
  });
  addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => {
      parent.postMessage({type:'lakshya:surface-ready',route:route()},location.origin);
    });
  }, {once:true});
  notify();
})();
