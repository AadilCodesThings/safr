import { Link } from "wouter";
import { motion } from "framer-motion";
import { getDishById, journeys } from "@content/journeys";
import { useProgress } from "@/lib/progress";
import { chapterStatus, hasBegun, journeyComplete, nextChapter, nightsAvailable } from "@/lib/unlock";
import { CROPS } from "@/lib/scenes";
import { ArchImage, Glyph, Star8 } from "./ornament";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const ART: Record<string, keyof typeof CROPS> = { "baghdad-950": "baghdad" };

/** "Pick up where you left off": one card per journey in progress. */
export function ActiveJourneys() {
  const p = useProgress();
  const active = journeys.filter((j) => j.status === "playable" && hasBegun(p, j.id) && !journeyComplete(j, p));
  if (!active.length) return null;
  return (
    <section className="pt-20" data-testid="section-active-journeys">
      <div className="flex items-baseline justify-between gap-4 border-b border-[hsl(var(--gold)/0.4)] pb-3">
        <h2 className="text-4xl">Your journeys</h2>
        <Link href="/begin" className="ink-link font-serif text-base italic">Begin another</Link>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {active.map((j) => {
          const next = nextChapter(j, p);
          const night = nightsAvailable(p, j.id);
          const dishes = next ? next.chapter.dishIds.map((id) => getDishById(id)?.name).filter(Boolean).join(" & ") : "";
          return (
            <motion.div key={j.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
              className="flex gap-6 border border-[hsl(var(--gold)/0.45)] bg-[hsl(var(--vellum)/0.45)] p-5" data-testid={`active-${j.id}`}>
              <ArchImage crop={CROPS[ART[j.id] ?? "baghdad"]} aspect={1.3} className="aspect-[100/130] w-24 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs italic text-[hsl(var(--date)/0.75)]">Night {ROMAN[Math.min(night, j.chapters.length)]} of {ROMAN[j.chapters.length]}</p>
                <h3 className="font-serif text-2xl leading-tight">{j.title}</h3>
                <div className="mt-2 flex gap-1.5 text-[hsl(var(--gold))]">
                  {j.chapters.map((c) => {
                    const st = chapterStatus(c, p);
                    return <Star8 key={c.id} size={14} filled={st === "ink" || st === "gold"} />;
                  })}
                </div>
                {next && (
                  <p className="mt-3 text-sm text-[hsl(var(--date))]">
                    {next.open ? "Tonight: " : `Night ${ROMAN[next.chapter.number]} opens ${next.chapter.number - night === 1 ? "tomorrow" : "soon"}: `}
                    <span className="font-serif italic">{next.chapter.title}</span>{dishes ? ` · ${dishes}` : ""}
                  </p>
                )}
                {next?.open ? (
                  <Link href={`/journey/${j.id}/chapter/${next.chapter.id}`} className="btn-ink mt-4 !px-4 !py-2.5 text-sm" data-testid={`link-continue-${j.id}`}>
                    Continue <Glyph name="arrow" size={16} />
                  </Link>
                ) : (
                  <Link href={`/journey/${j.id}`} className="ink-link mt-4 inline-block text-sm">See the route</Link>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
