import { Link } from "wouter";
import { motion } from "framer-motion";
import { publishedStories } from "@content/stories";
import { StoryArt, SampleTag } from "./StoryArt";
import { ArchOutline, Glyph } from "./ornament";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Home-page section: portrait cards of real Muslim families in Canada and the dishes they brought. */
export function SafrStories() {
  const list = publishedStories();
  return (
    <section id="safr-stories" className="scroll-mt-20 py-24" data-testid="section-safr-stories">
      <div className="text-center">
        <p className="eyebrow">Celebrating Muslim immigrants in Canada</p>
        <h2 className="mt-1 text-5xl sm:text-6xl">Safr Stories</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-[hsl(var(--date))]">
          Not every journey is a thousand years old. Families who crossed oceans to build a life here, and the dishes that came with them, and changed along the way.
        </p>
        {list.some((x) => x.sample) && (
          <p className="mx-auto mt-3 max-w-lg text-xs text-[hsl(var(--date)/0.7)]">
            The stories marked "sample" are illustrative examples of the format. Real families' stories, shared with their permission, are on their way.
          </p>
        )}
      </div>

      <div className={list.length ? "mt-16 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" : "mt-14 flex justify-center"}>
        {list.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.1, duration: 1, ease: EASE }}>
            <Link href={`/stories/${s.id}`} data-testid={`card-story-${s.id}`} className="group block">
              <div className="relative mx-auto aspect-[100/128] w-full max-w-[320px]">
                <div className="arch absolute inset-0 overflow-hidden bg-[hsl(var(--vellum))]">
                  <StoryArt story={s} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]" />
                </div>
                <ArchOutline className="pointer-events-none absolute -inset-[7px] text-[hsl(var(--gold))]" />
              </div>
              <div className="mx-auto mt-7 max-w-[320px]">
                {s.sample && <SampleTag className="mb-3 text-[hsl(var(--date)/0.7)]" />}
                <p className="font-serif text-xl italic leading-snug">"{s.pullQuote}"</p>
                <p className="mt-3 text-sm text-[hsl(var(--date)/0.85)]">
                  <span className="font-medium text-[hsl(var(--ink))]">{s.name}</span> · {s.from} → {s.now}
                </p>
                <p className="mt-1 text-sm text-[hsl(var(--terracotta))]">{s.dish.name}</p>
              </div>
            </Link>
          </motion.div>
        ))}

        {/* Invitation: always present, so the section reads as something that grows */}
        <div className="flex sm:col-span-2 lg:col-span-3" data-testid="card-story-invite">
          <div className="folio mx-auto flex w-full max-w-2xl flex-col justify-center px-8 py-12 text-center">
            <p className="eyebrow">Your family's story</p>
            <p className="mt-3 font-serif text-2xl leading-snug">Every family that crossed an ocean brought a recipe.</p>
            <p className="mt-3 text-sm text-[hsl(var(--date)/0.85)]">Tell us where you came from, what you cooked for iftar back home, and what it's become in Canada.</p>
            <Link href="/stories/share" data-testid="link-share-story" className="btn-ink mx-auto mt-6">
              Share your story <Glyph name="arrow" size={16} />
            </Link>
            <p className="mt-3 text-xs text-[hsl(var(--date)/0.7)]">Three short steps. A page in your Safarnama, and a Storyteller seal.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
