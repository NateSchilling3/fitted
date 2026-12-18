/**
 * Crops the photo to a centered square and shrinks it to a small JPEG data URL,
 * so it can be saved with the rest of the app's data in the browser.
 * shortcut: browser storage holds ~5 MB (about 50 photos at this size); move photos to IndexedDB if people hit the limit.
 */
export async function squarePhoto(uri: string, size = 600): Promise<string> {
  const img = new Image();
  img.src = uri;
  await img.decode();
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const out = Math.min(size, side);
  const canvas = document.createElement('canvas');
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot process photos.');
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
  return canvas.toDataURL('image/jpeg', 0.7);
}
