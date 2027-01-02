import {mountPortfolioAssistant} from './portfolio-extras.js?v=a9883e062915';

// A shared case URL uses its outer document as a handoff to the reader.
// Only the active document owns a launcher.
function attachLauncher() {
  const body = document.body;
  if (!body || !document.defaultView || body.hasAttribute('data-case-entry') ||
      document.getElementById('portfolio-assistant')) return;
  const host = document.createElement('div');
  host.id = 'portfolio-assistant';
  if (!document.documentElement.hasAttribute('data-normal-theme')) {
    try { host.dataset.assistantTheme = localStorage.getItem('lakshya-normal-theme') || 'light'; } catch {}
  }
  body.append(host);
  mountPortfolioAssistant(host);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', attachLauncher, {once: true});
} else {
  attachLauncher();
}
