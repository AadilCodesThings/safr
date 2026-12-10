import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, BookMarked } from "lucide-react";
import { journeys } from "@content/journeys";
import { LockedTile } from "@/components/LockedTile";
import { StampBadge } from "@/components/StampBadge";
import { useProgress } from "@/lib/progress";
import { asset, chapterStatus } from "@/lib/unlock";

export default function Home() {
  const p = useProgress();
  const playable = journeys.filter((j) => j.status === "playable");
  const locked = journeys.filter((j) => j.status === "locked");
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="pb-8 pt-10 sm:pt-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[hsl(var(--date))]">A Ramadan travel journal · for the whole family</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">
          Read in the afternoon.
          <span className="block italic text-[hsl(var(--lapis))]">Cook it by Maghrib.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[hsl(var(--date))]">
          One chapter opens each night. Walk a city from history, choose where you stand, then bring its dish to your own iftar table.
        </p>
      </motion.section>

      {playable.map((j) => {
        const statuses = j.chapters.map((c) => chapterStatus(c, p));
        return (
          <motion.div key={j.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}>
            <Link href={`/journey/${j.id}`} data-testid={`tile-journey-${j.id}`} className="group block overflow-hidden rounded-3xl paper-card md:grid md:grid-cols-[1.3fr_1fr]">
              <div className="relative aspect-[16/11] overflow-hidden md:aspect-auto">
                <img src={asset(j.cover)} alt={j.title} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                <div className="absolute left-4 top-4 rounded-full bg-[hsl(var(--saffron))] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--ink))]">Open tonight</div>
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{j.era} · {j.region}</p>
                  <h2 className="mt-2 text-4xl font-semibold leading-none sm:text-5xl">{j.title}</h2>
                  <p className="mt-2 font-display text-lg italic text-[hsl(var(--date))]">{j.subtitle}</p>
                </div>
                <div className="flex items-center gap-1">
                  {j.chapters.map((c, i) => (
                    <StampBadge key={c.id} size={64} label={c.title} sub={`NIGHT ${c.number}`}
                      variant={statuses[i] === "gold" ? "gold" : statuses[i] === "ink" ? "ink" : "empty"} />
                  ))}
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[hsl(var(--lapis))] px-5 py-2.5 text-sm font-medium text-[hsl(var(--primary-foreground))] transition-transform group-hover:translate-x-1">
                  {statuses.some((s) => s === "ink" || s === "gold") ? "Continue the journey" : "Begin the journey"} <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        );
      })}

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">Further along the road</p>
            <h2 className="mt-1 text-3xl font-semibold">Coming on later nights</h2>
          </div>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr]">
          {locked.map((j, i) => (
            <motion.div key={j.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.1, duration: 0.6 }}>
              <LockedTile journey={j} />
            </motion.div>
          ))}
        </div>
      </section>

      <Link href="/safarnama" data-testid="link-safarnama-cta" className="mt-14 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[hsl(var(--lapis)/0.4)] p-6 transition-colors hover:bg-[hsl(var(--accent)/0.5)]">
        <div className="flex items-center gap-4">
          <BookMarked className="h-8 w-8 text-[hsl(var(--lapis))]" strokeWidth={1.3} />
          <div>
            <p className="font-display text-xl font-semibold">Your Safarnama</p>
            <p className="text-sm text-muted-foreground">Stamps, souvenirs, and the dishes your family has cooked.</p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </Link>
    </div>
  );
}
