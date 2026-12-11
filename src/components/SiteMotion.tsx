"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The motion of www.qatechlabs.com, brought here unchanged in character:
 * - a stream of green-to-violet dust through the header that gathers under the hovered link
 *   and keeps a quiet underline on the current page
 * - a dot pointer followed by the same dust: a line under text links, a run around buttons,
 *   a scatter on click (mouse only; the normal pointer stays in dialogs and the payment window)
 * - headings wipe in and cards rise as they scroll into view
 * - the header slides away while reading down and returns on any upward scroll
 * - the footer's closing panel and clock
 * Everything rests for visitors who prefer reduced motion.
 */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Aim = { l: number; w: number; y: number };

export function SiteMotion() {
  const pathname = usePathname();
  const first = useRef(true);
  const io = useRef<IntersectionObserver | null>(null);

  // Scroll reveals. On the first load only what is below the screen is hidden, so nothing flashes;
  // after moving to another page everything on it reveals.
  useIsoLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!io.current) {
      io.current = new IntersectionObserver(
        (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.current?.unobserve(e.target); } }),
        { rootMargin: "0px 0px -6% 0px", threshold: 0 },
      );
    }
    const obs = io.current;
    const scan = (all: boolean) => {
      document.querySelectorAll<HTMLElement>("main h2, main .card").forEach((el) => {
        if (el.classList.contains("reveal") || el.closest("dialog, [data-noreveal]")) return;
        if (el.matches("h2") && el.closest(".card")) return;
        if (el.matches(".card") && el.parentElement?.closest(".card")) return;
        if (!all && el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("reveal");
        obs.observe(el);
      });
    };
    scan(!first.current);
    first.current = false;
    const late = window.setTimeout(() => scan(false), 400);
    return () => window.clearTimeout(late);
  }, [pathname]);

  // Mark the current page's link in the header.
  useEffect(() => {
    document.querySelectorAll<HTMLAnchorElement>(".hdr [data-tab]").forEach((a) => {
      const path = (a.getAttribute("href") || "").split("#")[0] || "/";
      const on = path !== "/" && (pathname === path || pathname.startsWith(path + "/"));
      a.toggleAttribute("data-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }, [pathname]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const cs = getComputedStyle(root);
    const rgb = (v: string, d: string) => { const h = (cs.getPropertyValue(v).trim() || d).replace("#", ""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const c1 = rgb("--a1", "#3cc596"), c2 = rgb("--a2", "#8f76f2");
    const mix = (t: number) => `${Math.round(c1[0] + (c2[0] - c1[0]) * t)},${Math.round(c1[1] + (c2[1] - c1[1]) * t)},${Math.round(c1[2] + (c2[2] - c1[2]) * t)}`;
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(target: Window | Document | HTMLElement, type: K | string, fn: (e: never) => void, opt?: AddEventListenerOptions) => {
      target.addEventListener(type, fn as EventListener, opt);
      off.push(() => target.removeEventListener(type, fn as EventListener, opt));
    };
    let alive = true;
    off.push(() => { alive = false; });

    // Header: slide away while reading down, return on any upward scroll.
    const hd = document.querySelector<HTMLElement>(".hdr");
    if (hd) {
      let ly = window.scrollY;
      on(window, "scroll", () => { const y = window.scrollY; if (Math.abs(y - ly) < 6) return; hd.classList.toggle("away", y > ly && y > 320); ly = y; }, { passive: true });
      on(hd, "focusin", () => hd.classList.remove("away"));
    }

    // Footer: closing panel comes in when seen; Hyderabad clock.
    const ft = document.querySelector<HTMLElement>("[data-ft3]");
    if (ft) {
      const fo = new IntersectionObserver(([e]) => ft.classList.toggle("in", e.isIntersecting), { threshold: 0.2 });
      fo.observe(ft);
      off.push(() => fo.disconnect());
      const clock = ft.querySelector<HTMLElement>("[data-ft3-clock]");
      const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }); };
      tick();
      const iv = window.setInterval(tick, 20000);
      off.push(() => window.clearInterval(iv));
      const up = ft.querySelector<HTMLElement>("[data-ft3-up]");
      if (up) on(up, "click", (e: Event) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    }

    if (reduce) return () => off.forEach((f) => f());

    // Particle stream in the header.
    const pc = document.querySelector<HTMLCanvasElement>(".hdr-pt");
    const px = pc?.getContext("2d");
    if (pc && px && hd) {
      let W = 0, H = 0;
      const fit = () => { const d = Math.min(window.devicePixelRatio || 1, 2); W = pc.clientWidth; H = pc.clientHeight; pc.width = W * d; pc.height = H * d; px.setTransform(d, 0, 0, d, 0, 0); };
      fit();
      on(window, "resize", fit);
      const N = window.innerWidth < 700 ? 60 : 170;
      const P = Array.from({ length: N }, () => ({ x: Math.random() * window.innerWidth, y: Math.random() * 50, v: 0.35 + Math.random() * 1.1, r: 0.6 + Math.random() * 1.5, p: Math.random() * 6.3, t: Math.random() }));
      let hover: HTMLElement | null = null;
      const rect = (a: HTMLElement): Aim | null => {
        if (!a.isConnected || !a.offsetWidth) return null;
        const r = a.getBoundingClientRect(), b = pc.getBoundingClientRect();
        return { l: r.left - b.left + 8, w: r.width - 16, y: r.bottom - b.top - 3 };
      };
      on(hd, "pointerover", (e: PointerEvent) => { if (e.pointerType === "mouse") hover = (e.target as Element).closest<HTMLElement>("[data-tab]"); });
      on(hd, "focusin", (e: FocusEvent) => { hover = (e.target as Element).closest<HTMLElement>("[data-tab]"); });
      on(hd, "pointerleave", () => { hover = null; });
      on(hd, "focusout", () => { hover = null; });
      const frame = (t: number) => {
        if (!alive) return;
        requestAnimationFrame(frame);
        if (document.hidden || hd.classList.contains("away")) return;
        px.clearRect(0, 0, W, H);
        px.globalCompositeOperation = "lighter";
        const tr = hover ? rect(hover) : null;
        let hr: Aim | null = null;
        if (!tr) { const home = Array.from(hd.querySelectorAll<HTMLElement>("[data-tab][data-active]")).find((a) => a.offsetWidth); if (home) hr = rect(home); }
        P.forEach((p, i) => {
          const to = tr ?? (hr && i % 4 === 0 ? hr : null);
          if (to) { p.x += (to.l + p.t * to.w - p.x) * 0.09; p.y += (to.y + Math.sin(t / 200 + p.p) * 1.4 - p.y) * 0.09; }
          else { p.x += p.v; p.y += (H * 0.5 + Math.sin(t / 900 + p.p + p.x / 120) * H * 0.36 - p.y) * 0.03; if (p.x > W + 5) p.x = -5; }
          px.fillStyle = `rgba(${mix(p.t)},${to ? 0.95 : 0.5})`;
          px.beginPath(); px.arc(p.x, p.y, p.r, 0, 7); px.fill();
        });
      };
      requestAnimationFrame(frame);
    }

    // Dust pointer (mouse only).
    const cv = document.getElementById("cur-dust") as HTMLCanvasElement | null;
    const dot = document.getElementById("cur-dot");
    const g = cv?.getContext("2d");
    if (cv && g && dot && window.matchMedia("(pointer: fine)").matches) {
      let W = 0, H = 0;
      const fit = () => { const d = Math.min(window.devicePixelRatio || 1, 1.5); W = window.innerWidth; H = window.innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
      fit();
      on(window, "resize", fit);
      let x = W / 2, y = H / 2, shown = false, over: Element | null = null, kind: "line" | "edge" | null = null, rad = 0;
      const P = Array.from({ length: 64 }, (_, i) => { const t = Math.random(); return { x, y, vx: 0, vy: 0, r: 0.7 + Math.random() * 1.5, p: Math.random() * 6.3, t, i, c: mix(t) }; });
      const hist: number[][] = [];
      on(window, "mousemove", (e: MouseEvent) => {
        x = e.clientX; y = e.clientY;
        dot.style.transform = `translate(${x}px, ${y}px)`;
        if (!shown) { P.forEach((p) => { p.x = x; p.y = y; }); hist.length = 0; root.classList.add("has-cursor"); shown = true; }
      }, { passive: true });
      on(root, "mouseleave", () => root.classList.remove("has-cursor"));
      on(root, "mouseenter", () => { if (shown) root.classList.add("has-cursor"); });
      off.push(() => root.classList.remove("has-cursor"));
      const pick = (el: Element | null) => {
        over = null; kind = null;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (!r.width || r.width > 560 || r.height > 170) return;
        const st = getComputedStyle(el); rad = parseFloat(st.borderTopLeftRadius) || 0;
        const boxy = rad > 0 || parseFloat(st.borderTopWidth) > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor) || r.height > 44;
        over = el; kind = boxy ? "edge" : "line";
      };
      on(window, "mouseover", (e: MouseEvent) => pick((e.target as Element).closest?.("a, button, [role=button], [role=tab], summary") ?? null));
      on(window, "mousedown", () => { dot.classList.add("down"); P.forEach((p) => { const a = Math.random() * 6.3, v = 1.5 + Math.random() * 4.5; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; }); });
      on(window, "mouseup", () => dot.classList.remove("down"));
      // A point at fraction f along the outline of a rounded box.
      const peri = (bx: number, by: number, w: number, h: number, rd: number, f: number): number[] => {
        rd = Math.min(rd, w / 2, h / 2); const sw = w - 2 * rd, sh = h - 2 * rd, ar = (Math.PI * rd) / 2; let d = f * (2 * sw + 2 * sh + 4 * ar), a;
        if (d < sw) return [bx + rd + d, by]; d -= sw;
        if (d < ar) { a = -Math.PI / 2 + d / rd; return [bx + w - rd + Math.cos(a) * rd, by + rd + Math.sin(a) * rd]; } d -= ar;
        if (d < sh) return [bx + w, by + rd + d]; d -= sh;
        if (d < ar) { a = d / rd; return [bx + w - rd + Math.cos(a) * rd, by + h - rd + Math.sin(a) * rd]; } d -= ar;
        if (d < sw) return [bx + w - rd - d, by + h]; d -= sw;
        if (d < ar) { a = Math.PI / 2 + d / rd; return [bx + rd + Math.cos(a) * rd, by + h - rd + Math.sin(a) * rd]; } d -= ar;
        if (d < sh) return [bx, by + h - rd - d]; d -= sh;
        a = Math.PI + d / rd; return [bx + rd + Math.cos(a) * rd, by + rd + Math.sin(a) * rd];
      };
      const frame = (t: number) => {
        if (!alive) return;
        requestAnimationFrame(frame);
        if (document.hidden || !shown) return;
        g.clearRect(0, 0, W, H);
        if (!root.classList.contains("has-cursor")) return;
        hist.push([x, y]); if (hist.length > 80) hist.shift();
        if (over && !over.isConnected) { over = null; kind = null; }
        const r = over ? over.getBoundingClientRect() : null;
        g.globalCompositeOperation = "lighter";
        for (const p of P) {
          let tx: number, ty: number, k = 0.3;
          if (r && kind === "line") { tx = r.left + p.t * r.width; ty = r.bottom + 3 + Math.sin(t / 200 + p.p) * 1.4; k = 0.11 + p.t * 0.05; }
          else if (r) { [tx, ty] = peri(r.left - 5, r.top - 5, r.width + 10, r.height + 10, rad + 5, (p.t + t * 0.00007) % 1); k = 0.11 + p.t * 0.05; }
          else {
            const q = Math.max(0, hist.length - 1 - Math.round(p.i * 1.1)), h = hist[q], n = hist[Math.min(hist.length - 1, q + 3)];
            const dx = n[0] - h[0], dy = n[1] - h[1], l = Math.hypot(dx, dy) || 1, w = Math.sin(t / 260 + p.p + p.i * 0.22) * (2 + p.i * 0.16), still = l < 1.5 ? 1 : 0;
            tx = h[0] - (dy / l) * w + still * Math.cos(t / 500 + p.p) * (5 + p.t * 9); ty = h[1] + (dx / l) * w + still * Math.sin(t / 500 + p.p) * (5 + p.t * 9);
          }
          p.x += (tx - p.x) * k + p.vx; p.y += (ty - p.y) * k + p.vy; p.vx *= 0.88; p.vy *= 0.88;
          g.fillStyle = `rgba(${p.c},${r ? 0.95 : 0.72})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
        }
      };
      requestAnimationFrame(frame);
    }

    return () => off.forEach((f) => f());
  }, []);

  return (
    <>
      <canvas id="cur-dust" className="cur" aria-hidden="true" />
      <div id="cur-dot" className="cur" aria-hidden="true" />
    </>
  );
}
