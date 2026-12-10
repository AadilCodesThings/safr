import { MapPin, ShoppingBasket } from "lucide-react";
import type { Dish } from "@content/journeys";

export function IngredientList({
  ingredients,
  dishName,
}: {
  ingredients: Dish["ingredients"];
  dishName?: string;
}) {
  return (
    <section data-testid="list-ingredients" className="rounded-2xl paper-card p-5 sm:p-7">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">Before Maghrib</p>
      <h3 className="mt-2 text-2xl font-semibold">
        {dishName ? `Ingredients for ${dishName}` : "Get the ingredients"}
      </h3>
      <ul className="mt-4 divide-y divide-dashed divide-[hsl(var(--border))]">
        {ingredients.map((ing, i) => {
          const hasSearch = ing.searchTerm.trim().length > 0;
          return (
            <li
              key={i}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              data-testid={`row-ingredient-${i}`}
            >
              <div className="min-w-0">
                <p className="font-medium">{ing.item}</p>
                <p className="font-mono text-xs text-[hsl(var(--lapis))]">{ing.amount}</p>
                {ing.substitute && (
                  <p className="mt-1 text-xs italic text-muted-foreground">or swap: {ing.substitute}</p>
                )}
              </div>
              {hasSearch && (
                <div className="flex shrink-0 gap-2">
                  <a
                    data-testid={`link-maps-${i}`}
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ing.searchTerm + " near me")}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--border))] px-3 py-1.5 text-xs transition-colors hover:border-[hsl(var(--lapis))] hover:text-[hsl(var(--lapis))]"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Near me
                  </a>
                  <a
                    data-testid={`link-delivery-${i}`}
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.instacart.com/store/s?k=${encodeURIComponent(ing.searchTerm)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--border))] px-3 py-1.5 text-xs transition-colors hover:border-[hsl(var(--saffron))] hover:text-[hsl(var(--date))]"
                  >
                    <ShoppingBasket className="h-3.5 w-3.5" /> Delivery
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
