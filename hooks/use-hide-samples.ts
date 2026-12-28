"use client";

import { useSyncExternalStore } from "react";

const KEY = "peerbuild:hide-samples";
const listeners = new Set<() => void>();
// Used when the browser blocks storage, so the button still works until reload.
let fallback = false;

function read() {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === null ? fallback : stored === "1";
  } catch {
    return fallback;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setHideSamples(hide: boolean) {
  fallback = hide;
  try {
    localStorage.setItem(KEY, hide ? "1" : "0");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useHideSamples() {
  return useSyncExternalStore(subscribe, read, () => false);
}
