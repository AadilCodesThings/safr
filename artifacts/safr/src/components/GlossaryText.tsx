import { Fragment, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Collectible } from "@/lib/scenes";
import { basketKey } from "@/lib/progress";
import { Star8 } from "./ornament";

const TOKEN_RE = /\{\{([^|}]+)\|([^}]+)\}\}/g;

export function stripGlossaryMarkup(text: string): string {
  return text.replace(TOKEN_RE, "$1");
}

type CollectProps = {
  collect?: Collectible[];
  gathered?: string[];
  onGather?: (c: Collectible) => void;
};

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Plain text, with ingredient words turned into tappable "gather" buttons. */
function Gatherable({ value, collect, gathered = [], onGather }: { value: string } & CollectProps) {
  if (!collect?.length || !onGather) return <>{value}</>;
  const terms = [...collect].sort((a, b) => b.term.length - a.term.length);
  const re = new RegExp(`\\b(${terms.map((t) => escapeRe(t.term)).join("|")})\\b`, "gi");
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) {
    if (m.index > last) out.push(value.slice(last, m.index));
    const word = m[0];
    const c = terms.find((t) => t.term.toLowerCase() === word.toLowerCase())!;
    const have = gathered.includes(basketKey(c.dishId, c.item));
    out.push(
      <motion.button
        key={`${m.index}-${word}`}
        type="button"
        data-testid={`gather-${c.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
        onClick={() => onGather(c)}
        whileTap={{ scale: 0.92 }}
        title={have ? `${c.label} is in your basket` : `Gather ${c.label.toLowerCase()} for tonight's table`}
        className={
          "relative inline rounded-[2px] px-[0.15em] text-inherit transition-colors " +
          (have
            ? "bg-[rgba(231,194,124,0.32)]"
            : "animate-[gather-glow_2.4s_ease-in-out_infinite] bg-[rgba(231,194,124,0.22)] shadow-[inset_0_-2px_0_#d9a441] hover:bg-[rgba(231,194,124,0.42)]")
        }
      >
        {word}
        <span className="absolute -right-[0.55em] -top-[0.35em] text-[#e7c27c]" aria-hidden>
          <Star8 size={10} filled={have} strokeWidth={1.5} />
        </span>
      </motion.button>,
    );
    last = re.lastIndex;
  }
  if (last < value.length) out.push(value.slice(last));
  return <>{out}</>;
}

export function GlossaryText({ text, ...collect }: { text: string } & CollectProps) {
  const parts: Array<{ type: "text"; value: string } | { type: "term"; word: string; meaning: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(TOKEN_RE.source, "g");

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    parts.push({ type: "term", word: match[1], meaning: match[2] });
    lastIndex = re.lastIndex;
  }
  if (lastIndex < text.length) parts.push({ type: "text", value: text.slice(lastIndex) });

  return (
    <>
      {parts.map((part, i) =>
        part.type === "text" ? (
          <Fragment key={i}>
            <Gatherable value={part.value} {...collect} />
          </Fragment>
        ) : (
          <Popover key={i}>
            <PopoverTrigger asChild>
              <button
                type="button"
                data-testid={`glossary-term-${part.word.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="inline cursor-help border-b border-dotted border-[hsl(var(--gold))] text-inherit transition-colors hover:border-solid focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--gold))]"
              >
                {part.word}
              </button>
            </PopoverTrigger>
            <PopoverContent side="top" align="center" className="w-64 rounded-none border-[hsl(var(--gold)/0.6)] bg-[hsl(var(--ivory))] p-4 text-left shadow-lg">
              <p className="font-serif text-lg italic text-[hsl(var(--terracotta))]">{part.word}</p>
              <p className="mt-1 text-sm leading-snug text-[hsl(var(--ink))]">{part.meaning}</p>
            </PopoverContent>
          </Popover>
        ),
      )}
    </>
  );
}
