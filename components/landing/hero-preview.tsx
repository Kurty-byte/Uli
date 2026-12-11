"use client";

import type * as React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Gift,
  MessageCircle,
  Play,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TagSticker } from "@/components/tag-sticker";

type HeroPreviewProps = {
  videoSrc?: string;
  posterSrc?: string;
  videoDurationMs?: number;
};

type PreviewMode = "qr" | "video";

/**
 * Tactile Hero stage:
 * - Shows the QR sticker + finder preview; the demo video plays only when the
 *   visitor asks for it (one click or tap on the sticker or its hint).
 * - The sticker wiggles every 5s as a nudge until the video is opened once;
 *   it rests while hovered, offscreen, in a hidden tab, or with reduced motion.
 * - Video pauses automatically when offscreen or when the tab is hidden.
 */
export function HeroPreview({
  videoSrc,
  posterSrc,
  videoDurationMs = 10000,
}: HeroPreviewProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [mode, setMode] = useState<PreviewMode>("qr");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveringSticker, setHoveringSticker] = useState(false);
  const [videoOpened, setVideoOpened] = useState(false);

  // Sync prefers-reduced-motion safely after mount
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    const rafId = window.requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      mq.removeEventListener("change", sync);
    };
  }, []);

  // Track viewport visibility and pause video when offscreen
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
        if (!entry.isIntersecting) {
          setPlaying(false);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Track tab visibility and pause video when hidden
  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState === "visible";
      setIsTabVisible(visible);
      if (!visible) {
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Cycle 2: Placeholder Video -> QR after videoDurationMs while playing
  // (Real <video> cycles back via onEnded)
  useEffect(() => {
    if (
      videoSrc ||
      mode !== "video" ||
      !playing ||
      !isInView ||
      !isTabVisible ||
      reducedMotion
    ) {
      return;
    }
    const id = window.setTimeout(() => {
      setPlaying(false);
      setMode("qr");
    }, videoDurationMs);
    return () => window.clearTimeout(id);
  }, [
    videoSrc,
    mode,
    playing,
    isInView,
    isTabVisible,
    reducedMotion,
    videoDurationMs,
  ]);

  // Sync real <video> element playback & mute state when videoSrc is provided
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = muted;
    if (mode === "video" && playing) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [mode, playing, muted]);

  function resetVideoToStart() {
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
    }
    setProgress(0);
  }

  function openVideo() {
    resetVideoToStart();
    setVideoOpened(true);
    setMode("video");
    setPlaying(!reducedMotion);
  }

  function closeVideo() {
    setPlaying(false);
    setMode("qr");
  }

  function togglePlay() {
    setPlaying((prev) => {
      const next = !prev;
      if (next) {
        const vid = videoRef.current;
        if (vid?.ended) {
          vid.currentTime = 0;
          setProgress(0);
        }
      }
      return next;
    });
  }

  const wiggle =
    mode === "qr" &&
    !videoOpened &&
    !hoveringSticker &&
    isInView &&
    isTabVisible &&
    !reducedMotion;

  return (
    <div
      ref={stageRef}
      className="flex w-full max-w-[500px] flex-col gap-3 justify-self-center"
    >
      {/* Fixed-footprint stage (zero CLS) */}
      <div className="relative grid min-h-[536px] w-full items-center py-2 lg:min-h-[592px]">
        {/* Panel 1: QR Sticker + Finder Preview */}
        <div
          aria-hidden={mode !== "qr"}
          inert={mode !== "qr"}
          className={cn(
            "col-start-1 row-start-1 flex flex-col items-center justify-center gap-4 transition-[opacity,transform] duration-300 ease-out sm:flex-row sm:items-end",
            mode === "qr"
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-[0.98] opacity-0",
          )}
        >
          {/* Interactive QR sticker */}
          <button
            type="button"
            onClick={openVideo}
            aria-label="Watch the 1-min demo video"
            onMouseEnter={() => setHoveringSticker(true)}
            onMouseLeave={() => setHoveringSticker(false)}
            className="group flex cursor-pointer flex-col items-center gap-2 rounded-lg p-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:shrink-0"
          >
            <span className={cn("block", wiggle && "animate-sticker-wiggle")}>
              <span className="block -rotate-2 rounded-lg border-2 border-dashed border-input bg-card/80 p-2.5 transition-transform duration-200 ease-out md:group-hover:-translate-y-0.5 md:group-hover:scale-[1.02] md:group-hover:rotate-1">
                <TagSticker code="k7QmX2pAz9" className="w-40 sm:w-44" />
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground transition-colors group-hover:text-foreground">
              <Play aria-hidden="true" className="size-3 fill-current" />
              Watch the 1-min demo
            </span>
          </button>

          {/* Non-interactive finder screen preview */}
          <div
            aria-hidden="true"
            className="flex w-full max-w-[248px] flex-col gap-3 rounded-lg border bg-card p-4 shadow-md dark:shadow-none"
          >
            <div className="flex items-center gap-2 border-b pb-2.5">
              <TagSticker
                code="k7QmX2pAz9"
                variant="mark"
                className="size-8 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-caption text-muted-foreground">
                  Found item · uli
                </p>
                <p className="truncate text-label font-bold text-foreground">
                  Black Jansport backpack
                </p>
              </div>
            </div>

            <p className="text-small text-foreground">
              “My school ID and notes are inside. Thank you!”
            </p>

            <p className="flex items-center gap-1.5 rounded-sm bg-reward px-2.5 py-1.5 text-caption font-medium text-reward-foreground">
              <Gift
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5 shrink-0"
              />
              Reward offered: ₱300
            </p>

            <div className="flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-3 text-small font-medium text-primary-foreground">
              <MessageCircle
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0"
              />
              Message the owner
            </div>

            <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
              <ShieldCheck
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5 shrink-0 text-primary"
              />
              Your contact details stay private.
            </p>
          </div>
        </div>

        {/* Panel 2: Framed 9:16 portrait demo video */}
        <div
          aria-hidden={mode !== "video"}
          inert={mode !== "video"}
          className={cn(
            "col-start-1 row-start-1 flex items-center justify-center transition-[opacity,transform] duration-300 ease-out",
            mode === "video"
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-[0.98] opacity-0",
          )}
        >
          <div className="relative flex w-full items-center justify-center">
            {/* Portrait 9:16 card */}
            <div className="relative aspect-[9/16] w-[min(360px,100%)] overflow-hidden rounded-lg border bg-[#F8F5EF] shadow-md sm:w-[324px] dark:border-border dark:shadow-none">
              {videoSrc ? (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  poster={posterSrc}
                  preload="metadata"
                  playsInline
                  muted={muted}
                  onTimeUpdate={(e) => {
                    const vid = e.currentTarget;
                    if (vid.duration && Number.isFinite(vid.duration)) {
                      setProgress(vid.currentTime / vid.duration);
                    }
                  }}
                  onEnded={() => {
                    setPlaying(false);
                    setMode("qr");
                  }}
                  className="size-full object-contain"
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-foreground/[0.07] px-4 text-center dark:bg-white/[0.06]">
                  <p className="text-h4 font-semibold text-foreground">
                    App demo video
                  </p>
                  <p className="text-small text-muted-foreground">
                    Video placeholder · {playing ? "Playing" : "Paused"}
                  </p>
                </div>
              )}

              {/* Tap/click anywhere on the video card to Play/Pause */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause demo video" : "Play demo video"}
                className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
              >
                {!playing && (
                  <span className="flex size-14 items-center justify-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-md backdrop-blur-[2px] transition-transform duration-150 hover:scale-105 active:scale-95">
                    <Play
                      aria-hidden="true"
                      className="size-6 translate-x-0.5 fill-current"
                    />
                  </span>
                )}
              </button>

              {/* Subtle bottom progress bar */}
              {videoSrc && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 bg-black/10"
                >
                  <div
                    className="h-full bg-primary transition-[width] duration-150 ease-linear"
                    style={{
                      width: `${Math.min(100, Math.max(0, progress * 100))}%`,
                    }}
                  />
                </div>
              )}

              {/* Minimal floating corner controls */}
              <button
                type="button"
                onClick={closeVideo}
                aria-label="Back to QR tag"
                className="group absolute top-1 right-1 z-20 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-sm backdrop-blur-sm transition-colors group-hover:bg-black/75">
                  <X aria-hidden="true" className="size-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                aria-label={muted ? "Unmute video" : "Mute video"}
                className="group absolute right-1 bottom-2 z-20 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-sm backdrop-blur-sm transition-colors group-hover:bg-black/75">
                  {muted ? (
                    <VolumeX aria-hidden="true" className="size-4" />
                  ) : (
                    <Volume2 aria-hidden="true" className="size-4" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
