"use client";

import { useEffect, useRef } from "react";

type Chip = {
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** resting place */
  ax: number;
  ay: number;
  phase: number;
  w: number;
  lit: number;
  accent: boolean;
};

const H = 38;
const REACH = 320;
const TEAM = 6;

/**
 * Skills drifting behind the hero. Move the pointer (or touch) and the nearest
 * few gather around it, the way a team forms around one project.
 *
 * `clear` points at the text block, which chips stay out of.
 */
export function TeamCanvas({ skills, clear }: { skills: string[]; clear: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = skills.join("|");

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const labels = key.split("|");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let chips: Chip[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let onScreen = true;
    let pointer: { x: number; y: number } | null = null;
    let colors = { surface: "", line: "", ink: "", signal: "", onSignal: "" };
    let font = "";

    const readTheme = () => {
      const css = getComputedStyle(canvas);
      const v = (name: string) => css.getPropertyValue(name).trim();
      colors = {
        surface: v("--surface"),
        line: v("--line-strong"),
        ink: v("--ink"),
        signal: v("--signal"),
        onSignal: v("--on-signal"),
      };
      font = `600 15px ${css.fontFamily}`;
    };

    /** Places chips on a jittered lattice of the free space, so they never start in a clump. */
    const layout = () => {
      const box = host.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;

      // Beside the text on wide screens, under it on narrow ones.
      const text = clear.current?.getBoundingClientRect();
      const wide = !!text && box.right - text.right > 320;
      const area = !text
        ? { x: 0, y: 0, w: width, h: height }
        : wide
          ? { x: text.right - box.left + 24, y: 24, w: box.right - text.right - 48, h: height - 48 }
          : { x: 8, y: text.bottom - box.top + 16, w: width - 16, h: height - (text.bottom - box.top) - 28 };

      const cols = Math.max(2, Math.floor(area.w / 150));
      const rows = Math.max(2, Math.floor(area.h / (wide ? 76 : 52)));
      const count = Math.min(cols * rows, labels.length, wide ? 24 : 12);
      const old = chips;
      chips = Array.from({ length: count }, (_, i) => {
        // Step through the cells out of order, so a short count still covers the area.
        const cell = Math.floor((i * cols * rows) / count);
        const col = cell % cols;
        const row = Math.floor(cell / cols);
        const jitter = (n: number) => Math.sin((i + 1) * n) * 0.5;
        const label = labels[i % labels.length];
        const w = Math.ceil(ctx.measureText(label).width) + 30;
        const ax = area.x + ((col + 0.5 + jitter(12.9) * 0.5) / cols) * area.w;
        // Rows are tight on phones, so less vertical scatter there.
        const ay = area.y + ((row + 0.5 + jitter(78.2) * (wide ? 0.5 : 0.15)) / rows) * area.h;
        const prev = old[i];
        return {
          label,
          w,
          ax: Math.min(Math.max(ax, w / 2 + 6), width - w / 2 - 6),
          ay,
          // New chips fly in from the right edge once.
          x: prev ? prev.x : width + w + ((i * 53) % 260),
          y: prev ? prev.y : ay,
          vx: 0,
          vy: 0,
          phase: i * 1.7,
          lit: 0,
          accent: i % 7 === 2,
        };
      });
      separate(area.y, area.y + area.h);
    };

    /** Nudges resting places apart so tags don't sit on top of each other. */
    const separate = (top: number, bottom: number) => {
      const inside = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
      for (let pass = 0; pass < 30; pass++) {
        for (const a of chips) {
          for (const b of chips) {
            if (a === b) continue;
            const overX = (a.w + b.w) / 2 + 14 - Math.abs(a.ax - b.ax);
            const overY = H + 18 - Math.abs(a.ay - b.ay);
            if (overX <= 0 || overY <= 0) continue;
            // Move along whichever way needs less.
            if (overX < overY) a.ax += (a.ax < b.ax ? -overX : overX) / 2;
            else a.ay += (a.ay < b.ay ? -overY : overY) / 2;
            a.ax = inside(a.ax, a.w / 2 + 6, width - a.w / 2 - 6);
            a.ay = inside(a.ay, top + H / 2, bottom - H / 2);
          }
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 1;
      // Lit chips paint last so they sit on top.
      for (const c of [...chips].sort((a, b) => a.lit - b.lit)) {
        const x = Math.round(c.x - c.w / 2);
        const y = Math.round(c.y - H / 2);
        const filled = c.lit > 0.5 || c.accent;
        ctx.globalAlpha = filled ? 1 : 0.85;
        ctx.fillStyle = filled ? colors.signal : colors.surface;
        ctx.fillRect(x, y, c.w, H);
        if (!filled) {
          ctx.strokeStyle = colors.line;
          ctx.strokeRect(x + 0.5, y + 0.5, c.w - 1, H - 1);
        }
        ctx.fillStyle = filled ? colors.onSignal : colors.ink;
        ctx.fillText(c.label, c.x, c.y + 1);
      }
      ctx.globalAlpha = 1;
    };

    const step = (time: number) => {
      const t = time / 1000;
      const team = new Map<Chip, { x: number; y: number }>();
      if (pointer) {
        const p = pointer;
        const near = chips
          .map((c) => ({ c, d: Math.hypot(c.ax - p.x, c.ay - p.y) }))
          .filter((n) => n.d < REACH)
          .sort((a, b) => a.d - b.d)
          .slice(0, TEAM)
          // Ordered by angle so chips do not cross on the way in.
          .sort((a, b) => Math.atan2(a.c.ay - p.y, a.c.ax - p.x) - Math.atan2(b.c.ay - p.y, b.c.ax - p.x));
        near.forEach(({ c }, i) => {
          const angle = -Math.PI + (i + 0.5) * ((Math.PI * 2) / near.length);
          team.set(c, { x: p.x + Math.cos(angle) * 118, y: p.y + Math.sin(angle) * 74 });
        });
      }
      for (const c of chips) {
        const seat = team.get(c);
        const tx = seat ? seat.x : c.ax + Math.sin(t * 0.45 + c.phase) * 14;
        const ty = seat ? seat.y : c.ay + Math.cos(t * 0.6 + c.phase) * 7;
        c.vx = (c.vx + (tx - c.x) * 0.018) * 0.85;
        c.vy = (c.vy + (ty - c.y) * 0.018) * 0.85;
        c.x += c.vx;
        c.y += c.vy;
        c.lit += ((seat ? 1 : 0) - c.lit) * 0.12;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const start = () => {
      stop();
      if (still.matches) {
        for (const c of chips) Object.assign(c, { x: c.ax, y: c.ay, lit: 0 });
        draw();
      } else if (onScreen && !document.hidden) {
        frame = requestAnimationFrame(step);
      }
    };
    const rebuild = () => {
      readTheme();
      layout();
      start();
    };

    const move = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const text = clear.current?.getBoundingClientRect();
      const overText =
        !!text && e.clientX > text.left && e.clientX < text.right && e.clientY > text.top && e.clientY < text.bottom;
      pointer = overText ? null : { x, y };
    };
    const leave = () => {
      pointer = null;
    };

    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", start);
    still.addEventListener("change", start);

    const resize = new ResizeObserver(rebuild);
    resize.observe(host);
    const view = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    view.observe(host);
    const theme = new MutationObserver(() => {
      readTheme();
      if (still.matches) draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let alive = true;
    document.fonts?.ready.then(() => alive && rebuild());
    rebuild();

    return () => {
      alive = false;
      stop();
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", start);
      still.removeEventListener("change", start);
    };
  }, [key, clear]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full" />;
}
