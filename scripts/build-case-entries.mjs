import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {studioCards} from './verify-studio.mjs';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

/** Each shared case has its own preview and a usable HTML introduction before enhancement. */
export async function buildCaseEntries(publicRoot) {
  const entries = new Map();
  const entryCSS = await fs.readFile(path.join(publicRoot, 'normal-portfolio', 'case-entry.css'));
  const cssVersion = createHash('sha256').update(entryCSS).digest('hex').slice(0, 12);
  for (const card of studioCards) {
    const {id, title, summary, cover, brief} = card;
    const readerPath = path.join(publicRoot, 'normal-portfolio', 'reader-data', id + '.json');
    const {opening, process} = JSON.parse(await fs.readFile(readerPath, 'utf8'));
    const steps = (process.steps.length ? process.steps : [['Field research',brief.why],['Design response',brief.how]]).map(([label, description, planned]) =>
      `<li><strong>${planned ? 'Planned · ' : ''}${escape(label)}</strong> ${escape(description)}</li>`).join('');
    const file = `normal-portfolio/work/${id}/index.html`;
    const dir = path.join(publicRoot, 'normal-portfolio', 'work', id);
    const imagePath = '/normal-portfolio/assets/social/cases/' + id + '.jpg';
    await fs.access(path.join(publicRoot, imagePath.slice(1)));
    const fallback = id === 'dhan-drishti' ? '/normal-portfolio/dhan-drishti-reading.html'
      : '/bicycle-world/dist/projects.html#project-' + id;
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Lakshya Chopkar</title><meta name="description" content="${escape(summary)}">
<link rel="icon" href="/normal-portfolio/assets/identity/shared-curve/icon-32.png">
<meta name="theme-color" content="#f2f4f7">
<script src="/normal-portfolio/normal-theme.js"></script>
<link rel="stylesheet" href="/entrance/site-shell.css?v=0574ca99acd2">
<link rel="stylesheet" href="/normal-portfolio/case-entry.css?v=${cssVersion}">
<script src="/entrance/play-device.js?v=626aebafe731"></script><script defer src="/entrance/site-shell.js?v=7402c920da3c"></script>
</head><body data-case-entry="${escape(id)}"><main>
<a href="/normal-portfolio/#work">Lakshya Chopkar · Projects</a>
<h1>${escape(title)}</h1><p>${escape(opening.intro)}</p>
<h2>My contribution</h2><p>${escape(opening.ownership)}</p>
<img src="${imagePath}" width="1200" height="630" loading="lazy" alt="${escape(cover.alt)}">
<h2>Process at a glance</h2><ol>${steps}</ol>
<a href="${fallback}">Read the project overview</a>
</main></body></html>`;
    await fs.mkdir(dir, {recursive:true});
    await fs.writeFile(path.join(dir, 'index.html'), html);
    entries.set(file, {imagePath, imageAlt:cover.alt});
  }
  return entries;
}
