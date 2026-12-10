import type { SafrStory } from "@content/stories";
import { asset } from "@/lib/unlock";
import { Skyline } from "./Skyline";

/** A story's picture: the family's photo, or for samples a flat illustrated evening sky. */
export function StoryArt({ story, className }: { story: SafrStory; className?: string }) {
  if (story.photo && !story.sample) {
    return <img src={asset(story.photo)} alt={story.photoAlt} className={className ?? "h-full w-full object-cover"} />;
  }
  const p = story.palette ?? { top: "#6c4c7b", bottom: "#e4895c", ink: "#241821" };
  const seed = [...story.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 50 + 3;
  return (
    <div role="img" aria-label={story.photoAlt} className={"relative h-full w-full overflow-hidden " + (className ?? "")}
      style={{ background: `linear-gradient(to bottom, ${p.top}, ${p.bottom} 85%)` }}>
      <div className="absolute h-[16%] w-[22%] -translate-x-1/2 rounded-full opacity-90" style={{ background: "#ffe3b0", left: `${28 + (seed * 7) % 46}%`, top: `${34 + (seed * 5) % 22}%` }} />
      <Skyline className="absolute inset-x-0 bottom-0 h-[55%] w-full" foreground="street" far={p.ink + "99"} mid={p.ink + "cc"} near={p.ink} lamps={0.8} seed={seed} />
    </div>
  );
}

export function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span data-testid="tag-sample-story" className={"inline-block border border-current px-2 py-0.5 text-[11px] tracking-wide " + className}>
      Sample story · illustrative
    </span>
  );
}
