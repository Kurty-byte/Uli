const MAX_AVATAR_BYTES = 15 * 1024 * 1024;
const AVATAR_SIZE = 256;
const INVALID_IMAGE_MESSAGE = "Use a JPG or PNG photo.";

/**
 * Validate an image file before decoding and upload.
 */
export function checkAvatarFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!file.type.startsWith("image/")) {
    return INVALID_IMAGE_MESSAGE;
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return "Use a photo under 15 MB.";
  }
  return null;
}

/**
 * Compute the largest centered square crop rectangle with integer coordinates.
 */
export function centerCropRect(
  w: number,
  h: number,
): { sx: number; sy: number; size: number } {
  const size = Math.min(w, h);
  return {
    sx: Math.floor((w - size) / 2),
    sy: Math.floor((h - size) / 2),
    size,
  };
}

/**
 * Decode an image file in the browser, center-crop to 256x256, and encode as
 * WebP (re-encoding strips EXIF/location metadata).
 */
export async function toAvatarWebp(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(INVALID_IMAGE_MESSAGE);
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(INVALID_IMAGE_MESSAGE);
    }

    const { sx, sy, size } = centerCropRect(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, sx, sy, size, size, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

    return await new Promise<Blob>((resolve, reject) => {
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
        0.85,
      );
    });
  } finally {
    bitmap.close();
  }
}
