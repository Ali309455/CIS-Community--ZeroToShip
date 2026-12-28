"use client";

import { useState, useEffect } from "react";
import { Shine } from "@/components/shared/shine";
import { ThemeToggle } from "@/components/shared/theme";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut, Settings, User } from "lucide-react";
import * as Menu_ from "@radix-ui/react-dropdown-menu";
import { Logo, PageLoader } from "@/components/shared/brand";
import { useAuth } from "@/providers/auth-provider";
import { VerifyBanner } from "@/components/shared/verify-banner";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { MessagesBell } from "@/components/messages/messages-bell";
import { Skeleton, UserAvatar } from "@/components/shared/ui";
import { SampleToggle } from "@/components/projects/sample-toggle";
import { AssistantMount } from "@/components/assistant/assistant-mount";

function UserMenu({ id, name, avatar, onSignOut }: { id: string; name: string; avatar: string; onSignOut: () => void }) {
  const item = "flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer outline-none data-[highlighted]:bg-raise";
  return (
    <Menu_.Root modal={false}>
      <Menu_.Trigger
        aria-label="Account menu"
        className="block"
      >
        <UserAvatar name={name} src={avatar} />
      </Menu_.Trigger>
      <Menu_.Portal>
        <Menu_.Content align="end" sideOffset={8} className="pb-pop z-[60] w-52 border bg-surface text-ink p-1 shadow-xl">
          <Menu_.Label className="px-3 py-2 text-sm font-bold truncate">{name}</Menu_.Label>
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
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { profile, loading, logout } = useAuth();

  const links = [
    { to: "/browse", label: "Browse" },
    ...(profile
      ? [
          { to: "/dashboard", label: "Dashboard" },
          { to: `/u/${profile.id}`, label: "Profile" },
        ]
      : []),
  ];
  const mobileLinks = [
    ...links,
    ...(profile
      ? [{ to: "/messages", label: "Messages" }, { to: "/new", label: "Post a project" }, { to: "/settings", label: "Settings" }]
      : [{ to: "/sign-in", label: "Sign in" }]),
  ];

  return (
    <header className="sticky top-0 z-50 bg-surface text-ink border-b">
      <nav className="max-w-[80rem] mx-auto px-4 sm:px-8 h-[4.5rem] flex items-center gap-8">
        <Link href="/" className="shrink-0"><Logo height={34} /></Link>

        <div className="hidden md:flex items-center gap-7">
          {links.map(({ to, label }) => (
            <Link
              key={to}
              href={to}
              aria-current={pathname === to ? "page" : undefined}
              className="font-semibold py-1 border-b-[3px] border-transparent aria-[current=page]:border-signal hover:border-line"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {profile && <MessagesBell />}
          {profile && <NotificationBell />}
          <ThemeToggle />
          {loading ? (
            <Skeleton className="h-10 w-10" />
          ) : profile ? (
            <>
              <Link href="/new" className="pb-btn hidden md:inline-flex">Post a project</Link>
              <div className="hidden md:block">
                <UserMenu id={profile.id} name={profile.name} avatar={profile.avatar} onSignOut={() => logout()} />
              </div>
            </>
          ) : (
            <Link href="/sign-in" className="pb-btn hidden md:inline-flex">Sign in</Link>
          )}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden px-4 py-3 flex flex-col border-t">
          {mobileLinks.map(({ to, label }) => (
            <Link key={to} href={to} onClick={() => setOpen(false)} className="font-semibold py-2.5">
              {label}
            </Link>
          ))}
          {profile && (
            <button onClick={() => { logout(); setOpen(false); }} className="font-semibold py-2.5 text-left" style={{ color: "var(--alert)" }}>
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
    <footer className="py-10 px-4 sm:px-8" style={{ background: "var(--brand-navy)" }}>
      <div className="max-w-[80rem] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Logo light height={32} />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
          <Link href="/browse" className="hover:text-white">Browse projects</Link>
          <Link href="/new" className="hover:text-white">Post a project</Link>
          <Link href="/sign-up" className="hover:text-white">Create account</Link>
        </nav>
        <p className="text-sm text-white/70">Campus project directory. © 2026 PeerBuild</p>
      </div>
    </footer>
  );
}

const PROTECTED = [
  /^\/dashboard/,
  /^\/messages/,
  /^\/notifications$/,
  /^\/new$/,
  /^\/settings$/,
  /^\/projects\/[^/]+\/edit$/,
  /^\/projects\/[^/]+\/workspace$/,
];

/** Sends signed-out visitors to the sign-in page. The API enforces access on its own. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { profile, loading, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !profile && !error) router.replace("/sign-in");
  }, [loading, profile, error, router]);

  if (!profile && error) {
    return (
      <main className="min-h-screen px-6 py-16 text-center">
        <p className="text-sm max-w-md mx-auto mb-5">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="pb-btn pb-btn-signal">Try again</button>
      </main>
    );
  }

  if (!profile) return <PageLoader />;
  return <>{children}</>;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuth = /^\/(sign-in|sign-up)$/.test(pathname);

  return (
    <div style={{ fontFamily: "var(--font-body)", minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        html { scroll-behavior: smooth; }
      `}</style>
      <Shine />
      {!isAuth && <Nav />}
      {!isAuth && <VerifyBanner />}
      <SampleToggle />
      {PROTECTED.some((r) => r.test(pathname)) ? <RequireAuth>{children}</RequireAuth> : children}
      {!isAuth && <Footer />}
      {!isAuth && <AssistantMount />}
    </div>
  );
}
