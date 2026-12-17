// A seasonal treatment of the opening portrait. The reader and its media use their own palette.
const hero = document.getElementById('top');
const button = hero?.querySelector('.winter-switch');

if (button) {
  const preferenceKey = 'lakshya-portfolio-winter-light';
  let enabled = false;
  let inView = true;
  try { enabled = localStorage.getItem(preferenceKey) === 'on'; } catch {}

  const sync = () => {
    hero.toggleAttribute('data-winter', enabled);
    hero.toggleAttribute('data-winter-moving', enabled && inView && !document.hidden);
    button.setAttribute('aria-pressed', String(enabled));
  };

  button.addEventListener('click', () => {
    enabled = !enabled;
    sync();
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(hero);
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    enabled = event.newValue === 'on';
    sync();
  });
  sync();
  button.hidden = false;
}
