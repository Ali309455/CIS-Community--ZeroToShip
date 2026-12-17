"use client";

import * as Menu_ from "@radix-ui/react-dropdown-menu";
import { Copy, Mail, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";

const item =
  "flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer outline-none data-[highlighted]:bg-raise";

function XIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  );
}

function profileUrl(username: string) {
  return `${window.location.origin}/u/${encodeURIComponent(username)}`;
}

async function copyToClipboard(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the legacy copy path.
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

export function ShareProfile({ username, name }: { username: string; name: string }) {
  const shareTitle = `${name} on PeerBuild`;

  const handleCopy = async () => {
    const copied = await copyToClipboard(profileUrl(username));
    if (copied) toast.success("Profile link copied");
    else toast.error("Couldn't copy the link. Copy it from the address bar instead.");
  };

  const handleNativeShare = async () => {
    const url = profileUrl(username);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text: `Check out ${name}'s profile on PeerBuild.`, url });
      } catch (error) {
        if ((error as DOMException)?.name !== "AbortError") toast.error("Couldn't open the share sheet.");
      }
      return;
    }
    const copied = await copyToClipboard(url);
    if (copied) toast.success("Profile link copied");
    else toast.error("Couldn't copy the link. Copy it from the address bar instead.");
  };

  const handleEmail = () => {
    const url = profileUrl(username);
    const subject = encodeURIComponent(shareTitle);
    const body = encodeURIComponent(`Check out ${name}'s profile on PeerBuild: ${url}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const openShare = (build: (url: string) => string) => {
    window.open(build(profileUrl(username)), "_blank", "noopener,noreferrer");
  };

  return (
    <Menu_.Root modal={false}>
      <Menu_.Trigger
        aria-label={`Share ${name}'s profile`}
        className="pb-btn"
        style={{ background: "rgba(255,255,255,0.12)", color: "#ffffff" }}
      >
        <Share2 size={16} /> Share profile
      </Menu_.Trigger>
      <Menu_.Portal>
        <Menu_.Content align="end" sideOffset={8} className="pb-pop z-[60] w-52 border bg-surface text-ink p-1 shadow-xl">
          <Menu_.Item onSelect={handleCopy} className={item}>
            <Copy size={15} /> Copy link
          </Menu_.Item>
          <Menu_.Item onSelect={handleNativeShare} className={item}>
            <Share2 size={15} /> Share via…
          </Menu_.Item>
          <Menu_.Separator className="h-px my-1" style={{ background: "var(--line)" }} />
          <Menu_.Item onSelect={handleEmail} className={item}>
            <Mail size={15} /> Email
          </Menu_.Item>
          <Menu_.Item onSelect={() => openShare((url) => `https://x.com/intent/post?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(url)}`)} className={item}>
            <XIcon /> X
          </Menu_.Item>
          <Menu_.Item onSelect={() => openShare((url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`)} className={item}>
            <LinkedInIcon /> LinkedIn
          </Menu_.Item>
          <Menu_.Item onSelect={() => openShare((url) => `https://wa.me/?text=${encodeURIComponent(`${shareTitle}: ${url}`)}`)} className={item}>
            <MessageCircle size={15} /> WhatsApp
          </Menu_.Item>
        </Menu_.Content>
      </Menu_.Portal>
    </Menu_.Root>
  );
}
