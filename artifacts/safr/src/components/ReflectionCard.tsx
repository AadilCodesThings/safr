import { BookOpen, RefreshCw } from "lucide-react";
import { useGetVerse, getGetVerseQueryKey } from "@workspace/api-client-react";
import type { Chapter } from "@content/journeys";

export function ReflectionCard({ reflection }: { reflection: Chapter["reflection"] }) {
  const ref = reflection.ref;
  const { data, isLoading, isError, refetch } = useGetVerse(ref, {
    query: { enabled: !!ref, queryKey: getGetVerseQueryKey(ref) },
  });
  const live = data?.status === "live" && data.arabicText;
  return (
    <section data-testid="card-reflection" className="relative overflow-hidden rounded-2xl bg-[hsl(var(--lapis))] p-6 text-[hsl(42_60%_94%)] sm:p-8">
      <svg className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 opacity-15" viewBox="0 0 100 100">
        <g fill="none" stroke="hsl(42 80% 70%)" strokeWidth="0.6">
          <rect x="25" y="25" width="50" height="50" />
          <rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" />
          <circle cx="50" cy="50" r="18" />
          <circle cx="50" cy="50" r="40" />
        </g>
      </svg>
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(42_85%_70%)]">
        <BookOpen className="h-3.5 w-3.5" /> Reflection · {reflection.type === "verse" ? "Qur'an" : "Hadith"} {ref}
      </div>
      <p className="mt-3 max-w-xl font-display text-lg italic leading-relaxed">{reflection.framing}</p>
      <div className="mt-5 rounded-xl border border-[hsl(42_80%_70%/0.3)] bg-[hsl(224_50%_22%/0.6)] p-5">
        {isLoading ? (
          <div className="space-y-3" data-testid="status-verse-loading">
            <div className="ml-auto h-6 w-3/4 animate-pulse rounded bg-[hsl(42_60%_90%/0.15)]" />
            <div className="h-4 w-full animate-pulse rounded bg-[hsl(42_60%_90%/0.1)]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[hsl(42_60%_90%/0.1)]" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-between gap-3 text-sm" data-testid="status-verse-error">
            <span>The verse could not be reached just now.</span>
            <button onClick={() => refetch()} data-testid="button-verse-retry" className="inline-flex items-center gap-1 rounded-full border border-[hsl(42_80%_70%/0.5)] px-3 py-1 text-xs">
              <RefreshCw className="h-3 w-3" /> Retry
            </button>
          </div>
        ) : live ? (
          <div data-testid="text-verse">
            <p dir="rtl" className="font-arabic text-2xl leading-[2.2] sm:text-3xl">{data.arabicText}</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed">{data.translation}</p>
            {data.translator && <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">{data.translator}</p>}
          </div>
        ) : (
          <div data-testid="text-verse-placeholder" className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(42_85%_70%)]">Verse {ref}</p>
            <div className="mx-auto mt-3 h-px w-24 bg-[hsl(42_80%_70%/0.4)]" />
            <p className="mt-3 text-sm leading-relaxed opacity-85">
              The Arabic text and translation will rest here once the Quran Foundation connection is in place.
            </p>
            {data?.note && <p className="mt-2 text-xs opacity-60">{data.note}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
