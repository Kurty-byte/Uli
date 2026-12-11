"use client";

import type * as React from "react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CircleCheck,
  ImageUp,
  Loader2,
  ScanLine,
} from "lucide-react";
import { decodeQrFromImageFile } from "@/lib/qr-decode-client";
import { extractUliTagCode } from "@/lib/qr-scan";
import { normalizeTagCode } from "@/lib/tag-code";
import { useTopLoading } from "@/lib/top-loader";
import { cn } from "@/lib/utils";
import { FinderCameraScanner } from "@/components/finder-camera-scanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ScanStatus = "idle" | "scanning" | "found" | "error";

export function FinderLookupCard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const uploadHintId = useId();
  const uploadErrorId = useId();

  const [status, setStatus] = useState<ScanStatus>("idle");
  const [foundCode, setFoundCode] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [codeValue, setCodeValue] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isNavigating, startTransition] = useTransition();

  useTopLoading(status === "scanning" || status === "found" || isNavigating);

  useEffect(() => {
    function resetFoundState() {
      setStatus((prev) => (prev === "found" ? "idle" : prev));
      setFoundCode(null);
    }

    function handlePageShow(e: PageTransitionEvent) {
      if (e.persisted) {
        resetFoundState();
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      resetFoundState();
    };
  }, []);

  const isBusy = status === "scanning" || status === "found" || isNavigating;

  async function processPhoto(file: File) {
    setScanError(null);
    setCodeError(null);
    setFoundCode(null);
    setStatus("scanning");

    const decoded = await decodeQrFromImageFile(file);

    if (!decoded.ok) {
      setStatus("error");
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
          "No QR code found in that photo. Try a sharper, closer shot, or type the code printed under the QR.",
        );
      } else {
        setScanError(
          "Could not read that image. Try another photo or type the code below.",
        );
      }
      return;
    }

    const allowedOrigins = [
      window.location.origin,
      process.env.NEXT_PUBLIC_SITE_URL ?? "",
    ].filter(Boolean);
    const code = extractUliTagCode(decoded.rawValue, allowedOrigins);

    if (!code) {
      setStatus("error");
      setScanError(
        "That QR code isn't an Uli tag. Check that you photographed the Uli sticker, or type the code below.",
      );
      return;
    }

    openFoundCode(code);
  }

  function openFoundCode(code: string) {
    setCameraOpen(false);
    setScanError(null);
    setFoundCode(code);
    setStatus("found");
    startTransition(() => {
      router.push(`/t/${code}`);
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void processPhoto(file);
  }

  function handleDrop(e: React.DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    void processPhoto(file);
  }

  function handleCodeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBusy) return;

    const code = normalizeTagCode(codeValue);
    if (code.length < 4) {
      setCodeError(
        "Enter the code printed under the QR, like k7QmX2pAz9.",
      );
      codeInputRef.current?.focus();
      return;
    }

    setCodeError(null);
    startTransition(() => {
      router.push(`/t/${code}`);
    });
  }

  return (
    <div className="flex flex-col gap-5 rounded-lg border bg-surface-warm p-5 shadow-sm sm:p-6 dark:shadow-none">
      {/* Live camera scan (main option) */}
      <Button
        type="button"
        size="lg"
        disabled={isBusy}
        onClick={() => setCameraOpen(true)}
        className="w-full"
      >
        <Camera aria-hidden="true" strokeWidth={1.75} className="size-5" />
        Scan with camera
      </Button>
      <FinderCameraScanner
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onFound={openFoundCode}
      />

      <div className="relative flex items-center py-1" aria-hidden="true">
        <div className="w-full border-t border-border" />
        <span className="shrink-0 bg-surface-warm px-3 text-caption text-muted-foreground">
          or use a photo
        </span>
        <div className="w-full border-t border-border" />
      </div>

      {/* QR Photo Upload (QR scanning only) */}
      <div className="flex flex-col gap-2">

        <input
          ref={fileInputRef}
          id="qr-photo-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileChange}
          disabled={isBusy}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isBusy) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          disabled={isBusy}
          aria-describedby={scanError ? uploadErrorId : uploadHintId}
          className={cn(
            "flex min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-input bg-card px-4 py-5 text-center transition-colors duration-150 ease-out hover:border-primary hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-60",
            isDragging && "border-primary bg-accent/50",
            status === "found" && "border-success-foreground/40 bg-success/40",
            status === "error" && "border-destructive",
          )}
        >
          {status === "scanning" ? (
            <>
              <span className="flex size-11 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <Loader2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5 animate-spin"
                />
              </span>
              <span className="text-label font-medium text-foreground">
                Reading QR code…
              </span>
              <span className="text-small text-muted-foreground">
                Checked locally on your device
              </span>
            </>
          ) : status === "found" && foundCode ? (
            <>
              <span className="flex size-11 items-center justify-center rounded-md bg-success text-success-foreground">
                <CircleCheck
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5"
                />
              </span>
              <span className="text-label font-medium text-foreground">
                Tag <span className="font-mono">{foundCode}</span> found —
                opening…
              </span>
            </>
          ) : (
            <>
              <span className="flex size-11 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <ImageUp
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5"
                />
              </span>
              <span className="text-label font-medium text-foreground">
                Upload a photo of the QR tag
              </span>
              <span
                id={uploadHintId}
                className="text-small text-muted-foreground"
              >
                Your photo stays on your phone. It&apos;s never uploaded.
              </span>
            </>
          )}
        </button>

        {scanError && (
          <div
            id={uploadErrorId}
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-card p-3 text-small text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{scanError}</span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="relative flex items-center py-1" aria-hidden="true">
        <div className="w-full border-t border-border" />
        <span className="shrink-0 bg-surface-warm px-3 text-caption text-muted-foreground">
          or type the code under the QR
        </span>
        <div className="w-full border-t border-border" />
      </div>

      {/* Manual Code Entry */}
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-2" noValidate>
        <Label htmlFor="tag-code">Tag code</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            ref={codeInputRef}
            id="tag-code"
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
            className="font-mono text-base"
            aria-invalid={Boolean(codeError)}
            aria-describedby={codeError ? "tag-code-error" : "tag-code-hint"}
          />
          <Button type="submit" disabled={isBusy} className="shrink-0">
            <ScanLine
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4"
            />
            {isNavigating ? "Opening…" : "Find item"}
          </Button>
        </div>
        {codeError ? (
          <p
            id="tag-code-error"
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
        ) : (
          <p id="tag-code-hint" className="text-small text-muted-foreground">
            Spaces and dashes are ignored automatically.
          </p>
        )}
      </form>
    </div>
  );
}
