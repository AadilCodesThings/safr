import { useEffect } from "react";

/**
 * One scroll gesture = one story moment. Touch and keyboard already step through
 * CSS scroll-snap; this does the same for mouse wheels and trackpads, which would
 * otherwise snap back after a gentle scroll. Long sections (taller than the screen)
 * are paged through normally before moving on.
 */
export function useStepScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let acc = 0;
    let lastWheel = 0;
    let gestureUsed = false;
    let lockedUntil = 0;

    const targets = () => Array.from(document.querySelectorAll<HTMLElement>("[data-snap]"));
    const posOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      return el.dataset.snap === "start" ? top - 80 : el.dataset.snap === "end" ? top + r.height - window.innerHeight : top + r.height / 2 - window.innerHeight / 2;
    };

    const go = (dir: 1 | -1) => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      // inside a section taller than the screen: page through it first
      const current = targets().find((el) => {
        const r = el.getBoundingClientRect();
        return r.height > vh * 1.05 && r.top < vh * 0.5 && r.bottom > vh * 0.5;
      });
      if (current) {
        const r = current.getBoundingClientRect();
        if (dir > 0 && r.bottom > vh + 20) return window.scrollTo({ top: y + Math.min(vh * 0.8, r.bottom - vh), behavior: "smooth" });
        if (dir < 0 && r.top < -20) return window.scrollTo({ top: y + Math.max(-vh * 0.8, r.top - 80), behavior: "smooth" });
      }
      const ps = targets().map(posOf).sort((a, b) => a - b);
      const next = dir > 0 ? ps.find((p) => p > y + 12) : [...ps].reverse().find((p) => p < y - 12);
      const max = document.documentElement.scrollHeight - vh;
      const to = next ?? (dir > 0 ? max : 0);
      window.scrollTo({ top: Math.max(0, Math.min(max, to)), behavior: "smooth" });
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // pinch-zoom or sideways
      const t = e.target as HTMLElement | null;
      if (t?.closest("[data-free-scroll]")) return; // menus, panels that scroll themselves
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 220) {
        gestureUsed = false; // a new gesture started
        acc = 0;
      }
      lastWheel = now;
      if (gestureUsed || now < lockedUntil) return; // ignore trackpad inertia
      acc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(acc) < 24) return;
      go(acc > 0 ? 1 : -1);
      gestureUsed = true;
      lockedUntil = now + 650;
      acc = 0;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [enabled]);
}
