import { Feather, ScrollText } from "lucide-react";
import type { Chapter, Source } from "@content/journeys";

export function KnowImaginedPanel({ data, sources }: { data: Chapter["knowVsImagined"]; sources: Source[] }) {
  const cited = sources.filter((s) => data.sourceIds.includes(s.id));
  return (
    <section data-testid="panel-know-imagined" className="overflow-hidden rounded-2xl paper-card">
      <div className="grid md:grid-cols-2">
        <div className="p-5 sm:p-7">
          <div className="flex items-center gap-2 text-[hsl(var(--lapis))]">
            <ScrollText className="h-4 w-4" />
            <h3 className="text-xl font-semibold">What we know</h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed">
            {data.know.map((k, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[hsl(var(--lapis))]" />
                {k}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-dashed border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.4)] p-5 sm:p-7 md:border-l md:border-t-0">
          <div className="flex items-center gap-2 text-[hsl(var(--date))]">
            <Feather className="h-4 w-4" />
            <h3 className="text-xl font-semibold italic">What we imagined</h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm italic leading-relaxed text-[hsl(var(--date))]">
            {data.imagined.map((k, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full border border-[hsl(var(--date))]" />
                {k}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {cited.length > 0 && (
        <div className="border-t border-[hsl(var(--border))] px-5 py-4 sm:px-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sources</p>
          <ol className="mt-2 space-y-2 text-xs">
            {cited.map((s, i) => (
              <li key={s.id} data-testid={`text-source-${s.id}`}>
                <span className="font-mono text-[hsl(var(--saffron))]">[{i + 1}]</span>{" "}
                <span className="font-semibold italic">{s.title}</span>
                {s.author && <span> — {s.author}</span>}
                {s.note && <span className="block pl-6 text-muted-foreground">{s.note}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
