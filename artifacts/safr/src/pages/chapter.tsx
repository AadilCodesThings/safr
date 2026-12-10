import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { getChapterById } from "@content/journeys";
import { ReflectionCard } from "@/components/ReflectionCard";
import { CodexCard, CodexLockedSlot, ImaginedNote } from "@/components/CodexPanel";
import { GlossaryText, stripGlossaryMarkup } from "@/components/GlossaryText";
import { SceneBackdrop, useStoryInk } from "@/components/SceneBackdrop";
import { DemoControl } from "@/components/DemoControl";
import { ArchOutline, Divider, Glyph, Star8 } from "@/components/ornament";
import { SouvenirIcon } from "@/components/StampBadge";
import { basketKey, beginJourney, loadProgress, pathsWalked, updateChapter, useProgress } from "@/lib/progress";
import { Basket, StoryProgress, dedupe, type Marker } from "@/components/StoryChrome";
import type { Collectible } from "@/lib/scenes";
import { asset, chapterStatus } from "@/lib/unlock";
import { CROPS, DEFAULT_SCENE, SCENES, cropStyle, type Closeup } from "@/lib/scenes";
import { playAdhan, playAmbient, stopAmbient, useSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { lastSnapPos } from "@/lib/stepScroll";
import NotFound from "./not-found";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const EASE = [0.22, 1, 0.36, 1] as const;

type Speech = "idle" | "playing" | "paused";

function useNarration(text: string) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [state, setState] = useState<Speech>("idle");
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported]);
  const play = () => {
    if (!supported) return;
    const s = window.speechSynthesis;
    if (state === "paused") { s.resume(); setState("playing"); return; }
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.92;
    u.onend = () => setState("idle");
    u.onerror = () => setState("idle");
    s.speak(u);
    setState("playing");
  };
  const pause = () => { if (supported) { window.speechSynthesis.pause(); setState("paused"); } };
  return { supported, state, play, pause };
}

/** One moment of the story, fading up as it scrolls into view. */
function Beat({ children, className, tall = false }: { children: ReactNode; className?: string; tall?: boolean }) {
  return (
    <section data-snap="center" className={cn("relative flex snap-center items-center justify-center px-6", tall ? "min-h-[100svh]" : "min-h-[82svh]", className)}>
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.55, once: true }}
        transition={{ duration: 1.1, ease: EASE }}
        className="story-text max-w-[34rem] text-center transition-[color,text-shadow] duration-700 [color:var(--story-ink)] [text-shadow:var(--story-shadow)]"
      >
        {children}
      </motion.div>
    </section>
  );
}

/** A close-up illustration in an arch, slowly settling as you scroll past. */
function CloseupBeat({ shot }: { shot: Closeup }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.22, 1]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);
  return (
    <section ref={ref} data-snap="center" className="relative flex min-h-[100svh] snap-center items-center justify-center px-6">
      <motion.div style={{ y }} className="relative aspect-[100/140] w-[min(72vw,380px,44svh)]">
        <div className="arch absolute inset-0 overflow-hidden">
          <motion.div
            style={{ scale, ...cropStyle(CROPS[shot.crop], 1.4, asset) }}
            role="img"
            aria-label=""
            className={cn("h-full w-full", shot.grade === "night" && "night-grade", shot.grade === "dusk" && "dusk-grade")}
          />
        </div>
        <ArchOutline className="pointer-events-none absolute -inset-[9px] text-[#e7c27c]" />
      </motion.div>
    </section>
  );
}

