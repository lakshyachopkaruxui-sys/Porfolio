import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { brotliDecompressSync } from 'node:zlib';
import { onRequest } from '../functions/garden-models/[model].js';

const root = new URL('../public/', import.meta.url);
const paths = (await fs.readdir(new URL('garden-models/', root))).filter(name => name.endsWith('.glb'));
assert.equal(paths.length, 2);
for (const file of paths) {
  const model = new URL('garden-models/' + file, root);
  const originalDirectory = file.startsWith('woody.') ? 'characters' : 'oak-lab';
  const original = await fs.readFile(new URL('bicycle-world/dist/assets/' + originalDirectory + '/' + file.split('.')[0] + '.glb', root));
  const url = 'https://preview.example/garden-models/' + file;
  async function request(headers = {}, { noVariant = false, failedVariant = false, method = 'GET', validated = false } = {}) {
    const body = method === 'HEAD' || validated ? null : await fs.readFile(model);
    const next = () => headers.Range
      ? new Response(body.subarray(0, 9), { status: 206, headers: { 'Content-Range': 'bytes 0-8/' + original.length } })
      : new Response(body, { status: validated ? 304 : 200 });
    const env = { ASSETS: { async fetch(req) {
      assert.equal(req.url, url + '.br');
      assert.equal(req.headers.get('Accept-Encoding'), 'identity');
      if (failedVariant) throw Error('Alternate transfer unavailable');
      if (noVariant) return new Response('Missing asset', { status: 404 });
      return new Response(method === 'HEAD' || validated ? null : await fs.readFile(new URL(model.href + '.br')), { status: validated ? 304 : 200 });
    } } };
    return onRequest({ request: new Request(url, { method, headers }), next, env });
  }
  const br = await request({ 'Accept-Encoding': 'gzip, br' });
  assert.deepEqual(brotliDecompressSync(await br.bytes()), original);
  assert.equal(br.headers.get('Content-Encoding'), 'br');
  assert.match(br.headers.get('Cache-Control'), /immutable/);
  assert.match(br.headers.get('Vary'), /Accept-Encoding/i);
  for (const [headers, options] of [
    [{ 'Accept-Encoding': 'gzip' }, {}],
    [{ 'Accept-Encoding': 'br;q=0, *;q=1' }, {}],
    [{ 'Accept-Encoding': 'br' }, { noVariant: true }],
    [{ 'Accept-Encoding': 'br' }, { failedVariant: true }],
  ]) {
    const raw = await request(headers, options);
    assert.equal(raw.headers.get('Content-Encoding'), null);
    assert.deepEqual(Buffer.from(await raw.bytes()), original);
  }
  const range = await request({ Range: 'bytes=0-8', 'Accept-Encoding': 'br' });
  assert.equal(range.status, 206);
  assert.equal(range.headers.get('Content-Encoding'), null);
  assert.deepEqual(Buffer.from(await range.bytes()), original.subarray(0, 9));
  assert.equal((await request({ 'Accept-Encoding': 'br' }, { method: 'HEAD' })).body, null);
  assert.equal((await request({ 'Accept-Encoding': 'br' }, { validated: true })).status, 304);
  console.log(file + ' — Brotli, raw, fallback, HEAD, conditional and range selection passed.');
}
