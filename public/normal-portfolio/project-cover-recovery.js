// The static Work grid remains usable even if the interactive catalogue cannot start.
(() => {
  const grid = document.getElementById('project-grid');
  if (!grid) return;
  const observed = new WeakSet();
  function observeCard(card) {
    const image = card.querySelector('.project-art.is-project-cover > img');
    if (!image || observed.has(image)) return;
    observed.add(image);
    const source = new URL(image.src);
    let panel;
    let status;
    let retry;
    let attempts = 0;

    function failed() {
      if (!panel) {
        panel = document.createElement('div');
        panel.className = 'project-cover-recovery';
        panel.style.aspectRatio = image.parentElement.style.aspectRatio || image.width + ' / ' + image.height;
        status = document.createElement('span');
        status.setAttribute('role', 'status');
        retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Retry image';
        retry.setAttribute('aria-label', 'Retry image for ' + card.querySelector('h3').textContent);
        retry.addEventListener('click', () => {
          if (retry.getAttribute('aria-disabled') === 'true') return;
          retry.setAttribute('aria-disabled', 'true');
          status.textContent = 'Loading thumbnail…';
          const next = new URL(source);
          next.searchParams.set('retry', String(++attempts));
          image.src = next.href;
        });
        panel.append(status, retry);
        // The retry is a sibling of the case-study link, so either works by keyboard.
        card.append(panel);
      }
      status.textContent = 'Thumbnail couldn’t load.';
      retry.removeAttribute('aria-disabled');
    }

    image.addEventListener('error', failed);
    image.addEventListener('load', () => {
      if (!panel) return;
      const restoreFocus = document.activeElement === retry;
      panel.remove();
      panel = null;
      if (restoreFocus) card.querySelector('.project-link').focus({preventScroll: true});
    });
    if (image.complete && !image.naturalWidth) failed();
  }

  grid.querySelectorAll('.project-card').forEach(observeCard);
  new MutationObserver(records => {
    for (const record of records) {
      for (const card of record.addedNodes) {
        if (card.nodeType === 1 && card.matches('.project-card')) observeCard(card);
      }
    }
  }).observe(grid, {childList: true});
})();
