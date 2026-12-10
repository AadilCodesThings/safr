// Presentation config for each chapter's cinematic scroll.
// Content (story, codex, recipes) lives in /content/journeys.ts — this file
// only decides how a chapter *looks and sounds*.

export type SkyKey = {
  at: number; // scroll progress 0..1
  top: string;
  bottom: string;
  far: string;
  mid: string;
  near: string;
  orbY: number; // 0 (top) .. 1 (bottom) of the scene
  orbOpacity: number;
  orb: string;
  stars: number;
  lamps: number;
  text: string; // story text colour
  shadow: string; // text halo colour
  scrim: number; // darkening behind the text, 0..1
};

export type Closeup = { afterBeat: number; crop: keyof typeof CROPS; grade?: "night" | "dusk" };

/** A word in the story you can tap to gather an ingredient for tonight's dish. */
export type Collectible = { term: string; dishId: string; item: string; label: string };

export type SceneConfig = {
  collect: Collectible[];
  doors: Record<string, keyof typeof CROPS>; // option id -> painting glimpsed through the doorway
  givingLine?: string; // a narrative prompt to give, shown at Tonight's Table
  foreground: "street" | "arcade" | "river";
  orb: "sun" | "moon";
  sky: SkyKey[];
  closeups: Closeup[];
  ambient?: string; // /audio/*.mp3
  adhan: boolean; // play the adhan at the closing moment
};

