"use client";

import { useSyncExternalStore } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, Monitor, Moon, Sun } from "lucide-react";

type Theme = "light" | "dark" | "system";
const KEY = "pb-theme";

/** Runs before the first paint so the page never flashes the wrong theme. */
const SCRIPT = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)})()`;

export function ThemeScript() {
  // React does not run scripts it renders in the browser; the server copy is the one that counts.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}

let current: Theme | null = null;
const listeners = new Set<() => void>();

function read(): Theme {
  if (current) return current;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return (current = saved);
  } catch {}
  return (current = "system");
}

function apply() {
  const dark = read() === "dark" || (read() === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", apply);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", apply);
  };
}

function setTheme(theme: Theme) {
  current = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  apply();
  listeners.forEach((l) => l());
}

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Match device", icon: Monitor },
] as const;

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as Theme);
  const Icon = OPTIONS.find((o) => o.value === theme)!.icon;
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label="Theme" className="w-10 h-10 flex items-center justify-center text-ink hover:bg-raise">
        <Icon size={18} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className="pb-pop z-[60] w-44 border bg-surface text-ink p-1 shadow-xl">
          {OPTIONS.map(({ value, label, icon: ItemIcon }) => (
            <Menu.Item
              key={value}
              onSelect={() => setTheme(value)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer outline-none data-[highlighted]:bg-raise"
            >
              <ItemIcon size={15} /> {label}
              {theme === value && <Check size={14} className="ml-auto text-signal" />}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
