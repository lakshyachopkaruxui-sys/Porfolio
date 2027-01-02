import {prepareStudio} from './studio-release.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const indexCandidates = new Set(['index.html','normal-portfolio/index.html','normal-portfolio/map.html','bicycle-world/dist/index.html','bicycle-world/dist/projects.html','bicycle-world/dist/story.html']);

export function resolveConfiguration(config, env = {}) {
  const projectName = config.projectName;
  if (typeof projectName !== 'string' || !/^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/.test(projectName)) throw Error('Choose a valid, stable Cloudflare Pages projectName.');
  let url;
  try { url = new URL(env.PUBLIC_ORIGIN || config.publicOrigin); } catch { throw Error('PUBLIC_ORIGIN must be the final HTTPS origin.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || url.port) throw Error('PUBLIC_ORIGIN must be an HTTPS origin without credentials, port, path, query or fragment.');
  const verification = env.GOOGLE_SITE_VERIFICATION ?? config.googleSiteVerification ?? '';
  if (typeof verification !== 'string' || (verification && !/^[A-Za-z0-9_-]{10,256}$/.test(verification))) throw Error('GOOGLE_SITE_VERIFICATION must contain only the verification token, not an HTML tag.');
  const productionBranch = config.productionBranch || 'main';
  const preview = env.CF_PAGES === '1' && Boolean(env.CF_PAGES_BRANCH) && env.CF_PAGES_BRANCH !== productionBranch;
  return {projectName,publicOrigin:url.origin,productionBranch,googleSiteVerification:verification,preview};
}

export async function listFiles(directory, prefix = '') {
  const files = [];
  for (const entry of await fs.readdir(directory,{withFileTypes:true})) {
    if (entry.isSymbolicLink()) throw Error('Publishing files must not be symbolic links.');
    const relative = prefix + entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(path.join(directory,entry.name),relative+'/'));
    else if (entry.isFile()) files.push(relative);
    else throw Error('Unexpected publishing file type.');
  }
  return files.sort();
}

// Pages redirects .html URLs to their extensionless equivalents automatically.
export function canonicalPath(file) {
  if (file === 'index.html') return '/';
  return '/' + (file.endsWith('/index.html') ? file.slice(0,-10) : file.replace(/\.html$/,''));
}

function isNoindex(html) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) => /\bname\s*=\s*["'](?:robots|googlebot)["']/i.test(tag) && /\bcontent\s*=\s*["'][^"']*\bnoindex\b/i.test(tag));
}

