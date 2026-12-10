import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import {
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
import { ArchOutline, Divider, Glyph, Star8 } from "@/components/ornament";
import { SouvenirIcon } from "@/components/StampBadge";
import { updateChapter, useProgress } from "@/lib/progress";
import { asset, chapterStatus } from "@/lib/unlock";
import { CROPS, DEFAULT_SCENE, SCENES, cropStyle, type Closeup } from "@/lib/scenes";
import { playAdhan, playAmbient, stopAmbient, useSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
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
    <section className={cn("relative flex items-center justify-center px-6", tall ? "min-h-[100svh]" : "min-h-[82svh]", className)}>
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.55 }}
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
    <section ref={ref} className="relative flex min-h-[100svh] items-center justify-center px-6">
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

  const choose = (id: string) => {
    if (stamped) return;
    updateChapter(chapter.id, { choiceId: id });
    window.setTimeout(() => sceneBeatsRef.current?.scrollIntoView({ behavior: "smooth" }), 120);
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
        <Beat><GlossaryText text={para} /></Beat>
      </div>,
    );
    scene.closeups.filter((c) => c.afterBeat === i).forEach((shot, j) => storyBeats.push(<CloseupBeat key={`c${i}-${j}`} shot={shot} />));
  });

  return (
    <article>
      {/* Floating controls */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3 sm:px-6">
        <Link href={`/journey/${journey.id}`} data-testid="link-back-journey"
          className="inline-flex items-center gap-2 bg-[rgba(12,9,16,0.35)] px-3 py-2 text-sm text-[#f7efe0] backdrop-blur-sm transition-colors hover:bg-[rgba(12,9,16,0.55)]">
          <Glyph name="back" size={16} /> {journey.title}
        </Link>
        <div className="flex items-center gap-1 bg-[rgba(12,9,16,0.35)] p-1 text-[#f7efe0] backdrop-blur-sm">
          {narration.supported && (
            <button data-testid={narration.state === "playing" ? "button-listen-pause" : "button-listen"}
              onClick={narration.state === "playing" ? narration.pause : narration.play}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-white/10">
              <Glyph name={narration.state === "playing" ? "pause" : "read"} size={16} />
              <span className="hidden sm:inline">{narration.state === "playing" ? "Pause" : narration.state === "paused" ? "Resume" : "Read aloud"}</span>
            </button>
          )}
          <button data-testid="button-sound" onClick={() => setSound(!sound)} aria-label={sound ? "Mute" : "Sound on"}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-white/10">
            <Glyph name={sound ? "sound-on" : "sound-off"} size={16} />
          </button>
        </div>
      </div>

      {/* The cinematic scroll */}
      <motion.div ref={storyRef} className="relative bg-[#120f1c]" style={{ ["--story-ink" as string]: ink.color, ["--story-shadow" as string]: ink.shadow }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <SceneBackdrop progress={progress} scene={scene} dim={dim} />
        </div>

        <div className="relative -mt-[100svh]">
          {/* Title card */}
          <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 text-center [color:var(--story-ink)]">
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
          <section data-testid="card-choice" className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center transition-colors duration-700 [color:var(--story-ink)] [text-shadow:var(--story-shadow)]">
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.6 }} transition={{ duration: 1, ease: EASE }}
              className="max-w-xl text-3xl leading-tight sm:text-4xl">
              {chapter.choice.prompt}
            </motion.h2>
            <div className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-4 sm:gap-10">
              {chapter.choice.options.map((o, i) => {
                const active = o.id === cp.choiceId;
                const disabled = stamped && !active;
                return (
                  <motion.button key={o.id} data-testid={`button-choice-${o.id}`} onClick={() => choose(o.id)} disabled={disabled}
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.4 }}
                    transition={{ duration: 1, delay: 0.15 * i, ease: EASE }}
                    className={cn("group relative mx-auto aspect-[100/140] w-full max-w-[250px] text-left transition-opacity", disabled && "opacity-40")}>
                    <div className={cn("arch absolute inset-0 transition-colors duration-500",
                      active ? "bg-[color-mix(in_srgb,currentColor_20%,transparent)]" : "bg-[color-mix(in_srgb,currentColor_6%,transparent)] group-hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)]")} />
                    <ArchOutline className={cn("absolute inset-0 h-full w-full transition-colors", active ? "opacity-100" : "opacity-55 group-hover:opacity-90")} strokeWidth={active ? 2 : 1} />
                    <div className="absolute inset-x-0 bottom-0 flex flex-col items-center p-4 pb-6 text-center sm:p-6 sm:pb-8">
                      <span className="font-serif text-lg italic opacity-75">{i === 0 ? "I" : "II"}</span>
                      <span className="mt-2 font-serif text-base leading-snug sm:text-xl">{o.label}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <p className="mt-8 max-w-sm text-xs leading-relaxed opacity-75">
              Choices change where you stand, never what history did.{stamped ? " Your path is stamped." : ""}
            </p>
          </section>

          {option ? (
            <div ref={sceneBeatsRef} key={option.id} data-testid="text-choice-scene">
              {option.scene.map((para, i) => (
                <Beat key={`o${i}`}><GlossaryText text={para} /></Beat>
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
              <motion.div data-testid="text-closing" onViewportEnter={() => onAdhan(true)} onViewportLeave={() => onAdhan(false)} viewport={{ amount: 0.2 }}>
                {chapter.closing.map((para, i) => (
                  <Beat key={`c${i}`} tall={i === 0}><GlossaryText text={para} /></Beat>
                ))}
              </motion.div>
            </div>
          ) : (
            <div ref={sceneBeatsRef}>
              <Beat><span className="text-lg italic opacity-80">Choose a doorway to walk on.</span></Beat>
            </div>
          )}
          <div className="h-[30svh]" />
        </div>
      </motion.div>

      {/* After the story */}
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
            {option ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {chapter.codex.filter((e) => e.unlock === "all" || e.unlock === option.id).map((e) => <CodexCard key={e.id} entry={e} />)}
                {chapter.codex.some((e) => e.unlock !== "all" && e.unlock !== option.id) && (
                  <CodexLockedSlot testId="codex-other-path-slot" reason="Another card waits behind the other doorway." />
                )}
              </div>
            ) : (
              <p className="mt-8 text-center font-serif italic text-[hsl(var(--date)/0.7)]">Choose a doorway in the story to uncover these.</p>
            )}
          </section>

          <ImaginedNote items={chapter.imagined} />

          <section className="text-center">
            <Divider className="mx-auto max-w-xs" />
            <p className="mt-10 font-serif text-2xl italic text-[hsl(var(--date))]">The story ends here. The meal begins.</p>
            {option ? (
              <Link href={`/journey/${journey.id}/chapter/${chapter.id}/table`} data-testid="link-table" className="btn-ink mt-8">
                Continue to Tonight's Table <Glyph name="arrow" size={18} />
              </Link>
            ) : (
              <p className="mt-6 text-sm text-[hsl(var(--date)/0.75)]">Choose a doorway in the story first: your path decides your souvenir.</p>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
