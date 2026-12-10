import { Router, type IRouter } from "express";
import { GetVerseParams, GetVerseResponse } from "@workspace/api-zod";

// Quran Foundation Content API (scholar-reviewed text behind Quran.com).
// Secrets live in Replit Secrets, never in code:
//   QF_CLIENT_ID, QF_CLIENT_SECRET   (required for live verses)
//   QF_ENV            "production" (default, all 114 surahs) or "prelive" (Surahs 1–2 only)
//   QF_TRANSLATION_ID translation resource id (default 20, Saheeh International)
//   QF_AUTH_URL / QF_API_BASE  optional overrides if the endpoints change

const router: IRouter = Router();
const VERSE_KEY_REGEX = /^\d{1,3}:\d{1,3}$/;

const ENV = (process.env.QF_ENV ?? "production").toLowerCase();
const AUTH_URL =
  process.env.QF_AUTH_URL ??
  (ENV === "prelive" ? "https://prelive-oauth2.quran.foundation/oauth2/token" : "https://oauth2.quran.foundation/oauth2/token");
const API_BASE =
  process.env.QF_API_BASE ??
  (ENV === "prelive" ? "https://apis-prelive.quran.foundation/content/api/v4" : "https://apis.quran.foundation/content/api/v4");
const TRANSLATION_ID = process.env.QF_TRANSLATION_ID ?? "20";

let token: { value: string; expiresAt: number } | null = null;

async function getToken(clientId: string, secret: string): Promise<string> {
  if (token && Date.now() < token.expiresAt - 60_000) return token.value;
  const res = await fetch(AUTH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "content" }),
  });
  if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return token.value;
}

const cache = new Map<string, { arabicText: string; translation: string; translator: string | null }>();

function stripTags(s: string) {
  return s.replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

async function fetchVerse(key: string, clientId: string, secret: string) {
  const hit = cache.get(key);
  if (hit) return hit;
  const url = `${API_BASE}/verses/by_key/${encodeURIComponent(key)}?fields=text_uthmani&translations=${TRANSLATION_ID}&translation_fields=resource_name`;
  const doFetch = async () =>
    fetch(url, { headers: { "x-auth-token": await getToken(clientId, secret), "x-client-id": clientId, Accept: "application/json" } });
  let res = await doFetch();
  if (res.status === 401) {
    token = null; // expired or revoked: retry once with a fresh token
    res = await doFetch();
  }
  if (!res.ok) throw new Error(`Verse request failed: ${res.status}`);
  const json = (await res.json()) as {
    verse?: { text_uthmani?: string; translations?: { text?: string; resource_name?: string }[] };
  };
  const v = json.verse;
  const t = v?.translations?.[0];
  if (!v?.text_uthmani || !t?.text) throw new Error("Verse response missing text");
  const out = { arabicText: v.text_uthmani, translation: stripTags(t.text), translator: t.resource_name ?? null };
  cache.set(key, out);
  return out;
}

router.get("/verse/:key", async (req, res) => {
  const parsed = GetVerseParams.safeParse(req.params);
  if (!parsed.success || !VERSE_KEY_REGEX.test(parsed.data.key)) {
    req.log.warn({ key: req.params.key }, "Invalid verse key requested");
    res.status(400).json({ error: "Verse key must be in surah:ayah format (for example, 2:183)." });
    return;
  }
  const { key } = parsed.data;
  const clientId = process.env.QF_CLIENT_ID;
  const secret = process.env.QF_CLIENT_SECRET;

  if (clientId && secret) {
    try {
      const verse = await fetchVerse(key, clientId, secret);
      res.json(GetVerseResponse.parse({ key, status: "live", ...verse, note: "Quran Foundation" }));
      return;
    } catch (err) {
      req.log.error({ err, key }, "Quran Foundation request failed; serving placeholder");
    }
  }

  res.json(
    GetVerseResponse.parse({
      key,
      status: "placeholder",
      arabicText: null,
      translation: null,
      translator: null,
      note: clientId ? "The verse couldn't be loaded just now." : "Add QF_CLIENT_ID and QF_CLIENT_SECRET to Replit Secrets to load the verse.",
    }),
  );
});

export default router;
