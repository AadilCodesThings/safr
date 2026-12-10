import { useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { toPng } from "html-to-image";
import { Corner, Divider, Glyph } from "@/components/ornament";
import { useSearchCampaigns, getSearchCampaignsQueryKey } from "@workspace/api-client-react";
import { getDishById, getJourneyById, type Dish } from "@content/journeys";
import { ShareCard } from "@/components/ShareCard";
import { updateProgress, useProgress } from "@/lib/progress";
import { journeyComplete } from "@/lib/unlock";
import { useToast } from "@/hooks/use-toast";
import NotFound from "./not-found";

const COURSE_LABELS = ["To break the fast", "The main table", "Into the night", "Something sweet"];

export default function JourneyComplete() {
  const { journeyId } = useParams<{ journeyId: string }>();
  const journey = getJourneyById(journeyId);
  const p = useProgress();
  const { toast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const q = journey?.giving?.query ?? "";
  const campaigns = useSearchCampaigns(
    { q },
    { query: { enabled: !!journey?.giving, queryKey: getSearchCampaignsQueryKey({ q }) } },
  );

  if (!journey) return <NotFound />;
  const dishes = journey.fullMenu.dishIds
    .map((id) => getDishById(id))
    .filter((d): d is Dish => !!d);
  const done = journeyComplete(journey, p);
  const goldCount = journey.chapters.filter((c) => p.chapters[c.id]?.photo).length;
  const city = journey.title.split(",")[0];
  const marked = p.giving.some((g) => g.journeyId === journey.id);

  const download = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const url = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `safr-${journey.id}.png`;
      a.click();
    } catch {
      toast({ title: "Could not export the card", description: "Please try again.", variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  const recordGiving = () => {
    if (!journey.giving) return;
    updateProgress((x) => ({
      ...x,
      giving: [...x.giving, { journeyId: journey.id, label: journey.giving!.label, at: new Date().toISOString() }],
    }));
    toast({ title: "Giving mark pressed", description: "May it be accepted. It's in your Safarnama." });
  };

  if (!done) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-4xl">The feast isn't laid yet</h1>
        <p className="mt-3 text-[hsl(var(--date))]">Stamp every night of {journey.title} to unlock the full iftar menu.</p>
        <Link href={`/journey/${journey.id}`} className="ink-link mt-8 font-serif text-lg">Back to the journey</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <div className="text-center">
        <Link href={`/journey/${journey.id}`} className="inline-flex items-center gap-2 text-sm text-[hsl(var(--date)/0.8)] hover:text-[hsl(var(--ink))]">
          <Glyph name="back" size={16} /> {journey.title}
        </Link>
        <p className="eyebrow mt-8">The journey is complete · the menu is yours</p>
        <h1 className="mt-2 text-6xl leading-none sm:text-8xl">{journey.fullMenu.title || `Host a Night in ${city}`}</h1>
      </div>

      <div className="mt-16 grid items-start gap-14 lg:grid-cols-[6fr_5fr]">
        <section className="folio px-8 py-14 text-center sm:px-14" data-testid="section-menu">
          <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
          <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
          <Corner className="absolute bottom-5 left-5 text-[hsl(var(--gold))]" flip="y" />
          <Corner className="absolute bottom-5 right-5 text-[hsl(var(--gold))]" flip="xy" />
          <p className="eyebrow">The iftar menu</p>
          <Divider className="mx-auto mt-4 max-w-[10rem]" />
          <ol className="mt-8 space-y-9">
            {dishes.map((d, i) => (
              <li key={d.id} data-testid={`menu-dish-${d.id}`}>
                <p className="text-xs tracking-wide text-[hsl(var(--terracotta))]">{COURSE_LABELS[i] ?? "Course"}</p>
                <Link href={`/journey/${journey.id}/chapter/${journey.chapters.find((c) => c.dishIds.includes(d.id))?.id}/table`} className="ink-link mt-1 inline-block font-serif text-3xl">{d.name}</Link>
                {d.nameArabic && <p className="font-arabic text-xl text-[hsl(var(--lapis))]">{d.nameArabic}</p>}
                <p className="mx-auto mt-1 max-w-sm text-sm text-[hsl(var(--date)/0.8)]">{d.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <ShareCard ref={cardRef} journey={journey} dishes={dishes} goldCount={goldCount} />
          <div className="mt-6 text-center">
            <button data-testid="button-download-share" onClick={download} disabled={exporting} className="btn-ink">
              {exporting ? "Preparing…" : "Download to share"}
            </button>
          </div>
        </section>
      </div>

      {journey.giving && (
        <section className="mt-24 bg-[hsl(var(--lapis))] px-8 py-14 text-[#f3ecdf] sm:px-14" data-testid="section-giving">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-serif text-lg italic opacity-80">From the past to tonight</p>
            <h2 className="mt-2 text-4xl leading-tight sm:text-5xl">{journey.giving.label}</h2>
            <p className="mx-auto mt-4 max-w-xl opacity-85">
              You fed your family from {city}'s past. Tonight, someone in {journey.region} is breaking their fast too.
            </p>
            <div className="mt-10 text-left">
              {campaigns.isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[0, 1].map((i) => <div key={i} className="h-20 animate-pulse bg-white/10" />)}
                </div>
              ) : campaigns.isError ? (
                <button onClick={() => campaigns.refetch()} className="text-sm underline" data-testid="button-campaigns-retry">Campaigns didn't load. Try again</button>
              ) : Array.isArray(campaigns.data?.campaigns) && campaigns.data.campaigns.length > 0 ? (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {campaigns.data.campaigns.map((c: { id: string; url: string; title: string; organization: string; region: string }) => (
                    <li key={c.id}>
                      <a href={c.url} target="_blank" rel="noreferrer" data-testid={`link-campaign-${c.id}`} className="block border border-white/25 p-5 transition-colors hover:bg-white/10">
                        <p className="font-serif text-xl">{c.title}</p>
                        <p className="mt-1 text-xs opacity-70">{c.organization} · {c.region}</p>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-sm opacity-75">{campaigns.data?.note ?? "Live campaigns will appear here once LaunchGood is connected."}</p>
              )}
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
              <a href={campaigns.data?.fallbackUrl ?? journey.giving.fallbackUrl} target="_blank" rel="noreferrer" data-testid="link-launchgood"
                className="inline-flex items-center gap-2 bg-[#f3ecdf] px-6 py-3 text-sm font-medium text-[hsl(var(--ink))] hover:bg-white">
                Sponsor an iftar on LaunchGood <Glyph name="arrow" size={16} />
              </a>
              <button data-testid="button-record-giving" onClick={recordGiving} className="text-sm underline decoration-[#e7c27c] underline-offset-4">
                {marked ? "Add another giving mark" : "I gave · add a mark to my Safarnama"}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
