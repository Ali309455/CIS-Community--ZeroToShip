"use client";

import { Eye, EyeOff } from "lucide-react";
import { usePathname } from "next/navigation";
import { setHideSamples, useHideSamples } from "@/hooks/use-hide-samples";

/** Pages that list projects. */
const PAGES = ["/", "/browse", "/dashboard"];

export function SampleToggle() {
  const pathname = usePathname();
  const hidden = useHideSamples();
  if (!PAGES.includes(pathname)) return null;

  return (
    <div className="bg-surface border-b">
      <div className="max-w-[80rem] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">{hidden ? "Sample projects are hidden." : "Some projects here are samples."}</p>
        <button type="button" className="pb-btn pb-btn-signal w-full sm:w-auto" onClick={() => setHideSamples(!hidden)}>
          {hidden ? <Eye size={18} aria-hidden="true" /> : <EyeOff size={18} aria-hidden="true" />}
          {hidden ? "Show sample projects" : "Hide sample projects"}
        </button>
      </div>
    </div>
  );
}
