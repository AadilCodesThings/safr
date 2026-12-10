import { useEffect, useState } from "react";
import { asset } from "./unlock";

// Ambient sound + the adhan. Files live in /public/audio/. If a file is
// missing or the browser blocks playback, everything fails silently.

const KEY = "safr.sound.v1";
const listeners = new Set<() => void>();
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
})();

export function isSoundOn() {
  return enabled;
}

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  if (!on) {
    fadeTo(ambient, 0, 400, () => ambient?.pause());
    adhan?.pause();
  } else if (ambient) {
    void ambient.play().catch(() => {});
    fadeTo(ambient, AMBIENT_VOL, 1200);
  }
  listeners.forEach((l) => l());
}

export function useSound(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(enabled);
  useEffect(() => {
    const l = () => setOn(enabled);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return [on, setSound];
}

const AMBIENT_VOL = 0.45;
let ambient: HTMLAudioElement | null = null;
let ambientSrc = "";
let adhan: HTMLAudioElement | null = null;
const fades = new WeakMap<HTMLAudioElement, number>();

function fadeTo(el: HTMLAudioElement | null, target: number, ms: number, done?: () => void) {
  if (!el) return;
  const prev = fades.get(el);
  if (prev) window.clearInterval(prev);
  const start = el.volume;
  const steps = Math.max(1, Math.round(ms / 40));
  let i = 0;
  const id = window.setInterval(() => {
    i++;
    el.volume = Math.min(1, Math.max(0, start + ((target - start) * i) / steps));
    if (i >= steps) {
      window.clearInterval(id);
      fades.delete(el);
      done?.();
    }
  }, 40);
  fades.set(el, id);
}

/** Start (or switch to) a looping ambient bed for the current chapter. */
export function playAmbient(src?: string) {
  if (!src) return stopAmbient();
  const url = asset(src);
  if (ambient && ambientSrc === url) {
    if (enabled) {
      void ambient.play().catch(() => {});
      fadeTo(ambient, AMBIENT_VOL, 1200);
    }
    return;
  }
  stopAmbient();
  const el = new Audio(url);
  el.loop = true;
  el.volume = 0;
  el.addEventListener("error", () => {
    /* missing file: stay silent */
  });
  ambient = el;
  ambientSrc = url;
  if (enabled) {
    void el.play().catch(() => {});
    fadeTo(el, AMBIENT_VOL, 1800);
  }
}

export function stopAmbient() {
  const el = ambient;
  ambient = null;
  ambientSrc = "";
  if (el) fadeTo(el, 0, 600, () => el.pause());
  if (adhan) {
    adhan.pause();
    adhan = null;
  }
}

/** The call to prayer, once. Ducks the ambient bed while it plays. */
export function playAdhan() {
  if (!enabled) return;
  if (adhan && !adhan.paused) return;
  const el = new Audio(asset("/audio/adhan.mp3"));
  el.volume = 0.9;
  adhan = el;
  fadeTo(ambient, 0.12, 1500);
  el.addEventListener("ended", () => fadeTo(ambient, AMBIENT_VOL, 2500));
  el.addEventListener("error", () => fadeTo(ambient, AMBIENT_VOL, 800));
  void el.play().catch(() => fadeTo(ambient, AMBIENT_VOL, 800));
}
