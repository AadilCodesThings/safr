import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Moon, Sparkles } from "lucide-react";
import { getDishById, getJourneyById, type Dish } from "@content/journeys";
import { StampBadge } from "@/components/StampBadge";
import { useProgress } from "@/lib/progress";
import { asset, chapterStatus, journeyComplete, nightsAvailable } from "@/lib/unlock";
import NotFound from "./not-found";

const STATUS_LABEL = { locked: "Opens on night", available: "Open tonight", ink: "Ink-stamped", gold: "Gold-stamped" } as const;

export default function JourneyPage() {
  const { journeyId } = useParams<{ journeyId: string }>();
  const journey = getJourneyById(journeyId);
  const p = useProgress();
  if (!journey || journey.status !== "playable") return <NotFound />;
  const done = journeyComplete(journey, p);
  const night = nightsAvailable(p);
  return (
    <div>
      <div className="relative h-[42vh] min-h-[280px] overflow-hidden">
        <img src={asset(journey.cover)} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--background))] via-[hsl(var(--background)/0.2)] to-transparent" />
      </div>
      <div className="relative mx-auto -mt-28 max-w-3xl px-4 sm:px-6">
        <Link href="/" data-testid="link-back-home" className="inline-flex items-center gap-1 text-sm text-[hsl(var(--date))]">
          <ArrowLeft className="h-4 w-4" /> All journeys
        </Link>
        <h1 className="mt-2 text-5xl font-semibold leading-none sm:text-6xl">{journey.title}</h1>
        <p className="mt-2 font-display text-xl italic text-[hsl(var(--date))]">{journey.subtitle}</p>
        {journey.guide && (
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--lapis))]">Your guide · {journey.guide.name}:</span>{" "}
            {journey.guide.description}
          </p>
        )}

        <ol className="mt-10 space-y-4">
          {journey.chapters.map((c, i) => {
            const st = chapterStatus(c, p);
            const chapterDishes = c.dishIds
              .map((id) => getDishById(id))
              .filter((d): d is Dish => !!d);
            const dishLabel = chapterDishes.map((d) => d.name).join(" & ");
            const body = (
              <div className="flex items-center gap-4 p-4 sm:gap-6 sm:p-5">
                <div className="shrink-0">
                  {st === "locked" ? (
                    <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-dashed border-[hsl(var(--date)/0.35)] text-[hsl(var(--date)/0.6)]">
                      <Moon className="h-6 w-6" strokeWidth={1.3} />
                    </div>
                  ) : (
                    <StampBadge size={76} label={c.title} sub={`NIGHT ${c.number}`} variant={st === "available" ? "empty" : st} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">
                    Chapter {c.number} · {st === "locked" ? `${STATUS_LABEL.locked} ${c.number}` : STATUS_LABEL[st]}
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold leading-tight">{c.title}</h3>
                  {dishLabel && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Tonight's {chapterDishes.length > 1 ? "dishes" : "dish"}: {dishLabel}
                    </p>
                  )}
                </div>
                {st !== "locked" && <ArrowRight className="h-5 w-5 shrink-0 text-[hsl(var(--lapis))]" />}
              </div>
            );
            return (
              <motion.li key={c.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                {st === "locked" ? (
                  <div data-testid={`row-chapter-${c.id}`} className="rounded-2xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.3)]">
                    {body}
                    <p className="px-5 pb-4 text-xs italic text-muted-foreground">
                      Rest tonight. This chapter will be waiting {c.number - night === 1 ? "tomorrow" : `in ${c.number - night} nights`}.
                    </p>
                  </div>
                ) : (
                  <Link href={`/journey/${journey.id}/chapter/${c.id}`} data-testid={`link-chapter-${c.id}`} className="block rounded-2xl paper-card transition-transform hover:-translate-y-0.5">
                    {body}
                  </Link>
                )}
              </motion.li>
            );
          })}
        </ol>

        {done && (
          <Link href={`/journey/${journey.id}/complete`} data-testid="link-journey-complete" className="mt-8 flex items-center justify-between gap-4 rounded-2xl gold-foil p-6 text-[hsl(var(--ink))] shadow-lg">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6" />
              <div>
                <p className="font-display text-xl font-semibold">Journey complete</p>
                <p className="text-sm">{journey.fullMenu.title} is unlocked.</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5" />
          </Link>
        )}
      </div>
    </div>
  );
}
