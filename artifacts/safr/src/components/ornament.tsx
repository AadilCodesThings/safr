import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/unlock";
import { cropStyle, type Crop } from "@/lib/scenes";

/** Eight-point star (khatam): two overlapping squares. Used sparingly. */
export function Star8({
  size = 16,
  className,
  filled = false,
  strokeWidth = 1,
  style,
}: {
  size?: number;
  className?: string;
  filled?: boolean;
  strokeWidth?: number;
  style?: CSSProperties;
}) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={className} style={style} aria-hidden>
      <polygon points="0.00,-10.60 3.10,-7.50 7.50,-7.50 7.50,-3.10 10.60,0.00 7.50,3.10 7.50,7.50 3.10,7.50 0.00,10.60 -3.10,7.50 -7.50,7.50 -7.50,3.10 -10.60,0.00 -7.50,-3.10 -7.50,-7.50 -3.10,-7.50" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" strokeLinejoin="miter" />
    </svg>
  );
}

/** Gold hairline with a small star at its centre. */
export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 text-[hsl(var(--gold))]", className)} aria-hidden>
      <span className="h-px flex-1 bg-current opacity-60" />
      <Star8 size={16} />
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  );
}

const ARCH_PATH = "M0 140V52C0 22 26 7 50 0C74 7 100 22 100 52V140Z";

/** A cropped painting inside a pointed arch, with an optional gold outline. */
export function ArchImage({
  crop,
  aspect,
  alt = "",
  className,
  imgClassName,
  outline = true,
  style,
  children,
}: {
  crop: Crop;
  aspect: number; // box height / width
  alt?: string;
  className?: string;
  imgClassName?: string;
  outline?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div className={cn("relative", className)} style={style}>
      <div className="arch absolute inset-0 overflow-hidden">
        <div role={alt ? "img" : undefined} aria-label={alt || undefined} className={cn("h-full w-full", imgClassName)} style={cropStyle(crop, aspect, asset)} />
        {children}
      </div>
      {outline && <ArchOutline className="pointer-events-none absolute -inset-[7px] text-[hsl(var(--gold))]" />}
    </div>
  );
}

/** Just the arch line (scales to its box). */
export function ArchOutline({ className, strokeWidth = 1 }: { className?: string; strokeWidth?: number }) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
        <path d={ARCH_PATH} fill="none" stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Small corner ornament for manuscript margins. */
export function Corner({ className, flip = "" }: { className?: string; flip?: "" | "x" | "y" | "xy" }) {
  const sx = flip.includes("x") ? -1 : 1;
  const sy = flip.includes("y") ? -1 : 1;
  return (
    <svg viewBox="0 0 40 40" width={28} height={28} className={className} aria-hidden style={{ transform: `scale(${sx},${sy})` }}>
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <path d="M2 38V2H38" />
        <path d="M8 38V8H38" opacity="0.5" />
        <rect x="11" y="11" width="7" height="7" transform="rotate(45 14.5 14.5)" />
      </g>
    </svg>
  );
}

/** Minimal line glyphs used instead of stock icons. */
export function Glyph({ name, className, size = 20 }: { name: GlyphName; className?: string; size?: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.25, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <g {...common}>{GLYPHS[name]}</g>
    </svg>
  );
}

export type GlyphName =
  | "date" | "paper" | "sprig" | "quill" | "paddle" | "lamp"
  | "sound-on" | "sound-off" | "read" | "pause" | "back" | "arrow" | "lock" | "camera" | "pin" | "basket";

const GLYPHS: Record<GlyphName, ReactNode> = {
  date: <><ellipse cx="12" cy="13" rx="4.5" ry="7" /><path d="M12 6c0-2 1-3 2.5-3.5" /></>,
  paper: <><path d="M6 3h9l3 3v15H6z" /><path d="M9 9h6M9 12h6M9 15h4" /></>,
  sprig: <><path d="M12 21V6" /><path d="M12 9c-3-1-5-3-5-5 3 0 5 2 5 5zM12 13c3-1 5-3 5-5-3 0-5 2-5 5zM12 17c-3-1-5-3-5-5 3 0 5 2 5 5z" /></>,
  quill: <><path d="M5 19c4-8 9-13 15-15-1 6-6 11-14 14" /><path d="M4 20l3-3" /></>,
  paddle: <><ellipse cx="12" cy="6.5" rx="3" ry="4" /><path d="M12 10.5V21" /></>,
  lamp: <><path d="M4 14c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3z" /><path d="M20 14l2-1M12 11c0-2 1-4 0-6" /></>,
  "sound-on": <><path d="M4 10h3l5-4v12l-5-4H4z" /><path d="M16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11" /></>,
  "sound-off": <><path d="M4 10h3l5-4v12l-5-4H4z" /><path d="M16 10l4 4M20 10l-4 4" /></>,
  read: <><path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z" /></>,
  pause: <><path d="M9 6v12M15 6v12" /></>,
  back: <><path d="M19 12H5M10 7l-5 5 5 5" /></>,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  lock: <><rect x="6" y="11" width="12" height="9" /><path d="M8.5 11V8a3.5 3.5 0 017 0v3" /></>,
  camera: <><path d="M4 8h3l2-2h6l2 2h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  pin: <><path d="M12 21s-6-6.5-6-11a6 6 0 0112 0c0 4.5-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></>,
  basket: <><path d="M4 10h16l-2 10H6z" /><path d="M8 10l3-6M16 10l-3-6" /></>,
};

export const SOUVENIR_GLYPH: Record<string, GlyphName> = {
  "🌴": "date",
  "📜": "paper",
  "🌿": "sprig",
  "✒️": "quill",
  "🥄": "paddle",
  "🪔": "lamp",
};
