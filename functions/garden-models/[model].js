// Pages serves the same fingerprinted, original GLB on static-only servers.
// Here the browser may negotiate a precompressed representation of those bytes.
export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  if (!['GET', 'HEAD'].includes(request.method) || !/^\/garden-models\/(woody|pokeballs-variety)\.[a-f0-9]{16}\.glb$/.test(url.pathname)) return next();

  const accepted = request.cf?.clientAcceptEncoding ?? request.headers.get('Accept-Encoding') ?? '';
  const encodings = new Map(accepted.toLowerCase().split(',').map(item => {
    const [name, weight = ''] = item.trim().split(';');
    const match = /^\s*q\s*=\s*([\d.]+)\s*$/.exec(weight);
    return [name.trim(), match ? Number(match[1]) : 1];
  }));
  const canCompress = !request.headers.has('Range') && (encodings.get('br') ?? encodings.get('*') ?? 0) > 0;

  let asset;
  let encoded = false;
  if (canCompress) {
    url.pathname += '.br';
    const headers = new Headers(request.headers);
    headers.set('Accept-Encoding', 'identity');
    try {
      const result = await env.ASSETS.fetch(new Request(url, { method: request.method, headers }));
      if ([200, 304].includes(result.status) && !result.headers.get('Content-Type')?.includes('text/html')) {
        asset = result;
        encoded = true;
      }
    } catch {
      // The original static asset also works when the alternate transfer fails.
    }
  }
  asset ??= await next();
  if (![200, 206, 304].includes(asset.status) || asset.headers.get('Content-Type')?.includes('text/html')) return asset;
  const headers = new Headers(asset.headers);
  headers.set('Content-Type', 'model/gltf-binary');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (!/(?:^|,)\s*(?:accept-encoding|\*)\s*(?:,|$)/i.test(headers.get('Vary') ?? '')) headers.append('Vary', 'Accept-Encoding');
  if (encoded) {
    headers.set('Content-Encoding', 'br');
    headers.delete('Accept-Ranges');
  }
  return new Response(asset.body, { status: asset.status, headers, encodeBody: 'manual' });
}
