// Fit the original decoded pixels to the print, including nonstandard ratios.
// Scale the mesh instead of redrawing the image into a second canvas.
export function fitWorkCover(mesh, source, aperture) {
  const width = source.naturalWidth || source.width;
  const height = source.naturalHeight || source.height;
  const scale = Math.min(aperture.width / width, aperture.height / height);
  mesh.scale.set(width * scale, height * scale, 1);
}

// The gallery only redraws on change. Give it a separate pixel budget so
// adaptive quality while riding cannot blur prints on high-density displays.
export function worksPixelRatio({width, height}, density = globalThis.devicePixelRatio || 1) {
  return Math.min(density, 2, Math.sqrt(4_194_304 / (width * height)));
}
