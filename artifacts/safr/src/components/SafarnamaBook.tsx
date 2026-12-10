import { motion } from "framer-motion";

/** A small emblem: a closed journal with a lapis cover, gold arch and eight-point star. */
export function SafarnamaBook({ size = 132 }: { size?: number }) {
  const gold = "hsl(38 56% 47%)";
  const lapis = "hsl(221 52% 26%)";
  return (
    <motion.svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      initial={{ opacity: 0, y: 12, rotate: -4 }}
      whileInView={{ opacity: 1, y: 0, rotate: -4 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      data-testid="illustration-safarnama-book"
      aria-hidden
    >
      {/* page block */}
      <rect x="20" y="16" width="88" height="114" rx="2" fill="#efe6d4" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="104" y1={22 + i * 2.4} x2="104" y2={124 - i * 2.4} stroke="hsl(20 30% 45% / 0.25)" strokeWidth="0.6" transform={`translate(${i * 1.3} 0)`} />
      ))}
      {/* cover */}
      <rect x="12" y="10" width="90" height="118" rx="3" fill={lapis} />
      <rect x="12" y="10" width="9" height="118" rx="2" fill="hsl(221 52% 20%)" />
      {/* gold frame and arch */}
      <rect x="27" y="18" width="68" height="102" fill="none" stroke={gold} strokeWidth="0.9" />
      <path d="M36 112V58C36 44 48 37 61 33C74 37 86 44 86 58V112Z" fill="none" stroke={gold} strokeWidth="1.1" />
      {/* eight-point star */}
      <g transform="translate(61 72)" fill="none" stroke={gold} strokeWidth="1.1">
        <rect x="-11" y="-11" width="22" height="22" />
        <rect x="-11" y="-11" width="22" height="22" transform="rotate(45)" />
        <circle r="4.5" fill={gold} stroke="none" />
      </g>
      {/* title rule */}
      <line x1="46" y1="100" x2="76" y2="100" stroke={gold} strokeWidth="0.8" />
      <line x1="50" y1="104" x2="72" y2="104" stroke={gold} strokeWidth="0.6" opacity="0.6" />
      {/* ribbon bookmark */}
      <path d="M78 128V138L82 134.5L86 138V128Z" fill="hsl(16 55% 44%)" />
      {/* strap */}
      <rect x="98" y="62" width="10" height="16" rx="1.5" fill="hsl(20 38% 24%)" />
      <circle cx="104" cy="70" r="1.6" fill={gold} />
    </motion.svg>
  );
}
