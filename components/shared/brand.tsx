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

/** The animated PeerBuild mark. Used for the splash screen and every full-area wait. */
export function LogoLoader({ size = 88, label }: { size?: number; label?: string }) {
  const width = Math.round(size * 1.9);
  const height = Math.round((width * 295) / 378);
  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <img src="/brand/loader.webp" alt="" width={width} height={height} className="pb-on-light" aria-hidden="true" loading="lazy" decoding="async" />
      <img src="/brand/loader-dark.webp" alt="" width={width} height={height} className="pb-on-dark" aria-hidden="true" loading="lazy" decoding="async" />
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
