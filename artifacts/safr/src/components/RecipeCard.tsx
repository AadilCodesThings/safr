import { Baby, Clock, History, Users } from "lucide-react";
import type { Dish } from "@content/journeys";

export function RecipeCard({ dish }: { dish: Dish }) {
  return (
    <section data-testid={`card-recipe-${dish.id}`} className="rounded-2xl paper-card p-5 sm:p-7">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">Tonight's dish</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">{dish.name}</h3>
        {dish.nameArabic && <p dir="rtl" className="font-arabic text-2xl text-[hsl(var(--lapis))]">{dish.nameArabic}</p>}
      </div>
      <p className="mt-3 leading-relaxed">{dish.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--accent))] px-3 py-1"><Users className="h-3.5 w-3.5" /> Serves {dish.serves}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--accent))] px-3 py-1"><Clock className="h-3.5 w-3.5" /> {dish.timeMinutes} min</span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[hsl(var(--border))] p-4">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date))]"><History className="h-3.5 w-3.5" /> From the source</p>
          <p className="mt-2 text-sm leading-relaxed">{dish.historicalNote}</p>
        </div>
        {dish.thenAndNow && (
          <div className="rounded-xl border border-[hsl(var(--border))] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date))]">Then & now</p>
            <p className="mt-2 text-sm leading-relaxed">{dish.thenAndNow}</p>
          </div>
        )}
      </div>
      <h4 className="mt-7 text-lg font-semibold">Method</h4>
      <ol className="mt-3 space-y-3">
        {dish.steps.map((s, i) => (
          <li key={i} data-testid={`text-step-${i}`} className={`flex gap-4 rounded-xl p-3 ${s.kidFriendly ? "bg-[hsl(var(--saffron)/0.14)]" : ""}`}>
            <span className="font-display text-2xl leading-none text-[hsl(var(--lapis))]">{i + 1}</span>
            <div className="text-sm leading-relaxed">
              {s.text}
              {s.kidFriendly && (
                <span className="mt-1.5 flex w-fit items-center gap-1 rounded-full bg-[hsl(var(--saffron))] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--ink))]">
                  <Baby className="h-3 w-3" /> Little hands can help
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
