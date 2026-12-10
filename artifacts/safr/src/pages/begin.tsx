import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { getDishById, journeys, type Journey } from "@content/journeys";
import { Stars } from "@/components/Skyline";
import { Glyph, Star8 } from "@/components/ornament";
import { beginJourney, pathsWalked, useProgress } from "@/lib/progress";
import { chapterStatus, hasBegun, journeyComplete, nextChapter, nightsAvailable, type ChapterStatus } from "@/lib/unlock";
import { cn } from "@/lib/utils";

// Each journey is a constellation; each star is a night. Coordinates in a 1000×620 sky.
type Pt = [number, number];
const LAYOUT: Record<string, { stars: Pt[]; label: Pt; labelAlign?: "start" | "middle" | "end" }> = {
  "baghdad-950": { stars: [[350, 365], [500, 280], [650, 355]], label: [500, 478] },
  "cordoba-1000": { stars: [[110, 300], [160, 262], [215, 292], [190, 345], [250, 330]], label: [180, 398] },
  "storytime-cairo-baker": { stars: [[760, 470], [812, 500], [862, 468], [905, 512]], label: [835, 562] },
  "ramadan-route": {
    stars: Array.from({ length: 30 }, (_, i) => {
      const t = i / 29;
      return [70 + t * 860, 150 - Math.sin(t * Math.PI) * 70 + (i % 3) * 6] as Pt;
    }),
    label: [500, 176],
  },
};
// Order around the rotating sky (Baghdad starts in the middle, with neighbours on both sides)
const SKY_ORDER = ["cordoba-1000", "baghdad-950", "storytime-cairo-baker", "ramadan-route"];
const skyJourneys = () => SKY_ORDER.map((id) => journeys.find((j) => j.id === id)).filter((j): j is Journey => !!j);
const LATER_NIGHTS: Record<string, number> = { "cordoba-1000": 5, "storytime-cairo-baker": 4, "ramadan-route": 30 };
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const GOLD = "#e7c27c";
const IVORY = "#f7efe0";

function statusLabel(st: ChapterStatus, number: number, night: number) {
  if (st === "gold") return "Gilded";
  if (st === "ink") return "Pressed in ink";
  if (st === "available") return "Open tonight";
  const d = number - night;
  return d === 1 ? "Opens tomorrow" : `Opens in ${d} nights`;
}

