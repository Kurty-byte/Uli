const MAX_ITEM_PHOTO_BYTES = 15 * 1024 * 1024;
const MAX_ITEM_PHOTO_EDGE = 800;
const TARGET_ITEM_PHOTO_BYTES = 80 * 1024;
const INVALID_IMAGE_MESSAGE = "Use a JPG, PNG, or WebP photo.";

/**
 * Validate an image file before decoding and upload.
 */
export function checkItemPhotoFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!file.type.startsWith("image/")) {
    return INVALID_IMAGE_MESSAGE;
  }
  if (file.size > MAX_ITEM_PHOTO_BYTES) {
    return "Use a photo under 15 MB.";
  }
  return null;
}

/**
 * Scale dimensions to fit within maxEdge without upscaling.
 */
export function computeScaledDimensions(
  w: number,
  h: number,
  maxEdge = MAX_ITEM_PHOTO_EDGE,
): { width: number; height: number } {
  if (w <= 0 || h <= 0) {
    return { width: 1, height: 1 };
  }
  const longest = Math.max(w, h);
  if (longest <= maxEdge) {
    return { width: Math.round(w), height: Math.round(h) };
  }
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

function canvasToWebp(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(INVALID_IMAGE_MESSAGE));
          return;
        }
        if (blob.type !== "image/webp") {
          reject(
            new Error(
              "This browser can't upload photos as WebP. Try Chrome or Firefox.",
            ),
          );
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

/**
 * Decode an image file in the browser, scale to <= 800px on the longest edge,
 * and encode as WebP (re-encoding strips EXIF/location metadata).
 */
export async function toItemPhotoWebp(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(INVALID_IMAGE_MESSAGE);
  }

  try {
    const { width, height } = computeScaledDimensions(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(INVALID_IMAGE_MESSAGE);
    }

    ctx.drawImage(bitmap, 0, 0, width, height);

    let blob = await canvasToWebp(canvas, 0.82);
    for (const q of [0.72, 0.62]) {
      if (blob.size <= TARGET_ITEM_PHOTO_BYTES) break;
      blob = await canvasToWebp(canvas, q);
    }
    return blob;
  } finally {
    bitmap.close();
  }
}
