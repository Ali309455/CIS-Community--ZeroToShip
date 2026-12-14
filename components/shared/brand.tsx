/* eslint-disable @next/next/no-img-element -- small static brand files, no resizing needed */

function LogoImage({ file, height, className = "" }: { file: string; height: number; className?: string }) {
  return (
    <img
      src={`/brand/${file}.png`}
      alt="PeerBuild"
      width={Math.round((height * 640) / 184)}
      height={height}
      className={className}
      style={{ height, width: "auto" }}
    />
  );
}

/** Full logo. Follows the theme; `light` forces the version for navy backgrounds. */
export function Logo({ light = false, height = 30 }: { light?: boolean; height?: number }) {
  if (light) return <LogoImage file="logo-light" height={height} />;
  return (
    <>
      <LogoImage file="logo" height={height} className="pb-on-light" />
      <LogoImage file="logo-light" height={height} className="pb-on-dark" />
    </>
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
        <img src="/brand/layer-navy.png" alt="" className="pb-loader-navy pb-on-light" />
        <img src="/brand/layer-navy-light.png" alt="" className="pb-loader-navy pb-on-dark" />
        <img src="/brand/layer-orange.png" alt="" className="pb-loader-orange" />
        <img src="/brand/layer-code.png" alt="" className="pb-loader-code pb-on-light" />
        <img src="/brand/layer-code-light.png" alt="" className="pb-loader-code pb-on-dark" />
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
