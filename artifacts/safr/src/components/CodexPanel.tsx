import { getSourceById, type CodexEntry } from "@content/journeys";
import { Glyph, Star8 } from "./ornament";

const IS_DEV = import.meta.env.DEV;

/** A codex card styled as a manuscript fragment. */
export function CodexCard({ entry }: { entry: CodexEntry }) {
  const namedSources = entry.sourceIds
    .map((id) => getSourceById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <article
      data-testid={`card-codex-${entry.id}`}
      className="relative border-t border-[hsl(var(--gold))] bg-[hsl(var(--vellum)/0.55)] px-5 pb-5 pt-6"
    >
      <Star8 size={14} className="absolute -top-[7.5px] left-5 bg-[hsl(var(--ivory))] text-[hsl(var(--gold))]" />
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-serif text-xl leading-snug text-[hsl(var(--ink))]">{entry.title}</h4>
        {IS_DEV && !entry.verified && (
          <span data-testid={`badge-unverified-${entry.id}`} className="shrink-0 border border-[hsl(var(--terracotta)/0.5)] px-1.5 py-0.5 text-[10px] text-[hsl(var(--terracotta))]">
            unverified
          </span>
        )}
      </div>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-[hsl(var(--ink)/0.85)]">{entry.body}</p>
      {namedSources.length > 0 && (
        <p className="mt-3 font-serif text-sm italic text-[hsl(var(--date)/0.8)]">
          {namedSources.map((s) => `${s.title}${s.author ? `, ${s.author}` : ""}`).join("; ")}
        </p>
      )}
    </article>
  );
}

export function CodexLockedSlot({ reason, testId }: { reason: string; testId?: string }) {
  return (
    <div
      data-testid={testId}
      className="flex min-h-[7rem] items-center gap-3 border-t border-dashed border-[hsl(var(--date)/0.3)] px-5 py-5 text-[hsl(var(--date)/0.6)]"
    >
      <Glyph name="lock" size={18} />
      <p className="font-serif italic">{reason}</p>
    </div>
  );
}

export function ImaginedNote({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <aside data-testid="note-imagined" className="mx-auto max-w-xl text-center">
      <p className="eyebrow">What we imagined</p>
      <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--date)/0.8)]">{items.join(" ")}</p>
    </aside>
  );
}
