"use client";

import { useEffect } from "react";

let pendingCount = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function startTopLoader() {
  pendingCount += 1;
  notify();
}

export function stopTopLoader() {
  if (pendingCount === 0) return;
  pendingCount -= 1;
  notify();
}

export function subscribeTopLoader(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getTopLoaderSnapshot() {
  return pendingCount > 0;
}

export function getTopLoaderServerSnapshot() {
  return false;
}

/**
 * Registers an active loading state with the global top progress bar
 * while `active` is true, automatically cleaning up on false or unmount.
 */
export function useTopLoading(active: boolean) {
  useEffect(() => {
    if (!active) return;
    startTopLoader();
    return () => stopTopLoader();
  }, [active]);
}
