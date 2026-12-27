import fs from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {PROJECT_ORDER} from '../public/normal-portfolio/work-filter-options.js';
import {PROJECT_COVERS, READER_URLS, NORMAL_PROJECTS} from '../public/normal-portfolio/project-catalogue.js';
import {openings} from '../public/normal-portfolio/field-notes.js';
import {PROJECTS} from '../public/bicycle-world/src/project-data.js';

const projects = [...PROJECTS, ...NORMAL_PROJECTS];
export const studioCards = PROJECT_ORDER.map(id => ({
  id, title: projects.find(item => item.id === id).title, cover: PROJECT_COVERS[id],
  brief: openings[id], summary: openings[id].what + ' ' + openings[id].why,
}));

// The hand-edited reader data and the pre-rendered gallery are the source of
// truth. Reject stale entries instead of regenerating them from older notes.
export async function verifyStudio(publicRoot) {
  const root = join(publicRoot, 'normal-portfolio');
  const html = await fs.readFile(join(root, 'index.html'), 'utf8');
  const order = [...html.matchAll(/<article class="project-card" data-project="([^"]+)"/g)].map(m => m[1]);
  if (order.join() !== PROJECT_ORDER.join() || new Set(order).size !== 8)
    throw Error('Static and interactive project order must agree');
  if (/review-run\.js|scroll-check\.js|chatgpt\.site/.test(html))
    throw Error('Testing utilities must stay out of the public portfolio');
  for (const {id, cover, brief} of studioCards) {
    const file = './reader-data/' + id + '.json';
    const data = await fs.readFile(join(root, file));
    const version = createHash('sha256').update(data).digest('hex').slice(0,12);
    const {opening,story} = JSON.parse(data);
    if (READER_URLS[id] !== file+'?v='+version || !html.includes(READER_URLS[id]) ||
        !story?.sections?.length || opening.intro !== brief.what || opening.ownership !== brief.role)
      throw Error('Check reader, opening and preload for ' + id);
    await fs.access(join(root,cover.src));
  }
}

// Keep Play independent of the case reader while using the exact Normal images.
// Both mobile and the 3D room resolve cover paths from bicycle-world/dist/.
export async function buildPlayCovers(publicRoot) {
  const covers = Object.fromEntries(studioCards.map(({id, cover}) => {
    if (!cover.src.startsWith('./assets/') || !cover.alt || !(cover.width > 0 && cover.height > 0))
      throw Error('Invalid project thumbnail for ' + id);
    return [id, {...cover, src: '../../normal-portfolio/' + cover.src.slice(2)}];
  }));
  const file = join(publicRoot, 'bicycle-world/dist/src/normal-work-covers.js');
  await fs.writeFile(file, '// Generated from the Normal project catalogue on each build.\n' +
    'export const NORMAL_WORK_COVERS = ' + JSON.stringify(covers, null, 2) + ';\n');
}
