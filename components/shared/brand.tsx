/* eslint-disable @next/next/no-img-element -- small static brand files, no resizing needed */

/** Full logo. `light` is for navy backgrounds. */
export function Logo({ light = false, height = 30 }: { light?: boolean; height?: number }) {
  return (
    <img
      src={light ? "/brand/logo-light.png" : "/brand/logo.png"}
      alt="PeerBuild"
      width={Math.round((height * 640) / 184)}
      height={height}
      style={{ height, width: "auto" }}
    />
  );
}

/**
 * The mark assembling itself: the two people come together, then the code appears.
 * Used for the splash screen and every full-area wait.
 */
export function LogoLoader({ size = 88, label }: { size?: number; label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
      <div className="pb-loader" style={{ width: size, height: (size * 386) / 354 }} aria-hidden="true">
        <img src="/brand/layer-navy.png" alt="" className="pb-loader-navy" />
        <img src="/brand/layer-orange.png" alt="" className="pb-loader-orange" />
        <img src="/brand/layer-code.png" alt="" className="pb-loader-code" />
      </div>
      <span className={label ? "text-sm text-muted-text" : "sr-only"}>{label ?? "Loading"}</span>
    </div>
  );
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-6">
      <LogoLoader label={label} />
    </main>
  );
}
