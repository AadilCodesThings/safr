import { journeys, type Chapter, type Journey } from "@content/journeys";
import type { Progress } from "./progress";

const DAY = 86_400_000;
const DEMO_SESSION_KEY = "safr.demo.v1";

export function isDemoQuery(): boolean {
  try {
    const hasParam = new URLSearchParams(window.location.search).get("demo") === "1";
    if (hasParam) {
      sessionStorage.setItem(DEMO_SESSION_KEY, "1");
      return true;
    }
    return sessionStorage.getItem(DEMO_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

const journeyOf = (ch: Chapter) => journeys.find((j) => j.chapters.some((c) => c.id === ch.id));

/** When a journey's Night I was: the day it was begun (older progress falls back to the first visit). */
export function journeyStart(p: Progress, journeyId?: string): string | null {
  if (!journeyId) return p.startDate;
  const begun = p.begun?.[journeyId];
  if (begun) return begun;
  const j = journeys.find((x) => x.id === journeyId);
  const touched = j?.chapters.some((c) => p.chapters[c.id]?.stamped || p.chapters[c.id]?.choiceId);
  return touched ? p.startDate : null;
}

export function hasBegun(p: Progress, journeyId: string) {
  return journeyStart(p, journeyId) !== null;
}

/** Which night of a journey it is. A journey not yet begun is always on Night I. */
export function nightsAvailable(p: Progress, journeyId?: string): number {
  const startIso = journeyStart(p, journeyId);
  if (!startIso) return 1 + (p.demoExtraNights || 0);
  const start = new Date(startIso).getTime();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const elapsed = Math.max(0, Math.floor((now.getTime() - start) / DAY));
  return elapsed + 1 + (p.demoExtraNights || 0);
}

export type ChapterStatus = "locked" | "available" | "ink" | "gold";

export function chapterStatus(ch: Chapter, p: Progress): ChapterStatus {
  const cp = p.chapters[ch.id];
  if (cp?.stamped) return cp.photo ? "gold" : "ink";
  if (isDemoQuery() || ch.number <= nightsAvailable(p, journeyOf(ch)?.id)) return "available";
  return "locked";
}

/** The next chapter to read in a journey, and whether it's open tonight. */
export function nextChapter(j: Journey, p: Progress) {
  const ch = j.chapters.find((c) => !p.chapters[c.id]?.stamped);
  if (!ch) return null;
  return { chapter: ch, open: chapterStatus(ch, p) === "available" };
}

export function journeyComplete(j: Journey, p: Progress): boolean {
  return j.chapters.length > 0 && j.chapters.every((c) => p.chapters[c.id]?.stamped);
}

export function asset(path: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, "") + path;
}

/** Turn demo mode (every night open) on or off for this browser session. */
export function setDemoMode(on: boolean) {
  try {
    if (on) sessionStorage.setItem(DEMO_SESSION_KEY, "1");
    else sessionStorage.removeItem(DEMO_SESSION_KEY);
    if (!on) {
      const u = new URL(window.location.href);
      if (u.searchParams.has("demo")) {
        u.searchParams.delete("demo");
        window.history.replaceState(null, "", u.toString());
      }
    }
  } catch {
    /* ignore */
  }
}
