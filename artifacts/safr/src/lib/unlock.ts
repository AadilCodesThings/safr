import type { Chapter, Journey } from "@content/journeys";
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

export function nightsAvailable(p: Progress): number {
  const start = new Date(p.startDate).getTime();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const elapsed = Math.max(0, Math.floor((now.getTime() - start) / DAY));
  return elapsed + 1 + (p.demoExtraNights || 0);
}

export type ChapterStatus = "locked" | "available" | "ink" | "gold";

export function chapterStatus(ch: Chapter, p: Progress): ChapterStatus {
  const cp = p.chapters[ch.id];
  if (cp?.stamped) return cp.photo ? "gold" : "ink";
  if (isDemoQuery() || ch.number <= nightsAvailable(p)) return "available";
  return "locked";
}

export function journeyComplete(j: Journey, p: Progress): boolean {
  return j.chapters.length > 0 && j.chapters.every((c) => p.chapters[c.id]?.stamped);
}

export function asset(path: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, "") + path;
}
