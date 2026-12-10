import { useState } from "react";
import { Link } from "wouter";
import { journeys, getDishById, type Dish } from "@content/journeys";
import { StampBadge, SouvenirIcon } from "@/components/StampBadge";
import { CodexCard, CodexLockedSlot } from "@/components/CodexPanel";
import { Corner, Divider, Glyph } from "@/components/ornament";
import { useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";
import { cn } from "@/lib/utils";

type Tab = "stamps" | "recipes" | "codex" | "souvenirs";
const TABS: { id: Tab; label: string }[] = [
  { id: "stamps", label: "Stamps" },
  { id: "recipes", label: "Recipes" },
  { id: "codex", label: "Codex" },
  { id: "souvenirs", label: "Souvenirs" },
];

export default function Safarnama() {
  const [tab, setTab] = useState<Tab>("stamps");
  const p = useProgress();
  const playableJourneys = journeys.filter((j) => j.status === "playable");
  const chapters = playableJourneys.flatMap((j) => j.chapters.map((c) => ({ j, c, st: chapterStatus(c, p), cp: p.chapters[c.id] })));
  const stampedCount = chapters.filter((x) => x.cp?.stamped).length;

  const baghdad = playableJourneys.find((j) => j.id === "baghdad-950");
  const finalCh = baghdad?.chapters.find((c) => c.closingGift);
  const hasLetter = !!(finalCh && p.chapters[finalCh.id]?.stamped);
  const baghdadDishes = (baghdad?.fullMenu.dishIds ?? []).map((id) => getDishById(id)).filter((d): d is Dish => !!d);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-16 sm:px-6">
      <header className="text-center">
        <p className="eyebrow">Passport · cookbook · travel account</p>
        <h1 className="mt-2 text-7xl leading-none sm:text-8xl">Safarnama</h1>
        <p className="mt-4 font-serif text-xl italic text-[hsl(var(--date))]">
          {stampedCount === 0 ? "Blank pages, waiting for your first night on the road." : `${stampedCount} of ${chapters.length} nights pressed into these pages.`}
        </p>
      </header>

      {hasLetter && finalCh?.closingGift && (
        <section data-testid="card-nurs-letter" className="folio mx-auto mt-14 max-w-2xl px-9 py-12 sm:px-14"
          style={{ backgroundImage: "repeating-linear-gradient(transparent, transparent 35px, hsl(20 30% 50% / 0.08) 36px)" }}>
          <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
          <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
          <Corner className="absolute bottom-5 left-5 text-[hsl(var(--gold))]" flip="y" />
          <Corner className="absolute bottom-5 right-5 text-[hsl(var(--gold))]" flip="xy" />
          <p className="eyebrow">The first page · Baghdad, 950</p>
          <h2 className="mt-2 font-serif text-4xl italic">{finalCh.closingGift.title}</h2>
          <p className="mt-6 font-serif text-xl italic leading-[1.75] text-[hsl(var(--ink)/0.9)]">
            "I wrote it all down. The julab, Umm Salim's sikbaj, the harisa. So you don't forget us. Wherever you go next, write it down too."
          </p>
          <ul className="mt-6 space-y-1">
            {baghdadDishes.map((d) => (
              <li key={d.id} className="flex items-baseline justify-between gap-4 border-b border-dotted border-[hsl(var(--date)/0.3)] py-1.5">
                <span className="font-serif text-lg">{d.name}</span>
                {d.nameArabic && <span className="font-arabic text-lg text-[hsl(var(--terracotta))]">{d.nameArabic}</span>}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-right font-serif text-xl italic text-[hsl(var(--lapis))]">Nur, al-Karkh</p>
        </section>
      )}

      <div role="tablist" aria-label="Safarnama sections" className="mt-14 flex justify-center gap-8 border-b border-[hsl(var(--gold)/0.4)]">
        {TABS.map(({ id, label }) => (
          <button key={id} role="tab" aria-selected={tab === id} data-testid={`tab-safarnama-${id}`} onClick={() => setTab(id)}
            className={cn("-mb-px border-b px-1 pb-3 font-serif text-lg transition-colors",
              tab === id ? "border-[hsl(var(--ink))] text-[hsl(var(--ink))]" : "border-transparent text-[hsl(var(--date)/0.65)] hover:text-[hsl(var(--ink))]")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "stamps" && (
        <div className="mt-14 space-y-20">
          <section className="grid grid-cols-2 gap-y-12 sm:grid-cols-3">
            {chapters.map(({ c, st }) => (
              <div key={c.id} className="flex flex-col items-center text-center" data-testid={`stamp-${c.id}`}>
                <StampBadge size={140} label={c.title} sub={`NIGHT ${c.number}`} variant={st === "gold" ? "gold" : st === "ink" ? "ink" : "empty"} />
                <p className="mt-4 font-serif text-lg">{c.title}</p>
                <p className="text-sm italic text-[hsl(var(--date)/0.7)]">{st === "gold" ? "Gilded" : st === "ink" ? "Pressed in ink" : "Not yet"}</p>
              </div>
            ))}
          </section>
          <section className="text-center">
            <Divider className="mx-auto max-w-xs" />
            <h2 className="mt-10 text-3xl">Giving marks</h2>
            {p.giving.length === 0 ? (
              <p className="mx-auto mt-3 max-w-md text-[hsl(var(--date)/0.8)]">Finish a journey to sponsor someone else's iftar. Your mark will be pressed here.</p>
            ) : (
              <ul className="mt-8 flex flex-wrap justify-center gap-10">
                {p.giving.map((g, i) => (
                  <li key={i} data-testid={`giving-mark-${i}`} className="flex flex-col items-center text-center">
                    <StampBadge variant="gold" size={110} label="Iftar given" sub="SADAQAH" />
                    <p className="mt-3 max-w-[160px] text-xs">{g.label}</p>
                    <p className="text-xs italic text-[hsl(var(--date)/0.6)]">{new Date(g.at).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "recipes" && (
        <ul className="mx-auto mt-12 max-w-3xl divide-y divide-[hsl(var(--border))]">
          {chapters.flatMap(({ j, c, cp }) =>
            c.dishIds.map((dishId) => {
              const d = getDishById(dishId);
              if (!d) return null;
              const open = !!cp?.stamped;
              const row = (
                <div className="flex items-center gap-5 py-5">
                  {open && cp?.photo ? (
                    <img src={cp.photo} alt={d.name} className="arch h-20 w-16 shrink-0 object-cover" />
                  ) : (
                    <div className={cn("arch flex h-20 w-16 shrink-0 items-end justify-center pb-3", open ? "bg-[hsl(var(--vellum))] text-[hsl(var(--gold))]" : "bg-[hsl(var(--muted)/0.6)] text-[hsl(var(--date)/0.4)]")}>
                      <Glyph name={open ? "camera" : "lock"} size={16} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={cn("font-serif text-2xl", !open && "text-[hsl(var(--date)/0.5)]")}>{open ? d.name : "A page not yet written"}</p>
                    <p className="text-sm text-[hsl(var(--date)/0.7)]">{open ? `Serves ${d.serves} · ${d.time}` : `Night ${c.number} of ${j.title}`}</p>
                  </div>
                  {open && d.nameArabic && <span className="font-arabic text-2xl text-[hsl(var(--terracotta))]">{d.nameArabic}</span>}
                </div>
              );
              return (
                <li key={`${c.id}-${d.id}`}>
                  {open ? <Link href={`/journey/${j.id}/chapter/${c.id}/table`} data-testid={`link-recipe-${d.id}`} className="block transition-colors hover:bg-[hsl(var(--vellum)/0.4)]">{row}</Link> : row}
                </li>
              );
            }),
          )}
        </ul>
      )}

      {tab === "codex" && (
        <div className="mt-12 space-y-16" data-testid="section-safarnama-codex">
          {playableJourneys.map((j) => {
            const all = j.chapters.flatMap((c) => {
              const cp = p.chapters[c.id];
              return c.codex.map((entry) => {
                const isUnlocked = !!cp?.stamped && (entry.unlock === "all" || entry.unlock === cp?.choiceId);
                return { c, entry, isUnlocked, isPathLocked: entry.unlock !== "all" && !isUnlocked };
              });
            });
            return (
              <section key={j.id}>
                <div className="flex items-baseline justify-between gap-4 border-b border-[hsl(var(--gold)/0.4)] pb-3">
                  <h2 className="text-3xl">{j.title}</h2>
                  <span className="font-serif italic text-[hsl(var(--date)/0.75)]">{all.filter((x) => x.isUnlocked).length} of {all.length} collected</span>
                </div>
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  {all.map(({ c, entry, isUnlocked, isPathLocked }) =>
                    isUnlocked ? <CodexCard key={entry.id} entry={entry} /> : (
                      <CodexLockedSlot key={entry.id} testId={`codex-locked-${entry.id}`}
                        reason={isPathLocked ? "Found on another path" : `Waits in night ${c.number}: ${c.title}`} />
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === "souvenirs" && (
        <ul className="mt-14 grid gap-12 sm:grid-cols-3">
          {chapters.map(({ c, cp }) => {
            const o = cp?.stamped ? c.choice.options.find((x) => x.id === cp.choiceId) : undefined;
            return (
              <li key={c.id} data-testid={`souvenir-${c.id}`} className="flex flex-col items-center text-center">
                <span className={cn("flex h-20 w-20 rotate-45 items-center justify-center border", o ? "border-[hsl(var(--gold))] bg-[hsl(var(--vellum)/0.6)] text-[hsl(var(--terracotta))]" : "border-dashed border-[hsl(var(--date)/0.3)] text-[hsl(var(--date)/0.35)]")}>
                  <span className="-rotate-45">{o ? <SouvenirIcon icon={o.souvenir.icon} /> : <Glyph name="lock" size={18} />}</span>
                </span>
                <p className={cn("mt-8 font-serif text-xl", !o && "text-[hsl(var(--date)/0.5)]")}>{o ? o.souvenir.name : "An empty pocket"}</p>
                <p className="mt-1 max-w-[15rem] text-sm text-[hsl(var(--date)/0.75)]">{o ? o.souvenir.description : `Found in "${c.title}"`}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
