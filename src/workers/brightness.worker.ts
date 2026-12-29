/**
 * Bounded Worker for brightness luma calculation.
 * Receives ImageData or base64 thumb, downscales to 32x32, computes luma.
 * Must call bitmap.close() in finally per perf-memory skill.
 */
export type BrightnessJob = { id: string; bitmap?: ImageBitmap; imageData?: ImageData };

export async function computeBrightness(bitmap: ImageBitmap): Promise<number> {
  let luma = 120;
  try {
    // Downscale to 32x32 via OffscreenCanvas
    const w = 32;
    const h = 32;
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d');
    if (!ctx) return 120;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let sum = 0;
    const n = w * h;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // luma 0.2126R+0.7152G+0.0722B
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    luma = sum / n;
  } finally {
    try {
      // Must dispose immediately
      bitmap.close();
    } catch {}
  }
  return luma;
}

self.onmessage = async (e: MessageEvent<BrightnessJob>) => {
  const { id, bitmap } = e.data;
  if (!bitmap) return;
  const luma = await computeBrightness(bitmap);
  (self as unknown as Worker).postMessage({ id, luma });
};
