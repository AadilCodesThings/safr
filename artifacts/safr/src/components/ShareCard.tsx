import { forwardRef } from "react";
import type { Dish, Journey } from "@content/journeys";
import { StampBadge } from "./StampBadge";

type Props = { journey: Journey; dishes: Dish[]; goldCount: number };

/** The share card: an illuminated page that exports cleanly to PNG. */
export const ShareCard = forwardRef<HTMLDivElement, Props>(function ShareCard({ journey, dishes, goldCount }, ref) {
  return (
    <div ref={ref} data-testid="card-share" className="relative mx-auto w-full max-w-[420px] p-9 text-center"
      style={{ background: "#f3ecdf", color: "#231a15", fontFamily: "Instrument Sans, sans-serif" }}>
      <div className="pointer-events-none absolute inset-[10px] border" style={{ borderColor: "rgba(185,140,55,0.75)" }} />
      <div className="pointer-events-none absolute inset-[14px] border" style={{ borderColor: "rgba(185,140,55,0.3)" }} />
      <div className="relative">
        <p style={{ fontFamily: "Newsreader, serif", fontStyle: "italic" }} className="text-sm opacity-75">Safr · a night in history</p>
        <h3 style={{ fontFamily: "Newsreader, serif" }} className="mt-3 text-5xl leading-none">{journey.title}</h3>
        <p style={{ fontFamily: "Newsreader, serif", fontStyle: "italic" }} className="mx-auto mt-3 max-w-[17rem] text-lg leading-snug">
          {journey.fullMenu.shareLine || `We hosted a night in ${journey.title.split(",")[0]}.`}
        </p>
        <div className="my-6 flex justify-center">
          {journey.chapters.map((c, i) => (
            <StampBadge key={c.id} variant={i < goldCount ? "gold" : "ink"} label={c.title} sub={`NIGHT ${c.number}`} size={88} />
          ))}
        </div>
        <ul className="space-y-1.5 text-sm">
          {dishes.map((d) => (
            <li key={d.id} className="flex items-baseline justify-between gap-3 pb-1.5" style={{ borderBottom: "1px dotted rgba(60,35,20,0.3)" }}>
              <span style={{ fontFamily: "Newsreader, serif" }} className="text-base">{d.name}</span>
              <span style={{ fontFamily: "Amiri, serif", color: "#b0532f" }}>{d.nameArabic}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs opacity-60">Ramadan · {journey.era}</p>
      </div>
    </div>
  );
});
