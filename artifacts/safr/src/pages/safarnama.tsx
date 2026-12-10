import { Link } from "wouter";
import { HandHeart, ImagePlus, Lock } from "lucide-react";
import { JOURNEYS, getDishById } from "@content/journeys";
import { StampBadge, SouvenirIcon } from "@/components/StampBadge";
import { useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";

export default function Safarnama() {
  const p = useProgress();
  const journeys = JOURNEYS.filter((j) => j.status === "playable");
  const chapters = journeys.flatMap((j) => j.chapters.map((c) => ({ j, c, st: chapterStatus(c, p), cp: p.chapters[c.id] })));
  const stampedCount = chapters.filter((x) => x.cp?.stamped).length;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[hsl(var(--date))]">Passport · cookbook</p>
      <h1 className="mt-2 text-5xl font-semibold sm:text-6xl">Safarnama</h1>
      <p className="mt-2 font-display text-lg italic text-[hsl(var(--date))]">
        {stampedCount === 0 ? "Blank pages, waiting for your first night on the road." : `${stampedCount} of ${chapters.length} nights pressed into these pages.`}
      </p>

      <section className="mt-10 rounded-3xl paper-card p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Stamps</h2>
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
          {chapters.map(({ c, st }) => (
            <div key={c.id} className="flex flex-col items-center text-center" data-testid={`stamp-${c.id}`}>
              <StampBadge size={128} label={c.title} sub={`NIGHT ${c.number}`} variant={st === "gold" ? "gold" : st === "ink" ? "ink" : "empty"} />
              <p className="mt-2 text-sm font-medium">{c.title}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{st === "gold" ? "Gold" : st === "ink" ? "Ink" : "Unstamped"}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl paper-card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Souvenirs</h2>
          <ul className="mt-5 space-y-3">
            {chapters.map(({ c, cp }) => {
              const o = cp?.stamped ? c.choice.options.find((x) => x.id === cp.choiceId) : undefined;
              return (
                <li key={c.id} data-testid={`souvenir-${c.id}`} className={`flex items-center gap-3 rounded-xl p-3 ${o ? "bg-[hsl(var(--accent)/0.6)]" : "border border-dashed border-[hsl(var(--border))]"}`}>
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${o ? "bg-[hsl(var(--saffron))] text-[hsl(var(--ink))]" : "border border-dashed border-[hsl(var(--date)/0.3)] text-[hsl(var(--date)/0.4)]"}`}>
                    {o ? <SouvenirIcon icon={o.souvenir.icon} className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{o ? o.souvenir.name : "An empty pocket"}</p>
                    <p className="text-xs text-muted-foreground">{o ? o.souvenir.description : `Earned in "${c.title}"`}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-3xl paper-card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Recipes & cooked dishes</h2>
          <ul className="mt-5 grid grid-cols-1 gap-3">
            {chapters.map(({ j, c, cp }) => {
              const d = getDishById(c.dishId);
              if (!d) return null;
              return cp?.stamped ? (
                <li key={c.id}>
                  <Link href={`/journey/${j.id}/chapter/${c.id}`} data-testid={`link-recipe-${d.id}`} className="flex items-center gap-3 rounded-xl border border-[hsl(var(--border))] p-2 transition-colors hover:bg-[hsl(var(--accent)/0.4)]">
                    {cp.photo ? (
                      <img src={cp.photo} alt={d.name} className="h-16 w-16 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-[hsl(var(--gold))] text-[hsl(var(--gold))]"><ImagePlus className="h-5 w-5" /></div>
                    )}
                    <div>
                      <p className="text-sm font-semibold">{d.name}</p>
                      <p className="font-arabic text-[hsl(var(--lapis))]">{d.nameArabic}</p>
                    </div>
                  </Link>
                </li>
              ) : (
                <li key={c.id} className="flex items-center gap-3 rounded-xl border border-dashed border-[hsl(var(--border))] p-2 text-muted-foreground">
                  <div className="h-16 w-16 rounded-lg bg-[hsl(var(--muted)/0.6)]" />
                  <p className="text-sm italic">A recipe page awaits night {c.number}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-3xl paper-card p-6 sm:p-8">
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
  );
}
