"use client";

import type * as React from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  Loader2,
  RotateCcw,
  ScanLine,
} from "lucide-react";
import {
  createQrVideoFrameDecoder,
  decodeQrFromImageFile,
} from "@/lib/qr-decode-client";
import { extractUliTagCode } from "@/lib/qr-scan";
import { normalizeTagCode } from "@/lib/tag-code";
import { lookupTagForClaim } from "@/lib/tags/actions";
import type { ClaimLookupResult } from "@/lib/tags/claim-lookup";
import { useTopLoading } from "@/lib/top-loader";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";

type ScanToClaimDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClaimableFound: (code: string) => void;
};

type CameraState =
  | "idle"
  | "starting"
  | "scanning"
  | "paused"
  | "denied"
  | "unavailable"
  | "error";

type OwnedMatch = Extract<ClaimLookupResult, { status: "already-owned" }>;

const SCAN_INTERVAL_MS = 200;

function getAllowedOrigins(): string[] {
  return [
    window.location.origin,
    process.env.NEXT_PUBLIC_SITE_URL ?? "",
  ].filter(Boolean);
}

function shouldAutoStartCamera(isDesktop: boolean): boolean {
  if (!isDesktop) return true;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function ScanToClaimDialog({
  open,
  onOpenChange,
  onClaimableFound,
}: ScanToClaimDialogProps) {
  const isDesktop = useIsDesktop();
  const codeInputId = useId();
  const codeErrorId = useId();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const codeInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraGenRef = useRef(0);
  const scanTimerRef = useRef<number | null>(null);
  const decoderRef = useRef<ReturnType<typeof createQrVideoFrameDecoder> | null>(
    null,
  );
  const mountedRef = useRef(true);

  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);
  const [decodingPhoto, setDecodingPhoto] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [ownedMatch, setOwnedMatch] = useState<OwnedMatch | null>(null);
  const [usedCameraForResult, setUsedCameraForResult] = useState(false);

  const [codeValue, setCodeValue] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);

  useTopLoading(decodingPhoto || verifying);

  const clearScanTimer = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(
    (nextState: CameraState = "idle") => {
      cameraGenRef.current += 1;
      clearScanTimer();

      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      if (mountedRef.current) {
        setCameraState(nextState);
      }
    },
    [clearScanTimer],
  );

  const resetDialogState = useCallback(() => {
    setCameraMessage(null);
    setScanError(null);
    setOwnedMatch(null);
    setUsedCameraForResult(false);
    setCodeValue("");
    setCodeError(null);
  }, []);

  const verifyCode = useCallback(
    async (code: string, fromCamera: boolean) => {
      setScanError(null);
      setCodeError(null);
      setOwnedMatch(null);
      setUsedCameraForResult(fromCamera);
      setVerifying(true);

      try {
        const result = await lookupTagForClaim(code);
        if (!mountedRef.current) return;

        if (result.status === "claimable") {
          stopCamera("idle");
          resetDialogState();
          onOpenChange(false);
          onClaimableFound(result.code);
          return;
        }

        if (result.status === "already-owned") {
          setOwnedMatch(result);
          return;
        }

        if (fromCamera) {
          setScanError(result.message);
        } else {
          setCodeError(result.message);
        }
      } catch {
        if (!mountedRef.current) return;
        const fallback = "Couldn't check that tag right now. Try again.";
        if (fromCamera) setScanError(fallback);
        else setCodeError(fallback);
      } finally {
        if (mountedRef.current) {
          setVerifying(false);
        }
      }
    },
    [onClaimableFound, onOpenChange, resetDialogState, stopCamera],
  );

  const startCamera = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraState("unavailable");
      setCameraMessage(
        "Live camera scanning isn't supported in this browser. Upload a photo or enter the code below.",
      );
      return;
    }

    stopCamera("starting");
    const gen = cameraGenRef.current;
    setCameraMessage(null);
    setScanError(null);
    setOwnedMatch(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
        },
        audio: false,
      });

      if (!mountedRef.current || cameraGenRef.current !== gen) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {
          // iOS Safari may resolve play asynchronously once metadata arrives
        });
      }

      if (!mountedRef.current || cameraGenRef.current !== gen) {
        stopCamera("idle");
        return;
      }

      setCameraState("scanning");
    } catch (err) {
      if (!mountedRef.current || cameraGenRef.current !== gen) return;

      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setCameraState("denied");
        setCameraMessage(
          "Camera access was blocked. Allow camera access or upload a photo / type the code below.",
        );
      } else if (
        name === "NotFoundError" ||
        name === "DevicesNotFoundError" ||
        name === "OverconstrainedError"
      ) {
        setCameraState("unavailable");
        setCameraMessage(
          "No camera was found on this device. Upload a photo or type the code below.",
        );
      } else {
        setCameraState("error");
        setCameraMessage(
          "Couldn't start the camera. Upload a photo or type the code below.",
        );
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera("idle");
    };
  }, [stopCamera]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let startTimer: number | null = null;
    if (shouldAutoStartCamera(isDesktop)) {
      startTimer = window.setTimeout(() => {
        void startCamera();
      }, 0);
    }

    return () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer);
      }
      stopCamera("idle");
    };
  }, [open, isDesktop, startCamera, stopCamera]);

  useEffect(() => {
    if (!open || cameraState !== "scanning") {
      clearScanTimer();
      return;
    }

    const gen = cameraGenRef.current;
    let cancelled = false;

    if (!decoderRef.current) {
      decoderRef.current = createQrVideoFrameDecoder();
    }
    const decoder = decoderRef.current;

    const tick = async () => {
      if (cancelled || cameraGenRef.current !== gen) return;
      const video = videoRef.current;
      if (!video) {
        scanTimerRef.current = window.setTimeout(tick, SCAN_INTERVAL_MS);
        return;
      }

      try {
        const rawValue = await decoder.decodeFrame(video);
        if (cancelled || cameraGenRef.current !== gen) return;

        if (rawValue) {
          setCameraState("paused");
          const code = extractUliTagCode(rawValue, getAllowedOrigins());
          if (!code) {
            setUsedCameraForResult(true);
            setScanError(
              "That QR code isn't an Uli tag. Point at an Uli sticker, upload a photo, or type the code below.",
            );
            return;
          }

          await verifyCode(code, true);
          return;
        }
      } catch {
        // Ignore transient frame decode errors and keep scanning
      }

      if (!cancelled && cameraGenRef.current === gen) {
        scanTimerRef.current = window.setTimeout(tick, SCAN_INTERVAL_MS);
      }
    };

    scanTimerRef.current = window.setTimeout(tick, SCAN_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearScanTimer();
    };
  }, [open, cameraState, clearScanTimer, verifyCode]);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || verifying || decodingPhoto) return;

    if (cameraState === "scanning") {
      setCameraState("paused");
    }

    setScanError(null);
    setCodeError(null);
    setOwnedMatch(null);
    setUsedCameraForResult(false);
    setDecodingPhoto(true);

    try {
      const decoded = await decodeQrFromImageFile(file);
      if (!mountedRef.current) return;

      if (!decoded.ok) {
        if (decoded.reason === "invalid-file") {
          setScanError(
            "Please choose an image file (PNG, JPG, or WebP) showing the QR sticker.",
          );
        } else if (decoded.reason === "file-too-large") {
          setScanError(
            "That photo is over 15 MB. Try a closer crop or type the code below.",
          );
        } else if (decoded.reason === "no-qr") {
          setScanError(
            "No QR code found in that photo. Try a sharper, closer shot, or type the code below.",
          );
        } else {
          setScanError(
            "Could not read that image. Try another photo or type the code below.",
          );
        }
        return;
      }

      const code = extractUliTagCode(decoded.rawValue, getAllowedOrigins());
      if (!code) {
        setScanError(
          "That QR code isn't an Uli tag. Check that you photographed the Uli sticker, or type the code below.",
        );
        return;
      }

      await verifyCode(code, false);
    } finally {
      if (mountedRef.current) {
        setDecodingPhoto(false);
      }
    }
  }

  function handleCodeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (verifying || decodingPhoto) return;

    const code = normalizeTagCode(codeValue);
    if (code.length < 4 || code.length > 32) {
      setCodeError("Enter the code printed under the QR, like k7QmX2pAz9.");
      codeInputRef.current?.focus();
      return;
    }

    if (cameraState === "scanning") {
      setCameraState("paused");
    }
    void verifyCode(code, false);
  }

  function handleScanAgain() {
    setScanError(null);
    setOwnedMatch(null);
    if (streamRef.current) {
      setCameraState("scanning");
    } else {
      void startCamera();
    }
  }

  function handleClose() {
    if (verifying) return;
    stopCamera("idle");
    resetDialogState();
    onOpenChange(false);
  }

  const isBusy = verifying || decodingPhoto;
  const showVideoSurface =
    cameraState === "starting" ||
    cameraState === "scanning" ||
    cameraState === "paused";

  const body = (
    <div className="flex flex-col gap-5">
      {/* Camera / Upload Section */}
      <div className="flex flex-col gap-3">
        {showVideoSurface ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="size-full object-cover"
            />
            {cameraState === "starting" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 text-white">
                <Loader2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-6 animate-spin"
                />
                <span className="text-small font-medium">
                  Starting camera…
                </span>
              </div>
            )}
            {cameraState === "scanning" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center p-8"
              >
                <div className="size-44 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
              </div>
            )}
            {verifying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 text-white">
                <Loader2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-6 animate-spin"
                />
                <span className="text-small font-medium">Checking tag…</span>
              </div>
            )}
            <div className="absolute right-2.5 bottom-2.5 flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={isBusy}
                onClick={() => stopCamera("idle")}
                className="min-h-9 rounded-full bg-card/90 backdrop-blur-xs"
              >
                <CameraOff aria-hidden="true" strokeWidth={1.75} />
                Stop camera
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border bg-surface-warm p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Camera
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5"
                />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="text-label font-medium text-foreground">
                  {cameraState === "denied" || cameraState === "unavailable" || cameraState === "error"
                    ? "Camera unavailable"
                    : "Scan with camera"}
                </p>
                <p className="text-small text-muted-foreground">
                  {cameraMessage ??
                    "Point your camera at a printed Uli sticker to claim it right away."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={isBusy}
                onClick={() => void startCamera()}
                className="min-h-11"
              >
                <Camera aria-hidden="true" strokeWidth={1.75} />
                {cameraState === "denied" || cameraState === "error"
                  ? "Try camera again"
                  : "Use camera"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-11"
              >
                {decodingPhoto ? (
                  <Loader2
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="animate-spin"
                  />
                ) : (
                  <ImageUp aria-hidden="true" strokeWidth={1.75} />
                )}
                {decodingPhoto ? "Reading photo…" : "Upload QR photo"}
              </Button>
            </div>
          </div>
        )}

        {showVideoSurface && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption text-muted-foreground">
              Hold the sticker steady inside the frame
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-9 shrink-0"
            >
              {decodingPhoto ? (
                <Loader2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="animate-spin"
                />
              ) : (
                <ImageUp aria-hidden="true" strokeWidth={1.75} />
              )}
              {decodingPhoto ? "Reading…" : "Upload photo"}
            </Button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handlePhotoChange}
          disabled={isBusy}
        />

        {/* Already-owned inline result */}
        {ownedMatch && (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs dark:shadow-none"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                aria-hidden="true"
                strokeWidth={1.75}
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-label font-medium text-foreground">
                    Tag <span className="font-mono">{ownedMatch.code}</span> is
                    already claimed
                  </span>
                  <StatusBadge status={ownedMatch.tagStatus} />
                </div>
                <p className="text-small text-muted-foreground">
                  {ownedMatch.itemName
                    ? `Linked to ${ownedMatch.itemName}.`
                    : "This tag is already in your account."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {ownedMatch.itemId && (
                <Button asChild size="sm" className="min-h-10">
                  <Link
                    href={`/dashboard/items/${ownedMatch.itemId}`}
                    onClick={handleClose}
                  >
                    View item
                  </Link>
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-10"
                onClick={handleScanAgain}
              >
                <RotateCcw aria-hidden="true" strokeWidth={1.75} />
                Scan another
              </Button>
            </div>
          </div>
        )}

        {/* Inline scan error */}
        {scanError && (
          <div
            role="alert"
            aria-live="polite"
            className="flex flex-col gap-2.5 rounded-xl border border-destructive/40 bg-card p-3.5 text-small text-destructive"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                aria-hidden="true"
                strokeWidth={1.75}
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{scanError}</span>
            </div>
            {(usedCameraForResult || cameraState === "paused") && (
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="min-h-9"
                  onClick={handleScanAgain}
                >
                  <RotateCcw aria-hidden="true" strokeWidth={1.75} />
                  Scan again
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="relative flex items-center" aria-hidden="true">
        <div className="w-full border-t border-border" />
        <span className="shrink-0 bg-background px-3 text-caption text-muted-foreground">
          or type the code under the QR
        </span>
        <div className="w-full border-t border-border" />
      </div>

      {/* Manual Code Entry */}
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-2" noValidate>
        <Label htmlFor={codeInputId}>Tag code</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            ref={codeInputRef}
            id={codeInputId}
            name="code"
            value={codeValue}
            onChange={(e) => {
              setCodeValue(e.target.value);
              if (codeError) setCodeError(null);
            }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="k7QmX2pAz9"
            disabled={isBusy}
            className="min-h-11 font-mono text-base"
            aria-invalid={Boolean(codeError)}
            aria-describedby={codeError ? codeErrorId : undefined}
          />
          <Button type="submit" disabled={isBusy} className="min-h-11 shrink-0">
            {verifying ? (
              <Loader2
                aria-hidden="true"
                strokeWidth={1.75}
                className="animate-spin"
              />
            ) : (
              <ScanLine aria-hidden="true" strokeWidth={1.75} />
            )}
            {verifying ? "Checking…" : "Continue"}
          </Button>
        </div>
        {codeError && (
          <p
            id={codeErrorId}
            role="alert"
            className="flex items-center gap-1.5 text-small text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 shrink-0"
            />
            {codeError}
          </p>
        )}
      </form>
    </div>
  );

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={verifying}
      onClick={handleClose}
      className="min-h-11"
    >
      Cancel
    </Button>
  );

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
          return;
        }
        onOpenChange(true);
      }}
      title="Scan QR to claim"
      description="Point your camera at a spare Uli sticker, upload a photo, or enter its code."
      busy={verifying}
    >
      {isDesktop ? (
        <div className="flex flex-col gap-4">
          <div className="max-h-[65dvh] overflow-y-auto pr-1">{body}</div>
          <DialogFooter>{cancelButton}</DialogFooter>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">
            {body}
          </div>
          <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {cancelButton}
          </DrawerFooter>
        </div>
      )}
    </ResponsiveFormModal>
  );
}
