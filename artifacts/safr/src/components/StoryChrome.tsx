import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import type { Collectible } from "@/lib/scenes";
import { basketKey } from "@/lib/progress";
import { Glyph, Star8 } from "./ornament";

export type Marker = { at: number; label: string };

/** Thin progress line across the top of the story, with star milestones and time left. */
export function StoryProgress({ markers, words, hidden = false }: { markers: Marker[]; words: number; hidden?: boolean }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setP(Math.round(v * 100) / 100));
  const minutes = Math.max(0, Math.ceil((words * (1 - p)) / 190));

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
      data-testid="story-progress"
    >
      <div className="relative h-[3px] w-full bg-[rgba(12,9,16,0.18)]">
        <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-[#e7c27c]" style={{ scaleX }} />
        {markers.map((m) => {
          const passed = p >= m.at - 0.005;
          return (
            <div key={m.label} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${m.at * 100}%` }}>
              <Star8 size={13} filled={passed} strokeWidth={1.4} className={passed ? "text-[#e7c27c]" : "text-[rgba(231,194,124,0.75)]"} />
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {!hidden && minutes > 0 && p > 0.02 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute right-4 top-[62px] bg-[rgba(12,9,16,0.35)] px-2 py-1 text-[11px] text-[#f7efe0] backdrop-blur-sm sm:right-6"
          >
            {nextMarker(markers, p) ? `${nextMarker(markers, p)} ahead · ` : ""}
            {minutes} min left
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function nextMarker(markers: Marker[], p: number) {
  return markers.find((m) => m.at > p + 0.01)?.label;
}

/** The basket that follows you down the story, filling as you tap ingredients. */
export function Basket({ collect, gathered, hidden = false }: { collect: Collectible[]; gathered: string[]; hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  const unique = dedupe(collect);
  const have = unique.filter((c) => gathered.includes(basketKey(c.dishId, c.item)));
  if (!unique.length) return null;

  return (
    <div
      className={`fixed bottom-14 right-3 z-40 text-[#f7efe0] transition-all duration-500 sm:bottom-5 sm:right-5 ${
        hidden ? "pointer-events-none translate-y-2 opacity-0" : "translate-y-0 opacity-100"
      }`}
      aria-hidden={hidden}
      data-testid="basket"
    >
      <AnimatePresence>
        {open && !hidden && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            data-free-scroll className="mb-2 w-60 border border-[rgba(231,194,124,0.5)] bg-[rgba(18,14,26,0.82)] p-4 backdrop-blur-md"
          >
            <p className="font-serif text-lg italic">Tonight's basket</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {unique.map((c) => {
                const ok = gathered.includes(basketKey(c.dishId, c.item));
                return (
                  <li key={c.label} className={ok ? "" : "opacity-55"}>
                    <span className="mr-2 inline-block align-[-1px] text-[#e7c27c]">
                      <Star8 size={11} filled={ok} />
                    </span>
                    {ok ? c.label : "Hidden in the story"}
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs opacity-70">Tap the glowing words as you read. Everything you gather leads your list at Tonight's Table.</p>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        key={have.length}
        initial={{ scale: have.length ? 1.12 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 18 }}
        onClick={() => setOpen((o) => !o)}
        data-testid="button-basket"
        className="ml-auto flex items-center gap-2.5 border border-[rgba(231,194,124,0.55)] bg-[rgba(18,14,26,0.6)] px-3.5 py-2.5 text-sm backdrop-blur-md hover:bg-[rgba(18,14,26,0.8)]"
      >
        <Glyph name="basket" size={18} className="text-[#e7c27c]" />
        <span>
          {have.length} of {unique.length} <span className="hidden sm:inline">ingredients</span> gathered
        </span>
      </motion.button>
    </div>
  );
}

export function dedupe(collect: Collectible[]) {
  const seen = new Set<string>();
  return collect.filter((c) => {
    const k = basketKey(c.dishId, c.item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
