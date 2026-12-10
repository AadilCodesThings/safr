import { useMemo, type ReactElement } from "react";
import { motion, type MotionValue } from "framer-motion";

type V<T> = T | MotionValue<T>;

export type SkylineProps = {
  foreground: "street" | "arcade" | "river";
  far: V<string>;
  mid: V<string>;
  near: V<string>;
  lamps: V<number>;
  farY?: V<number>;
  midY?: V<number>;
  nearY?: V<number>;
  className?: string;
  seed?: number;
};

const W = 1600;
const H = 600;
const LAMP = "#ffc97a";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Flat silhouette skyline of an Abbasid city, in three parallax layers. */
export function Skyline({ foreground, far, mid, near, lamps, farY = 0, midY = 0, nearY = 0, className, seed = 7 }: SkylineProps) {
  const geo = useMemo(() => buildGeometry(seed), [seed]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      {/* FAR: domes and minarets */}
      <motion.g style={{ y: farY, fill: far }}>
        {geo.far.map((el, i) => el)}
        <rect x="0" y="468" width={W} height={H} />
      </motion.g>

      {/* MID: rooftops, wind-catchers, palms, lit windows */}
      <motion.g style={{ y: midY }}>
        <motion.g style={{ fill: mid }}>
          {geo.mid}
          <rect x="0" y="520" width={W} height={H} />
        </motion.g>
        <motion.g style={{ opacity: lamps }} fill={LAMP}>
          {geo.midLamps}
        </motion.g>
      </motion.g>

      {/* NEAR */}
      <motion.g style={{ y: nearY }}>
        {foreground === "street" && <Street near={near} lamps={lamps} />}
        {foreground === "arcade" && <Arcade near={near} lamps={lamps} />}
        {foreground === "river" && <River near={near} lamps={lamps} />}
      </motion.g>
    </svg>
  );
}

function Street({ near, lamps }: { near: V<string>; lamps: V<number> }) {
  // Market awnings and stall posts along a street edge
  const stalls = [];
  for (let i = 0; i < 9; i++) {
    const x = i * 190 - 20;
    stalls.push(
      <g key={i}>
        <path d={`M${x} 548 L${x + 20} 516 H${x + 150} L${x + 170} 548 Z`} />
        <rect x={x + 22} y="548" width="5" height="40" />
        <rect x={x + 143} y="548" width="5" height="40" />
      </g>,
    );
  }
  return (
    <>
      <motion.g style={{ fill: near }}>
        {stalls}
        <rect x="0" y="578" width={W} height="40" />
      </motion.g>
      <motion.g style={{ opacity: lamps }} fill={LAMP}>
        {[150, 520, 910, 1290].map((x) => (
          <circle key={x} cx={x} cy="560" r="3.2" />
        ))}
      </motion.g>
    </>
  );
}

function Arcade({ near, lamps }: { near: V<string>; lamps: V<number> }) {
  // A courtyard wall with tall pointed arches you look out through
  const arches = [];
  const aw = 230;
  const gap = 90;
  const total = 5 * aw + 4 * gap;
  const x0 = (W - total) / 2;
  for (let i = 0; i < 5; i++) {
    const x = x0 + i * (aw + gap);
    const top = 300;
    arches.push(`M${x} ${H} V${top + 90} C${x} ${top + 30} ${x + aw * 0.3} ${top + 8} ${x + aw / 2} ${top} C${x + aw * 0.7} ${top + 8} ${x + aw} ${top + 30} ${x + aw} ${top + 90} V${H} Z`);
  }
  const wall = `M0 250 H${W} V${H} H0 Z ` + arches.join(" ");
  return (
    <>
      <motion.path d={wall} fillRule="evenodd" style={{ fill: near }} />
      <motion.g style={{ fill: near }}>
        <rect x="0" y="236" width={W} height="16" />
      </motion.g>
      <motion.g style={{ opacity: lamps }} fill={LAMP}>
        {Array.from({ length: 4 }).map((_, i) => {
          const x = x0 + aw + gap / 2 + i * (aw + gap);
          return (
            <g key={i}>
              <rect x={x - 0.75} y="300" width="1.5" height="40" />
              <path d={`M${x - 7} 340 h14 l-3 14 h-8 z`} />
            </g>
          );
        })}
      </motion.g>
    </>
  );
}

function River({ near, lamps }: { near: V<string>; lamps: V<number> }) {
  // The Tigris with a bridge of boats and reflected lamps
  const boats = [];
  for (let i = 0; i < 16; i++) {
    const x = 40 + i * 98;
    boats.push(<path key={i} d={`M${x} 548 q40 16 80 0 l-8 -10 h-64 z`} />);
  }
  return (
    <>
      <motion.g style={{ fill: near }}>
        <rect x="0" y="530" width={W} height="6" />
        {boats}
        <rect x="0" y="560" width={W} height="2" opacity="0.6" />
      </motion.g>
      <motion.g style={{ opacity: lamps }} fill={LAMP}>
        {[120, 330, 560, 790, 1020, 1250, 1480].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="526" r="3" />
            <rect x={x - 14 + (i % 2) * 6} y="572" width="28" height="1.5" opacity="0.55" />
            <rect x={x - 8} y="584" width="16" height="1.2" opacity="0.35" />
          </g>
        ))}
      </motion.g>
    </>
  );
}

