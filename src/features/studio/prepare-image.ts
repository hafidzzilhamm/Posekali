/** A decoded photo, ready to draw. `blob` is what gets stored; `url` is for thumbnails. */
export type PreparedImage = { blob: Blob; url: string; image: ImageBitmap; w: number; h: number };

/** Enough for a 4×6 in print at 600 dpi once cropped, without exhausting phone memory. */
const MAX_SIDE = 2400;

/**
 * Re-encodes an image at a sane size. This also removes metadata such as the GPS position,
 * and proves the file really is an image, whatever its extension says.
 */
export async function prepareImage(
  source: ImageBitmap | HTMLVideoElement,
  sourceW: number,
  sourceH: number,
  mirror = false,
): Promise<PreparedImage> {
  const ratio = Math.min(1, MAX_SIDE / Math.max(sourceW, sourceH));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sourceW * ratio);
  canvas.height = Math.round(sourceH * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser could not create a drawing surface.");
  ctx.imageSmoothingQuality = "high";
  // Transparent PNGs would otherwise turn black in JPEG.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  const [blob, image] = await Promise.all([
    new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the photo."))), "image/jpeg", 0.93),
    ),
    createImageBitmap(canvas),
  ]);
  return { blob, image, w: canvas.width, h: canvas.height, url: URL.createObjectURL(blob) };
}
