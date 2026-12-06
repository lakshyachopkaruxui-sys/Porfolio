import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { brotliCompress, brotliDecompress, constants } from 'node:zlib';

const compress = promisify(brotliCompress);
const decompress = promisify(brotliDecompress);
const models = [
  ['WOODY_MODEL_URL', 'characters/woody.glb'],
  ['POKEBALL_MODEL_URL', 'oak-lab/pokeballs-variety.glb'],
];

export async function buildModelTransfers(publicRoot) {
  const play = path.join(publicRoot, 'bicycle-world/dist');
  const output = path.join(publicRoot, 'garden-models');
  await fs.mkdir(output, { recursive: true });
  const expected = new Set();
  const exports = [];

  for (const [key, source] of models) {
    const bytes = await fs.readFile(path.join(play, 'assets', source));
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    const filename = path.basename(source, '.glb') + '.' + hash + '.glb';
    const compressed = await compress(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 8 } });
    if (!(await decompress(compressed)).equals(bytes)) throw Error('Model transfer differs from the source: ' + source);
    await fs.writeFile(path.join(output, filename), bytes);
    await fs.writeFile(path.join(output, filename + '.br'), compressed);
    expected.add(filename);
    expected.add(filename + '.br');
    exports.push('export const ' + key + ' = new URL(' + JSON.stringify('/garden-models/' + filename) + ', import.meta.url).href;');
  }
  for (const name of await fs.readdir(output)) {
    if (/^(?:woody|pokeballs-variety)\.[a-f0-9]{16}\.glb(?:\.br)?$/.test(name) && !expected.has(name)) {
      await fs.unlink(path.join(output, name));
    }
  }
  await fs.writeFile(path.join(play, 'src/model-files.js'), '// Generated from the original model bytes by scripts/build-model-transfers.mjs.\n' + exports.join('\n') + '\n');
}
