import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Moon, Pause, Play, Square, Volume2 } from "lucide-react";
import { getChapterById, getDishById } from "@content/journeys";
import { ChoiceCard } from "@/components/ChoiceCard";
import { ReflectionCard } from "@/components/ReflectionCard";
import { KnowImaginedPanel } from "@/components/KnowImaginedPanel";
import { RecipeCard } from "@/components/RecipeCard";
import { IngredientList } from "@/components/IngredientList";
import { StampBadge } from "@/components/StampBadge";
import { downscaleImage, updateChapter, useProgress } from "@/lib/progress";
import { asset, chapterStatus } from "@/lib/unlock";
import { useToast } from "@/hooks/use-toast";
import NotFound from "./not-found";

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
  const stop = () => { if (supported) { window.speechSynthesis.cancel(); setState("idle"); } };
  return { supported, state, play, pause, stop };
}

export default function ChapterPage() {
  const { journeyId, chapterId } = useParams<{ journeyId: string; chapterId: string }>();
  const found = getChapterById(journeyId, chapterId);
  const p = useProgress();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [justStamped, setJustStamped] = useState(false);
  const narration = useNarration(found ? found.chapter.story.join(" ") : "");

  if (!found) return <NotFound />;
  const { journey, chapter } = found;
  const dish = getDishById(chapter.dishId);
  const status = chapterStatus(chapter, p);
  const cp = p.chapters[chapter.id] ?? {};
  const stamped = !!cp.stamped;
  const option = chapter.choice.options.find((o) => o.id === cp.choiceId);
  const next = journey.chapters.find((c) => c.number === chapter.number + 1);

  if (status === "locked") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        <Moon className="h-10 w-10 text-[hsl(var(--lapis))]" strokeWidth={1.2} />
        <h1 className="mt-4 text-3xl font-semibold">Not tonight, traveler</h1>
        <p className="mt-2 text-muted-foreground">Chapter {chapter.number} opens on night {chapter.number}. Rest well; the road will keep.</p>
        <Link href={`/journey/${journey.id}`} className="mt-6 rounded-full bg-[hsl(var(--lapis))] px-5 py-2 text-sm text-[hsl(var(--primary-foreground))]">Back to the journey</Link>
      </div>
    );
  }

  const stamp = () => {
    if (!option) return;
    updateChapter(chapter.id, { stamped: true, stampedAt: new Date().toISOString() });
    setJustStamped(true);
    toast({ title: "Ink stamp pressed", description: `${option.souvenir.name} is in your Safarnama.` });
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setUploading(true);
    try {
      const data = await downscaleImage(f);
      const ok = updateChapter(chapter.id, { photo: data, stamped: true, stampedAt: cp.stampedAt ?? new Date().toISOString() });
      setJustStamped(true);
      toast(ok ? { title: "Gold stamp earned", description: "Your dish is pressed into the Safarnama." }
        : { title: "Photo too large to keep", description: "Your device storage is full; the stamp stays ink for now.", variant: "destructive" });
    } catch {
      toast({ title: "That image could not be read", description: "Try a different photo.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <article>
      <header className="relative">
        <div className="relative h-[52vh] min-h-[320px] overflow-hidden">
          <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6 }} src={asset(journey.cover)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--background))] via-[hsl(var(--background)/0.15)] to-transparent" />
        </div>
        <div className="relative mx-auto -mt-36 max-w-2xl px-4 sm:px-6">
          <Link href={`/journey/${journey.id}`} data-testid="link-back-journey" className="inline-flex items-center gap-1 text-sm text-[hsl(var(--date))]"><ArrowLeft className="h-4 w-4" /> {journey.title}</Link>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--saffron))]">Chapter {chapter.number} · {journey.title.replace(",", " ·")} CE</p>
          <h1 className="mt-2 text-5xl font-semibold leading-[0.95] sm:text-6xl" data-testid="text-chapter-title">{chapter.title}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-10 px-4 pt-8 sm:px-6">
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {narration.supported ? (
              <>
                {narration.state === "playing" ? (
                  <button data-testid="button-listen-pause" onClick={narration.pause} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--lapis))] px-4 py-2 text-sm text-[hsl(var(--primary-foreground))]"><Pause className="h-4 w-4" /> Pause</button>
                ) : (
                  <button data-testid="button-listen" onClick={narration.play} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--lapis))] px-4 py-2 text-sm text-[hsl(var(--primary-foreground))]">
                    {narration.state === "paused" ? <Play className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />} {narration.state === "paused" ? "Resume" : "Listen"}
                  </button>
                )}
                {narration.state !== "idle" && (
                  <button data-testid="button-listen-stop" onClick={narration.stop} className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2 text-sm"><Square className="h-3.5 w-3.5" /> Stop</button>
                )}
              </>
            ) : (
              <span className="text-xs italic text-muted-foreground">Read-aloud isn't available in this browser — gather close and read together.</span>
            )}
          </div>
          <div className="space-y-5 font-display text-[1.15rem] leading-[1.8]" data-testid="text-story">
            {chapter.story.map((para, i) => (
              <p key={i} className={i === 0 ? "drop-cap" : undefined}>{para}</p>
            ))}
          </div>
        </section>

        <ChoiceCard choice={chapter.choice} selectedId={cp.choiceId} locked={stamped} onSelect={(id) => !stamped && updateChapter(chapter.id, { choiceId: id })} />
        <ReflectionCard reflection={chapter.reflection} />
        <KnowImaginedPanel data={chapter.knowVsImagined} sources={journey.sources} />
        {dish && <RecipeCard dish={dish} />}
        {dish && <IngredientList ingredients={dish.ingredients} />}

        <section data-testid="section-stamp" className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[hsl(var(--lapis)/0.35)] p-6 text-center sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--saffron))]">Stamp it</p>
          <div className="my-5 flex justify-center">
            <StampBadge key={`${status}-${justStamped}`} testId="stamp-chapter" animate={justStamped} size={150} label={chapter.title} sub={`NIGHT ${chapter.number}`}
              variant={status === "gold" ? "gold" : status === "ink" ? "ink" : "empty"} />
          </div>
          {!stamped ? (
            <>
              <p className="text-sm text-muted-foreground">{option ? "Finished reading together? Press your ink stamp." : "Choose a path above to receive your souvenir, then stamp."}</p>
              <button data-testid="button-stamp" disabled={!option} onClick={stamp}
                className="mt-4 rounded-full bg-[hsl(var(--lapis))] px-6 py-3 font-medium text-[hsl(var(--primary-foreground))] transition-transform active:scale-95 disabled:opacity-40">
                Press the ink stamp
              </button>
            </>
          ) : (
            <>
              <p className="font-display text-xl font-semibold">{status === "gold" ? "Cooked, shared, gilded." : "Stamped in ink."}</p>
              <p className="mt-1 text-sm text-muted-foreground">{status === "gold" ? "Your dish photo turned this stamp to gold." : "Cooked tonight's dish? Add a photo to turn the stamp gold."}</p>
              {cp.photo && <img src={cp.photo} alt="Your dish" data-testid="img-dish-photo" className="mx-auto mt-4 max-h-64 rounded-xl border-4 border-[hsl(42_62%_97%)] shadow-lg rotate-1" />}
            </>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} data-testid="input-dish-photo" />
          <button data-testid="button-upload-photo" onClick={() => fileRef.current?.click()} disabled={uploading}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--gold))] px-5 py-2.5 text-sm font-medium text-[hsl(var(--date))] transition-colors hover:bg-[hsl(var(--saffron)/0.15)] disabled:opacity-50">
            <Camera className="h-4 w-4" /> {uploading ? "Pressing..." : cp.photo ? "Replace dish photo" : "Add a dish photo (optional)"}
          </button>
        </section>

        {stamped && (
          <div className="flex justify-end">
            {next ? (
              <Link href={`/journey/${journey.id}`} data-testid="link-next" className="inline-flex items-center gap-2 font-display text-lg text-[hsl(var(--lapis))]">Chapter {next.number} awaits <ArrowRight className="h-4 w-4" /></Link>
            ) : (
              <Link href={`/journey/${journey.id}/complete`} data-testid="link-complete" className="inline-flex items-center gap-2 font-display text-lg text-[hsl(var(--lapis))]">Host the full night <ArrowRight className="h-4 w-4" /></Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
