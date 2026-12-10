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
                className="inline cursor-help border-b border-dotted border-[hsl(var(--gold))] text-inherit transition-colors hover:border-solid focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--gold))]">
                {part.word}
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              className="w-64 rounded-none border-[hsl(var(--gold)/0.6)] bg-[hsl(var(--ivory))] p-4 text-left shadow-lg"
            >
              <p className="font-serif text-lg italic text-[hsl(var(--terracotta))]">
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
