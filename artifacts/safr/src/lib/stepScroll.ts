import { useEffect, type RefObject } from "react";

/**
 * One scroll gesture = one story moment. Touch and keyboard already step through
 * CSS scroll-snap; this does the same for mouse wheels and trackpads, which would
 * otherwise snap back after a gentle scroll. Long sections (taller than the screen)
 * are paged through normally before moving on.
 */
/** Scroll position of the last story moment; below it the page scrolls freely. */
export function lastSnapPos(region: HTMLElement | null) {
  if (!region) return Infinity;
  const els = Array.from(region.querySelectorAll<HTMLElement>("[data-snap]"));
  if (!els.length) return Infinity;
  return Math.max(...els.map((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    return el.dataset.snap === "start" ? top - 80 : el.dataset.snap === "end" ? top + r.height - window.innerHeight : top + r.height / 2 - window.innerHeight / 2;
  }));
}

export function useStepScroll(region: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let acc = 0;
    let lastWheel = 0;
    let gestureUsed = false;
    let lockedUntil = 0;

    const targets = () => Array.from((region.current ?? document).querySelectorAll<HTMLElement>("[data-snap]"));
    const regionBottom = () => {
      const r = region.current?.getBoundingClientRect();
      return r ? r.bottom + window.scrollY : Infinity;
    };
    const posOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      return el.dataset.snap === "start" ? top - 80 : el.dataset.snap === "end" ? top + r.height - window.innerHeight : top + r.height / 2 - window.innerHeight / 2;
    };

    /** Move one moment. Returns false when the step should be left to normal scrolling. */
    const go = (dir: 1 | -1): boolean => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const ps = targets().map(posOf).sort((a, b) => a - b);
      const next = dir > 0 ? ps.find((p) => p > y + 12) : [...ps].reverse().find((p) => p < y - 12);
      if (next === undefined) {
        if (dir > 0) {
          // past the last moment: land at the top of what follows the story, then scroll freely
          const end = regionBottom();
          if (end > y + 12) {
            window.scrollTo({ top: end, behavior: "smooth" });
            return true;
          }
        }
        return false;
      }
      window.scrollTo({ top: Math.max(0, next), behavior: "smooth" });
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // pinch-zoom or sideways
      const t = e.target as HTMLElement | null;
      if (t?.closest("[data-free-scroll]")) return; // menus, panels that scroll themselves
      // below the story (reflection, codex, table): scroll normally,
      // unless scrolling up from the very top of that area back into the story
      const last = lastSnapPos(region.current);
      if (window.scrollY > last + 8 && !(e.deltaY < 0 && window.scrollY < last + window.innerHeight * 0.6)) return;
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
      if (!go(acc > 0 ? 1 : -1)) {
        window.scrollBy({ top: acc, behavior: "auto" });
        acc = 0;
        return;
      }
      gestureUsed = true;
      lockedUntil = now + 650;
      acc = 0;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [enabled, region]);
}
