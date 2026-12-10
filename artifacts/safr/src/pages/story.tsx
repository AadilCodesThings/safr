import { Link, useParams } from "wouter";
import { getStoryById } from "@content/stories";
import { StoryArt, SampleTag } from "@/components/StoryArt";
import { ArchOutline, Divider, Glyph } from "@/components/ornament";
import NotFound from "./not-found";

export default function StoryPage() {
  const { storyId } = useParams<{ storyId: string }>();
  const s = getStoryById(storyId);
  if (!s) return <NotFound />;
  return (
    <article className="mx-auto max-w-5xl px-4 pt-14 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[hsl(var(--date)/0.8)] hover:text-[hsl(var(--ink))]">
        <Glyph name="back" size={16} /> Safr Stories
      </Link>
      <div className="mt-10 grid items-start gap-14 md:grid-cols-[5fr_7fr]">
        <div className="relative mx-auto aspect-[100/128] w-full max-w-[380px] md:sticky md:top-24">
          <div className="arch absolute inset-0 overflow-hidden bg-[hsl(var(--vellum))]">
            <StoryArt story={s} />
          </div>
          <ArchOutline className="pointer-events-none absolute -inset-[7px] text-[hsl(var(--gold))]" />
        </div>
        <div>
          <p className="eyebrow">Safr Stories · {s.from} → {s.now}{s.arrived ? ` · since ${s.arrived}` : ""}</p>
          <h1 className="mt-2 text-5xl leading-tight sm:text-6xl">{s.name}</h1>
          {s.sample && (
            <p className="mt-4 border-l border-[hsl(var(--terracotta))] pl-4 text-sm text-[hsl(var(--date))]" data-testid="note-sample-story">
              <SampleTag className="mr-2 text-[hsl(var(--terracotta))]" />
              This family is invented to show what a Safr Story looks like. Real stories are shared by the families themselves, with their permission.
            </p>
          )}
          <div className="mt-8 space-y-5 font-serif text-xl leading-relaxed">
            {s.story.map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <Divider className="my-12 max-w-xs" />
          <section data-testid="story-dish">
            <p className="eyebrow">The dish</p>
            <h2 className="mt-1 text-4xl">{s.dish.name}</h2>
            {s.dish.nameOriginal && <p className="font-arabic text-2xl text-[hsl(var(--terracotta))]">{s.dish.nameOriginal}</p>}
            <p className="mt-3 max-w-xl text-lg text-[hsl(var(--date))]">{s.dish.fusion}</p>
            {s.dish.ingredients?.length ? (
              <ul className="mt-6 max-w-md divide-y divide-[hsl(var(--border))]">
                {s.dish.ingredients.map((x, i) => <li key={i} className="py-2">{x}</li>)}
              </ul>
            ) : null}
            {s.dish.steps?.length ? (
              <ol className="mt-6 max-w-xl space-y-4">
                {s.dish.steps.map((x, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-3">
                    <span className="font-serif text-2xl italic text-[hsl(var(--terracotta))]">{i + 1}</span>
                    <p className="leading-relaxed">{x}</p>
                  </li>
                ))}
              </ol>
            ) : null}
          </section>
        </div>
      </div>
    </article>
  );
}