function Constellation({ j, selected, dimmed, onSelect, hideLabel = false }: { j: Journey; selected: boolean; dimmed: boolean; onSelect: () => void; hideLabel?: boolean }) {
  const p = useProgress();
  const L = LAYOUT[j.id];
  if (!L) return null;
  const playable = j.status === "playable";
  const sts = j.chapters.map((c) => chapterStatus(c, p));
  const cx = L.stars.reduce((a, s) => a + s[0], 0) / L.stars.length;
  const cy = L.stars.reduce((a, s) => a + s[1], 0) / L.stars.length;

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={`${j.title}${playable ? "" : ", arriving on a later night"}`}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect()}
      data-testid={`constellation-${j.id}`}
      className="cursor-pointer outline-none"
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      animate={{ scale: selected ? 1.08 : 1, opacity: dimmed ? 0.38 : 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* generous invisible hit area */}
      <rect x={Math.min(...L.stars.map((s) => s[0])) - 40} y={Math.min(...L.stars.map((s) => s[1])) - 40}
        width={Math.max(...L.stars.map((s) => s[0])) - Math.min(...L.stars.map((s) => s[0])) + 80}
        height={Math.max(...L.stars.map((s) => s[1])) - Math.min(...L.stars.map((s) => s[1])) + 110} fill="transparent" />
      {/* the path between nights */}
      <polyline points={L.stars.map((s) => s.join(",")).join(" ")} fill="none" stroke={GOLD} strokeOpacity={playable ? 0.7 : 0.3}
        strokeWidth={playable ? 1.2 : 0.8} strokeDasharray={playable ? undefined : "2 5"} />

      {L.stars.map(([x, y], i) => {
        const ch = j.chapters[i];
        const st = sts[i];
        const done = st === "ink" || st === "gold";
        const open = st === "available";
        const r = playable ? (done || open ? 10 : 8) : j.id === "ramadan-route" ? 2.6 : 3.6;
        const walked = ch ? pathsWalked(p.chapters[ch.id]) : [];
        return (
          <g key={i}>
            {/* the two doorways fork beneath each playable night */}
            {playable && ch && ch.choice.options.map((o, k) => {
              const dx = k === 0 ? -34 : 34;
              const been = walked.includes(o.id);
              return (
                <g key={o.id}>
                  <line x1={x} y1={y} x2={x + dx} y2={y + 58} stroke={GOLD} strokeOpacity={been ? 0.85 : 0.4} strokeWidth="1" strokeDasharray={been ? undefined : "2 3"} />
                  <circle cx={x + dx} cy={y + 58} r={4} fill={been ? GOLD : "none"} stroke={GOLD} strokeOpacity={been ? 1 : 0.65} strokeWidth="1" />
                </g>
              );
            })}
            {open && (
              <motion.circle cx={x} cy={y} r={r + 9} fill={IVORY} initial={{ opacity: 0.08 }}
                animate={{ opacity: [0.06, 0.22, 0.06], r: [r + 6, r + 12, r + 6] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} />
            )}
            {playable ? (
              <g transform={`translate(${x} ${y})`}>
                <polygon
                  points={starPoints(r + 2.5, (r + 2.5) * 0.62)}
                  fill={done ? GOLD : open ? IVORY : "none"}
                  stroke={done ? GOLD : open ? IVORY : "rgba(247,239,224,0.55)"}
                  strokeWidth="1"
                />
                <title>{ch ? `Night ${ROMAN[ch.number]}: ${ch.title}` : ""}</title>
              </g>
            ) : (
              <circle cx={x} cy={y} r={r} fill={IVORY} fillOpacity={0.55 + ((i * 37) % 30) / 100} />
            )}
            {playable && ch && (
              <text x={x} y={y - 24} textAnchor="middle" fill={IVORY} fillOpacity={selected ? 0.9 : 0.55} fontSize="15" fontFamily="Newsreader, serif" fontStyle="italic">
                {ROMAN[ch.number]}
              </text>
            )}
          </g>
        );
      })}

      {/* Nur's letter waits after the last night */}
      {playable && j.chapters.some((c) => c.closingGift) && (() => {
        const [lx, ly] = L.stars[L.stars.length - 1];
        const got = journeyComplete(j, p);
        return (
          <g>
            <line x1={lx} y1={ly} x2={lx + 56} y2={ly - 44} stroke={GOLD} strokeOpacity={got ? 0.8 : 0.3} strokeDasharray={got ? undefined : "2 4"} strokeWidth="0.9" />
            <rect x={lx + 50} y={ly - 56} width="18" height="13" fill={got ? GOLD : "none"} stroke={GOLD} strokeWidth="0.9" />
            <path d={`M${lx + 50} ${ly - 56} l9 7 l9 -7`} fill="none" stroke={got ? "#1b1530" : GOLD} strokeWidth="0.9" />
          </g>
        );
      })()}

      {!hideLabel && (
        <>
          <text x={L.label[0]} y={L.label[1]} textAnchor={L.labelAlign ?? "middle"} fill={IVORY} fillOpacity={playable ? 0.95 : 0.6}
            fontSize={playable ? 30 : 19} fontFamily="Newsreader, serif">
            {j.title}
          </text>
          {!playable && (
            <text x={L.label[0]} y={L.label[1] + 20} textAnchor="middle" fill={GOLD} fillOpacity="0.75" fontSize="13" fontFamily="Newsreader, serif" fontStyle="italic">
              arriving on a later night
            </text>
          )}
        </>
      )}
    </motion.g>
  );
}

/** Bounding box of a constellation's stars (without label), for fitting it into the rotating sky. */
function boxOf(id: string) {
  const L = LAYOUT[id];
  const xs = L.stars.map((s) => s[0]);
  const ys = L.stars.map((s) => s[1]);
  const minX = Math.min(...xs) - 55, maxX = Math.max(...xs) + 65, minY = Math.min(...ys) - 45, maxY = Math.max(...ys) + (id === "baghdad-950" ? 75 : 30);
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY };
}

