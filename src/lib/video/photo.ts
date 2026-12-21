/** Resize a chosen photo on the phone (about 1080px, JPEG) before upload: faster, and small to store. */
export async function shrinkPhoto(file: File, max = 1080): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) throw new Error('That photo can’t be opened here. Please choose a JPEG or PNG photo.');
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * s); canvas.height = Math.round(bmp.height * s);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not prepare the photo'))), 'image/jpeg', 0.86));
}

/** Load a stored photo for drawing (the couple's own, owner-only URL). */
export async function loadPhoto(url: string): Promise<ImageBitmap | undefined> {
  if (!url) return undefined;
  const res = await fetch(url).catch(() => null);
  if (!res?.ok) return undefined;
  return createImageBitmap(await res.blob(), { imageOrientation: 'from-image' }).catch(() => undefined);
}
