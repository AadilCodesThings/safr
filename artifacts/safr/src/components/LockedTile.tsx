import { Moon } from "lucide-react";
import type { Journey } from "@content/journeys";
import { asset } from "@/lib/unlock";

const KIND: Record<string, string> = { journey: "Journey", storytime: "Story Time", route: "The Route" };

export function LockedTile({ journey }: { journey: Journey }) {
  return (
    <div
      data-testid={`tile-locked-${journey.id}`}
      className="group relative overflow-hidden rounded-2xl paper-card"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={asset(journey.cover)}
          alt=""
          className="h-full w-full object-cover saturate-[0.85] transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(224_50%_14%/0.75)] via-transparent to-transparent" />
        <div className="absolute left-3 top-3 rounded-full bg-[hsl(42_62%_97%/0.92)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date))]">
          {KIND[journey.kind]}
        </div>
        <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2 text-[hsl(42_70%_88%)]">
          <Moon className="h-4 w-4" strokeWidth={1.5} />
          <span className="font-display text-sm italic">Arriving on a later night</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold leading-tight">{journey.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{journey.subtitle}</p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date)/0.7)]">
          {journey.era} · {journey.region}
        </p>
      </div>
    </div>
  );
}
