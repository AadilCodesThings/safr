import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import type { Journey } from "@content/journeys";
import { Skyline, Stars } from "@/components/Skyline";
import { Glyph } from "@/components/ornament";
import { STATIC_DUSK as K } from "@/lib/scenes";

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_ADVANCE_MS = 8500;

type HeroSlide = {
  id: string;
  tabLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  sky: {
    top: string;
    bottom: string;
    far: string;
    mid: string;
    near: string;
    orb: string;
    orbLeft: string;
    orbTop: string;
    stars: number;
    lamps: number;
    foreground: "street" | "arcade" | "river";
    seed?: number;
  };
  primary: {
    label: string;
    href?: string;
    scrollTo?: string;
    testId: string;
  };
  secondary: {
    label: string;
    href?: string;
    scrollTo?: string;
    external?: boolean;
    testId: string;
  };
};

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function HeroCarousel({ firstJourney }: { firstJourney?: Journey }) {
  const slides: HeroSlide[] = [
    {
      id: "journeys",
      tabLabel: "Baghdad, 950",
      eyebrow: "A Ramadan journey for the whole family",
      title: "Every iftar is a journey.",
      body: "Each night of Ramadan, step into a city from Islamic history. Walk its streets at sunset, then bring its dish to your own table.",
      sky: {
        top: K.top,
        bottom: K.bottom,
        far: K.far,
        mid: K.mid,
        near: K.near,
        orb: K.orb,
        orbLeft: "70%",
        orbTop: "64%",
        stars: 0.25,
        lamps: 0.7,
        foreground: "street",
        seed: 7,
      },
      primary: {
        label: "Choose where to begin",
        href: "/begin",
        testId: "link-hero-begin",
      },
      secondary: {
        label: "Explore other stories",
        scrollTo: "later-nights",
        testId: "link-hero-explore",
      },
    },
    {
      id: "safr-stories",
      tabLabel: "Safr Stories",
      eyebrow: "Safr Stories · Muslim families in Canada",
      title: "Recipes that crossed an ocean.",
      body: "Not every journey is a thousand years old. Meet families who carried Ramadan dishes from Tehran, Mogadishu, and Karachi to Canadian tables — and share yours.",
      sky: {
        top: "#24325e",
        bottom: "#c98a6a",
        far: "#33385b",
        mid: "#222542",
        near: "#14182d",
        orb: "#ffe3b0",
        orbLeft: "74%",
        orbTop: "56%",
        stars: 0.45,
        lamps: 0.85,
        foreground: "arcade",
        seed: 19,
      },
      primary: {
        label: "Read Safr Stories",
        scrollTo: "safr-stories",
        testId: "link-hero-safr-stories",
      },
      secondary: {
        label: "Share your story",
        href: "/stories/share",
        testId: "link-hero-share-story",
      },
    },
  ];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const slide = slides[index];
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Ramadan journeys and Safr Stories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        setPaused(false);
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) next();
          else prev();
        }
      }}
      className="relative h-[86svh] min-h-[580px] touch-pan-y overflow-hidden"
    >
      {/* Crossfading sky layers so dusk melts smoothly between slides */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: i === index ? 1 : 0,
            background: `linear-gradient(to bottom, ${s.sky.top}, ${s.sky.bottom} 80%)`,
          }}
        >
          <Stars opacity={s.sky.stars} count={40} />
          <div
            className="absolute h-[30vmin] w-[30vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 transition-all duration-1000"
            style={{
              left: s.sky.orbLeft,
              top: s.sky.orbTop,
              background: `radial-gradient(circle, ${s.sky.orb}, transparent 70%)`,
            }}
          />
          <div
            className="absolute h-[9vmin] w-[9vmin] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000"
            style={{
              left: s.sky.orbLeft,
              top: s.sky.orbTop,
              background: s.sky.orb,
            }}
          />
          <Skyline
            className="absolute inset-x-0 bottom-0 h-[58%] w-full"
            foreground={s.sky.foreground}
            far={s.sky.far}
            mid={s.sky.mid}
            near={s.sky.near}
            lamps={s.sky.lamps}
            seed={s.sky.seed}
          />
        </div>
      ))}

      {/* Foreground content */}
      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pb-8 pt-[11svh] text-[#f7efe0] sm:px-6 sm:pb-10">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <p className="font-serif text-lg italic opacity-90">{slide.eyebrow}</p>
              <h1 className="mt-3 max-w-3xl text-5xl leading-[0.98] sm:text-8xl">{slide.title}</h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-90">{slide.body}</p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                {slide.primary.href ? (
                  <Link
                    href={slide.primary.href}
                    data-testid={slide.primary.testId}
                    className="inline-flex items-center gap-3 bg-[#f7efe0] px-6 py-3.5 text-sm font-medium text-[#1d1715] transition-colors hover:bg-white"
                  >
                    {slide.primary.label} <Glyph name="arrow" size={18} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-testid={slide.primary.testId}
                    onClick={() => slide.primary.scrollTo && scrollToSection(slide.primary.scrollTo)}
                    className="inline-flex cursor-pointer items-center gap-3 bg-[#f7efe0] px-6 py-3.5 text-sm font-medium text-[#1d1715] transition-colors hover:bg-white"
                  >
                    {slide.primary.label} <Glyph name="arrow" size={18} />
                  </button>
                )}

                {slide.secondary.scrollTo ? (
                  <button
                    type="button"
                    data-testid={slide.secondary.testId}
                    onClick={() => scrollToSection(slide.secondary.scrollTo!)}
                    className="inline-flex cursor-pointer items-center gap-2.5 border border-[#f7efe0]/60 bg-[#1d1715]/20 px-6 py-3.5 text-sm font-medium text-[#f7efe0] backdrop-blur-[2px] transition-colors hover:border-[#f7efe0] hover:bg-[#f7efe0]/15"
                  >
                    {slide.secondary.label}
                  </button>
                ) : slide.secondary.href ? (
                  <Link
                    href={slide.secondary.href}
                    data-testid={slide.secondary.testId}
                    className="inline-flex items-center gap-2.5 border border-[#f7efe0]/60 bg-[#1d1715]/20 px-6 py-3.5 text-sm font-medium text-[#f7efe0] backdrop-blur-[2px] transition-colors hover:border-[#f7efe0] hover:bg-[#f7efe0]/15"
                  >
                    {slide.secondary.label}
                  </Link>
                ) : null}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Minimal carousel indicators + prev/next arrows */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={s.tabLabel}
                  data-testid={`hero-slide-tab-${s.id}`}
                  onClick={() => setIndex(i)}
                  className="cursor-pointer py-2"
                >
                  <span
                    className={`block h-[3px] transition-all duration-500 ${
                      active ? "w-9 bg-[#f7efe0]" : "w-4 bg-[#f7efe0]/40 hover:bg-[#f7efe0]/75"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              data-testid="hero-slide-prev"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#f7efe0]/35 bg-[#141016]/35 text-[#f7efe0] transition-colors hover:border-[#f7efe0] hover:bg-[#f7efe0]/15"
            >
              <span aria-hidden="true" className="text-base leading-none">←</span>
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              data-testid="hero-slide-next"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#f7efe0]/35 bg-[#141016]/35 text-[#f7efe0] transition-colors hover:border-[#f7efe0] hover:bg-[#f7efe0]/15"
            >
              <span aria-hidden="true" className="text-base leading-none">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
