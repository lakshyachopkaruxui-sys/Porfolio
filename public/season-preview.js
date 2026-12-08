(() => {
  const key = 'portfolio-season-preview';
  let winter = true;
  try { winter = localStorage.getItem(key) !== 'standard'; } catch {}
  const root = document.documentElement;
  root.dataset.season = winter ? 'winter' : 'standard';
  document.addEventListener('DOMContentLoaded', () => {
    for (const button of document.querySelectorAll('[data-season-control]')) {
      function sync() {
        button.setAttribute('aria-pressed', String(winter));
        button.textContent = winter ? 'Winter on' : 'Winter off';
      }
      sync();
      button.addEventListener('click', () => {
        winter = !winter;
        root.dataset.season = winter ? 'winter' : 'standard';
        try { localStorage.setItem(key, root.dataset.season); } catch {}
        sync();
        if (button.closest('.welcome-actions')) location.reload();
      });
    }
  });
})();
