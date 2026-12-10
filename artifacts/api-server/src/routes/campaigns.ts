import { Router, type IRouter } from "express";
import { SearchCampaignsQueryParams, SearchCampaignsResponse } from "@workspace/api-zod";

// LaunchGood API: live campaigns to sponsor an iftar.
// Secrets live in Replit Secrets, never in code:
//   LAUNCHGOOD_CLIENT_ID, LAUNCHGOOD_CLIENT_SECRET
//   LAUNCHGOOD_API_BASE  optional override (default https://api2.launchgood.com)
// Tokens last 15 minutes; we cache and refresh them.

const router: IRouter = Router();
const API_BASE = (process.env.LAUNCHGOOD_API_BASE ?? "https://api2.launchgood.com").replace(/\/$/, "");
const fallbackFor = (q: string) => `https://www.launchgood.com/discover#!?search=${encodeURIComponent(q)}`;

let token: { value: string; expiresAt: number } | null = null;

async function getToken(id: string, secret: string) {
  if (token && Date.now() < token.expiresAt - 60_000) return token.value;
  const res = await fetch(`${API_BASE}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });
  if (!res.ok) throw new Error(`LaunchGood token request failed: ${res.status}`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 900) * 1000 };
  return token.value;
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const pick = (o: Raw, ...keys: string[]) => {
  for (const k of keys) {
    const parts = k.split(".");
    let cur: unknown = o;
    for (const p of parts) cur = cur && typeof cur === "object" ? (cur as Raw)[p] : undefined;
    const s = str(cur) ?? (typeof cur === "number" ? String(cur) : undefined);
    if (s) return s;
  }
  return undefined;
};

/** The exact response shape wasn't documented to us, so read the common field names defensively. */
function normalise(json: unknown) {
  const list: Raw[] = Array.isArray(json)
    ? (json as Raw[])
    : ((json as Raw)?.data as Raw[]) ?? ((json as Raw)?.campaigns as Raw[]) ?? ((json as Raw)?.results as Raw[]) ?? ((json as Raw)?.items as Raw[]) ?? [];
  return (Array.isArray(list) ? list : [])
    .map((c) => {
      const id = pick(c, "id", "uuid", "slug");
      const title = pick(c, "title", "name", "campaign_title");
      const slug = pick(c, "slug", "url_slug");
      const url = pick(c, "url", "link", "public_url", "permalink", "campaign_url") ?? (slug ? `https://www.launchgood.com/campaign/${slug}` : undefined);
      if (!id || !title || !url) return null;
      return {
        id,
        title,
        url,
        organization: pick(c, "organization.name", "organization_name", "org.name", "owner.name", "creator.name") ?? "LaunchGood",
        region: pick(c, "country", "location.country", "location", "region", "city") ?? "",
        text: JSON.stringify(c).toLowerCase(),
      };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
}

const cache = new Map<string, { at: number; campaigns: ReturnType<typeof normalise> }>();

router.get("/campaigns", async (req, res) => {
  const parsed = SearchCampaignsQueryParams.safeParse(req.query);
  const query = (parsed.success && parsed.data.q?.trim()) || "Iraq Ramadan iftar";
  const id = process.env.LAUNCHGOOD_CLIENT_ID;
  const secret = process.env.LAUNCHGOOD_CLIENT_SECRET;

  if (id && secret) {
    try {
      let hit = cache.get(query);
      if (!hit || Date.now() - hit.at > 10 * 60_000) {
        const url = `${API_BASE}/campaigns?${new URLSearchParams({ search: query, q: query, limit: "24" })}`;
        const call = async () => fetch(url, { headers: { Authorization: `Bearer ${await getToken(id, secret)}`, Accept: "application/json" } });
        let r = await call();
        if (r.status === 401) {
          token = null;
          r = await call();
        }
        if (!r.ok) throw new Error(`LaunchGood campaigns failed: ${r.status}`);
        const json = await r.json();
        const all = normalise(json);
        if (!all.length) req.log.warn({ sample: JSON.stringify(json).slice(0, 600) }, "LaunchGood returned no readable campaigns");
        hit = { at: Date.now(), campaigns: all };
        cache.set(query, hit);
      }
      // Prefer campaigns that mention the query's words (e.g. Iraq, iftar, Ramadan)
      const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const ranked = [...hit.campaigns].sort(
        (a, b) => words.filter((w) => b.text.includes(w)).length - words.filter((w) => a.text.includes(w)).length,
      );
      const campaigns = ranked.slice(0, 4).map(({ text: _t, ...c }) => c);
      if (campaigns.length) {
        res.json(SearchCampaignsResponse.parse({ query, status: "live", campaigns, fallbackUrl: fallbackFor(query), note: "Live from LaunchGood" }));
        return;
      }
    } catch (err) {
      req.log.error({ err }, "LaunchGood request failed; serving fallback");
    }
  }

  res.json(
    SearchCampaignsResponse.parse({
      query,
      status: "placeholder",
      campaigns: [],
      fallbackUrl: fallbackFor(query),
      note: id ? "Live campaigns couldn't be loaded just now." : "Add LAUNCHGOOD_CLIENT_ID and LAUNCHGOOD_CLIENT_SECRET to Replit Secrets to show live campaigns.",
    }),
  );
});

export default router;
