import { Fragment } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const TOKEN_RE = /\{\{([^|}]+)\|([^}]+)\}\}/g;

export function stripGlossaryMarkup(text: string): string {
  return text.replace(TOKEN_RE, "$1");
}

export function GlossaryText({ text }: { text: string }) {
  const parts: Array<{ type: "text"; value: string } | { type: "term"; word: string; meaning: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(TOKEN_RE.source, "g");

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: "term", word: match[1], meaning: match[2] });
    lastIndex = re.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }

  return (
    <>
      {parts.map((part, i) =>
        part.type === "text" ? (
          <Fragment key={i}>{part.value}</Fragment>
        ) : (
          <Popover key={i}>
            <PopoverTrigger asChild>
              <button
                type="button"
                data-testid={`glossary-term-${part.word.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="inline cursor-pointer border-b border-dotted border-[hsl(var(--saffron))] font-medium text-[hsl(var(--lapis))] transition-colors hover:border-[hsl(var(--lapis))] hover:bg-[hsl(var(--saffron)/0.14)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--lapis))] rounded-[2px] px-0.5"
              >
                {part.word}
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              className="w-64 rounded-xl border-[hsl(var(--lapis)/0.25)] bg-[hsl(42_62%_97%)] p-3.5 text-left shadow-lg"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--saffron))]">
                {part.word}
              </p>
              <p className="mt-1 text-sm leading-snug text-[hsl(var(--ink))]">
                {part.meaning}
              </p>
            </PopoverContent>
          </Popover>
        ),
      )}
    </>
  );
}
