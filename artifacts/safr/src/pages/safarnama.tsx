import { useState } from "react";
import { Link } from "wouter";
import { BookMarked, Feather, HandHeart, ImagePlus, Lock, Stamp, Utensils, Compass } from "lucide-react";
import { journeys, getDishById, type Dish } from "@content/journeys";
import { StampBadge, SouvenirIcon } from "@/components/StampBadge";
import { CodexCard, CodexLockedSlot } from "@/components/CodexPanel";
import { useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";
import { cn } from "@/lib/utils";

type Tab = "stamps" | "recipes" | "codex" | "souvenirs";

const TABS: { id: Tab; label: string; icon: typeof Stamp }[] = [
  { id: "stamps", label: "Stamps", icon: Stamp },
  { id: "recipes", label: "Recipes", icon: Utensils },
  { id: "codex", label: "Codex", icon: BookMarked },
  { id: "souvenirs", label: "Souvenirs", icon: Compass },
];

export default function Safarnama() {
  const [tab, setTab] = useState<Tab>("stamps");
  const p = useProgress();
  const playableJourneys = journeys.filter((j) => j.status === "playable");
  const chapters = playableJourneys.flatMap((j) =>
    j.chapters.map((c) => ({ j, c, st: chapterStatus(c, p), cp: p.chapters[c.id] })),
  );
  const stampedCount = chapters.filter((x) => x.cp?.stamped).length;

  const baghdad = playableJourneys.find((j) => j.id === "baghdad-950");
  const baghdadFinalChapter = baghdad?.chapters.find((c) => c.closingGift);
  const hasNursLetter = !!(baghdadFinalChapter && p.chapters[baghdadFinalChapter.id]?.stamped);
  const baghdadDishes = (baghdad?.fullMenu.dishIds ?? [])
    .map((id) => getDishById(id))
    .filter((d): d is Dish => !!d);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[hsl(var(--date))]">Passport · cookbook</p>
      <h1 className="mt-2 text-5xl font-semibold sm:text-6xl">Safarnama</h1>
      <p className="mt-2 font-display text-lg italic text-[hsl(var(--date))]">
        {stampedCount === 0
          ? "Blank pages, waiting for your first night on the road."
          : `${stampedCount} of ${chapters.length} nights pressed into these pages.`}
      </p>

      {hasNursLetter && baghdadFinalChapter?.closingGift && (
        <section
          data-testid="card-nurs-letter"
          className="relative mt-8 overflow-hidden rounded-3xl border border-[hsl(var(--saffron)/0.55)] bg-[hsl(42_66%_96%)] p-6 shadow-md sm:p-9"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 31px, hsl(22 30% 60% / 0.12) 32px)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[hsl(var(--lapis))]">
              <Feather className="h-3.5 w-3.5" /> First page · Baghdad, 950
            </p>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date)/0.7)]">
              Baghdad paper · smudged ink
            </span>
          </div>
          <h2 className="mt-3 font-display text-3xl italic font-semibold text-[hsl(var(--ink))] sm:text-4xl">
            {baghdadFinalChapter.closingGift.title}
          </h2>
          <p className="mt-3 max-w-2xl font-display text-lg italic leading-relaxed text-[hsl(var(--date))]">
            {baghdadFinalChapter.closingGift.description}
          </p>
          <p className="mt-4 max-w-2xl font-display text-base italic leading-relaxed text-[hsl(var(--ink)/0.88)]">
            "I wrote it all down—the julab, Umm Salim's sikbaj, the harisa, and the almond sweets—so you don't forget us. Wherever you go next, write it down too."
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {baghdadDishes.map((d) => (
              <span
                key={d.id}
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--lapis)/0.25)] bg-[hsl(42_62%_98%)] px-3.5 py-1 text-xs font-medium text-[hsl(var(--ink))]"
              >
                <span>{d.name}</span>
                {d.nameArabic && <span className="font-arabic text-sm text-[hsl(var(--lapis))]">{d.nameArabic}</span>}
              </span>
            ))}
          </div>
          <p className="mt-5 font-display text-right text-lg italic text-[hsl(var(--lapis))]">— Nur, al-Karkh</p>
        </section>
      )}

      <div
        role="tablist"
        aria-label="Safarnama sections"
        className="mt-8 flex flex-wrap gap-2 border-b border-[hsl(var(--border))] pb-4"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              data-testid={`tab-safarnama-${id}`}
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[hsl(var(--lapis))] text-[hsl(var(--primary-foreground))] shadow-sm"
                  : "border border-[hsl(var(--border))] bg-[hsl(42_62%_97%)] text-[hsl(var(--date))] hover:bg-[hsl(var(--accent))]",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {tab === "stamps" && (
        <div className="mt-6 space-y-6">
          <section className="rounded-3xl paper-card p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">Stamps</h2>
            <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
              {chapters.map(({ c, st }) => (
                <div key={c.id} className="flex flex-col items-center text-center" data-testid={`stamp-${c.id}`}>
                  <StampBadge
                    size={128}
                    label={c.title}
                    sub={`NIGHT ${c.number}`}
                    variant={st === "gold" ? "gold" : st === "ink" ? "ink" : "empty"}
                  />
                  <p className="mt-2 text-sm font-medium">{c.title}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {st === "gold" ? "Gold" : st === "ink" ? "Ink" : "Unstamped"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl paper-card p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">Giving marks</h2>
            {p.giving.length === 0 ? (
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-dashed border-[hsl(var(--border))] p-5 text-sm text-muted-foreground">
                <HandHeart className="h-8 w-8 shrink-0 text-[hsl(var(--saffron))]" strokeWidth={1.3} />
                Finish a journey to sponsor someone else's iftar. Your mark will be pressed here.
              </div>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-4">
                {p.giving.map((g, i) => (
                  <li key={i} data-testid={`giving-mark-${i}`} className="flex flex-col items-center text-center">
                    <StampBadge variant="gold" size={104} label="Iftar given" sub="SADAQAH" />
                    <p className="mt-1 max-w-[140px] text-xs">{g.label}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{new Date(g.at).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "recipes" && (
        <section className="mt-6 rounded-3xl paper-card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Recipes &amp; cooked dishes</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {chapters.flatMap(({ j, c, cp }) =>
              c.dishIds.map((dishId) => {
                const d = getDishById(dishId);
                if (!d) return null;
                return cp?.stamped ? (
                  <li key={`${c.id}-${d.id}`}>
                    <Link
                      href={`/journey/${j.id}/chapter/${c.id}`}
                      data-testid={`link-recipe-${d.id}`}
                      className="flex items-center gap-3 rounded-xl border border-[hsl(var(--border))] p-3 transition-colors hover:bg-[hsl(var(--accent)/0.4)]"
                    >
                      {cp.photo ? (
                        <img src={cp.photo} alt={d.name} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-[hsl(var(--gold))] text-[hsl(var(--gold))]">
                          <ImagePlus className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{d.name}</p>
                        {d.nameArabic && <p className="font-arabic text-[hsl(var(--lapis))]">{d.nameArabic}</p>}
                        <p className="mt-0.5 text-xs text-muted-foreground">Serves {d.serves} · {d.time}</p>
                      </div>
                    </Link>
                  </li>
                ) : (
                  <li
                    key={`${c.id}-${d.id}`}
                    className="flex items-center gap-3 rounded-xl border border-dashed border-[hsl(var(--border))] p-3 text-muted-foreground"
                  >
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-[hsl(var(--muted)/0.6)]" />
                    <p className="text-sm italic">A recipe page awaits night {c.number}</p>
                  </li>
                );
              }),
            )}
          </ul>
        </section>
      )}

      {tab === "codex" && (
        <div className="mt-6 space-y-6" data-testid="section-safarnama-codex">
          {playableJourneys.map((j) => {
            const allEntries = j.chapters.flatMap((c) => {
              const cp = p.chapters[c.id];
              const isStamped = !!cp?.stamped;
              return c.codex.map((entry) => {
                const isUnlocked =
                  isStamped && (entry.unlock === "all" || entry.unlock === cp?.choiceId);
                const isPathLocked = entry.unlock !== "all" && !isUnlocked;
                return { c, entry, isUnlocked, isPathLocked };
              });
            });
            const unlockedTotal = allEntries.filter((x) => x.isUnlocked).length;

            return (
              <section key={j.id} className="rounded-3xl paper-card p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">{j.era}</p>
                    <h2 className="mt-1 text-2xl font-semibold">{j.title}</h2>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {unlockedTotal} of {allEntries.length} collected
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {allEntries.map(({ c, entry, isUnlocked, isPathLocked }) =>
                    isUnlocked ? (
                      <CodexCard key={entry.id} entry={entry} />
                    ) : (
                      <CodexLockedSlot
                        key={entry.id}
                        testId={`codex-locked-${entry.id}`}
                        reason={
                          isPathLocked
                            ? "Found on another path"
                            : `Unlocks in Chapter ${c.number}: ${c.title}`
                        }
                      />
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === "souvenirs" && (
        <section className="mt-6 rounded-3xl paper-card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Souvenirs</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {chapters.map(({ c, cp }) => {
              const o = cp?.stamped ? c.choice.options.find((x) => x.id === cp.choiceId) : undefined;
              return (
                <li
                  key={c.id}
                  data-testid={`souvenir-${c.id}`}
                  className={`flex items-center gap-3 rounded-xl p-3 ${o ? "bg-[hsl(var(--accent)/0.6)]" : "border border-dashed border-[hsl(var(--border))]"}`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${o ? "bg-[hsl(var(--saffron))] text-[hsl(var(--ink))]" : "border border-dashed border-[hsl(var(--date)/0.3)] text-[hsl(var(--date)/0.4)]"}`}
                  >
                    {o ? <SouvenirIcon icon={o.souvenir.icon} className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{o ? o.souvenir.name : "An empty pocket"}</p>
                    <p className="text-xs text-muted-foreground">
                      {o ? o.souvenir.description : `Earned in "${c.title}"`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
