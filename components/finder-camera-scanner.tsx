"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, RotateCcw } from "lucide-react";
import { createQrVideoFrameDecoder } from "@/lib/qr-decode-client";
import { extractUliTagCode } from "@/lib/qr-scan";
import { Button } from "@/components/ui/button";
import { ResponsiveFormModal } from "@/components/ui/responsive-modal";

type CameraState = "starting" | "scanning" | "paused" | "failed";

const SCAN_INTERVAL_MS = 200;

type FinderCameraScannerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFound: (code: string) => void;
};

/**
 * Live camera QR scanner for finders on /found. Decoding stays on the device;
 * a valid Uli code is handed to `onFound`, which opens the tag page.
 */
export function FinderCameraScanner({
  open,
  onOpenChange,
  onFound,
}: FinderCameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Bumped on every stop so late getUserMedia/decode results are ignored.
  const genRef = useRef(0);
  const decoderRef = useRef<ReturnType<typeof createQrVideoFrameDecoder> | null>(
    null,
  );

  const [state, setState] = useState<CameraState>("starting");
  const [message, setMessage] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    genRef.current += 1;
    for (const track of streamRef.current?.getTracks() ?? []) track.stop();
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    const gen = genRef.current;
    setState("starting");
    setMessage(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setState("failed");
      setMessage(
        "This browser can't use the camera here. Upload a photo or type the code instead.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (genRef.current !== gen) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {
          // iOS Safari may start playback once metadata arrives
        });
      }
      if (genRef.current === gen) setState("scanning");
    } catch (err) {
      if (genRef.current !== gen) return;
      const name = err instanceof DOMException ? err.name : "";
      setState("failed");
      setMessage(
        name === "NotAllowedError" || name === "PermissionDeniedError"
          ? "Camera access was blocked. Allow it in your browser settings, or upload a photo or type the code instead."
          : name === "NotFoundError" || name === "OverconstrainedError"
            ? "No camera was found on this device. Upload a photo or type the code instead."
            : "Couldn't start the camera. Upload a photo or type the code instead.",
      );
    }
  }, [stopCamera]);

  // Start when opened (after the sheet mounts the <video>), stop when closed.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => void startCamera(), 0);
    return () => {
      window.clearTimeout(id);
      stopCamera();
    };
  }, [open, startCamera, stopCamera]);

  // Decode frames while scanning.
  useEffect(() => {
    if (!open || state !== "scanning") return;
    const gen = genRef.current;
    decoderRef.current ??= createQrVideoFrameDecoder();
    const decoder = decoderRef.current;
    let timer: number | undefined;

    const tick = async () => {
      if (genRef.current !== gen) return;
      const video = videoRef.current;
      try {
        const raw = video ? await decoder.decodeFrame(video) : null;
        if (genRef.current !== gen) return;
        if (raw) {
          const code = extractUliTagCode(
            raw,
            [window.location.origin, process.env.NEXT_PUBLIC_SITE_URL ?? ""].filter(
              Boolean,
            ),
          );
          if (code) {
            stopCamera();
            onFound(code);
            return;
          }
          setState("paused");
          setMessage(
            "That QR code isn't an Uli sticker. Point the camera at the Uli sticker and try again.",
          );
          return;
        }
      } catch {
        // Skip frames that fail to decode and keep scanning
      }
      timer = window.setTimeout(tick, SCAN_INTERVAL_MS);
    };

    timer = window.setTimeout(tick, SCAN_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [open, state, stopCamera, onFound]);

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Scan the sticker"
      description="Point your camera at the QR code on the Uli sticker."
    >
      <div className="flex flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-0 md:pb-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            aria-label="Camera view"
            className="size-full object-cover"
          />
          {state === "starting" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 text-white">
              <Loader2
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-6 animate-spin"
              />
              <span className="text-small font-medium">Starting camera…</span>
            </div>
          )}
          {state === "scanning" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center p-8"
            >
              <div className="size-44 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
            </div>
          )}
        </div>

        {message ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-card p-3 text-small text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{message}</span>
          </div>
        ) : (
          <p className="text-small text-muted-foreground">
            Hold the sticker steady inside the frame. The camera view stays on
            your phone.
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {(state === "paused" || state === "failed") && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void startCamera()}
              className="min-h-11"
            >
              <RotateCcw aria-hidden="true" strokeWidth={1.75} />
              Try again
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-11"
          >
            Close
          </Button>
        </div>
      </div>
    </ResponsiveFormModal>
  );
}
