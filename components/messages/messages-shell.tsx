"use client";

import { usePathname } from "next/navigation";
import { InboxPanel } from "./inbox-panel";

function peerIdFromPath(pathname: string): string {
  const match = /^\/messages\/([^/]+)/.exec(pathname);
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function MessagesShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activePeerId = peerIdFromPath(pathname);
  const inThread = activePeerId.length > 0;

  return (
    <main className="min-h-screen">
      <div className="pb-wrap max-w-5xl">
        <div className="pb-messenger border bg-surface lg:grid lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:overflow-hidden">
          <aside
            aria-label="Conversations"
            className={`${inThread ? "hidden lg:flex" : "flex"} min-h-0 min-w-0 flex-col lg:border-r`}
          >
            <InboxPanel activePeerId={activePeerId} />
          </aside>
          <section
            aria-label="Conversation"
            className={`${inThread ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-col`}
          >
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
