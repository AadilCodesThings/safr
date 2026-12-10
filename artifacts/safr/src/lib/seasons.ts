// Seasonal seals, read from today's date on the Islamic (Umm al-Qura) calendar.
// Stamping a chapter during a season presses that season's seal into the Safarnama.

export type SeasonId = "ramadan" | "eid-al-fitr" | "dhul-hijjah";
export type Season = { id: SeasonId; name: string; year: number };

const DEMO_KEY = "safr.demo.season.v1";

export function hijriToday(d = new Date()): { year: number; month: number; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(d);
    const n = (t: string) => Number(parts.find((p) => p.type === t)?.value.replace(/[^\d]/g, ""));
    const r = { year: n("year"), month: n("month"), day: n("day") };
    return r.year && r.month && r.day ? r : null;
  } catch {
    return null;
  }
}

/** Demo override so a presenter can show seasonal seals any time of year. */
export function demoSeason(): SeasonId | null {
  try {
    return (sessionStorage.getItem(DEMO_KEY) as SeasonId | null) || null;
  } catch {
    return null;
  }
}
export function setDemoSeason(id: SeasonId | null) {
  try {
    if (id) sessionStorage.setItem(DEMO_KEY, id);
    else sessionStorage.removeItem(DEMO_KEY);
  } catch {
    /* ignore */
  }
}

export function currentSeason(d = new Date()): Season | null {
  const h = hijriToday(d);
  const year = h?.year ?? 1448;
  const demo = demoSeason();
  if (demo) return { id: demo, name: SEASON_NAMES[demo], year };
  if (!h) return null;
  if (h.month === 9) return { id: "ramadan", name: SEASON_NAMES.ramadan, year };
  if (h.month === 10 && h.day <= 3) return { id: "eid-al-fitr", name: SEASON_NAMES["eid-al-fitr"], year };
  if (h.month === 12 && h.day <= 13) return { id: "dhul-hijjah", name: SEASON_NAMES["dhul-hijjah"], year };
  return null;
}

export const SEASON_NAMES: Record<SeasonId, string> = {
  ramadan: "Ramadan",
  "eid-al-fitr": "Eid al-Fitr",
  "dhul-hijjah": "Dhul Hijjah",
};

export const SEASON_HINTS: Record<SeasonId, string> = {
  ramadan: "Stamp any night during Ramadan",
  "eid-al-fitr": "Cook a dish in the first three days of Eid",
  "dhul-hijjah": "Travel a night in the first days of Dhul Hijjah",
};

export const sealId = (s: Season) => `${s.id}-${s.year}`;