/**
 * Phones: the sky rotates. Constellations sit on an arc around the pole; swipe and the
 * whole sky turns, bringing the next constellation up to the centre.
 */
function RotatingSky({ index, onIndex }: { index: number; onIndex: (i: number) => void }) {
  const W = 420, H = 380;
  const STEP = 34; // degrees between constellations on the arc
  const R = 420; // radius of the arc
  const list = skyJourneys();
  const n = list.length;
  return (
    <div className="relative mx-auto w-full max-w-[680px]" data-testid="sky-rotating">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.25}
        onDragEnd={(_, info) => {
          if (info.offset.x < -40 || info.velocity.x < -300) onIndex(Math.min(n - 1, index + 1));
          else if (info.offset.x > 40 || info.velocity.x > 300) onIndex(Math.max(0, index - 1));
        }}
        className="touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} className="h-auto w-full overflow-visible" data-testid="sky-map">
          {/* faint orbit the constellations travel along */}
          <circle cx="0" cy={R - 20} r={R} fill="none" stroke={GOLD} strokeOpacity="0.12" strokeDasharray="2 6" />
          {list.map((j, i) => {
            const b = boxOf(j.id);
            const fit = j.id === "ramadan-route" ? Math.min(370 / b.w, 170 / b.h) : Math.min(260 / b.w, 190 / b.h);
            const off = i - index;
            const a = (off * STEP * Math.PI) / 180;
            const x = R * Math.sin(a);
            const y = R - 20 - R * Math.cos(a) + -20;
            const focus = off === 0;
            const playable = j.status === "playable";
            const labelY = Math.max(58, (b.h * fit) / 2 + 24);
            return (
              <motion.g
                key={j.id}
                initial={false}
                animate={{ x, y, rotate: off * STEP * 0.6, scale: focus ? 1 : 0.55, opacity: Math.abs(off) > 1 ? 0 : focus ? 1 : 0.45 }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
                style={{ pointerEvents: Math.abs(off) > 1 ? "none" : "auto" }}
              >
                <g transform={`scale(${fit}) translate(${-b.cx} ${-b.cy})`}>
                  <Constellation j={j} selected={focus} dimmed={false} onSelect={() => onIndex(i)} hideLabel />
                </g>
                <text x={0} y={labelY} textAnchor="middle" fill={IVORY} fillOpacity={playable ? 0.95 : 0.78}
                  fontSize={playable ? 22 : 19} fontFamily="Newsreader, serif" className="cursor-pointer" onClick={() => onIndex(i)}>
                  {j.title}
                </text>
                {!playable && (
                  <text x={0} y={labelY + 20} textAnchor="middle" fill={GOLD} fillOpacity="0.8"
                    fontSize="13" fontFamily="Newsreader, serif" fontStyle="italic" className="cursor-pointer" onClick={() => onIndex(i)}>
                    arriving on a later night
                  </text>
                )}
              </motion.g>
            );
          })}
        </svg>
      </motion.div>

      <div className="mt-1 flex items-center justify-center gap-5">
        <button onClick={() => onIndex(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous constellation"
          className="p-2 opacity-80 disabled:opacity-25" data-testid="button-sky-prev">
          <Glyph name="back" size={18} />
        </button>
        <div className="flex items-center gap-2.5">
          {list.map((j, i) => (
            <button key={j.id} onClick={() => onIndex(i)} aria-label={j.title} className="p-0.5 text-[#e7c27c]">
              <Star8 size={i === index ? 13 : 9} filled={i === index} />
            </button>
          ))}
        </div>
        <button onClick={() => onIndex(Math.min(n - 1, index + 1))} disabled={index === n - 1} aria-label="Next constellation"
          className="p-2 opacity-80 disabled:opacity-25" data-testid="button-sky-next">
          <Glyph name="arrow" size={18} />
        </button>
      </div>
    </div>
  );
}

function starPoints(R: number, r: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    const rad = i % 2 ? r : R;
    return `${(rad * Math.cos(a)).toFixed(2)},${(rad * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function Panel({ j }: { j: Journey }) {
  const p = useProgress();
  const [, go] = useLocation();
  if (j.status !== "playable") {
    return (
      <div data-testid={`panel-${j.id}`}>
        <p className="font-serif text-sm italic text-[#e7c27c]">{[j.kind === "route" ? "Seasonal route" : j.kind === "storytime" ? "Story Time" : "Journey", j.era].filter((v, i, arr) => arr.indexOf(v) === i).join(" · ")}</p>
        <h2 className="mt-1 text-4xl leading-tight">{j.title}</h2>
        <p className="mt-2 font-serif text-lg italic opacity-85">{j.subtitle}</p>
        <p className="mt-5 text-sm leading-relaxed opacity-85">{j.teaser}</p>
        <p className="mt-5 text-sm opacity-70">{LATER_NIGHTS[j.id]} nights · arriving on a later night</p>
      </div>
    );
  }
  const night = nightsAvailable(p, j.id);
  const begun = hasBegun(p, j.id);
  const done = journeyComplete(j, p);
  const next = nextChapter(j, p);
  const letter = j.chapters.find((c) => c.closingGift)?.closingGift;

  const start = () => {
    beginJourney(j.id);
    const target = next?.open ? next.chapter : j.chapters[0];
    go(`/journey/${j.id}/chapter/${target.id}`);
  };

  return (
    <div data-testid={`panel-${j.id}`}>
      <p className="font-serif text-sm italic text-[#e7c27c]">{begun ? (done ? "Journey complete" : `Night ${ROMAN[Math.min(night, j.chapters.length)]} of your journey`) : "Begin here"} · {j.era}</p>
      <h2 className="mt-1 text-4xl leading-tight">{j.title}</h2>
      <p className="mt-2 font-serif text-lg italic opacity-85">{j.subtitle}</p>
      {j.guide && <p className="mt-3 text-sm opacity-80">Your guide: <span className="font-serif italic text-[#e7c27c]">{j.guide.name}</span>, {j.guide.description.charAt(0).toLowerCase() + j.guide.description.slice(1)}</p>}

      <ol className="mt-6 space-y-4">
        {j.chapters.map((c) => {
          const st = chapterStatus(c, p);
          const dishes = c.dishIds.map((id) => getDishById(id)?.name).filter(Boolean).join(" & ");
          const walked = pathsWalked(p.chapters[c.id]).length;
          return (
            <li key={c.id} className="grid grid-cols-[1.6rem_1fr] gap-3">
              <span className="pt-0.5 text-[#e7c27c]"><Star8 size={14} filled={st === "ink" || st === "gold"} /></span>
              <div>
                <p className="font-serif text-lg leading-tight">Night {ROMAN[c.number]} · {c.title}</p>
                <p className="text-xs opacity-75">{dishes} · {walked}/2 doorways walked</p>
                <p className={cn("mt-0.5 text-xs", st === "available" ? "text-[#e7c27c]" : "opacity-60")}>{statusLabel(st, c.number, night)}</p>
              </div>
            </li>
          );
        })}
        {letter && (
          <li className="grid grid-cols-[1.6rem_1fr] gap-3">
            <span className="pt-0.5 text-[#e7c27c]"><Glyph name="paper" size={16} /></span>
            <p className="text-sm italic opacity-80">{done ? `${letter.title} is in your Safarnama.` : `${letter.title} waits at the end of the road.`}</p>
          </li>
        )}
      </ol>

      <div className="mt-8">
        {done ? (
          <Link href={`/journey/${j.id}/complete`} className="inline-flex items-center gap-2 bg-[#f7efe0] px-5 py-3 text-sm font-medium text-[#1d1715] hover:bg-white">{j.fullMenu.title} <Glyph name="arrow" size={16} /></Link>
        ) : !begun ? (
          <button onClick={start} data-testid="button-begin-journey" className="inline-flex items-center gap-2 bg-[#f7efe0] px-5 py-3 text-sm font-medium text-[#1d1715] hover:bg-white">
            Begin this journey <Glyph name="arrow" size={16} />
          </button>
        ) : next?.open ? (
          <button onClick={start} data-testid="button-continue-journey" className="inline-flex items-center gap-2 bg-[#f7efe0] px-5 py-3 text-sm font-medium text-[#1d1715] hover:bg-white">
            Continue · Night {ROMAN[next.chapter.number]} <Glyph name="arrow" size={16} />
          </button>
        ) : (() => {
          const wait = next ? next.chapter.number - night : 1;
          const last = [...j.chapters].reverse().find((c) => p.chapters[c.id]?.stamped);
          return (
            <div data-testid="waiting-next-night">
              <button disabled aria-disabled="true" data-testid="button-continue-tomorrow"
                className="inline-flex cursor-not-allowed items-center gap-2 border border-[rgba(247,239,224,0.35)] px-5 py-3 text-sm font-medium text-[rgba(247,239,224,0.6)]">
                <Star8 size={12} /> Continue the journey {wait <= 1 ? "tomorrow" : `in ${wait} nights`}
              </button>
              <p className="mt-3 text-sm text-[#e7c27c]">Night {ROMAN[next?.chapter.number ?? 0]} opens {wait <= 1 ? "tomorrow" : `in ${wait} nights`}. Rest well.</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {last && (
                  <Link href={`/journey/${j.id}/chapter/${last.id}`} className="underline decoration-[#e7c27c] underline-offset-4 opacity-90 hover:opacity-100" data-testid="link-revisit-night">
                    Revisit Night {ROMAN[last.number]}
                  </Link>
                )}
                <Link href="/recipes" className="underline decoration-[#e7c27c] underline-offset-4 opacity-90 hover:opacity-100">Plan tonight's menu</Link>
                <Link href="/" className="underline decoration-[#e7c27c] underline-offset-4 opacity-90 hover:opacity-100" data-testid="link-back-home-waiting">Back to Safr</Link>
              </div>
            </div>
          );
        })()}
        <p className="mt-4 text-xs opacity-60">
          {begun ? "Each journey keeps its own nights. You can travel more than one at a time." : "Night I opens the day you begin. A new night opens each evening after."}
        </p>
      </div>
    </div>
  );
}

export default function BeginPage() {
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const [selectedId, setSelectedId] = useState<string>(params.get("j") ?? "baghdad-950");
  const selected = useMemo(() => journeys.find((j) => j.id === selectedId) ?? journeys[0], [selectedId]);
  const index = Math.max(0, skyJourneys().findIndex((j) => j.id === selected.id));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const list = skyJourneys();
      if (e.key === "ArrowRight") setSelectedId(list[Math.min(list.length - 1, index + 1)].id);
      if (e.key === "ArrowLeft") setSelectedId(list[Math.max(0, index - 1)].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index]);

  return (
    <div className="relative min-h-[100svh] overflow-hidden text-[#f7efe0]" style={{ background: "radial-gradient(ellipse at 50% 120%, #3a2f5c 0%, #171a34 45%, #0b0d1e 100%)" }}>
      <Stars opacity={0.9} count={140} />

      <div className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm opacity-85 hover:opacity-100" data-testid="link-begin-home">
          <Glyph name="back" size={16} /> Safr
        </Link>
      </div>

      <div className="relative z-10 px-4 text-center sm:px-6">
        <p className="font-serif text-lg italic opacity-80">Each constellation is a journey. Each star, a night.</p>
        <h1 className="mt-1 text-5xl sm:text-7xl">Choose where to begin</h1>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-2 pb-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center">
        <RotatingSky index={index} onIndex={(i) => setSelectedId(skyJourneys()[i].id)} />

        <AnimatePresence mode="wait">
          <motion.aside
            key={selected.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="mx-2 border border-[rgba(231,194,124,0.45)] bg-[rgba(12,12,30,0.55)] p-7 backdrop-blur-md sm:mx-4 lg:mx-0"
          >
            <Panel j={selected} />
          </motion.aside>
        </AnimatePresence>
      </div>

      <p className="relative z-10 pb-8 text-center text-xs opacity-55">
        <span className="lg:hidden">Swipe to turn the sky. </span><span className="hidden lg:inline">Drag, use the arrows, or press ← → to turn the sky. </span>The forks beneath each star are that night's two doorways.
      </p>
    </div>
  );
}
