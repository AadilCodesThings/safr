import { BookMarked, Compass, Lock, ScrollText } from "lucide-react";
import { getSourceById, type CodexEntry } from "@content/journeys";

const IS_DEV = import.meta.env.DEV;

export function CodexCard({ entry }: { entry: CodexEntry }) {
  const namedSources = entry.sourceIds
    .map((id) => getSourceById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <article
      data-testid={`card-codex-${entry.id}`}
      className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(42_62%_98%)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="font-display text-lg font-semibold leading-snug text-[hsl(var(--ink))]">
          {entry.title}
        </h4>
        {IS_DEV && !entry.verified && (
          <span
            data-testid={`badge-unverified-${entry.id}`}
            className="rounded-full border border-[hsl(var(--saffron)/0.6)] bg-[hsl(var(--saffron)/0.16)] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[hsl(var(--date))]"
          >
            unverified
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--ink)/0.88)]">
        {entry.body}
      </p>
      {namedSources.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-[hsl(var(--border))] pt-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--lapis))]">
            <ScrollText className="h-3 w-3" /> Source{namedSources.length > 1 ? "s" : ""}
          </span>
          {namedSources.map((s) => (
            <span key={s.id}>
              <em className="not-italic font-medium text-[hsl(var(--date))]">{s.title}</em>
              {s.author ? ` — ${s.author}` : ""}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

export function CodexLockedSlot({
  reason,
  testId,
}: {
  reason: string;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      className="flex items-center gap-3 rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.35)] p-4 text-muted-foreground"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-[hsl(var(--date)/0.3)]">
        <Lock className="h-4 w-4 opacity-60" />
      </div>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--date)/0.7)]">
          Locked codex card
        </p>
        <p className="mt-0.5 text-sm italic">{reason}</p>
      </div>
    </div>
  );
}

export function CodexPanel({
  entries,
  stamped,
  selectedChoiceId,
}: {
  entries: CodexEntry[];
  stamped: boolean;
  selectedChoiceId?: string;
}) {
  const unlockedEntries = stamped
    ? entries.filter((e) => e.unlock === "all" || e.unlock === selectedChoiceId)
    : [];
  const otherPathCount = entries.filter(
    (e) => e.unlock !== "all" && (!stamped || e.unlock !== selectedChoiceId),
  ).length;
  const allPathCount = entries.filter((e) => e.unlock === "all").length;

  return (
    <section
      data-testid="panel-codex"
      className="rounded-2xl paper-card p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--lapis))]">
            History &amp; sources
          </p>
          <h3 className="mt-1 flex items-center gap-2 text-2xl font-semibold">
            <BookMarked className="h-5 w-5 text-[hsl(var(--lapis))]" />
            Codex cards
          </h3>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {stamped
            ? `${unlockedEntries.length} unlocked`
            : `${allPathCount + 1} unlock on completion`}
        </span>
      </div>

      {!stamped ? (
        <div className="mt-4 space-y-2.5">
          <p className="text-sm text-muted-foreground">
            Stamp this chapter below to collect its sourced history cards into your Safarnama—including a card unique to the path you chose.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {Array.from({ length: allPathCount }).map((_, i) => (
              <CodexLockedSlot
                key={`pending-all-${i}`}
                reason="Unlocks when you stamp this chapter"
              />
            ))}
            <CodexLockedSlot reason="Path-specific card unlocks on completion" />
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {unlockedEntries.map((entry) => (
            <CodexCard key={entry.id} entry={entry} />
          ))}
          {otherPathCount > 0 && (
            <CodexLockedSlot
              testId="codex-other-path-slot"
              reason="Found on another path"
            />
          )}
        </div>
      )}
    </section>
  );
}

export function ImaginedNote({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <aside
      data-testid="note-imagined"
      className="rounded-2xl border border-dashed border-[hsl(var(--date)/0.25)] bg-[hsl(var(--accent)/0.35)] p-5 text-sm text-[hsl(var(--date))]"
    >
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--date)/0.8)]">
        <Compass className="h-3.5 w-3.5" /> What we imagined
      </p>
      <ul className="mt-2.5 space-y-1.5 leading-relaxed">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[hsl(var(--date)/0.5)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
