"use client";

import { useEffect, useState } from "react";

// Static markup, so React does not compare it with the page: browser extensions
// sometimes edit this overlay before hydration, which would raise a mismatch error.
const MARK = (w: number, h: number) =>
  `<div class="flex flex-col items-center gap-3" role="status" aria-live="polite">` +
  `<img src="/brand/loader.webp" alt="" width="${w}" height="${h}" class="pb-on-light" aria-hidden="true" loading="lazy">` +
  `<img src="/brand/loader-dark.webp" alt="" width="${w}" height="${h}" class="pb-on-dark" aria-hidden="true" loading="lazy">` +
  `<span class="sr-only">Loading</span></div>`;
const HTML = { __html: MARK(213, 166) };

/** Covers the first load of the site, then fades away. Later navigation does not show it. */
export default function Splash() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    // Long enough for the two people to join once, without holding people up.
    const fade = setTimeout(() => setPhase("fade"), 1700);
    return () => clearTimeout(fade);
  }, []);

  useEffect(() => {
    if (phase !== "fade") return;
    const done = setTimeout(() => setPhase("done"), 350);
    return () => clearTimeout(done);
  }, [phase]);

  if (phase === "done") return null;
  return (
    <div suppressHydrationWarning className={`pb-splash ${phase === "fade" ? "pb-splash-out" : ""}`} dangerouslySetInnerHTML={HTML} />
  );
}
