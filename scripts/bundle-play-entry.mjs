import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

const bundleName = /^garden-bundle-(?:entry|chunk)-[A-Z0-9]+\.js$/;
export const isPlayBundle = filename => bundleName.test(path.basename(filename));

export async function bundlePlayEntry(publicRoot) {
  const src = path.join(publicRoot, 'bicycle-world/dist/src');
  // Keep the bundle beside the authoring modules. Their asset URLs resolve
  // relative to import.meta.url. The device gate still runs before this import.
  const { outputFiles, metafile } = await build({
    absWorkingDir: src,
    entryPoints: ['main.js'],
    outdir: src,
    entryNames: 'garden-bundle-entry-[hash]',
    chunkNames: 'garden-bundle-chunk-[hash]',
    bundle: true,
    splitting: true,
    format: 'esm',
    external: ['three', 'three/*'],
    target: 'es2022',
    minifySyntax: true,
    minifyWhitespace: true,
    legalComments: 'inline',
    write: false,
    metafile: true,
  });
  const files = new Set(outputFiles.map(file => path.basename(file.path)));
  for (const filename of await fs.readdir(src)) {
    if (isPlayBundle(filename) && !files.has(filename)) await fs.unlink(path.join(src, filename));
  }
  for (const output of outputFiles) await fs.writeFile(output.path, output.contents);
  const entry = Object.entries(metafile.outputs).find(([, info]) => info.entryPoint === 'main.js');
  if (!entry || !isPlayBundle(entry[0])) throw Error('Missing bicycle-world entry bundle.');
  return '/bicycle-world/dist/src/' + path.basename(entry[0]);
}
