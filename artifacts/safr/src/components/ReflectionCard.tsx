import { useGetVerse, getGetVerseQueryKey } from "@workspace/api-client-react";
import type { Chapter } from "@content/journeys";
import { Corner, Divider } from "./ornament";

/** A quiet manuscript page: the verse (live from the Quran Foundation API when connected). */
export function ReflectionCard({ reflection }: { reflection: Chapter["reflection"] }) {
  const ref = reflection.ref;
  const { data, isLoading, isError, refetch } = useGetVerse(ref, {
    query: { enabled: !!ref, queryKey: getGetVerseQueryKey(ref) },
  });
  const live = data?.status === "live" && data.arabicText;

  return (
    <section data-testid="card-reflection" className="folio px-7 py-14 text-center sm:px-16 sm:py-20">
      <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
      <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
      <Corner className="absolute bottom-5 left-5 text-[hsl(var(--gold))]" flip="y" />
      <Corner className="absolute bottom-5 right-5 text-[hsl(var(--gold))]" flip="xy" />

      <p className="eyebrow">A pause before iftar</p>
      <p className="mt-2 text-sm tracking-wide text-[hsl(var(--date)/0.75)]">
        {reflection.type === "verse" ? "Qur'an" : "Hadith"} {ref}
      </p>

      <div className="mx-auto mt-8 max-w-xl">
        {isLoading ? (
          <div className="space-y-4" data-testid="status-verse-loading">
            <div className="mx-auto h-7 w-3/4 animate-pulse bg-[hsl(var(--vellum))]" />
            <div className="mx-auto h-4 w-full animate-pulse bg-[hsl(var(--vellum))]" />
          </div>
        ) : isError ? (
          <p className="text-sm" data-testid="status-verse-error">
            The verse could not be reached just now.{" "}
            <button onClick={() => refetch()} data-testid="button-verse-retry" className="ink-link">
              Try again
            </button>
          </p>
        ) : live ? (
          <div data-testid="text-verse">
            <p dir="rtl" className="font-arabic text-3xl leading-[2.1] text-[hsl(var(--ink))] sm:text-4xl">
              {data.arabicText}
            </p>
            <p className="mt-6 font-serif text-xl leading-relaxed">{data.translation}</p>
            {data.translator && <p className="mt-3 text-xs text-[hsl(var(--date)/0.7)]">{data.translator}</p>}
          </div>
        ) : (
          <div data-testid="text-verse-placeholder">
            <p className="font-serif text-2xl leading-snug sm:text-[1.7rem]" data-testid="text-verse-summary">
              {reflection.summary}
            </p>
            <p className="mt-3 text-xs text-[hsl(var(--date)/0.65)]">
              Our summary, not the Qur'anic text. The scholar-reviewed verse appears here once connected.
            </p>
          </div>
        )}
      </div>

      <Divider className="mx-auto mt-10 max-w-[14rem]" />
      <p className="mx-auto mt-8 max-w-lg font-serif text-lg italic leading-relaxed text-[hsl(var(--date))]" data-testid="text-verse-framing">
        {reflection.framing}
      </p>
    </section>
  );
}
