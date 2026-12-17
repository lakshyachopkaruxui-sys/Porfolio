import {mountPortfolioAssistant} from './portfolio-extras.js?v=ce293b5f0178';

// A shared case URL uses its outer document as a handoff to the reader.
// Only the active document owns a launcher.
if (!document.body.hasAttribute('data-case-entry') && !document.getElementById('portfolio-assistant')) {
  const host = document.createElement('div');
  host.id = 'portfolio-assistant';
  if (!document.documentElement.hasAttribute('data-normal-theme')) {
    try { host.dataset.assistantTheme = localStorage.getItem('lakshya-normal-theme') || 'light'; } catch {}
  }
  document.body.append(host);
  mountPortfolioAssistant(host);
}
