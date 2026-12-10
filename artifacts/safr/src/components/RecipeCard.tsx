import { Baby, Clock, Info, ScrollText, Users } from "lucide-react";
import { getSourceById, type Dish } from "@content/journeys";

export function RecipeCard({ dish, heading = "Tonight's dish" }: { dish: Dish; heading?: string }) {
  const namedSources = dish.sourceIds
    .map((id) => getSourceById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <section data-testid={`card-recipe-${dish.id}`} className="rounded-2xl paper-card p-5 sm:p-7">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">{heading}</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">{dish.name}</h3>
        {dish.nameArabic && <p dir="rtl" className="font-arabic text-2xl text-[hsl(var(--lapis))]">{dish.nameArabic}</p>}
      </div>
      <p className="mt-3 leading-relaxed">{dish.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--accent))] px-3 py-1">
          <Users className="h-3.5 w-3.5" /> Serves {dish.serves}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--accent))] px-3 py-1">
          <Clock className="h-3.5 w-3.5" /> {dish.time}
        </span>
        {dish.kidFriendly && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--saffron)/0.25)] px-3 py-1 text-[hsl(var(--ink))]">
            <Baby className="h-3.5 w-3.5" /> Family &amp; kid-friendly
          </span>
        )}
      </div>

      {dish.note && (
        <div className="mt-5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(42_62%_98%)] p-4">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date))]">
            <Info className="h-3.5 w-3.5" /> Kitchen note
          </p>
          <p className="mt-1.5 text-sm leading-relaxed">{dish.note}</p>
        </div>
      )}

      <h4 className="mt-7 text-lg font-semibold">Method</h4>
      <ol className="mt-3 space-y-3">
        {dish.steps.map((s, i) => (
          <li
            key={i}
            data-testid={`text-step-${dish.id}-${i}`}
            className={`flex gap-4 rounded-xl p-3 ${s.kidFriendly ? "bg-[hsl(var(--saffron)/0.14)]" : ""}`}
          >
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

      {namedSources.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-[hsl(var(--border))] pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--lapis))]">
            <ScrollText className="h-3 w-3" /> Source
          </span>
          {namedSources.map((s) => (
            <span key={s.id}>
              <span className="font-medium text-[hsl(var(--date))]">{s.title}</span>
              {s.author ? ` — ${s.author}` : ""}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
