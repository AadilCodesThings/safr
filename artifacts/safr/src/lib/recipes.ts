import { dishes, journeys, type Dish } from "@content/journeys";
import { publishedStories } from "@content/stories";
import type { Progress } from "./progress";

export type Course = "Break the fast" | "Mains" | "Sweets";
export const COURSES: Course[] = ["Break the fast", "Mains", "Sweets"];

const COURSE_OF: Record<string, Course> = {
  "dates-julab": "Break the fast",
  sikbaj: "Mains",
  harees: "Mains",
  lauzinaj: "Sweets",
};

export type BookIngredient = { item: string; amount?: string; searchTerm?: string };

export type BookRecipe = {
  key: string;
  name: string;
  nameArabic?: string;
  description: string;
  course: Course;
  origin: string; // "Baghdad, 950 · Night II" or "Safr Stories · Tehran → North Vancouver"
  href: string;
  unlocked: boolean;
  unlockHint?: string;
  unlockHref?: string;
  ingredients: BookIngredient[];
  meta?: string; // "Serves 4 · 2 hrs"
  kidFriendly?: boolean;
  source: "journey" | "story";
  sample?: boolean;
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

export function buildRecipeBook(p: Progress): BookRecipe[] {
  const out: BookRecipe[] = [];
  for (const j of journeys.filter((x) => x.status === "playable")) {
    for (const c of j.chapters) {
      for (const id of c.dishIds) {
        const d = dishes.find((x) => x.id === id) as Dish | undefined;
        if (!d) continue;
        const unlocked = !!p.chapters[c.id]?.stamped;
        out.push({
          key: d.id,
          name: d.name,
          nameArabic: d.nameArabic,
          description: d.description,
          course: COURSE_OF[d.id] ?? "Mains",
          origin: `${j.title} · Night ${ROMAN[c.number]}`,
          href: `/journey/${j.id}/chapter/${c.id}/table`,
          unlocked,
          unlockHint: unlocked ? undefined : `Unlocks when you travel night ${ROMAN[c.number]}: ${c.title}`,
          unlockHref: `/journey/${j.id}/chapter/${c.id}`,
          ingredients: d.ingredients.map((i) => ({ item: i.item, amount: i.amount, searchTerm: i.searchTerm })),
          meta: `Serves ${d.serves} · ${d.time}`,
          kidFriendly: d.kidFriendly,
          source: "journey",
        });
      }
    }
  }
  for (const s of publishedStories()) {
    out.push({
      key: `story:${s.id}`,
      name: s.dish.name,
      nameArabic: s.dish.nameOriginal,
      description: s.dish.fusion,
      course: /pakora|sambuusa|samosa|date/i.test(s.dish.name) ? "Break the fast" : /sweet|tart|cake|halwa/i.test(s.dish.name) ? "Sweets" : "Mains",
      origin: `Safr Stories · ${s.from.split(",")[0]} → ${s.now.split(",")[0]}`,
      href: `/stories/${s.id}`,
      unlocked: true,
      ingredients: (s.dish.ingredients ?? []).map((i) => ({ item: i })),
      source: "story",
      sample: s.sample,
    });
  }
  return out;
}

/** Merge the ingredients of the chosen dishes into one shopping list. */
export function shoppingList(recipes: BookRecipe[]) {
  const map = new Map<string, { item: string; searchTerm?: string; uses: string[] }>();
  for (const r of recipes) {
    for (const i of r.ingredients) {
      if (!i.searchTerm && i.searchTerm !== undefined) continue; // pantry items with no search (water, salt)
      const k = (i.searchTerm || i.item).toLowerCase();
      const e = map.get(k) ?? { item: i.item, searchTerm: i.searchTerm || undefined, uses: [] };
      e.uses.push(i.amount ? `${i.amount} for ${r.name}` : r.name);
      map.set(k, e);
    }
  }
  return [...map.values()];
}
