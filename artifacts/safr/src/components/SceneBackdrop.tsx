import { motion, useMotionTemplate, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import type { SceneConfig, SkyKey } from "@/lib/scenes";
import { Skyline, Stars } from "./Skyline";

function useKey<K extends keyof SkyKey>(p: MotionValue<number>, keys: SkyKey[], k: K) {
  return useTransform(p, keys.map((x) => x.at), keys.map((x) => x[k]) as SkyKey[K][]);
}

/** Story text colour flips (not fades) from ink to ivory as the light goes, so it never sits at a muddy midtone. */
export function useStoryInk(progress: MotionValue<number>, keys: SkyKey[]) {
  const color = useTransform(progress, (v) => {
    let k = keys[0];
    for (const key of keys) if (v >= key.at - 0.08) k = key;
    return k.text;
  });
  const shadow = useTransform(progress, (v) => {
    let k = keys[0];
    for (const key of keys) if (v >= key.at - 0.08) k = key;
    return `0 1px 22px ${k.shadow}, 0 0 2px ${k.shadow}`;
  });
  return { color, shadow };
}

/** Full-viewport scene whose sky, light and parallax are driven by scroll progress. */
export function SceneBackdrop({
  progress,
  scene,
  dim,
}: {
  progress: MotionValue<number>;
  scene: SceneConfig;
  dim: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const keys = scene.sky;
  const top = useKey(progress, keys, "top");
  const bottom = useKey(progress, keys, "bottom");
  const far = useKey(progress, keys, "far");
  const mid = useKey(progress, keys, "mid");
  const near = useKey(progress, keys, "near");
  const orb = useKey(progress, keys, "orb");
  const orbOpacity = useKey(progress, keys, "orbOpacity");
  const orbY = useKey(progress, keys, "orbY");
  const stars = useKey(progress, keys, "stars");
  const lamps = useKey(progress, keys, "lamps");
  const scrim = useKey(progress, keys, "scrim");

  const sky = useMotionTemplate`linear-gradient(to bottom, ${top} 0%, ${bottom} 78%)`;
  const orbTop = useTransform(orbY, (v) => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(circle, ${orb} 0%, transparent 70%)`;

  const farY = useTransform(progress, [0, 1], reduce ? [0, 0] : [0, -24]);
  const midY = useTransform(progress, [0, 1], reduce ? [0, 0] : [10, -50]);
  const nearY = useTransform(progress, [0, 1], reduce ? [0, 0] : [30, -70]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0" style={{ background: sky }} />
      <Stars opacity={stars} />
      {/* sun or moon */}
      <motion.div
        className="absolute left-[68%] h-[22vmin] w-[22vmin] -translate-x-1/2 -translate-y-1/2"
        style={{ top: orbTop, opacity: orbOpacity }}
      >
        <motion.div className="absolute -inset-[120%] rounded-full opacity-50" style={{ background: glow }} />
        <motion.div
          className="absolute inset-[30%] rounded-full"
          style={{ background: orb, boxShadow: scene.orb === "moon" ? "inset -6px -4px 0 rgba(0,0,0,0.06)" : undefined }}
        />
      </motion.div>
      <Skyline
        className="absolute inset-x-0 bottom-0 h-[62%] w-full"
        foreground={scene.foreground}
        far={far}
        mid={mid}
        near={near}
        lamps={lamps}
        farY={farY}
        midY={midY}
        nearY={nearY}
      />
      {/* legibility: darkens the lower-middle where text sits */}
      <motion.div style={{ opacity: scrim }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(14,10,20,0.75),transparent_80%)]" />
      <motion.div className="pointer-events-none absolute inset-0 bg-[#07060d]" style={{ opacity: dim }} />
    </div>
  );
}