function buildGeometry(seed: number) {
  const r = rng(seed);
  const far: ReactElement[] = [];
  const mid: ReactElement[] = [];
  const midLamps: ReactElement[] = [];

  // FAR: city of domes and minarets
  let x = -40;
  let k = 0;
  while (x < W + 40) {
    const t = r();
    if (t < 0.22) {
      // minaret
      const h = 170 + r() * 110;
      const w = 16 + r() * 6;
      const base = 470;
      far.push(
        <g key={`m${k++}`}>
          <rect x={x} y={base - h} width={w} height={h} />
          <rect x={x - 5} y={base - h * 0.62} width={w + 10} height="7" />
          <rect x={x - 3} y={base - h - 8} width={w + 6} height="10" />
          <path d={`M${x - 1} ${base - h - 8} Q${x + w / 2} ${base - h - 48} ${x + w + 1} ${base - h - 8} Z`} />
          <rect x={x + w / 2 - 1} y={base - h - 62} width="2" height="16" />
        </g>,
      );
      x += w + 30 + r() * 50;
    } else if (t < 0.55) {
      // domed hall
      const w = 90 + r() * 90;
      const drum = 40 + r() * 50;
      const base = 470;
      const dw = w * (0.55 + r() * 0.2);
      const dx = x + (w - dw) / 2;
      const dh = dw * (0.55 + r() * 0.25);
      far.push(
        <g key={`d${k++}`}>
          <rect x={x} y={base - drum} width={w} height={drum} />
          <rect x={dx - 4} y={base - drum - 14} width={dw + 8} height="14" />
          <path d={`M${dx} ${base - drum - 14} C${dx} ${base - drum - 14 - dh * 0.9} ${dx + dw / 2 - 6} ${base - drum - 14 - dh} ${dx + dw / 2} ${base - drum - 14 - dh * 1.12} C${dx + dw / 2 + 6} ${base - drum - 14 - dh} ${dx + dw} ${base - drum - 14 - dh * 0.9} ${dx + dw} ${base - drum - 14} Z`} />
          <rect x={dx + dw / 2 - 1} y={base - drum - 14 - dh * 1.12 - 16} width="2" height="16" />
        </g>,
      );
      x += w + 10 + r() * 40;
    } else {
      // walls and blocks
      const w = 60 + r() * 120;
      const h = 30 + r() * 60;
      far.push(<rect key={`b${k++}`} x={x} y={470 - h} width={w} height={h} />);
      x += w;
    }
  }

  // MID: houses with parapets, wind-catchers and palms
  x = -30;
  k = 0;
  while (x < W + 30) {
    const t = r();
    if (t < 0.18) {
      // palm
      const h = 110 + r() * 80;
      const lean = (r() - 0.5) * 30;
      const bx = x + 10;
      const tx = bx + lean;
      const ty = 520 - h;
      mid.push(
        <g key={`p${k++}`}>
          <path d={`M${bx - 3} 520 Q${bx + lean * 0.3} ${520 - h / 2} ${tx - 1.5} ${ty} L${tx + 1.5} ${ty} Q${bx + lean * 0.3 + 4} ${520 - h / 2} ${bx + 3} 520 Z`} />
          {[-150, -115, -75, -40, -5, 30].map((a, j) => {
            const rad = (a * Math.PI) / 180;
            const len = 46 + (j % 2) * 10;
            const ex = tx + Math.cos(rad) * len;
            const ey = ty + Math.sin(rad) * len * 0.55 + 18;
            const cx = tx + Math.cos(rad) * len * 0.5;
            const cy = ty + Math.sin(rad) * len * 0.5 - 10;
            return <path key={j} d={`M${tx} ${ty} Q${cx} ${cy} ${ex} ${ey} Q${cx} ${cy + 7} ${tx} ${ty + 4} Z`} />;
          })}
        </g>,
      );
      x += 50 + r() * 40;
    } else {
      const w = 70 + r() * 110;
      const h = 50 + r() * 70;
      const top = 520 - h;
      const els = [<rect key="b" x={x} y={top} width={w} height={h} />];
      // crenellated parapet
      for (let c = x + 4; c < x + w - 8; c += 14) els.push(<rect key={`c${c}`} x={c} y={top - 7} width="7" height="7" />);
      if (r() < 0.35) {
        const bx = x + w * (0.2 + r() * 0.5);
        els.push(<path key="w" d={`M${bx} ${top} V${top - 40} H${bx + 24} V${top} Z M${bx - 3} ${top - 40} H${bx + 27} V${top - 46} H${bx - 3} Z`} />);
      }
      mid.push(<g key={`h${k++}`}>{els}</g>);
      // windows (lit later in the evening)
      const n = Math.floor(w / 40);
      for (let i = 0; i < n; i++) {
        if (r() < 0.55) {
          const wx = x + 14 + i * 38;
          const wy = top + 18 + r() * Math.max(4, h - 50);
          midLamps.push(<path key={`l${k}-${i}`} d={`M${wx} ${wy + 14} V${wy + 5} Q${wx + 4.5} ${wy - 2} ${wx + 9} ${wy + 5} V${wy + 14} Z`} />);
        }
      }
      x += w + r() * 8;
    }
  }

  return { far, mid, midLamps };
}

/** Deterministic star field. */
export function Stars({ opacity, count = 70 }: { opacity: V<number>; count?: number }) {
  const stars = useMemo(() => {
    const r = rng(99);
    return Array.from({ length: count }, (_, i) => ({ x: r() * 100, y: r() * 55, s: r() < 0.15 ? 2 : 1, i }));
  }, [count]);
  return (
    <motion.div className="absolute inset-0" style={{ opacity }} aria-hidden>
      {stars.map((s) => (
        <span
          key={s.i}
          className="absolute rounded-full bg-[#fff6e0]"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: 0.5 + (s.i % 5) / 10 }}
        />
      ))}
    </motion.div>
  );
}
