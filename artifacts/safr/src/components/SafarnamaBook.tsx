import { motion } from "framer-motion";
import { journeys } from "@content/journeys";
import { useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";
import { CROPS } from "@/lib/scenes";
import { StampBadge } from "./StampBadge";
import { ArchImage, Corner } from "./ornament";

/** An open passport-cookbook, drawn with the family's real stamps. */
export function SafarnamaBook() {
  const p = useProgress();
  const j = journeys.find((x) => x.status === "playable");
  const statuses = j?.chapters.map((c) => chapterStatus(c, p)) ?? [];
  const page = "relative bg-[#f6f0e4] px-5 py-6 sm:px-9 sm:py-9";
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-3xl [perspective:1400px]"
      data-testid="illustration-safarnama-book"
    >
      {/* cover peeking out behind the pages */}
      <div className="absolute -inset-x-3 -bottom-3 top-2 bg-[hsl(var(--lapis))] shadow-[0_30px_60px_-30px_rgba(20,12,8,0.6)] sm:-inset-x-4" />
      <div className="relative grid grid-cols-2">
        {/* left page */}
        <div className={page + " [transform:rotateY(4deg)] origin-right"}>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[rgba(60,35,20,0.16)] to-transparent" />
          <Corner className="absolute left-3 top-3 text-[hsl(var(--gold))]" />
          <p className="font-serif text-xs italic text-[hsl(var(--date)/0.75)] sm:text-sm">The first page · {j?.title}</p>
          <ArchImage crop={CROPS.baghdad} aspect={1.25} outline={false} className="mx-auto mt-4 aspect-[100/125] w-[60%]" />
          <div className="mt-4 space-y-1.5">
            {["Dates & Julab", "Sikbaj", "Harees", "Lauzinaj"].map((d) => (
              <p key={d} className="border-b border-dotted border-[hsl(var(--date)/0.3)] pb-1 font-serif text-xs italic sm:text-base">{d}</p>
            ))}
          </div>
        </div>
        {/* right page */}
        <div className={page + " [transform:rotateY(-4deg)] origin-left"}>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[rgba(60,35,20,0.18)] to-transparent" />
          <Corner className="absolute right-3 top-3 text-[hsl(var(--gold))]" flip="x" />
          <p className="text-right font-serif text-xs italic text-[hsl(var(--date)/0.75)] sm:text-sm">Stamps</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1 sm:mt-6">
            {j?.chapters.map((c, i) => (
              <StampBadge key={c.id} size={86} label={c.title} sub={`NIGHT ${c.number}`}
                variant={statuses[i] === "gold" ? "gold" : statuses[i] === "ink" ? "ink" : "empty"} />
            ))}
          </div>
          <div className="mt-4 space-y-2 sm:mt-6">
            {[0, 1, 2].map((i) => <div key={i} className="h-px bg-[hsl(var(--date)/0.2)]" />)}
          </div>
          <p className="mt-4 text-center font-serif text-xs italic text-[hsl(var(--terracotta))] sm:text-sm">
            {statuses.filter((s) => s === "ink" || s === "gold").length} of {statuses.length} nights pressed
          </p>
        </div>
      </div>
    </motion.div>
  );
}
