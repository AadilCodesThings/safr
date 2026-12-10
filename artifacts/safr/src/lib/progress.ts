import { useEffect, useState } from "react";

export type ChapterProgress = {
  choiceId?: string; // the doorway you're currently walking
  paths?: string[]; // every doorway you've walked
  basket?: string[]; // ingredients gathered in the story, as "dishId::item"
  sharedAt?: string;
  stamped?: boolean;
  stampedAt?: string;
  photo?: string;
};

export type GivingMark = { journeyId: string; label: string; at: string };

/** A seal pressed into the Safarnama: seasonal (e.g. "ramadan-1448") or "storyteller". */
export type Seal = { id: string; name: string; sub: string; at: string };

/** The family's own Safr Story, as they sent it. */
export type MyStory = { name: string; from: string; now: string; dish: string; backHome: string; photo?: string; at: string; status: "sent" };

export type Progress = {
  startDate: string;
  demoExtraNights: number;
  chapters: Record<string, ChapterProgress>;
  giving: GivingMark[];
  seals?: Seal[];
  story?: MyStory;
  menu?: string[]; // recipe-book keys chosen for "tonight's menu"
  begun?: Record<string, string>; // journeyId -> ISO date the journey was begun (its Night I)
};

const KEY = "safr.progress.v1";
const listeners = new Set<() => void>();

function todayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function fresh(): Progress {
  return { startDate: todayIso(), demoExtraNights: 0, chapters: {}, giving: [] };
}

let cache: Progress | null = null;

export function loadProgress(): Progress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Progress>;
      cache = { ...fresh(), ...parsed, chapters: parsed.chapters ?? {}, giving: parsed.giving ?? [] };
      return cache;
    }
  } catch {
    /* storage unavailable */
  }
  cache = fresh();
  saveProgress(cache);
  return cache;
}

export function saveProgress(p: Progress): boolean {
  cache = p;
  let ok = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    ok = false;
  }
  listeners.forEach((l) => l());
  return ok;
}

export function updateProgress(fn: (p: Progress) => Progress): boolean {
  return saveProgress(fn(loadProgress()));
}

export function updateChapter(chapterId: string, patch: Partial<ChapterProgress>): boolean {
  return updateProgress((p) => ({
    ...p,
    chapters: { ...p.chapters, [chapterId]: { ...p.chapters[chapterId], ...patch } },
  }));
}

export function resetProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  cache = null;
  saveProgress(fresh());
}

export function useProgress(): Progress {
  const [p, setP] = useState<Progress>(() => loadProgress());
  useEffect(() => {
    const l = () => setP(loadProgress());
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return p;
}

/** Downscale an uploaded image to max 720px JPEG data URL via an offscreen canvas. */
export function downscaleImage(file: File, max = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}


/** Every doorway walked in a chapter (current choice included). */
export function pathsWalked(cp?: ChapterProgress): string[] {
  const s = new Set(cp?.paths ?? []);
  if (cp?.choiceId) s.add(cp.choiceId);
  return [...s];
}

/** A codex card is kept once the chapter is stamped and its path has been walked. */
export function codexUnlocked(entry: { unlock: string }, cp?: ChapterProgress): boolean {
  return !!cp?.stamped && (entry.unlock === "all" || pathsWalked(cp).includes(entry.unlock));
}

export const basketKey = (dishId: string, item: string) => `${dishId}::${item}`;

/** Press a seal once; returns true if it was new. */
export function addSeal(seal: Omit<Seal, "at">): boolean {
  let added = false;
  updateProgress((p) => {
    if ((p.seals ?? []).some((x) => x.id === seal.id)) return p;
    added = true;
    return { ...p, seals: [...(p.seals ?? []), { ...seal, at: new Date().toISOString() }] };
  });
  return added;
}

/** Begin a journey today (no-op if it has already begun). Night I of that journey is today. */
export function beginJourney(journeyId: string) {
  if (loadProgress().begun?.[journeyId]) return;
  updateProgress((p) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return { ...p, begun: { ...(p.begun ?? {}), [journeyId]: d.toISOString() } };
  });
}
