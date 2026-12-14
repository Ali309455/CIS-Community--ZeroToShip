import Link from "next/link";
import { Logo } from "@/components/shared/brand";

const POINTS = [
  { title: "Post your project", body: "Say what you're building and which roles are open." },
  { title: "Get applications", body: "Students with the right skills apply, and you choose." },
  { title: "Build your profile", body: "Every team you join shows on your public page." },
];

/** Sign-in and sign-up share one layout: brand panel on the left, form on the right. */
export function AuthShell({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[5fr_6fr] bg-surface dark:bg-background">
      <aside className="hidden lg:flex flex-col justify-between gap-12 p-14" style={{ background: "var(--brand-navy)" }}>
        <Link href="/" className="self-start"><Logo light height={38} /></Link>
        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight text-white mb-10">{heading}</h2>
          <ul className="space-y-6">
            {POINTS.map((p) => (
              <li key={p.title} className="border-l-2 pl-4" style={{ borderColor: "var(--signal)" }}>
                <p className="text-base font-semibold text-white">{p.title}</p>
                <p className="text-sm text-white/70">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/60">© 2026 PeerBuild</p>
      </aside>
      <main className="flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-block mb-10 lg:hidden"><Logo height={34} /></Link>
          {children}
        </div>
      </main>
    </div>
  );
}
