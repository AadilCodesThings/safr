import { useState } from "react";
import { Link } from "wouter";
import { journeys, getDishById, type Dish } from "@content/journeys";
import { StampBadge, SouvenirIcon } from "@/components/StampBadge";
import { CodexCard, CodexLockedSlot } from "@/components/CodexPanel";
import { Corner, Divider, Glyph } from "@/components/ornament";
import { codexUnlocked, pathsWalked, updateChapter, useProgress } from "@/lib/progress";
import { shareIftar } from "@/lib/share";
import { useToast } from "@/hooks/use-toast";
import { currentSeason, hijriToday, SEASON_HINTS, SEASON_NAMES } from "@/lib/seasons";
import { chapterStatus } from "@/lib/unlock";
import { cn } from "@/lib/utils";

type Tab = "wall" | "stamps" | "letters" | "recipes" | "codex" | "souvenirs";
const TABS: { id: Tab; label: string }[] = [
  { id: "wall", label: "Iftar Wall" },
  { id: "stamps", label: "Stamps" },
  { id: "letters", label: "Letters" },
  { id: "recipes", label: "Recipes" },
  { id: "codex", label: "Codex" },
  { id: "souvenirs", label: "Souvenirs" },
];

export default function Safarnama() {
  const [tab, setTab] = useState<Tab>(() => {
    try {
      const t = new URLSearchParams(window.location.search).get("tab");
      return TABS.some((x) => x.id === t) ? (t as Tab) : "wall";
    } catch {
      return "wall";
    }
  });
  const [sharingId, setSharingId] = useState<string | null>(null);
  const { toast } = useToast();
  const p = useProgress();
  const playableJourneys = journeys.filter((j) => j.status === "playable");
  const chapters = playableJourneys.flatMap((j) => j.chapters.map((c) => ({ j, c, st: chapterStatus(c, p), cp: p.chapters[c.id] })));
  const stampedCount = chapters.filter((x) => x.cp?.stamped).length;
  const season = currentSeason();
  const hYear = hijriToday()?.year ?? 1448;
  const seasonYear = (p.seals ?? []).map((x) => Number(x.id.split("-").pop())).find((n) => n > 1000) ?? hYear;
  const sealSlots = [
    ...(["ramadan", "eid-al-fitr", "dhul-hijjah"] as const).map((id) => ({
      id: `${id}-${seasonYear}`, name: SEASON_NAMES[id], sub: `${seasonYear} AH`, center: undefined as string | undefined, hint: SEASON_HINTS[id],
    })),
    { id: "storyteller", name: "Storyteller", sub: "SAFR STORIES", center: "✦", hint: "Share your family's story" },
  ];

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



      <div role="tablist" aria-label="Safarnama sections" className="mt-14 flex gap-7 overflow-x-auto overflow-y-hidden whitespace-nowrap border-b border-[hsl(var(--gold)/0.4)] px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center">
        {TABS.map(({ id, label }) => (
          <button key={id} role="tab" aria-selected={tab === id} data-testid={`tab-safarnama-${id}`} onClick={() => setTab(id)}
            className={cn("cursor-pointer border-b-2 px-1 pb-3 font-serif text-lg transition-colors",
              tab === id ? "border-[hsl(var(--ink))] text-[hsl(var(--ink))]" : "border-transparent text-[hsl(var(--date)/0.65)] hover:text-[hsl(var(--ink))]")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "wall" && (() => {
        const posts = chapters.filter(({ cp }) => cp?.photo);
        if (posts.length === 0)
          return (
            <div className="mx-auto mt-14 max-w-md text-center" data-testid="wall-empty">
              <div className="mx-auto grid w-56 grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((i) => <div key={i} className="arch aspect-[100/130] border border-dashed border-[hsl(var(--date)/0.25)]" />)}
              </div>
              <p className="mt-8 font-serif text-2xl">Your iftar wall is waiting.</p>
              <p className="mt-2 text-[hsl(var(--date)/0.8)]">Cook a dish from the journey and add a photo at Tonight's Table. It'll hang here, ready to share with family.</p>
              <Link href="/journey/baghdad-950" className="ink-link mt-6 inline-block font-serif text-lg">Choose tonight's dish</Link>
            </div>
          );
        return (
          <section className="mt-12" data-testid="section-iftar-wall">
            <p className="text-center text-[hsl(var(--date)/0.8)]">Every iftar your family cooked on the road.</p>
            <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3">
              {posts.map(({ j, c, cp }) => {
                const ds = c.dishIds.map((id) => getDishById(id)).filter((d): d is Dish => !!d);
                const name = ds.map((d) => d.name).join(" & ");
                return (
                  <li key={c.id} data-testid={`wall-post-${c.id}`} className="group">
                    <div className="relative">
                      <img src={cp!.photo} alt={name} className="arch aspect-[100/125] w-full object-cover" />
                      <div className="arch pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(20,14,10,0.75),transparent_45%)]" />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#f3ecdf]">
                        <p className="text-xs italic opacity-85">Night {c.number} · {j.title}</p>
                        <p className="font-serif text-xl leading-tight">{name}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-xs text-[hsl(var(--date)/0.65)]">{cp!.stampedAt ? new Date(cp!.stampedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : ""}{cp!.sharedAt ? " · shared" : ""}</span>
                      <button data-testid={`button-share-${c.id}`} disabled={sharingId === c.id}
                        onClick={async () => {
                          setSharingId(c.id);
                          try {
                            const how = await shareIftar({ photo: cp!.photo!, dish: name, dishArabic: ds[0]?.nameArabic, night: c.number, journey: j.title });
                            if (how !== "cancelled") updateChapter(c.id, { sharedAt: new Date().toISOString() });
                            if (how === "downloaded") toast({ title: "Card saved", description: "Post it to your story, or send it to family." });
                          } catch {
                            toast({ title: "Couldn't make the card", variant: "destructive" });
                          } finally {
                            setSharingId(null);
                          }
                        }}
                        className="ink-link text-[hsl(var(--lapis))]">
                        {sharingId === c.id ? "Making card…" : "Share"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })()}

      {tab === "stamps" && (
        <div className="mt-14 space-y-20">
          <section className="grid grid-cols-2 gap-y-12 sm:grid-cols-3">
            {chapters.map(({ j, c, st }) => (
              <Link key={c.id} href={st === "locked" ? `/journey/${j.id}` : `/journey/${j.id}/chapter/${c.id}`} className="group flex flex-col items-center text-center" data-testid={`stamp-${c.id}`}>
                <span className="transition-transform duration-300 group-hover:-translate-y-1"><StampBadge size={140} label={c.title} sub={`NIGHT ${c.number}`} variant={st === "gold" ? "gold" : st === "ink" ? "ink" : "empty"} /></span>
                <p className="mt-4 font-serif text-lg group-hover:text-[hsl(var(--terracotta))]">{c.title}</p>
                <p className="text-sm italic text-[hsl(var(--date)/0.7)]">{st === "gold" ? "Gilded · revisit" : st === "ink" ? "Pressed in ink · revisit" : st === "available" ? "Open tonight · begin" : "Not yet"}</p>
              </Link>
            ))}
          </section>
          <section className="text-center" data-testid="section-seals">
            <Divider className="mx-auto max-w-xs" />
            <h2 className="mt-10 text-3xl">Seals of the year</h2>
            <p className="mx-auto mt-2 max-w-md text-[hsl(var(--date)/0.8)]">Travel during the seasons to press their seals. {season ? `It's ${season.name} now.` : ""}</p>
            <ul className="mt-10 grid grid-cols-2 gap-y-10 sm:grid-cols-4">
              {sealSlots.map((slot) => {
                const got = (p.seals ?? []).find((x) => x.id === slot.id);
                return (
                  <li key={slot.id} data-testid={`seal-${slot.id}`} className="flex flex-col items-center text-center">
                    <StampBadge size={112} variant={got ? "gold" : "empty"} label={slot.name} sub={slot.sub} center={slot.center} animate={false} />
                    <p className={cn("mt-3 font-serif text-lg", !got && "text-[hsl(var(--date)/0.55)]")}>{slot.name}</p>
                    <p className="max-w-[11rem] text-xs text-[hsl(var(--date)/0.7)]">{got ? `Pressed ${new Date(got.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : slot.hint}</p>
                    {!got && slot.id === "storyteller" && <Link href="/stories/share" className="ink-link mt-1 text-xs">Share your story</Link>}
                  </li>
                );
              })}
            </ul>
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

      {tab === "letters" && (
        <div className="mx-auto mt-12 max-w-2xl space-y-14" data-testid="section-letters">
          <p className="text-center text-[hsl(var(--date)/0.8)]">Letters from the people you meet on the road, and the page your family writes.</p>

          {hasLetter && finalCh?.closingGift ? (
        <section data-testid="card-nurs-letter" className="folio mx-auto max-w-2xl px-9 py-12 sm:px-14"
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
          ) : (
            <div className="flex items-center gap-4 border-t border-dashed border-[hsl(var(--date)/0.3)] px-2 py-6 text-[hsl(var(--date)/0.65)]" data-testid="letter-locked-nur">
              <Glyph name="lock" size={18} />
              <p className="font-serif text-lg italic">A letter waits at the end of {baghdad?.title ?? "the journey"}. Finish night III to receive it.</p>
            </div>
          )}

          {p.story ? (
        <section data-testid="card-my-story" className="folio mx-auto max-w-2xl px-9 py-12 sm:px-14">
          <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
          <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
          <div className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow">Your family's page · Safr Stories</p>
              <h2 className="mt-2 font-serif text-4xl">{p.story!.name}</h2>
              <p className="mt-1 text-sm text-[hsl(var(--date)/0.85)]">{p.story!.from} → {p.story!.now}</p>
              <p className="mt-5 font-serif text-xl italic leading-relaxed">"{p.story!.backHome.length > 180 ? p.story!.backHome.slice(0, 180).trimEnd() + "…" : p.story!.backHome}"</p>
              <p className="mt-4 text-sm text-[hsl(var(--terracotta))]">{p.story!.dish}</p>
              <p className="mt-4 text-xs text-[hsl(var(--date)/0.65)]">Sent {new Date(p.story!.at).toLocaleDateString(undefined, { month: "long", day: "numeric" })} · we'll check with you before it's published</p>
            </div>
            {p.story!.photo && <img src={p.story!.photo} alt="" className="arch mx-auto h-40 w-32 object-cover" />}
          </div>
        </section>
          ) : (
            <div className="folio px-9 py-10 text-center" data-testid="letter-invite-story">
              <p className="eyebrow">Your family's page</p>
              <p className="mt-2 font-serif text-2xl">This page is yours to write.</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[hsl(var(--date)/0.8)]">Share where your family came from and the dish that came with you. It becomes a page here, and earns the Storyteller seal.</p>
              <Link href="/stories/share" className="btn-ink mt-6">Write your family's page <Glyph name="arrow" size={16} /></Link>
            </div>
          )}

          <div className="flex items-center gap-4 border-t border-dashed border-[hsl(var(--date)/0.3)] px-2 py-6 text-[hsl(var(--date)/0.55)]">
            <Glyph name="lock" size={18} />
            <p className="font-serif text-lg italic">More letters arrive with Córdoba and the Ramadan Route.</p>
          </div>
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
                const isUnlocked = codexUnlocked(entry, cp);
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
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3">
          {chapters.flatMap(({ c, cp }) =>
            c.choice.options.map((opt) => {
              const o = cp?.stamped && pathsWalked(cp).includes(opt.id) ? opt : undefined;
              return (
                <li key={opt.id} data-testid={`souvenir-${opt.id}`} className="flex flex-col items-center text-center">
                  <span className={cn("flex h-20 w-20 rotate-45 items-center justify-center border", o ? "border-[hsl(var(--gold))] bg-[hsl(var(--vellum)/0.6)] text-[hsl(var(--terracotta))]" : "border-dashed border-[hsl(var(--date)/0.3)] text-[hsl(var(--date)/0.35)]")}>
                    <span className="-rotate-45">{o ? <SouvenirIcon icon={o.souvenir.icon} /> : <Glyph name="lock" size={18} />}</span>
                  </span>
                  <p className={cn("mt-8 font-serif text-xl", !o && "text-[hsl(var(--date)/0.5)]")}>{o ? o.souvenir.name : "An empty pocket"}</p>
                  <p className="mt-1 max-w-[15rem] text-sm text-[hsl(var(--date)/0.75)]">{o ? o.souvenir.description : `Behind a doorway in "${c.title}"`}</p>
                </li>
              );
            }),
          )}
        </ul>
      )}
    </div>
  );
}