export async function configureSite({siteRoot,env = process.env} = {}) {
  if (!siteRoot) throw Error('A publishing repository is required.');
  const config = resolveConfiguration(JSON.parse(await fs.readFile(path.join(siteRoot,'config.json'),'utf8')),env);
  const publicRoot = path.join(siteRoot,'public');
  await prepareStudio(publicRoot);
  let caseOrigin = config.publicOrigin;
  if (config.preview && env.CF_PAGES_URL) {
    const deployment = new URL(env.CF_PAGES_URL);
    if (deployment.protocol === 'https:' && deployment.hostname.endsWith('.' + config.projectName + '.pages.dev')) caseOrigin = deployment.origin;
  }
  const branch = env.CF_PAGES_BRANCH || '';
  const verifiedPreview = config.preview && caseOrigin !== config.publicOrigin;
  const previewOrigin = verifiedPreview && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(branch)
    ? 'https://' + branch + '.' + config.projectName + '.pages.dev' : verifiedPreview ? caseOrigin : null;
  const files = await listFiles(publicRoot);
  const sitemap = [];
  const hashes = new Set();
  // The same-origin welcome srcdoc inherits the ticket page's CSP.
  const greeting = await fs.readFile(path.join(publicRoot,'garden-intro/entrance.js'));
  hashes.add("'sha256-" + createHash('sha256').update(greeting).digest('base64') + "'");
  for (const file of files.filter(name => name.endsWith('.html'))) {
    const target = path.join(publicRoot,file);
    const caseEntry = /^normal-portfolio\/work\/[a-z0-9-]+\/index\.html$/.test(file);
    const canonical = (caseEntry ? caseOrigin : config.publicOrigin) + canonicalPath(file);
    let html = (await fs.readFile(target, 'utf8')).replace(/\r\n?/g, '\n')
      .replace(/<!-- deploy:start -->[\s\S]*?<!-- deploy:end -->\n?/g, '')
      .replace(/<meta name="google-site-verification"[^>]*>\n?/g, '')
      .replaceAll('https://lakshyachopkar.com', config.publicOrigin);
    if (caseEntry) {
      html = html.replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]+"/g,
        (_, start) => start + escapeHTML(canonical) + '"');
    }
    if (file !== 'garden-dawn/index.html' && !html.includes('rel="canonical" href="' + canonical + '"'))
      throw Error('Wrong canonical for ' + file);
    if (/chatgpt\.site|review-run\.js|scroll-check\.js/.test(html)) throw Error('Preview reference in ' + file);
    const noindex = isNoindex(html);
    const tags = [];
    if (config.preview) tags.push('<meta name="robots" content="noindex, nofollow">');
    else if (file !== '404.html') {
      if(file==='normal-portfolio/index.html')tags.push('<script async src="/entrance/visit-session.js"></script>',
                '<script async fetchpriority="low" src="/entrance/simple-analytics.js?v=20261114"></script>');
      else tags.push('<script defer src="/entrance/visit-session.js"></script>',
                '<script defer src="/entrance/simple-analytics.js?v=20261114"></script>');
      if (config.googleSiteVerification && file === 'normal-portfolio/index.html')
        tags.push(`<meta name="google-site-verification" content="${config.googleSiteVerification}">`);
    }
    if (tags.length) {
      const at = html.includes('<!-- portfolio-publishing:end -->') ? '<!-- portfolio-publishing:end -->' : '</head>';
      if (!html.includes(at)) throw Error('Missing head in ' + file);
      html = html.replace(at, '<!-- deploy:start -->\n' + tags.join('\n') + '\n<!-- deploy:end -->\n' + at);
    }
    await fs.writeFile(target,html);
    if ((indexCandidates.has(file) || caseEntry) && !noindex && !config.preview) sitemap.push(canonical);
    for (const [,attributes,code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (!/(?:^|\s)src\s*=/.test(attributes) && code.trim()) hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
    }
  }
  const csp = `default-src 'self'; script-src 'self' ${[...hashes].sort().join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`;
  const headers = `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Strict-Transport-Security: max-age=31536000\n  Content-Security-Policy: ${csp}\n${config.preview ? '  X-Robots-Tag: noindex, nofollow\n' : ''}`;
  if (headers.split('\n').some(line=>line.length>2000)) throw Error('Cloudflare header line exceeds its 2,000 character limit.');
  // The ticket owns its iframe navigation and starts loading on intent.
  // Suppress duplicate speculative document fetches for this route only.
  const ticketRules = '/\n  Speculation-Rules: "/entrance/ticket-rules.json"\n/entrance/ticket-rules.json\n  Content-Type: application/speculationrules+json\n';
  // Pages revalidates unversioned files by default. Only immutable filenames
  // get a long browser TTL. Keep headers exact so HTML and APIs never match.
  const fingerprinted=files.filter(file=>
    /^garden-models\/[\w-]+\.[a-f0-9]{16}\.bin$/.test(file) ||
    /^bicycle-world\/dist\/(?:src\/garden-bundle-(?:entry|chunk)-[A-Z0-9]{8}|vendor\/three\.garden-[a-f0-9]+)\.js$/.test(file) ||
    /^entrance\/[a-f0-9]{16}\.(?:webp|mp4)$/.test(file) ||
    /^garden-intro\/standin-[a-f0-9]{12}\.webp$/.test(file)
  ).slice(0,88);
  const immutable=fingerprinted.map(file=>'/'+file+'\n  Cache-Control: public, max-age=31536000, immutable\n').join('');
  await fs.writeFile(path.join(publicRoot,'_headers'),headers+ticketRules+'\n'+immutable);
  await fs.writeFile(path.join(publicRoot,'_redirects'),'/normal-portfolio /normal-portfolio/ 308\n/bicycle-world/dist /bicycle-world/dist/ 308\n');
  await fs.writeFile(path.join(publicRoot,'_routes.json'),JSON.stringify({version:1,include:['/api/*','/garden-models/*'],exclude:[]},null,2)+'\n');
  // Crawlers must be allowed to read the preview's noindex response/meta directive.
  await fs.writeFile(path.join(publicRoot,'robots.txt'),config.preview ? 'User-agent: *\nAllow: /\nDisallow: /api/\n' : `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${config.publicOrigin}/sitemap.xml\n`);
  await fs.writeFile(path.join(publicRoot,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.sort().map(url=>`  <url><loc>${escapeHTML(url)}</loc></url>`).join('\n')}\n</urlset>\n`);
  const library = path.join(siteRoot,'functions','_lib');
  await fs.mkdir(library,{recursive:true});
  await fs.writeFile(path.join(library,'config.mjs'),`export const publicOrigin = ${JSON.stringify(config.publicOrigin)};\nexport const previewOrigins = ${JSON.stringify(verifiedPreview ? [...new Set([caseOrigin, previewOrigin])] : [])};\n`);
  const report = {publicOrigin:config.publicOrigin,projectName:config.projectName,productionBranch:config.productionBranch,preview:config.preview,googleVerificationConfigured:Boolean(config.googleSiteVerification),indexedURLs:sitemap.sort(),published:false};
  await fs.writeFile(path.join(siteRoot,'publishing-report.json'),JSON.stringify(report,null,2)+'\n');
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  console.log(JSON.stringify(await configureSite({siteRoot}),null,2));
}
