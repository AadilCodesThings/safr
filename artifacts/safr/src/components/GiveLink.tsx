import { useSearchCampaigns, getSearchCampaignsQueryKey } from "@workspace/api-client-react";
import { launchGoodSearch } from "@/lib/share";
import { Glyph } from "./ornament";

/** A LaunchGood call to action: the best live campaign when connected, otherwise a LaunchGood search. */
export function GiveLink({ query, label, testId }: { query: string; label: string; testId: string }) {
  const { data } = useSearchCampaigns({ q: query }, { query: { queryKey: getSearchCampaignsQueryKey({ q: query }), staleTime: 10 * 60_000 } });
  const live = data?.status === "live" && Array.isArray(data.campaigns) ? data.campaigns[0] : undefined;
  const href = live?.url ?? data?.fallbackUrl ?? launchGoodSearch(query);
  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <a href={href} target="_blank" rel="noreferrer" data-testid={testId}
        className="inline-flex items-center gap-2 bg-[#f3ecdf] px-6 py-3.5 text-sm font-medium text-[hsl(var(--ink))] hover:bg-white">
        {label} <Glyph name="arrow" size={16} />
      </a>
      {live && (
        <p className="max-w-xs text-xs opacity-80 md:text-right" data-testid="text-live-campaign">
          {live.title} · {live.organization} · on LaunchGood
        </p>
      )}
    </div>
  );
}