export default function ChapterPage() {
  const { journeyId, chapterId } = useParams<{ journeyId: string; chapterId: string }>();
  const found = getChapterById(journeyId, chapterId);
  const p = useProgress();
  const [sound, setSound] = useSound();
  const storyRef = useRef<HTMLDivElement>(null);
  const firstBeatRef = useRef<HTMLDivElement>(null);
  const sceneBeatsRef = useRef<HTMLDivElement>(null);
  const adhanPlayed = useRef(false);
  const choiceRef = useRef<HTMLElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLElement>(null);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [opening, setOpening] = useState<{ rect: DOMRect; crop: keyof typeof CROPS; grade?: string } | null>(null);
  const [immersive, setImmersive] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key.toLowerCase() === "h") setImmersive((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const scene = (found && SCENES[found.chapter.id]) || DEFAULT_SCENE;
  const { scrollYProgress } = useScroll({ target: storyRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 70, damping: 24, restDelta: 0.001 });
  const dim = useMotionValue(0);
  const ink = useStoryInk(progress, scene.sky);

  const cp = found ? p.chapters[found.chapter.id] ?? {} : {};
  const option = found?.chapter.choice.options.find((o) => o.id === cp.choiceId);

  const narration = useNarration(
    found
      ? stripGlossaryMarkup([...found.chapter.story, ...(option ? option.scene : []), ...found.chapter.closing].join(" "))
      : "",
  );

  // Place the progress-bar milestones where the choice, the maghrib moment and the table sit on the page.
  useLayoutEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const at = (el: Element | null) => (el ? Math.min(1, Math.max(0, (el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3) / max)) : null);
      const list: Marker[] = [];
      const c = at(choiceRef.current); if (c !== null) list.push({ at: c, label: "Your choice" });
      const m = at(closingRef.current); if (m !== null) list.push({ at: m, label: found?.chapter.number === 3 ? "Nur's gift" : "Maghrib" });
      const t = at(tableRef.current); if (t !== null) list.push({ at: Math.min(t, 0.985), label: "Tonight's Table" });
      setMarkers(list);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [found?.chapter.id, cp.choiceId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only enable CSS scroll-snap while inside the story; turn it off completely
  // once scrolled into Reflection / Codex / Tonight's Table so mobile never snaps back up.
  // Cache the story's last snap position on layout changes so scroll never forces reflow.
  useEffect(() => {
    const html = document.documentElement;
    let lastPos = Infinity;
    let active: boolean | null = null;
    const measure = () => {
      lastPos = lastSnapPos(storyRef.current);
      sync();
    };
    const sync = () => {
      const inStory = window.scrollY <= lastPos + 24;
      if (inStory !== active) {
        active = inStory;
        html.classList.toggle("story-snap", inStory);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (storyRef.current) ro.observe(storyRef.current);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", measure);
      html.classList.remove("story-snap");
    };
  }, [found?.chapter.id, cp.choiceId]);

  // Opening a chapter begins its journey (its Night I is today) if it hasn't begun yet.
  useEffect(() => {
    if (found && chapterStatus(found.chapter, loadProgress()) !== "locked") beginJourney(found.journey.id);
  }, [found?.journey.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!found) return;
    playAmbient(scene.ambient);
    return () => stopAmbient();
  }, [found?.chapter.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!found) return <NotFound />;
  const { journey, chapter } = found;
  const status = chapterStatus(chapter, p);
  const stamped = !!cp.stamped;

  if (status === "locked") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <Star8 size={28} className="text-[hsl(var(--gold))]" />
        <h1 className="mt-6 text-4xl">Not tonight, traveller</h1>
        <p className="mt-3 text-[hsl(var(--date))]">Chapter {chapter.number} opens on night {chapter.number}. Rest well; the road will keep.</p>
        <Link href={`/journey/${journey.id}`} className="ink-link mt-8 font-serif text-lg">Back to {journey.title}</Link>
      </div>
    );
  }

  const begin = (withSound: boolean) => {
    setSound(withSound);
    firstBeatRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const walked = pathsWalked(cp);
  const gathered = cp.basket ?? [];
  const gather = (c: Collectible) => {
    const k = basketKey(c.dishId, c.item);
    if (gathered.includes(k)) return;
    updateChapter(chapter.id, { basket: [...gathered, k] });
  };
  const collectProps = { collect: scene.collect, gathered, onGather: gather };
  const words = [...chapter.story, ...(option?.scene ?? chapter.choice.options[0].scene), ...chapter.closing].join(" ").split(/\s+/).length + 220;

  const choose = (id: string, el: HTMLElement) => {
    const crop = scene.doors[id];
    if (crop && id !== cp.choiceId) {
      setOpening({ rect: el.getBoundingClientRect(), crop, grade: chapter.number === 3 ? "night-grade" : chapter.number === 2 ? "dusk-grade" : undefined });
    }
    updateChapter(chapter.id, { choiceId: id, paths: Array.from(new Set([...walked, id])) });
    window.setTimeout(() => {
      sceneBeatsRef.current?.scrollIntoView({ behavior: crop ? "auto" : "smooth" });
      window.setTimeout(() => setOpening(null), 80);
    }, crop ? 850 : 120);
  };

  const onAdhan = (inView: boolean) => {
    void animate(dim, inView ? 0.38 : 0, { duration: inView ? 2.4 : 1 });
    if (inView && scene.adhan && !adhanPlayed.current) {
      adhanPlayed.current = true;
      playAdhan();
    }
  };

  const storyBeats: ReactNode[] = [];
  chapter.story.forEach((para, i) => {
    storyBeats.push(
      <div key={`s${i}`} ref={i === 0 ? firstBeatRef : undefined}>
        <Beat><GlossaryText text={para} {...collectProps} /></Beat>
      </div>,
    );
    scene.closeups.filter((c) => c.afterBeat === i).forEach((shot, j) => storyBeats.push(<CloseupBeat key={`c${i}-${j}`} shot={shot} />));
  });

  return (
    <article>
      <StoryProgress markers={markers} words={words} hidden={immersive} />
      <Basket collect={scene.collect} gathered={gathered} hidden={immersive} />

      {/* Walking through a doorway: the arch grows to fill the screen */}
      <AnimatePresence>
        {opening && (
          <motion.div
            key="door"
            className="arch fixed z-[70] overflow-hidden"
            initial={{ top: opening.rect.top, left: opening.rect.left, width: opening.rect.width, height: opening.rect.height, opacity: 1 }}
            animate={{ top: -window.innerHeight * 0.6, left: -window.innerWidth * 0.5, width: window.innerWidth * 2, height: window.innerHeight * 2.4 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
          >
            <div className={cn("h-full w-full", opening.grade)} style={cropStyle(CROPS[opening.crop], 1.2, asset)} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,rgba(255,220,160,0.35),transparent_60%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating controls */}
      <div
        className={cn(
          "fixed inset-x-0 top-[3px] z-40 flex items-center justify-between px-4 py-3 transition-all duration-500 sm:px-6",
          immersive ? "pointer-events-none -translate-y-2 opacity-0" : "translate-y-0 opacity-100",
        )}
        aria-hidden={immersive}
      >
        <Link href={`/journey/${journey.id}`} data-testid="link-back-journey"
          className="inline-flex items-center gap-2 bg-[rgba(12,9,16,0.35)] px-3 py-2 text-sm text-[#f7efe0] backdrop-blur-sm transition-colors hover:bg-[rgba(12,9,16,0.55)]">
          <Glyph name="back" size={16} /> {journey.title}
        </Link>
        <div className="flex items-center gap-1 bg-[rgba(12,9,16,0.35)] p-1 text-[#f7efe0] backdrop-blur-sm">
          {narration.supported && (
            <button data-testid={narration.state === "playing" ? "button-listen-pause" : "button-listen"}
              onClick={narration.state === "playing" ? narration.pause : narration.play}
              className="inline-flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-white/10">
              <Glyph name={narration.state === "playing" ? "pause" : "read"} size={16} />
              <span className="hidden sm:inline">{narration.state === "playing" ? "Pause" : narration.state === "paused" ? "Resume" : "Read aloud"}</span>
            </button>
          )}
          <DemoControl variant="dark" />
          <button data-testid="button-sound" onClick={() => setSound(!sound)} aria-label={sound ? "Mute" : "Sound on"}
            className="inline-flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-white/10">
            <Glyph name={sound ? "sound-on" : "sound-off"} size={16} />
          </button>
          <button
            type="button"
            data-testid="button-hide-ui"
            onClick={() => setImmersive(true)}
            aria-label="Hide controls for immersive reading"
            title="Hide controls (H)"
            className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-sm hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" y1="2" x2="22" y2="22" />
            </svg>
            <span className="hidden sm:inline">Hide UI</span>
          </button>
        </div>
      </div>

      {/* Quiet reveal button when UI is hidden */}
      <AnimatePresence>
        {immersive && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            whileHover={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setImmersive(false)}
            data-testid="button-show-ui"
            aria-label="Show story controls"
            title="Show controls (H)"
            className="fixed right-4 top-3 z-50 inline-flex cursor-pointer items-center gap-1.5 bg-[rgba(12,9,16,0.45)] px-3 py-2 text-xs text-[#f7efe0] backdrop-blur-sm sm:right-6"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span className="hidden sm:inline">Show UI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* The cinematic scroll */}
      <motion.div ref={storyRef} className="relative bg-[#120f1c]" style={{ ["--story-ink" as string]: ink.color, ["--story-shadow" as string]: ink.shadow }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <SceneBackdrop progress={progress} scene={scene} dim={dim} />
        </div>

        <div className="relative -mt-[100svh]">
          {/* Title card */}
          <section data-snap="start" className="relative flex min-h-[100svh] snap-start flex-col items-center justify-center px-6 text-center [color:var(--story-ink)]">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease: EASE }}
              className="flex flex-col items-center [text-shadow:var(--story-shadow)]">
              <p className="font-serif text-lg italic opacity-90">Night {ROMAN[chapter.number] ?? chapter.number}</p>
              <h1 data-testid="text-chapter-title" className="mt-3 max-w-3xl text-5xl leading-[1.02] sm:text-7xl">{chapter.title}</h1>
              <p className="mt-4 text-sm tracking-wide opacity-80">{chapter.setting}</p>
              <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row">
                <button data-testid="button-begin-sound" onClick={() => begin(true)}
                  className="inline-flex items-center gap-2 border border-current px-6 py-3 text-sm font-medium transition-colors hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)]">
                  <Glyph name="sound-on" size={16} /> Begin with sound
                </button>
                <button data-testid="button-begin-silent" onClick={() => begin(false)}
                  className="px-6 py-3 text-sm underline decoration-current/50 underline-offset-4 opacity-85 hover:opacity-100">
                  Read in silence
                </button>
              </div>
              <p className="mt-16 text-xs tracking-wide opacity-60">Scroll to travel · tap underlined words for their meaning</p>
            </motion.div>
          </section>

          <div data-testid="text-story">{storyBeats}</div>

          {/* The choice: two doorways */}
          <section ref={choiceRef} data-snap="center" data-testid="card-choice" className="relative flex min-h-[100svh] snap-center flex-col items-center justify-center px-6 py-16 text-center transition-colors duration-700 [color:var(--story-ink)] [text-shadow:var(--story-shadow)]">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 0.8 }} viewport={{ amount: 0.6 }} transition={{ duration: 1 }} className="font-serif text-lg italic">
              Two doorways
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.6 }} transition={{ duration: 1, ease: EASE }}
              className="mt-2 max-w-xl text-3xl leading-tight sm:text-5xl">
              {chapter.choice.prompt}
            </motion.h2>
            <div className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-5 sm:gap-12">
              {chapter.choice.options.map((o, i) => {
                const active = o.id === cp.choiceId;
                const been = walked.includes(o.id);
                const crop = scene.doors[o.id];
                return (
                  <motion.button key={o.id} data-testid={`button-choice-${o.id}`} onClick={(e) => choose(o.id, e.currentTarget)}
                    initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.35 }}
                    transition={{ duration: 1.1, delay: 0.18 * i, ease: EASE }}
                    whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }}
                    className="group relative mx-auto aspect-[100/140] w-full max-w-[260px] cursor-pointer text-left">
                    {/* the glimpse through the doorway */}
                    <div className="arch absolute inset-0 overflow-hidden bg-[#140f1c]">
                      {crop && (
                        <div className={cn("absolute inset-0 transition-all duration-700 group-hover:scale-110",
                          active ? "opacity-90" : "opacity-45 group-hover:opacity-85",
                          chapter.number === 3 ? "night-grade" : chapter.number === 2 ? "dusk-grade" : "")}
                          style={cropStyle(CROPS[crop], 1.4, asset)} />
                      )}
                      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,10,20,0.92)_8%,rgba(14,10,20,0.25)_55%,transparent)]" />
                      <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 bg-[radial-gradient(circle_at_50%_100%,rgba(255,214,150,0.35),transparent_65%)]" />
                    </div>
                    <ArchOutline className={cn("absolute -inset-[6px] transition-colors duration-500", active ? "text-[#e7c27c]" : "text-[rgba(247,239,224,0.55)] group-hover:text-[#e7c27c]")} strokeWidth={active ? 2 : 1} />
                    <div className="absolute inset-x-0 bottom-0 flex flex-col items-center p-4 pb-6 text-center text-[#f7efe0] [text-shadow:0_1px_12px_rgba(0,0,0,0.6)] sm:p-6 sm:pb-8">
                      <span className="font-serif text-lg italic text-[#e7c27c]">{i === 0 ? "I" : "II"}</span>
                      <span className="mt-2 font-serif text-base leading-snug sm:text-xl">{o.label}</span>
                      <span className="mt-3 text-[11px] tracking-wide opacity-80">
                        {active ? "You are here" : been ? "Walked before · walk again" : "Step through"}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <p className="mt-10 max-w-sm text-xs leading-relaxed opacity-80">
              Choices change where you stand, never what history did. Each doorway hides its own souvenir and codex card. Come back and walk the other.
            </p>
          </section>

          {option ? (
            <div ref={sceneBeatsRef} key={option.id} data-testid="text-choice-scene">
              {option.scene.map((para, i) => (
                <Beat key={`o${i}`}><GlossaryText text={para} {...collectProps} /></Beat>
              ))}
              <Beat>
                <span className="flex flex-col items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center border border-current" style={{ transform: "rotate(45deg)" }}>
                    <span style={{ transform: "rotate(-45deg)" }}><SouvenirIcon icon={option.souvenir.icon} /></span>
                  </span>
                  <span className="text-base italic opacity-80">You found a souvenir</span>
                  <span>{option.souvenir.name}</span>
                  <span className="text-base opacity-75">{option.souvenir.description}</span>
                </span>
              </Beat>
              <motion.div ref={closingRef} data-testid="text-closing" onViewportEnter={() => onAdhan(true)} onViewportLeave={() => onAdhan(false)} viewport={{ amount: 0.2 }}>
                {chapter.closing.map((para, i) => (
                  <Beat key={`c${i}`} tall={i === 0}><GlossaryText text={para} {...collectProps} /></Beat>
                ))}
              </motion.div>
            </div>
          ) : (
            <div ref={sceneBeatsRef}>
              <section data-snap="end" className="flex min-h-[40svh] snap-end items-start justify-center px-6 text-center">
                <p className="story-text text-lg italic opacity-80 [color:var(--story-ink)]">The rest of the night waits behind a doorway.</p>
              </section>
            </div>
          )}
          <div className="h-[30svh]" />
        </div>
      </motion.div>

      {/* After the story (only once you've walked through a doorway) */}
      {option && (
      <div className="bg-[hsl(var(--background))] px-4 pb-24 pt-20 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-24">
          <ReflectionCard reflection={chapter.reflection} />

          <section data-testid="panel-codex">
            <div className="text-center">
              <p className="eyebrow">Codex</p>
              <h2 className="mt-1 text-4xl">Found along the way</h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-[hsl(var(--date)/0.8)]">
                {stamped ? "Pressed into your Safarnama." : "Sourced history from tonight's journey. Stamp tonight's table to keep them in your Safarnama."}
              </p>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {chapter.codex.filter((e) => e.unlock === "all" || walked.includes(e.unlock)).map((e) => <CodexCard key={e.id} entry={e} />)}
              {chapter.codex.some((e) => e.unlock !== "all" && !walked.includes(e.unlock)) && (
                <CodexLockedSlot testId="codex-other-path-slot" reason="Another card waits behind the other doorway." />
              )}
            </div>
          </section>

          <ImaginedNote items={chapter.imagined} />

          <section ref={tableRef} className="text-center">
            <Divider className="mx-auto max-w-xs" />
            <p className="mt-10 font-serif text-2xl italic text-[hsl(var(--date))]">The story ends here. The meal begins.</p>
            {(() => {
              const all = dedupe(scene.collect);
              const got = all.filter((c) => gathered.includes(basketKey(c.dishId, c.item)));
              return all.length > 0 ? (
                <p className="mx-auto mt-3 max-w-md text-sm text-[hsl(var(--date)/0.85)]" data-testid="text-basket-summary">
                  {got.length === 0
                    ? "You walked past every ingredient. Scroll back up and tap the glowing words to gather them, or head straight to the table."
                    : got.length === all.length
                      ? `You gathered all ${all.length} ingredients on the road: ${got.map((c) => c.label.toLowerCase()).join(", ")}.`
                      : `You gathered ${got.map((c) => c.label.toLowerCase()).join(", ")} on the road. ${all.length - got.length} more ${all.length - got.length === 1 ? "is" : "are"} hidden in the story.`}
                </p>
              ) : null;
            })()}
            <Link href={`/journey/${journey.id}/chapter/${chapter.id}/table`} data-testid="link-table" className="btn-ink mt-8">
              Continue to Tonight's Table <Glyph name="arrow" size={18} />
            </Link>
          </section>
        </div>
      </div>
      )}
    </article>
  );
}
