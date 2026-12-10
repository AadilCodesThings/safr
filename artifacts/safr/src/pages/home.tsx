import { Link } from "wouter";
import { motion } from "framer-motion";
import { journeys } from "@content/journeys";
import { LockedTile } from "@/components/LockedTile";
import { SafrStories } from "@/components/SafrStories";
import { SafarnamaBook } from "@/components/SafarnamaBook";
import { GiveLink } from "@/components/GiveLink";
import { StampBadge } from "@/components/StampBadge";
import { Skyline, Stars } from "@/components/Skyline";
import { ArchImage, Divider, Glyph } from "@/components/ornament";
import { useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";
import { CROPS, STATIC_DUSK as K } from "@/lib/scenes";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const p = useProgress();
  const playable = journeys.filter((j) => j.status === "playable");
  const locked = journeys.filter((j) => j.status === "locked");
  const first = playable[0];

  return (
    <div>
      {/* Hero: Baghdad at maghrib */}
      <section className="relative h-[86svh] min-h-[560px] overflow-hidden" style={{ background: `linear-gradient(to bottom, ${K.top}, ${K.bottom} 80%)` }}>
        <Stars opacity={0.25} count={40} />
        <div className="absolute left-[70%] top-[64%] h-[30vmin] w-[30vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40" style={{ background: `radial-gradient(circle, ${K.orb}, transparent 70%)` }} />
        <div className="absolute left-[70%] top-[64%] h-[9vmin] w-[9vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: K.orb }} />
        <Skyline className="absolute inset-x-0 bottom-0 h-[58%] w-full" foreground="street" far={K.far} mid={K.mid} near={K.near} lamps={0.7} />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-start px-4 pt-[12svh] text-[#f7efe0] sm:px-6">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ duration: 1.2 }} className="font-serif text-lg italic">
            A Ramadan journey for the whole family
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EASE }}
            className="mt-3 max-w-3xl text-6xl leading-[0.98] sm:text-8xl">
            Every iftar is a journey.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.9, y: 0 }} transition={{ delay: 0.3, duration: 1.2, ease: EASE }}
            className="mt-6 max-w-lg text-lg leading-relaxed">
            Each night of Ramadan, step into a city from Islamic history. Walk its streets at sunset, then bring its dish to your own table.
          </motion.p>
          {first && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }} className="mt-9">
              <Link href={`/journey/${first.id}`} data-testid="link-hero-begin"
                className="inline-flex items-center gap-3 bg-[#f7efe0] px-6 py-3.5 text-sm font-medium text-[#1d1715] transition-colors hover:bg-white">
                Begin in {first.title.split(",")[0]} <Glyph name="arrow" size={18} />
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Open tonight */}
        {playable.map((j) => {
          const statuses = j.chapters.map((c) => chapterStatus(c, p));
          const started = statuses.some((s) => s === "ink" || s === "gold");
          return (
            <section key={j.id} className="grid items-center gap-14 py-24 md:grid-cols-[5fr_6fr]">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.1, ease: EASE }}>
                <ArchImage crop={CROPS.baghdad} aspect={1.28} alt={j.title} className="mx-auto aspect-[100/128] w-full max-w-[420px]" />
              </motion.div>
              <div>
                <p className="eyebrow">Open tonight · {j.era}</p>
                <h2 className="mt-2 text-6xl leading-none sm:text-7xl">{j.title}</h2>
                <p className="mt-3 font-serif text-2xl italic text-[hsl(var(--date))]">{j.subtitle}</p>
                {j.guide && (
                  <p className="mt-6 max-w-md leading-relaxed text-[hsl(var(--date)/0.9)]">
                    Your guide is <span className="font-serif text-lg italic text-[hsl(var(--terracotta))]">{j.guide.name}</span>, {j.guide.description.charAt(0).toLowerCase() + j.guide.description.slice(1)}
                  </p>
                )}
                <div className="mt-8 flex items-center gap-2">
                  {j.chapters.map((c, i) => (
                    <Link key={c.id} href={statuses[i] === "locked" ? `/journey/${j.id}` : `/journey/${j.id}/chapter/${c.id}`} title={c.title} className="transition-transform hover:-translate-y-1">
                      <StampBadge size={70} label={c.title} sub={`NIGHT ${c.number}`}
                        variant={statuses[i] === "gold" ? "gold" : statuses[i] === "ink" ? "ink" : "empty"} />
                    </Link>
                  ))}
                  <span className="ml-3 font-serif text-sm italic text-[hsl(var(--date)/0.75)]">{j.chapters.length} nights · {j.fullMenu.dishIds.length} dishes</span>
                </div>
                <Link href={`/journey/${j.id}`} data-testid={`tile-journey-${j.id}`} className="btn-ink mt-10">
                  {started ? "Continue the journey" : "Begin the journey"} <Glyph name="arrow" size={18} />
                </Link>
              </div>
            </section>
          );
        })}

        <Divider className="mx-auto max-w-md" />

        {/* Later nights */}
        <section className="py-24">
          <div className="text-center">
            <p className="eyebrow">Further along the road</p>
            <h2 className="mt-1 text-5xl">On later nights</h2>
          </div>
          <div className="mt-16 grid gap-16 sm:grid-cols-3 sm:gap-10">
            {locked.map((j, i) => (
              <motion.div key={j.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.12, duration: 1, ease: EASE }}>
                <LockedTile journey={j} />
              </motion.div>
            ))}
          </div>
        </section>

        <Divider className="mx-auto max-w-md" />

        <SafrStories />
      </div>

      {/* Fund an iftar */}
      {first?.giving && (
        <section data-testid="banner-giving-home" className="bg-[hsl(var(--lapis))] px-4 py-20 text-[#f3ecdf] sm:px-6">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-serif text-lg italic opacity-80">Every journey ends at someone's table</p>
              <h2 className="mt-2 max-w-2xl text-4xl leading-tight sm:text-6xl">Fund an iftar for a family fasting tonight.</h2>
              <p className="mt-5 max-w-xl text-lg opacity-85">
                Nur's Baghdad shared one pot of harisa with the whole street. Families in {first.region} are breaking their fast tonight too. Sponsor a meal through LaunchGood.
              </p>
            </div>
            <GiveLink query={first.giving.query} label="Sponsor an iftar" testId="link-giving-home" />
          </div>
        </section>
      )}

      {/* Your Safarnama */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid items-center gap-16 md:grid-cols-[6fr_5fr]">
          <SafarnamaBook />
          <div>
            <p className="eyebrow">Passport · cookbook · travel account</p>
            <h2 className="mt-2 text-5xl sm:text-6xl">Your Safarnama</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-[hsl(var(--date))]">
              Every night on the road leaves something behind: a stamp, a souvenir, a page of history, and the dishes your family cooked. By Eid, it's a family cookbook of your own.
            </p>
            <Link href="/safarnama" data-testid="link-safarnama-cta" className="btn-ink mt-8">
              Open your Safarnama <Glyph name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
