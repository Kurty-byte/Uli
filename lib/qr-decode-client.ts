export type QrDecodeResult =
  | { ok: true; rawValue: string }
  | {
      ok: false;
      reason: "invalid-file" | "file-too-large" | "no-qr" | "decode-failed";
    };

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|bmp|avif|heic|heif)$/i;

type BarcodeDetectorLike = {
  detect: (
    source: ImageBitmap | HTMLImageElement | HTMLVideoElement,
  ) => Promise<Array<{ rawValue?: string }>>;
};

type BarcodeDetectorCtor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorLike;

function isImageFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  if (!file.type && IMAGE_EXT_RE.test(file.name)) return true;
  return false;
}

async function loadImageSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below for formats createImageBitmap rejects.
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Could not load image"));
      element.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function extractImageData(
  source: ImageBitmap | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  maxSide: number,
): ImageData | null {
  const longest = Math.max(srcWidth, srcHeight);
  if (longest <= 0) return null;

  const scale = longest > maxSide ? maxSide / longest : 1;
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(source, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

/**
 * Decode a QR code from an image file 100% locally in the browser.
 * Tries native BarcodeDetector first, then dynamically imports `jsqr`.
 */
export async function decodeQrFromImageFile(
  file: File,
): Promise<QrDecodeResult> {
  if (!isImageFile(file)) {
    return { ok: false, reason: "invalid-file" };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, reason: "file-too-large" };
  }

  let loaded: Awaited<ReturnType<typeof loadImageSource>>;
  try {
    loaded = await loadImageSource(file);
  } catch {
    return { ok: false, reason: "decode-failed" };
  }

  try {
    // Attempt 1: Native BarcodeDetector where supported (Chromium / Android)
    const Detector = (
      window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
    ).BarcodeDetector;
    if (Detector) {
      try {
        const detector = new Detector({ formats: ["qr_code"] });
        const results = await detector.detect(loaded.source);
        const hit = results.find((r) => Boolean(r.rawValue?.trim()));
        if (hit?.rawValue) {
          return { ok: true, rawValue: hit.rawValue };
        }
      } catch {
        // Fall through to jsQR
      }
    }

    // Attempt 2: Dynamic jsQR import (only loaded when user picks a photo)
    const { default: jsQR } = await import("jsqr");
    const primaryData = extractImageData(
      loaded.source,
      loaded.width,
      loaded.height,
      1600,
    );
    if (primaryData) {
      const hit = jsQR(
        primaryData.data,
        primaryData.width,
        primaryData.height,
        { inversionAttempts: "attemptBoth" },
      );
      if (hit?.data) {
        return { ok: true, rawValue: hit.data };
      }
    }

    // Attempt 3: Downscale to 800px max side for high-res or slightly blurry photos
    if (Math.max(loaded.width, loaded.height) > 800) {
      const secondaryData = extractImageData(
        loaded.source,
        loaded.width,
        loaded.height,
        800,
      );
      if (secondaryData) {
        const hit = jsQR(
          secondaryData.data,
          secondaryData.width,
          secondaryData.height,
          { inversionAttempts: "attemptBoth" },
        );
        if (hit?.data) {
          return { ok: true, rawValue: hit.data };
        }
      }
    }

    return { ok: false, reason: "no-qr" };
  } catch {
    return { ok: false, reason: "decode-failed" };
  } finally {
    loaded.cleanup();
  }
}

type JsQrFn = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options?: { inversionAttempts?: "dontInvert" | "onlyInvert" | "attemptBoth" | "invertFirst" },
) => { data: string } | null;

/**
 * Create a reusable local QR decoder for live `<video>` frames.
 * Caches native `BarcodeDetector` or a single `jsqr` + offscreen canvas instance
 * to avoid per-frame allocations.
 */
export function createQrVideoFrameDecoder(): {
  decodeFrame: (video: HTMLVideoElement) => Promise<string | null>;
} {
  let detector: BarcodeDetectorLike | null = null;
  let detectorFailed = false;
  let jsQrPromise: Promise<JsQrFn> | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;

  return {
    async decodeFrame(video: HTMLVideoElement): Promise<string | null> {
      if (
        video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return null;
      }

      if (!detectorFailed) {
        const Detector = (
          window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
        ).BarcodeDetector;
        if (Detector) {
          try {
            if (!detector) {
              detector = new Detector({ formats: ["qr_code"] });
            }
            const results = await detector.detect(video);
            const hit = results.find((r) => Boolean(r.rawValue?.trim()));
            if (hit?.rawValue) {
              return hit.rawValue;
            }
          } catch {
            detectorFailed = true;
          }
        } else {
          detectorFailed = true;
        }
      }

      if (!jsQrPromise) {
        jsQrPromise = import("jsqr").then((mod) => mod.default as JsQrFn);
      }
      const jsQR = await jsQrPromise;

      const maxSide = 720;
      const longest = Math.max(video.videoWidth, video.videoHeight);
      const scale = longest > maxSide ? maxSide / longest : 1;
      const width = Math.max(1, Math.round(video.videoWidth * scale));
      const height = Math.max(1, Math.round(video.videoHeight * scale));

      if (!canvas) {
        canvas = document.createElement("canvas");
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (!ctx) {
        ctx = canvas.getContext("2d", { willReadFrequently: true });
      }
      if (!ctx) return null;

      ctx.drawImage(video, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const hit = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
      });
      return hit?.data?.trim() ? hit.data : null;
    },
  };
}
