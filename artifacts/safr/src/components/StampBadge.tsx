import { motion } from "framer-motion";
import { Compass, Feather, Flame, Flower2, Leaf, Moon, ScrollText, Sprout, Utensils, Waves, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const SOUVENIR_ICONS: Record<string, LucideIcon> = {
  flower: Flower2,
  waves: Waves,
  utensils: Utensils,
  flame: Flame,
  feather: Feather,
  compass: Compass,
  "🌴": Sprout,
  "📜": ScrollText,
  "🌿": Leaf,
  "✒️": Feather,
  "🥄": Utensils,
  "🪔": Flame,
};

type Props = {
  variant: "ink" | "gold" | "empty";
  label: string;
  sub?: string;
  size?: number;
  animate?: boolean;
  className?: string;
  testId?: string;
};

export function StampBadge({ variant, label, sub = "SAFR", size = 120, animate = false, className, testId }: Props) {
  const id = label.replace(/[^a-z0-9]/gi, "") + variant;
  const color =
    variant === "ink" ? "hsl(224 58% 32%)" : variant === "gold" ? `url(#g-${id})` : "hsl(18 30% 55% / 0.45)";
  const inner = (
    <svg viewBox="0 0 120 120" width={size} height={size} className="block">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(38 72% 36%)" />
          <stop offset="0.35" stopColor="hsl(46 95% 68%)" />
          <stop offset="0.55" stopColor="hsl(38 80% 44%)" />
          <stop offset="0.75" stopColor="hsl(48 95% 76%)" />
          <stop offset="1" stopColor="hsl(34 70% 34%)" />
        </linearGradient>
        <path id={`c-${id}`} d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" />
        <filter id={`r-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={variant === "ink" ? 2.2 : 0.8} />
        </filter>
      </defs>
      <g filter={variant === "empty" ? undefined : `url(#r-${id})`} opacity={variant === "ink" ? 0.88 : 1}>
        {variant === "gold" && <circle cx="60" cy="60" r="56" fill="hsl(42 70% 90%)" />}
        <circle cx="60" cy="60" r="55" fill="none" stroke={color} strokeWidth={variant === "empty" ? 1.5 : 3}
          strokeDasharray={variant === "empty" ? "4 5" : undefined} />
        <circle cx="60" cy="60" r="49" fill="none" stroke={color} strokeWidth="1" />
        <circle cx="60" cy="60" r="31" fill="none" stroke={color} strokeWidth="1.4" />
        <text fill={color} fontSize="9" letterSpacing="2.4" fontFamily="Spline Sans Mono, monospace" fontWeight="500">
          <textPath href={`#c-${id}`} startOffset="0">
            {`${label.toUpperCase()} \u00B7 ${sub} \u00B7 `}
          </textPath>
        </text>
        {/* eight-point star ornament */}
        <g transform="translate(60 60)" fill={variant === "empty" ? "none" : color} stroke={color} strokeWidth="1">
          <rect x="-13" y="-13" width="26" height="26" opacity={variant === "empty" ? 1 : 0.9} />
          <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" opacity={variant === "empty" ? 1 : 0.9} />
          <circle r="6" fill={variant === "gold" ? "hsl(42 70% 90%)" : variant === "ink" ? "hsl(42 60% 96%)" : "none"} />
        </g>
      </g>
    </svg>
  );
  if (!animate || variant === "empty")
    return (
      <div data-testid={testId} className={cn("inline-block", variant === "ink" && "ink-tilt", className)}>
        {inner}
      </div>
    );
  return (
    <motion.div
      data-testid={testId}
      className={cn("inline-block", className)}
      initial={{ scale: 1.8, opacity: 0, rotate: 8 }}
      animate={{ scale: 1, opacity: 1, rotate: variant === "ink" ? -6 : 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
    >
      {inner}
    </motion.div>
  );
}

export function SouvenirIcon({ icon, className }: { icon: string; className?: string }) {
  const I = SOUVENIR_ICONS[icon] ?? Moon;
  return <I className={className} strokeWidth={1.5} />;
}
