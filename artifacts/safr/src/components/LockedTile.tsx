import type { Journey } from "@content/journeys";
import { CROPS, type Crop } from "@/lib/scenes";
import { ArchImage, ArchOutline, Star8 } from "./ornament";

const KIND: Record<string, string> = { journey: "Journey", storytime: "Story Time", route: "Seasonal route" };
const ART: Record<string, Crop> = {
  "cordoba-1000": CROPS.cordoba,
  "storytime-cairo-baker": CROPS.cairo,
};

/** A route drawn as stars joined across a night sky (no map text). */
function RouteArt() {
  const pts = [
    [18, 104], [34, 86], [46, 92], [58, 70], [70, 76], [84, 52],
  ];
  return (
    <div className="arch absolute inset-0 bg-[linear-gradient(to_bottom,#141a38,#2c2a52_70%,#4b3a5c)]">
      <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#e7c27c" strokeWidth="0.6" strokeDasharray="1.6 2" vectorEffect="non-scaling-stroke" />
      </svg>
      {pts.map(([x, y], i) => (
        <Star8 key={i} size={i === 0 || i === pts.length - 1 ? 16 : 11} filled={i === 0} className="absolute -translate-x-1/2 -translate-y-1/2 text-[#e7c27c]"
          style={{ left: `${x}%`, top: `${(y / 140) * 100}%` }} />
      ))}
    </div>
  );
}

export function LockedTile({ journey }: { journey: Journey }) {
  const art = ART[journey.id];
  return (
    <div data-testid={`tile-locked-${journey.id}`} className="group">
      <div className="relative mx-auto aspect-[100/130] w-full max-w-[300px]">
        {art ? (
          <ArchImage crop={art} aspect={1.3} className="absolute inset-0" imgClassName="saturate-[0.85] transition-transform duration-[1.2s] group-hover:scale-[1.04]" />
        ) : (
          <>
            <RouteArt />
            <ArchOutline className="pointer-events-none absolute -inset-[7px] text-[hsl(var(--gold))]" />
          </>
        )}
      </div>
      <div className="mt-6 text-center">
        <p className="eyebrow">{KIND[journey.kind]}</p>
        <h3 className="mt-1 text-2xl leading-tight">{journey.title}</h3>
        <p className="mx-auto mt-1 max-w-[16rem] text-sm text-[hsl(var(--date)/0.8)]">{journey.subtitle}</p>
        <p className="mt-3 font-serif text-sm italic text-[hsl(var(--terracotta))]">Arriving on a later night</p>
      </div>
    </div>
  );
}
