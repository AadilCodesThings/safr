import { AnimatePresence, motion } from "framer-motion";
import type { Chapter } from "@content/journeys";
import { SouvenirIcon } from "./StampBadge";
import { GlossaryText } from "./GlossaryText";
import { cn } from "@/lib/utils";

type Props = {
  choice: Chapter["choice"];
  selectedId?: string;
  locked: boolean;
  onSelect: (id: string) => void;
};

export function ChoiceCard({ choice, selectedId, locked, onSelect }: Props) {
  const selected = choice.options.find((o) => o.id === selectedId);
  return (
    <section data-testid="card-choice" className="rounded-2xl paper-card p-5 sm:p-7">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">Your choice</p>
      <h3 className="mt-2 text-2xl font-semibold leading-snug">{choice.prompt}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Choices change where you stand, never what history did.
        {locked ? " Your path is stamped." : " You can switch until you stamp the chapter."}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {choice.options.map((o, i) => {
          const active = o.id === selectedId;
          return (
            <button
              key={o.id}
              data-testid={`button-choice-${o.id}`}
              disabled={locked && !active}
              onClick={() => onSelect(o.id)}
              className={cn(
                "relative rounded-xl border p-4 text-left transition-all duration-300",
                active
                  ? "border-[hsl(var(--lapis))] bg-[hsl(var(--lapis))] text-[hsl(var(--primary-foreground))] shadow-lg"
                  : "border-[hsl(var(--border))] bg-[hsl(42_62%_98%)] hover:-translate-y-0.5 hover:border-[hsl(var(--saffron))]",
                locked && !active && "opacity-50",
              )}
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">Path {i === 0 ? "I" : "II"}</span>
              <span className="mt-1 block font-display text-lg leading-snug">{o.label}</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
            data-testid="text-choice-scene"
          >
            <div className="space-y-4 border-l-2 border-[hsl(var(--saffron))] pl-4 font-display text-[1.07rem] leading-relaxed">
              {selected.scene.map((p, i) => (
                <p key={i}>
                  <GlossaryText text={p} />
                </p>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-[hsl(var(--saffron)/0.6)] bg-[hsl(var(--accent)/0.5)] p-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--saffron))] text-[hsl(var(--ink))]">
                <SouvenirIcon icon={selected.souvenir.icon} className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Souvenir: {selected.souvenir.name}</p>
                <p className="text-xs text-muted-foreground">{selected.souvenir.description}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
