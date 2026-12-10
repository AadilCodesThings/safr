import { getSourceById, type Dish } from "@content/journeys";
import { Glyph, Star8 } from "./ornament";

const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + " near me")}`;
const deliveryUrl = (q: string) => `https://www.instacart.com/store/s?k=${encodeURIComponent(q)}`;

/** A recipe laid out like a cookbook page: ingredients beside method. */
export function RecipeCard({ dish, index, total, gathered = [] }: { dish: Dish; index?: number; total?: number; gathered?: string[] }) {
  const sources = dish.sourceIds.map((id) => getSourceById(id)).filter((s): s is NonNullable<typeof s> => !!s);
  const hasKidSteps = dish.steps.some((s) => s.kidFriendly);

  return (
    <section data-testid={`card-recipe-${dish.id}`} className="border-t border-[hsl(var(--ink)/0.85)] pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          {total && total > 1 && <p className="eyebrow">Dish {index! + 1} of {total}</p>}
          <h2 className="text-5xl leading-none sm:text-6xl">{dish.name}</h2>
        </div>
        {dish.nameArabic && <p dir="rtl" className="font-arabic text-4xl text-[hsl(var(--terracotta))]">{dish.nameArabic}</p>}
      </div>
      <p className="mt-4 max-w-2xl font-serif text-xl leading-relaxed text-[hsl(var(--date))]">{dish.description}</p>
      <p className="mt-4 text-sm text-[hsl(var(--date)/0.8)]">
        Serves {dish.serves} <span className="mx-2 text-[hsl(var(--gold))]">·</span> {dish.time}
        {hasKidSteps && (<><span className="mx-2 text-[hsl(var(--gold))]">·</span>Little hands can help</>)}
      </p>

      {dish.note && (
        <p className="mt-6 max-w-2xl border-l border-[hsl(var(--gold))] pl-4 font-serif text-base italic leading-relaxed text-[hsl(var(--date))]">
          {dish.note}
        </p>
      )}

      <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-testid="list-ingredients">
          <h3 className="text-2xl">Ingredients</h3>
          <p className="mt-1 text-xs text-[hsl(var(--date)/0.7)]">
            {dish.ingredients.some((ing) => gathered.includes(`${dish.id}::${ing.item}`))
              ? "Starred ones you gathered in the story. Find the rest nearby, or have them delivered."
              : "Find each one nearby, or have it delivered."}
          </p>
          <ul className="mt-5 divide-y divide-[hsl(var(--border))]">
            {dish.ingredients.map((ing, i) => {
              const q = ing.searchTerm.trim();
              return (
                <li key={i} data-testid={`row-ingredient-${i}`} className="py-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[0.95rem]">
                      {gathered.includes(`${dish.id}::${ing.item}`) && (
                        <span className="mr-1.5 inline-block align-[-1px] text-[hsl(var(--gold))]" title="Gathered in the story"><Star8 size={12} filled /></span>
                      )}
                      {ing.item}
                    </span>
                    <span className="shrink-0 font-serif text-[0.95rem] italic text-[hsl(var(--date))]">{ing.amount}</span>
                  </div>
                  {ing.substitute && <p className="mt-0.5 text-xs italic text-[hsl(var(--date)/0.7)]">or {ing.substitute.toLowerCase()}</p>}
                  {q && (
                    <div className="mt-1.5 flex gap-4 text-xs text-[hsl(var(--lapis))]">
                      <a data-testid={`link-maps-${i}`} target="_blank" rel="noreferrer" href={mapsUrl(q)} className="inline-flex items-center gap-1 hover:text-[hsl(var(--terracotta))]">
                        <Glyph name="pin" size={13} /> Nearby
                      </a>
                      <a data-testid={`link-delivery-${i}`} target="_blank" rel="noreferrer" href={deliveryUrl(q)} className="inline-flex items-center gap-1 hover:text-[hsl(var(--terracotta))]">
                        <Glyph name="basket" size={13} /> Deliver
                      </a>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h3 className="text-2xl">Method</h3>
          <ol className="mt-5 space-y-6">
            {dish.steps.map((s, i) => (
              <li key={i} data-testid={`text-step-${dish.id}-${i}`} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <span className="font-serif text-3xl italic leading-none text-[hsl(var(--terracotta))]">{i + 1}</span>
                <div>
                  <p className="leading-relaxed">{s.text}</p>
                  {s.kidFriendly && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[hsl(var(--lapis))]">
                      <Star8 size={13} filled /> Little hands can help
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {sources.length > 0 && (
            <p className="mt-8 font-serif text-sm italic text-[hsl(var(--date)/0.75)]">
              Adapted from {sources.map((s) => s.title).join("; ")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
