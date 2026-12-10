import { useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { toPng } from "html-to-image";
import { ArrowLeft, Download, ExternalLink, HandHeart, Check } from "lucide-react";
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
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-3xl font-semibold">The feast isn't laid yet</h1>
        <p className="mt-2 text-muted-foreground">Stamp every chapter of {journey.title} to unlock the full iftar menu.</p>
        <Link href={`/journey/${journey.id}`} className="mt-6 inline-block rounded-full bg-[hsl(var(--lapis))] px-5 py-2 text-sm text-[hsl(var(--primary-foreground))]">Back to the journey</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <Link href={`/journey/${journey.id}`} className="inline-flex items-center gap-1 text-sm text-[hsl(var(--date))]">
        <ArrowLeft className="h-4 w-4" /> {journey.title}
      </Link>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.25em] text-[hsl(var(--saffron))]">Journey complete · menu unlocked</p>
      <h1 className="mt-2 text-5xl font-semibold leading-[0.95] sm:text-7xl">
        {journey.fullMenu.title || `Host a Night in ${city}`}
      </h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl paper-card p-6 sm:p-8" data-testid="section-menu">
          <h2 className="text-center font-display text-sm uppercase tracking-[0.3em] text-[hsl(var(--date))]">The Iftar Menu</h2>
          <div className="rule-dotted mx-auto mt-3 w-40" />
          <ol className="mt-6 space-y-6">
            {dishes.map((d, i) => (
              <li key={d.id} className="text-center" data-testid={`menu-dish-${d.id}`}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">
                  {COURSE_LABELS[i] ?? "Course"}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold">{d.name}</p>
                {d.nameArabic && <p className="font-arabic text-xl text-[hsl(var(--lapis))]">{d.nameArabic}</p>}
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{d.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <ShareCard ref={cardRef} journey={journey} dishes={dishes} goldCount={goldCount} />
          <button
            data-testid="button-download-share"
            onClick={download}
            disabled={exporting}
            className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-[hsl(var(--lapis))] px-5 py-2.5 text-sm font-medium text-[hsl(var(--primary-foreground))] disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> {exporting ? "Preparing..." : "Download as image"}
          </button>
        </section>
      </div>

      {journey.giving && (
        <section className="mt-10 rounded-3xl bg-[hsl(var(--date))] p-6 text-[hsl(42_60%_94%)] sm:p-8" data-testid="section-giving">
          <div className="flex items-center gap-3">
            <HandHeart className="h-6 w-6 text-[hsl(var(--saffron))]" />
            <h2 className="text-2xl font-semibold">{journey.giving.label}</h2>
          </div>
          <p className="mt-2 max-w-xl text-sm opacity-80">
            You fed your family from {city}'s past. Tonight, someone in {journey.region} is breaking their fast too.
          </p>
          <div className="mt-5">
            {campaigns.isLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-[hsl(42_60%_94%/0.1)]" />
                ))}
              </div>
            ) : campaigns.isError ? (
              <button onClick={() => campaigns.refetch()} className="text-sm underline" data-testid="button-campaigns-retry">
                Campaigns didn't load. Retry
              </button>
            ) : campaigns.data && campaigns.data.campaigns.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {campaigns.data.campaigns.map((c) => (
                  <li key={c.id}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      data-testid={`link-campaign-${c.id}`}
                      className="block rounded-xl border border-[hsl(42_60%_94%/0.2)] p-4 transition-colors hover:bg-[hsl(42_60%_94%/0.08)]"
                    >
                      <p className="font-semibold">{c.title}</p>
                      <p className="text-xs opacity-70">{c.organization} · {c.region}</p>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-[hsl(42_60%_94%/0.3)] p-4 text-sm opacity-80">
                {campaigns.data?.note ?? "Live campaigns will appear here once LaunchGood is connected."}
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={campaigns.data?.fallbackUrl ?? journey.giving.fallbackUrl}
              target="_blank"
              rel="noreferrer"
              data-testid="link-launchgood"
              className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--saffron))] px-5 py-2.5 text-sm font-semibold text-[hsl(var(--ink))]"
            >
              Browse on LaunchGood <ExternalLink className="h-4 w-4" />
            </a>
            <button
              data-testid="button-record-giving"
              onClick={recordGiving}
              className="inline-flex items-center gap-2 rounded-full border border-[hsl(42_60%_94%/0.4)] px-5 py-2.5 text-sm"
            >
              {marked ? <Check className="h-4 w-4" /> : <HandHeart className="h-4 w-4" />}{" "}
              {marked ? "Add another giving mark" : "I gave, add a mark to my Safarnama"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
