import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { getDishById, getJourneyById, type Dish } from "@content/journeys";
import { StampBadge } from "@/components/StampBadge";
import { Skyline, Stars } from "@/components/Skyline";
import { ArchImage, Glyph, Star8 } from "@/components/ornament";
import { useProgress } from "@/lib/progress";
import { chapterStatus, journeyComplete, nightsAvailable } from "@/lib/unlock";
import { CHAPTER_TINT, CROPS, type Crop } from "@/lib/scenes";
import { cn } from "@/lib/utils";
import { GiveLink } from "@/components/GiveLink";
import NotFound from "./not-found";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const EASE = [0.22, 1, 0.36, 1] as const;
const STOP_ART: Record<string, { crop: Crop; grade?: string }> = {
  "baghdad-1": { crop: CROPS.domes },
  "baghdad-2": { crop: CROPS.arcade, grade: "dusk-grade" },
  "baghdad-3": { crop: CROPS.river, grade: "night-grade" },
};
const STATUS = { available: "Open tonight", ink: "Pressed in ink", gold: "Gilded", locked: "" } as const;

export default function JourneyPage() {
  const { journeyId } = useParams<{ journeyId: string }>();
  const journey = getJourneyById(journeyId);
  const p = useProgress();
  if (!journey || journey.status !== "playable") return <NotFound />;
  const done = journeyComplete(journey, p);
  const night = nightsAvailable(p, journey.id);
  const a = CHAPTER_TINT[journey.chapters[0]?.id];
  const z = CHAPTER_TINT[journey.chapters[journey.chapters.length - 1]?.id];

  return (
    <div>
      {/* Header: the evening, from afternoon to night, left to right */}
      <section className="relative h-[46svh] min-h-[340px] overflow-hidden"
        style={{ background: a && z ? `linear-gradient(100deg, ${a.bottom} 0%, ${a.top} 30%, #6c4c7b 58%, ${z.top} 100%)` : undefined }}>
        <div className="absolute inset-y-0 right-0 w-1/2"><Stars opacity={0.8} count={36} /></div>
        <Skyline className="absolute inset-x-0 bottom-0 h-[40%] w-full" foreground="river" far="#3a2a3c" mid="#24192a" near="#150f1c" lamps={0.85} seed={11} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/15" />
        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-4 text-[#f7efe0] sm:px-6">
          <Link href="/" data-testid="link-back-home" className="inline-flex w-fit items-center gap-2 text-sm opacity-90 hover:opacity-100">
            <Glyph name="back" size={16} /> All journeys
          </Link>
          <h1 className="mt-5 text-6xl leading-none [text-shadow:0_2px_20px_rgba(12,8,16,0.55)] sm:text-8xl">{journey.title}</h1>
          <p className="mt-3 font-serif text-2xl italic opacity-95 [text-shadow:0_1px_12px_rgba(12,8,16,0.65)]">{journey.subtitle}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mx-auto max-w-xl pt-14 text-center font-serif text-xl leading-relaxed text-[hsl(var(--date))]">
          Three nights, from the last hour before maghrib to the blue before suhur.
          {journey.guide && <> Your guide is <span className="italic text-[hsl(var(--terracotta))]">{journey.guide.name}</span>.</>}
        </p>

        {/* The route */}
        <ol className="relative mt-16 grid gap-16 pb-10 md:grid-cols-3 md:gap-10">
          <div className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-[34%] hidden border-t border-dashed border-[hsl(var(--gold))] md:block" aria-hidden />
          {journey.chapters.map((c, i) => {
            const st = chapterStatus(c, p);
            const dishes = c.dishIds.map((id) => getDishById(id)).filter((d): d is Dish => !!d);
            const art = STOP_ART[c.id];
            const isLocked = st === "locked";
            const inner = (
              <>
                <div className="relative mx-auto aspect-[100/130] w-full max-w-[260px]">
                  {art && (
                    <ArchImage crop={art.crop} aspect={1.3} className="absolute inset-0"
                      imgClassName={cn(art.grade, isLocked && "grayscale opacity-60", "transition-transform duration-[1.2s] group-hover:scale-[1.04]")} />
                  )}
                  <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 bg-[hsl(var(--background))] p-1.5">
                    {isLocked ? (
                      <div className="flex h-[64px] w-[64px] items-center justify-center text-[hsl(var(--date)/0.5)]"><Glyph name="lock" size={22} /></div>
                    ) : (
                      <StampBadge size={64} label={c.title} sub={`NIGHT ${c.number}`} variant={st === "available" ? "empty" : st} />
                    )}
                  </div>
                </div>
                <div className="mt-14 text-center">
                  <p className="eyebrow">Night {ROMAN[c.number]}</p>
                  <h3 className="mt-1 text-3xl leading-tight">{c.title}</h3>
                  {dishes.length > 0 && <p className="mt-2 text-sm text-[hsl(var(--date)/0.85)]">{dishes.map((d) => d.name).join(" & ")}</p>}
                  <p className={cn("mt-3 font-serif text-sm italic", isLocked ? "text-[hsl(var(--date)/0.6)]" : "text-[hsl(var(--terracotta))]")}>
                    {isLocked ? `Opens ${c.number - night === 1 ? "tomorrow night" : `in ${c.number - night} nights`}` : STATUS[st]}
                  </p>
                </div>
              </>
            );
            return (
              <motion.li key={c.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ delay: i * 0.12, duration: 1, ease: EASE }} className="relative">
                {isLocked ? (
                  <div data-testid={`row-chapter-${c.id}`}>{inner}</div>
                ) : (
                  <Link href={`/journey/${journey.id}/chapter/${c.id}`} data-testid={`link-chapter-${c.id}`} className="group block">{inner}</Link>
                )}
              </motion.li>
            );
          })}
        </ol>

        {journey.giving && (
          <section data-testid="banner-giving" className="relative my-16 overflow-hidden bg-[hsl(var(--lapis))] px-8 py-12 text-[#f3ecdf] sm:px-14">
            <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="font-serif text-lg italic opacity-80">Falling for {journey.title.split(",")[0]}?</p>
                <h2 className="mt-2 max-w-xl text-4xl leading-tight sm:text-5xl">Families in {journey.region} are fasting tonight too.</h2>
                <p className="mt-4 max-w-xl opacity-85">
                  In Nur's Baghdad, one pot of harisa fed the whole street. Carry that on: sponsor an iftar for a family in {journey.region} through LaunchGood.
                </p>
              </div>
<GiveLink query={journey.giving.query} label="Sponsor an iftar" testId="link-giving-banner" />
            </div>
          </section>
        )}

        {done && (
          <section className="py-16 text-center">
            <Star8 size={22} className="mx-auto text-[hsl(var(--gold))]" filled />
            <p className="mt-5 font-serif text-3xl">The journey is complete.</p>
            <Link href={`/journey/${journey.id}/complete`} data-testid="link-journey-complete" className="btn-ink mt-7">
              {journey.fullMenu.title} <Glyph name="arrow" size={18} />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
