import { motion } from "framer-motion";
import { Glyph, SOUVENIR_GLYPH } from "./ornament";
import { cn } from "@/lib/utils";

type Props = {
  variant: "ink" | "gold" | "empty";
  label: string;
  sub?: string;
  size?: number;
  animate?: boolean;
  className?: string;
  testId?: string;
  center?: string; // text in the middle, instead of the night's numeral
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** Eight-point star stamp. Ink = lapis impression, gold = matte gilt. */
export function StampBadge({ variant, label, sub = "SAFR", size = 120, animate = false, className, testId, center: centerText }: Props) {
  const id = (label + sub).replace(/[^a-z0-9]/gi, "") + variant;
  const nightNum = Number((sub.match(/\d+/) ?? [""])[0]);
  const center = centerText ?? (nightNum ? ROMAN[nightNum] ?? String(nightNum) : "");
  const ink = "hsl(221 52% 30%)";
  const gold = "hsl(38 56% 47%)";
  const stroke = variant === "ink" ? ink : variant === "gold" ? gold : "hsl(20 30% 35% / 0.5)";
  const text = variant === "gold" ? "hsl(38 45% 96%)" : stroke;

  const inner = (
    <svg viewBox="-60 -60 120 120" width={size} height={size} className="block overflow-visible">
      <defs>
        <path id={`c-${id}`} d="M0,0 m-33,0 a33,33 0 1,1 66,0 a33,33 0 1,1 -66,0" />
        <filter id={`r-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
      </defs>
      <g filter={variant === "ink" ? `url(#r-${id})` : undefined} opacity={variant === "ink" ? 0.92 : 1}>
        {/* star body */}
        <g fill={variant === "gold" ? gold : "none"} stroke={stroke} strokeWidth={variant === "empty" ? 1 : 1.6}
          strokeDasharray={variant === "empty" ? "3 4" : undefined}>
          <rect x="-40" y="-40" width="80" height="80" />
          <rect x="-40" y="-40" width="80" height="80" transform="rotate(45)" />
        </g>
        {variant === "gold" && (
          <g fill="none" stroke="hsl(38 45% 96% / 0.55)" strokeWidth="0.8">
            <rect x="-36" y="-36" width="72" height="72" />
            <rect x="-36" y="-36" width="72" height="72" transform="rotate(45)" />
          </g>
        )}
        <circle r="41" fill="none" stroke={variant === "gold" ? "hsl(38 45% 96% / 0.6)" : stroke} strokeWidth="0.8" opacity={variant === "empty" ? 0 : 1} />
        {variant !== "empty" && (
          <text fill={text} fontSize="6.4" letterSpacing="1.6" fontFamily="Instrument Sans, sans-serif" fontWeight="500">
            <textPath href={`#c-${id}`} startOffset="0">{`${label.toUpperCase()} · ${sub} · `}</textPath>
          </text>
        )}
        <circle r="23" fill="none" stroke={variant === "gold" ? "hsl(38 45% 96% / 0.7)" : stroke} strokeWidth="0.8" />
        <text y={center.length > 3 ? 5 : 7} textAnchor="middle" fill={text} fontSize={center.length > 3 ? 13 : 20} fontFamily="Newsreader, serif" fontStyle="italic">
          {center}
        </text>
      </g>
    </svg>
  );

  if (!animate || variant === "empty")
    return (
      <div data-testid={testId} className={cn("inline-block", variant === "ink" && "-rotate-6", className)}>
        {inner}
      </div>
    );
  return (
    <motion.div
      data-testid={testId}
      className={cn("inline-block", className)}
      initial={{ scale: 2.2, opacity: 0, rotate: 12, y: -40 }}
      animate={{ scale: 1, opacity: 1, rotate: variant === "ink" ? -6 : 0, y: 0 }}
      transition={{ type: "spring", stiffness: 520, damping: 22, mass: 1.1 }}
    >
      {inner}
    </motion.div>
  );
}

export function SouvenirIcon({ icon, className }: { icon: string; className?: string }) {
  return <Glyph name={SOUVENIR_GLYPH[icon] ?? "paper"} className={className} size={22} />;
}
