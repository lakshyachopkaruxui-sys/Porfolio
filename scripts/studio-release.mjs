// The studio pages contain their own reader, entry animations and critical CSS.
// Keep them intact and only rebuild modules with dependencies on production data.
import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
import {brotliCompressSync, constants} from 'node:zlib';
import {verifyStudio, buildPlayCovers} from './verify-studio.mjs';

export async function prepareStudio(publicRoot) {
  await verifyStudio(publicRoot);
  await buildPlayCovers(publicRoot);
  const models = path.join(publicRoot, 'garden-models');
  for (const file of await fs.readdir(models)) {
    if (!file.endsWith('.glb')) continue;
    const input = await fs.readFile(path.join(models, file));
    const output = brotliCompressSync(input, {params: {[constants.BROTLI_PARAM_QUALITY]: 8}});
    await fs.writeFile(path.join(models, file + '.br'), output);
  }

  const src = path.join(publicRoot, 'bicycle-world/dist/src');
  const {metafile} = await build({
    absWorkingDir: src, entryPoints: ['main.js'], outdir: src,
    entryNames: 'garden-bundle-entry-[hash]', chunkNames: 'garden-bundle-chunk-[hash]',
    bundle: true, splitting: true, format: 'esm', external: ['three', 'three/*'],
    target: 'es2022', minify: true, legalComments: 'inline', metafile: true
  });
  const entry = Object.keys(metafile.outputs).find(id => metafile.outputs[id].entryPoint === 'main.js');
  const deps = metafile.outputs[entry].imports
    .filter(dep => !dep.external && dep.kind === 'import-statement').map(dep => dep.path);
  // Keep the lazy room imports for tabs opened on b0ac377 through this rollout.
  const previousRooms = new Set(['garden-bundle-chunk-BAKU7VLV.js','garden-bundle-chunk-M36QK7JE.js']);
  for (const file of await fs.readdir(src)) {
    if(previousRooms.has(file))continue;
    if (/^garden-bundle-(?:chunk|entry)-[A-Z0-9]+\.js$/.test(file) && !metafile.outputs[file])
      await fs.unlink(path.join(src, file));
  }
  const hints = deps.map(file => "        hintModule('./src/" + file + "',tablet?'high':undefined);").join('\n');
  const index = path.join(src, '../index.html');
  const html = (await fs.readFile(index, 'utf8')).replace(/\r\n?/g,'\n')
    .replace(/garden-bundle-entry-[A-Z0-9]+\.js/g, entry)
    .replace(/(\/\/ Initial shared modules\n)[\s\S]*?(\n        \/\/ End shared modules)/,
             (_, begin, end) => begin + hints + end);
  if (![entry, ...deps].every(file => html.includes(file))) throw Error('Missing Play startup module');
  await fs.writeFile(index, html);
}
