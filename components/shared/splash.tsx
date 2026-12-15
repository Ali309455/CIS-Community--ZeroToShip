"use client";

import { useEffect, useState } from "react";
import { LogoLoader } from "@/components/shared/brand";

/** Covers the first load of the site, then fades away. Later navigation does not show it. */
export default function Splash() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    // Long enough to see the mark assemble once, without holding people up.
    const fade = setTimeout(() => setPhase("fade"), Math.max(0, 1100 - performance.now()));
    return () => clearTimeout(fade);
  }, []);

  useEffect(() => {
    if (phase !== "fade") return;
    const done = setTimeout(() => setPhase("done"), 350);
    return () => clearTimeout(done);
  }, [phase]);

  if (phase === "done") return null;
  return (
    <div suppressHydrationWarning className={`pb-splash ${phase === "fade" ? "pb-splash-out" : ""}`}>
      <LogoLoader size={112} />
    </div>
  );
}
