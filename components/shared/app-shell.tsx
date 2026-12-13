"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Skeleton } from "@/components/shared/ui";

function GithubIcon({ size = 17 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.09.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" /></svg>;
}
function TwitterIcon({ size = 17 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" /></svg>;
}
function LinkedinIcon({ size = 17 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>;
}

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
          {[GithubIcon, TwitterIcon, LinkedinIcon].map((Icon, i) => (
            <a key={i} href="#" className="transition-opacity hover:opacity-60" style={{ color: "rgba(243,245,241,0.5)" }}>
              <Icon />
            </a>
          ))}
          <span className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(243,245,241,0.25)" }}>© 2026</span>
        </div>
      </div>
    </footer>
  );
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
      {children}
      <Footer />
    </div>
  );
}
