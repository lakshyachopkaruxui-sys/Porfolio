// Keep the original recording wherever the browser supports its Ogg codec.
const probe = typeof Audio === 'function' ? new Audio() : null;
export function audioFile(path, codec = 'opus') {
  if (!path.endsWith('.ogg') || !probe || probe.canPlayType('audio/ogg; codecs="' + codec + '"')) return path;
  return path.slice(0, -4) + '.mp3';
}
