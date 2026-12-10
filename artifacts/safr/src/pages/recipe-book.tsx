import { useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { journeys } from "@content/journeys";
import { getStoryById } from "@content/stories";
import { ArchImage, Divider, Glyph, Star8 } from "@/components/ornament";
import { StoryArt, SampleTag } from "@/components/StoryArt";
import { updateProgress, useProgress } from "@/lib/progress";
import { buildRecipeBook, COURSES, shoppingList, type BookRecipe, type Course } from "@/lib/recipes";
import { CROPS, type Crop } from "@/lib/scenes";
import { cn } from "@/lib/utils";

const ART: Record<string, { crop: Crop; grade?: string }> = {
  "dates-julab": { crop: CROPS.domes },
  sikbaj: { crop: CROPS.arcade, grade: "dusk-grade" },
  harees: { crop: CROPS.river, grade: "night-grade" },
  lauzinaj: { crop: CROPS.baghdad, grade: "night-grade" },
};
const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + " near me")}`;
const deliveryUrl = (q: string) => `https://www.instacart.com/store/s?k=${encodeURIComponent(q)}`;
const EASE = [0.22, 1, 0.36, 1] as const;

function RecipeTile({ r, inMenu, onToggle }: { r: BookRecipe; inMenu: boolean; onToggle: () => void }) {
  const art = ART[r.key];
  const story = r.source === "story" ? getStoryById(r.key.replace("story:", "")) : undefined;
  return (
    <article data-testid={`recipe-${r.key}`} className={cn("group flex gap-5", !r.unlocked && "opacity-90")}>
      <div className="relative aspect-[100/130] w-24 shrink-0 sm:w-28">
        {art ? (
          <ArchImage crop={art.crop} aspect={1.3} className="absolute inset-0" imgClassName={cn(art.grade, !r.unlocked && "grayscale opacity-60")} />
        ) : story ? (
          <div className="arch absolute inset-0 overflow-hidden"><StoryArt story={story} /></div>
        ) : null}
        {!r.unlocked && (
          <span className="absolute inset-0 flex items-end justify-center pb-3 text-[#f3ecdf]"><Glyph name="lock" size={18} /></span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs italic text-[hsl(var(--date)/0.75)]">{r.origin}</p>
        <div className="mt-1 flex items-baseline gap-3">
          {r.unlocked ? (
            <Link href={r.href} className="font-serif text-2xl leading-tight hover:text-[hsl(var(--terracotta))]">{r.name}</Link>
          ) : (
            <span className="font-serif text-2xl leading-tight text-[hsl(var(--ink)/0.75)]">{r.name}</span>
          )}
          {r.nameArabic && <span dir="rtl" className="font-arabic text-lg text-[hsl(var(--terracotta))]">{r.nameArabic}</span>}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[hsl(var(--date)/0.9)]">{r.description}</p>
        {r.sample && <SampleTag className="mt-2 text-[hsl(var(--date)/0.6)]" />}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {r.unlocked ? (
            <>
              <button data-testid={`button-menu-${r.key}`} onClick={onToggle}
                className={cn("inline-flex items-center gap-1.5 border px-3 py-1.5 transition-colors",
                  inMenu ? "border-[hsl(var(--ink))] bg-[hsl(var(--ink))] text-[hsl(var(--ivory))]" : "border-[hsl(var(--ink)/0.4)] hover:border-[hsl(var(--ink))]")}>
                <Star8 size={11} filled={inMenu} /> {inMenu ? "On tonight's menu" : "Add to tonight's menu"}
              </button>
              <Link href={r.href} className="ink-link text-[hsl(var(--lapis))]">{r.source === "story" ? "Read the story" : "Open recipe"}</Link>
            </>
          ) : (
            <>
              <span className="text-xs text-[hsl(var(--date)/0.75)]">{r.unlockHint}</span>
              {r.unlockHref && <Link href={r.unlockHref} className="ink-link text-[hsl(var(--lapis))]">Travel there</Link>}
            </>
          )}
        </div>
        {r.unlocked && r.meta && <p className="mt-2 text-xs text-[hsl(var(--date)/0.65)]">{r.meta}{r.kidFriendly ? " · little hands can help" : ""}</p>}
      </div>
    </article>
  );
}

export default function RecipeBookPage() {
  const p = useProgress();
  const book = useMemo(() => buildRecipeBook(p), [p]);
  const [course, setCourse] = useState<Course | "All">("All");
  const [showList, setShowList] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const menu = (p.menu ?? []).filter((k) => book.some((r) => r.key === k && r.unlocked));
  const chosen = book.filter((r) => menu.includes(r.key));
  const list = shoppingList(chosen);
  const unlockedCount = book.filter((r) => r.unlocked).length;
  const later = journeys.filter((j) => j.status === "locked");

  const toggle = (key: string) =>
    updateProgress((x) => {
      const m = x.menu ?? [];
      return { ...x, menu: m.includes(key) ? m.filter((k) => k !== key) : [...m, key] };
    });

  const visible = COURSES.filter((c) => course === "All" || c === course);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <header className="text-center">
        <p className="eyebrow">Every dish from the road</p>
        <h1 className="mt-2 text-6xl leading-none sm:text-8xl">Recipe Book</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-[hsl(var(--date))]">
          Plan tonight's iftar. Pick a few dishes and get one shopping list. {unlockedCount} of {book.length} recipes open so far.
        </p>
      </header>

      <div className="mt-12 flex gap-7 overflow-x-auto overflow-y-hidden whitespace-nowrap border-b border-[hsl(var(--gold)/0.4)] px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center" role="tablist">
        {(["All", ...COURSES] as const).map((c) => (
          <button key={c} role="tab" aria-selected={course === c} data-testid={`tab-course-${c}`} onClick={() => setCourse(c)}
            className={cn("cursor-pointer border-b-2 px-1 pb-3 font-serif text-lg transition-colors", course === c ? "border-[hsl(var(--ink))] text-[hsl(var(--ink))]" : "border-transparent text-[hsl(var(--date)/0.65)] hover:text-[hsl(var(--ink))]")}>
            {c}
          </button>
        ))}
      </div>

      <div className="mt-12 grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-16">
          {visible.map((c) => {
            const rs = book.filter((r) => r.course === c);
            if (!rs.length) return null;
            return (
              <section key={c}>
                <div className="flex items-baseline justify-between gap-4 border-b border-[hsl(var(--gold)/0.4)] pb-3">
                  <h2 className="text-3xl">{c}</h2>
                  <span className="font-serif text-sm italic text-[hsl(var(--date)/0.7)]">{rs.filter((r) => r.unlocked).length} of {rs.length} open</span>
                </div>
                <div className="mt-8 grid gap-10 md:grid-cols-2">
                  {rs.map((r, i) => (
                    <motion.div key={r.key} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: (i % 2) * 0.08, duration: 0.8, ease: EASE }}>
                      <RecipeTile r={r} inMenu={menu.includes(r.key)} onToggle={() => toggle(r.key)} />
                    </motion.div>
                  ))}
                </div>
              </section>
            );
          })}

          <section className="text-center">
            <Divider className="mx-auto max-w-xs" />
            <p className="eyebrow mt-10">More pages to come</p>
            <ul className="mx-auto mt-4 max-w-lg space-y-2">
              {later.map((j) => (
                <li key={j.id} className="font-serif text-lg"><span className="text-[hsl(var(--ink))]">{j.title}</span> <span className="italic text-[hsl(var(--date)/0.7)]">· {j.teaser ?? j.subtitle}</span></li>
              ))}
            </ul>
          </section>
        </div>

        {/* Tonight's menu */}
        <aside ref={menuRef} className="folio px-7 py-9 lg:sticky lg:top-24" data-testid="panel-menu">
          <p className="eyebrow">Planning iftar</p>
          <h2 className="mt-1 text-3xl">Tonight's menu</h2>
          {chosen.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-[hsl(var(--date)/0.8)]">
              Add dishes from the book and they'll gather here, with one shopping list for all of them.
              {unlockedCount === 0 && " Travel your first night to open your first recipe."}
            </p>
          ) : (
            <>
              <ol className="mt-5 space-y-3">
                {chosen.map((r) => (
                  <li key={r.key} className="flex items-baseline justify-between gap-3 border-b border-dotted border-[hsl(var(--date)/0.3)] pb-2">
                    <span><span className="block text-[11px] text-[hsl(var(--terracotta))]">{r.course}</span><span className="font-serif text-lg">{r.name}</span></span>
                    <button onClick={() => toggle(r.key)} className="text-xs text-[hsl(var(--date)/0.7)] hover:text-[hsl(var(--terracotta))]" aria-label={`Remove ${r.name}`}>Remove</button>
                  </li>
                ))}
              </ol>
              <button onClick={() => setShowList((s) => !s)} className="mt-6 flex w-full items-center justify-between text-left" data-testid="button-shopping-list">
                <span className="font-serif text-xl">Shopping list <span className="text-sm italic text-[hsl(var(--date)/0.7)]">({list.length})</span></span>
                <Glyph name="basket" size={18} className="text-[hsl(var(--gold))]" />
              </button>
              {showList && (
                <ul className="mt-3 max-h-[46vh] space-y-2.5 overflow-y-auto pr-1 text-sm" data-testid="list-shopping">
                  {list.map((i) => (
                    <li key={i.item}>
                      <p>{i.item}</p>
                      <p className="text-[11px] text-[hsl(var(--date)/0.65)]">{i.uses.join(" · ")}</p>
                      {(i.searchTerm || i.item) && (
                        <span className="mt-0.5 flex gap-3 text-[11px] text-[hsl(var(--lapis))]">
                          <a href={mapsUrl(i.searchTerm || i.item)} target="_blank" rel="noreferrer" className="hover:text-[hsl(var(--terracotta))]">Nearby</a>
                          <a href={deliveryUrl(i.searchTerm || i.item)} target="_blank" rel="noreferrer" className="hover:text-[hsl(var(--terracotta))]">Deliver</a>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 flex items-center justify-between text-sm">
                <button onClick={() => window.print()} className="ink-link">Print the menu</button>
                <button onClick={() => updateProgress((x) => ({ ...x, menu: [] }))} className="text-[hsl(var(--date)/0.7)] hover:text-[hsl(var(--terracotta))]">Clear</button>
              </div>
            </>
          )}
        </aside>
      </div>

      {chosen.length > 0 && (
        <button onClick={() => menuRef.current?.scrollIntoView({ behavior: "smooth" })} data-testid="button-menu-jump"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 bg-[hsl(var(--ink))] px-4 py-3 text-sm text-[hsl(var(--ivory))] shadow-lg lg:hidden">
          <Star8 size={12} filled /> Tonight's menu ({chosen.length})
        </button>
      )}
    </div>
  );
}