const AFTERNOON_TO_MAGHRIB: SkyKey[] = [
  { at: 0, top: "#efd3a0", bottom: "#f6e4c2", far: "#c79a6e", mid: "#99694a", near: "#5b3a28", orbY: 0.3, orbOpacity: 1, orb: "#f9d48a", stars: 0, lamps: 0, text: "#2b1d15", shadow: "rgba(255,240,210,0.65)", scrim: 0 },
  { at: 0.45, top: "#e6a46a", bottom: "#f2c98e", far: "#a7714f", mid: "#774a33", near: "#40281b", orbY: 0.5, orbOpacity: 1, orb: "#f7bf6a", stars: 0, lamps: 0.15, text: "#2b1d15", shadow: "rgba(255,240,210,0.65)", scrim: 0 },
  { at: 0.75, top: "#6c4c7b", bottom: "#e4895c", far: "#5d3d4c", mid: "#3d2835", near: "#241821", orbY: 0.74, orbOpacity: 1, orb: "#ffb877", stars: 0.1, lamps: 0.6, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
  { at: 1, top: "#202647", bottom: "#704a66", far: "#2d2a44", mid: "#1e1b30", near: "#131121", orbY: 0.9, orbOpacity: 0, orb: "#ff9d6b", stars: 0.7, lamps: 1, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
];

const DUSK_TO_EVENING: SkyKey[] = [
  { at: 0, top: "#8a6a88", bottom: "#efa56d", far: "#6c4a55", mid: "#4a3039", near: "#2b1c22", orbY: 0.66, orbOpacity: 1, orb: "#ffc184", stars: 0, lamps: 0.5, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
  { at: 0.55, top: "#3a345f", bottom: "#bf6f5a", far: "#3b3148", mid: "#271f33", near: "#171320", orbY: 0.86, orbOpacity: 0.6, orb: "#ff9d6b", stars: 0.3, lamps: 0.85, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
  { at: 1, top: "#161a33", bottom: "#3d2d49", far: "#24223a", mid: "#18162a", near: "#0e0d19", orbY: 0.95, orbOpacity: 0, orb: "#ff9d6b", stars: 0.85, lamps: 1, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
];

const NIGHT_TO_PREDAWN: SkyKey[] = [
  { at: 0, top: "#0e1330", bottom: "#28244d", far: "#211f3c", mid: "#16152b", near: "#0c0b18", orbY: 0.3, orbOpacity: 0.95, orb: "#f3ead2", stars: 1, lamps: 1, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
  { at: 0.6, top: "#0b1028", bottom: "#1b2347", far: "#1b1d38", mid: "#121428", near: "#0a0a16", orbY: 0.2, orbOpacity: 0.9, orb: "#f3ead2", stars: 0.9, lamps: 0.9, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
  { at: 1, top: "#1c2d5a", bottom: "#6c80a6", far: "#2d3657", mid: "#1d233d", near: "#11152a", orbY: 0.16, orbOpacity: 0.45, orb: "#f3ead2", stars: 0.25, lamps: 0.55, text: "#f7efe0", shadow: "rgba(12,8,16,0.6)", scrim: 0.35 },
];

export const SCENES: Record<string, SceneConfig> = {
  "baghdad-1": {
    collect: [
      { term: "rose syrup", dishId: "dates-julab", item: "Rose water", label: "Rose water" },
      { term: "saffron", dishId: "dates-julab", item: "Saffron or cardamom (optional)", label: "Saffron" },
      { term: "dates", dishId: "dates-julab", item: "Dates", label: "Dates" },
    ],
    doors: { "baghdad-1-dates": "river", "baghdad-1-books": "arcade" },
    foreground: "street",
    orb: "sun",
    sky: AFTERNOON_TO_MAGHRIB,
    closeups: [
      { afterBeat: 0, crop: "domes" },
      { afterBeat: 3, crop: "arcade" },
    ],
    ambient: "/audio/market.mp3",
    adhan: true,
  },
  "baghdad-2": {
    collect: [
      { term: "meat", dishId: "sikbaj", item: "Lamb shoulder or beef chuck, cubed", label: "Lamb" },
      { term: "vinegar", dishId: "sikbaj", item: "Apple cider or date vinegar", label: "Vinegar" },
      { term: "date syrup", dishId: "sikbaj", item: "Date syrup", label: "Date syrup" },
      { term: "honey", dishId: "sikbaj", item: "Date syrup", label: "Date syrup" },
      { term: "fig tree", dishId: "sikbaj", item: "Dried figs or raisins", label: "Figs" },
      { term: "saffron", dishId: "sikbaj", item: "Saffron", label: "Saffron" },
    ],
    doors: { "baghdad-2-kitchen": "arcade", "baghdad-2-courtyard": "domes" },
    foreground: "arcade",
    orb: "sun",
    sky: DUSK_TO_EVENING,
    closeups: [
      { afterBeat: 1, crop: "arcade", grade: "dusk" },
      { afterBeat: 3, crop: "domes", grade: "dusk" },
    ],
    ambient: "/audio/courtyard.mp3",
    adhan: true,
  },
  "baghdad-3": {
    collect: [
      { term: "wheat", dishId: "harees", item: "Whole wheat berries or pearled wheat, soaked overnight", label: "Whole wheat" },
      { term: "meat", dishId: "harees", item: "Bone-in chicken or lamb", label: "Meat" },
      { term: "almond pastries", dishId: "lauzinaj", item: "Ground almonds", label: "Almonds" },
      { term: "syrup", dishId: "lauzinaj", item: "Syrup: sugar, water, rose water", label: "Syrup" },
    ],
    doors: { "baghdad-3-harisa": "arcade", "baghdad-3-river": "river" },
    givingLine: "Umm Hasan's pot fed half the street. Tonight, fill a bowl for a family in Iraq.",
    foreground: "river",
    orb: "moon",
    sky: NIGHT_TO_PREDAWN,
    closeups: [
      { afterBeat: 2, crop: "arcade", grade: "night" },
      { afterBeat: 4, crop: "river", grade: "night" },
    ],
    ambient: "/audio/night.mp3",
    adhan: false,
  },
};

export const DEFAULT_SCENE: SceneConfig = SCENES["baghdad-1"];

/** Static palettes for non-scrolling screens (home, journey map). */
export const STATIC_DUSK = AFTERNOON_TO_MAGHRIB[2];
export const CHAPTER_TINT: Record<string, SkyKey> = {
  "baghdad-1": AFTERNOON_TO_MAGHRIB[1],
  "baghdad-2": DUSK_TO_EVENING[1],
  "baghdad-3": NIGHT_TO_PREDAWN[0],
};

/**
 * Crops of the square cover paintings, chosen to avoid the painted lettering.
 * Coordinates are in a 400×400 space: centre (cx, cy) and visible width w.
 */
export type Crop = { src: string; cx: number; cy: number; w: number };

export const CROPS = {
  domes: { src: "/images/baghdad-cover.png", cx: 150, cy: 160, w: 180 },
  arcade: { src: "/images/baghdad-cover.png", cx: 145, cy: 235, w: 170 },
  river: { src: "/images/baghdad-cover.png", cx: 215, cy: 255, w: 150 },
  baghdad: { src: "/images/baghdad-cover.png", cx: 200, cy: 195, w: 226 },
  cordoba: { src: "/images/cordoba-cover.png", cx: 200, cy: 197, w: 223 },
  cairo: { src: "/images/cairo-storytime-cover.png", cx: 205, cy: 266, w: 163 },
} satisfies Record<string, Crop>;

/** CSS background that shows `crop` filling a box of the given height/width ratio. */
export function cropStyle(crop: Crop, aspect: number, base: (p: string) => string) {
  const zoom = 400 / crop.w; // image width relative to box width
  const fx = 1 / zoom;
  const fy = Math.min(0.999, aspect / zoom);
  const left = Math.min(Math.max(crop.cx / 400 - fx / 2, 0), 1 - fx);
  const top = Math.min(Math.max(crop.cy / 400 - fy / 2, 0), 1 - fy);
  return {
    backgroundImage: `url(${base(crop.src)})`,
    backgroundSize: `${zoom * 100}% auto`,
    backgroundPosition: `${fx >= 1 ? 50 : (left / (1 - fx)) * 100}% ${fy >= 1 ? 50 : (top / (1 - fy)) * 100}%`,
    backgroundRepeat: "no-repeat",
  } as const;
}
