import { forwardRef } from "react";
import type { Dish, Journey } from "@content/journeys";
import { StampBadge } from "./StampBadge";

type Props = { journey: Journey; dishes: Dish[]; goldCount: number };

export const ShareCard = forwardRef<HTMLDivElement, Props>(function ShareCard({ journey, dishes, goldCount }, ref) {
  return (
    <div
      ref={ref}
      data-testid="card-share"
      className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl p-7"
      style={{ background: "linear-gradient(160deg, hsl(42 62% 95%), hsl(38 60% 86%))", color: "hsl(22 38% 16%)" }}
    >
      <div className="absolute inset-3 rounded-xl border border-[hsl(224_58%_30%/0.35)]" />
      <div className="relative">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(224_58%_30%)]">Safr · Safarnama</p>
        <h3 className="mt-3 text-4xl font-semibold leading-none">{journey.title}</h3>
        <p className="mt-2 font-display italic">
          {journey.fullMenu.shareLine || `We hosted a night in ${journey.title.split(",")[0]}.`}
        </p>
        <div className="my-5 flex justify-center gap-1">
          {journey.chapters.map((c, i) => (
            <StampBadge key={c.id} variant={i < goldCount ? "gold" : "ink"} label={c.title} sub={`NIGHT ${c.number}`} size={92} />
          ))}
        </div>
        <ul className="space-y-1.5 text-sm">
          {dishes.map((d) => (
            <li key={d.id} className="flex justify-between gap-3 border-b border-dashed border-[hsl(18_30%_50%/0.3)] pb-1.5">
              <span>{d.name}</span>
              <span className="font-arabic text-[hsl(224_58%_30%)]">{d.nameArabic}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.25em] opacity-70">Ramadan · {journey.era}</p>
      </div>
    </div>
  );
});
