"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { useUnreadMessages } from "@/hooks/use-messages";
import { useAuth } from "@/providers/auth-provider";

export function MessagesBell() {
  const { profile } = useAuth();
  const pathname = usePathname();
  const { data } = useUnreadMessages(!!profile);
  const unread = data?.unread ?? 0;
  const active = pathname === "/messages" || pathname.startsWith("/messages/");

  return (
    <Link
      href="/messages"
      aria-label={unread > 0 ? `Messages, ${unread} unread` : "Messages"}
      aria-current={active ? "page" : undefined}
      className="relative w-10 h-10 shrink-0 flex items-center justify-center text-ink hover:bg-raise aria-[current=page]:bg-raise"
    >
      <MessageSquare size={18} />
      {unread > 0 && (
        <span
          className="absolute top-1 right-0.5 min-w-4 h-4 px-1 flex items-center justify-center rounded-full text-[10px] font-extrabold leading-none"
          style={{ background: "var(--signal)", color: "var(--on-signal)" }}
          aria-hidden="true"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
