"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Skeleton } from "@/components/shared/ui";

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { profile, loading: authLoading, logout } = useAuth();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const linkCls = "text-sm font-medium transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2";

  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(243,245,241,0.94)" : "var(--paper)",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <nav className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: "var(--signal)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--ink)", fontWeight: 700 }}>PB</span>
          </div>
          <span className="text-sm font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            PeerBuild
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/browse" className={linkCls} style={{ color: "var(--ink)" }}>Browse</Link>
          {!authLoading && profile && (
            <>
              <Link href="/dashboard" className={linkCls} style={{ color: "var(--ink)" }}>Dashboard</Link>
              <Link href="/new" className={linkCls} style={{ color: "var(--ink)" }}>Post Project</Link>
              <Link href={`/u/${profile.id}`} className={linkCls} style={{ color: "var(--ink)" }}>Profile</Link>
            </>
          )}
          {authLoading ? (
            <Skeleton className="h-8 w-20 rounded-full" />
          ) : (
            <Link
              href={profile ? "/settings" : "/sign-in"}
              className="text-sm font-medium px-4 py-1.5 rounded-full transition-all hover:opacity-90 focus-visible:outline"
              style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
            >
              {profile ? "Settings" : "Sign In"}
            </Link>
          )}
          {!authLoading && profile && (
            <button
              onClick={() => logout()}
              className="text-sm font-medium transition-opacity hover:opacity-60 focus-visible:outline"
              style={{ color: "var(--alert)" }}
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu" style={{ color: "var(--ink)" }}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden px-6 py-4 flex flex-col gap-3 border-t" style={{ background: "var(--paper)", borderColor: "var(--line)" }}>
          {authLoading ? (
            <>
              <Link href="/browse" onClick={() => setOpen(false)} className="text-sm font-medium py-1" style={{ color: "var(--ink)" }}>
                Browse
              </Link>
              <Skeleton className="h-8 w-24 rounded-full" />
            </>
          ) : (
            [
              { to: "/browse", label: "Browse" },
              ...(profile ? [
                { to: "/dashboard", label: "Dashboard" },
                { to: "/new", label: "Post Project" },
                { to: `/u/${profile.id}`, label: "Profile" },
                { to: "/settings", label: "Settings" },
              ] : [
                { to: "/sign-in", label: "Sign In" },
              ]),
            ].map(({ to, label }) => (
              <Link key={to} href={to} onClick={() => setOpen(false)} className="text-sm font-medium py-1" style={{ color: "var(--ink)" }}>
                {label}
              </Link>
            ))
          )}
          {!authLoading && profile && (
            <button onClick={() => { logout(); setOpen(false); }} className="text-sm font-medium py-1 text-left" style={{ color: "var(--alert)" }}>
              Sign Out
            </button>
          )}
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="py-10 px-6" style={{ background: "var(--ink)", borderTop: "1px solid rgba(243,245,241,0.08)" }}>
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: "var(--signal)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--ink)", fontWeight: 700 }}>PB</span>
          </div>
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}>PeerBuild</span>
          <span className="text-[10px] ml-3 tracking-[0.06em]" style={{ fontFamily: "var(--font-mono)", color: "rgba(243,245,241,0.3)" }}>
            CAMPUS PROJECT DIRECTORY
          </span>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(243,245,241,0.25)" }}>© 2026</span>
        </div>
      </div>
    </footer>
  );
}

const PROTECTED = [/^\/dashboard/, /^\/new$/, /^\/settings$/, /^\/projects\/[^/]+\/edit$/];

/** Sends signed-out visitors to the sign-in page. The API enforces access on its own. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { profile, loading, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !profile && !error) router.replace("/sign-in");
  }, [loading, profile, error, router]);

  if (!profile && error) return <main className="min-h-screen px-6 py-16 text-sm text-center">{error}</main>;

  if (!profile) return <main className="min-h-screen" />;
  return <>{children}</>;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <div style={{ fontFamily: "var(--font-body)", minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        html { scroll-behavior: smooth; }
      `}</style>
      {!isLanding && <Nav />}
      {PROTECTED.some((r) => r.test(pathname)) ? <RequireAuth>{children}</RequireAuth> : children}
      <Footer />
    </div>
  );
}
