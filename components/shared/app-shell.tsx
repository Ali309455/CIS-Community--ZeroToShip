"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut, Settings, User } from "lucide-react";
import * as Menu_ from "@radix-ui/react-dropdown-menu";
import { Logo, PageLoader } from "@/components/shared/brand";
import { initials } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import { Skeleton } from "@/components/shared/ui";

function UserMenu({ id, name, onSignOut }: { id: string; name: string; onSignOut: () => void }) {
  const item = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm cursor-pointer outline-none data-[highlighted]:bg-tint";
  return (
    <Menu_.Root modal={false}>
      <Menu_.Trigger
        aria-label="Account menu"
        className="w-9 h-9 rounded-full text-xs font-bold text-white flex items-center justify-center"
        style={{ background: "var(--ink)" }}
      >
        {initials(name)}
      </Menu_.Trigger>
      <Menu_.Portal>
        <Menu_.Content align="end" sideOffset={8} className="pb-pop z-[60] w-52 rounded-xl border bg-white p-1 shadow-xl">
          <Menu_.Label className="px-3 py-2 text-sm font-semibold truncate">{name}</Menu_.Label>
          <Menu_.Separator className="h-px my-1" style={{ background: "var(--line)" }} />
          <Menu_.Item asChild><Link href={`/u/${id}`} className={item}><User size={15} /> Profile</Link></Menu_.Item>
          <Menu_.Item asChild><Link href="/settings" className={item}><Settings size={15} /> Settings</Link></Menu_.Item>
          <Menu_.Item onSelect={onSignOut} className={item} style={{ color: "var(--alert)" }}>
            <LogOut size={15} /> Sign out
          </Menu_.Item>
        </Menu_.Content>
      </Menu_.Portal>
    </Menu_.Root>
  );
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
        background: scrolled ? "rgba(255,255,255,0.92)" : "#fff",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="shrink-0"><Logo height={30} /></Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/browse" className={linkCls} style={{ color: "var(--ink)" }}>Browse</Link>
          {!authLoading && profile && (
            <>
              <Link href="/dashboard" className={linkCls} style={{ color: "var(--ink)" }}>Dashboard</Link>
              <Link href="/new" className={linkCls} style={{ color: "var(--ink)" }}>Post a project</Link>
            </>
          )}
          {authLoading ? (
            <Skeleton className="h-9 w-9 rounded-full" />
          ) : profile ? (
            <UserMenu id={profile.id} name={profile.name} onSignOut={() => logout()} />
          ) : (
            <Link href="/sign-in" className="text-sm font-semibold px-4 py-2 rounded-lg" style={{ background: "var(--signal)", color: "var(--ink)" }}>
              Sign in
            </Link>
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
                { to: "/new", label: "Post a project" },
                { to: `/u/${profile.id}`, label: "Profile" },
                { to: "/settings", label: "Settings" },
              ] : [
                { to: "/sign-in", label: "Sign in" },
              ]),
            ].map(({ to, label }) => (
              <Link key={to} href={to} onClick={() => setOpen(false)} className="text-sm font-medium py-1" style={{ color: "var(--ink)" }}>
                {label}
              </Link>
            ))
          )}
          {!authLoading && profile && (
            <button onClick={() => { logout(); setOpen(false); }} className="text-sm font-medium py-1 text-left" style={{ color: "var(--alert)" }}>
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="py-10 px-6" style={{ background: "var(--ink)" }}>
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Logo light height={32} />
        <p className="text-sm text-white/65">Campus project directory. © 2026 PeerBuild</p>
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

  if (!profile) return <PageLoader />;
  return <>{children}</>;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const isAuth = /^\/(sign-in|sign-up)$/.test(pathname);

  return (
    <div style={{ fontFamily: "var(--font-body)", minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        html { scroll-behavior: smooth; }
      `}</style>
      {!isLanding && !isAuth && <Nav />}
      {PROTECTED.some((r) => r.test(pathname)) ? <RequireAuth>{children}</RequireAuth> : children}
      {!isAuth && <Footer />}
    </div>
  );
}
