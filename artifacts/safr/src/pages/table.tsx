import { useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { getChapterById, getDishById, type Dish } from "@content/journeys";
import { RecipeCard } from "@/components/RecipeCard";
import { StampBadge } from "@/components/StampBadge";
import { Corner, Divider, Glyph } from "@/components/ornament";
import { downscaleImage, updateChapter, useProgress } from "@/lib/progress";
import { chapterStatus } from "@/lib/unlock";
import { CHAPTER_TINT, SCENES } from "@/lib/scenes";
import { dedupe } from "@/components/StoryChrome";
import { addSeal, basketKey } from "@/lib/progress";
import { currentSeason, sealId } from "@/lib/seasons";
import { shareIftar } from "@/lib/share";
import { GiveLink } from "@/components/GiveLink";
import { useToast } from "@/hooks/use-toast";
import NotFound from "./not-found";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

export default function TablePage() {
  const { journeyId, chapterId } = useParams<{ journeyId: string; chapterId: string }>();
  const found = getChapterById(journeyId, chapterId);
  const p = useProgress();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [justStamped, setJustStamped] = useState(false);
  const [sharing, setSharing] = useState(false);

  if (!found) return <NotFound />;
  const { journey, chapter } = found;
  const dishes = chapter.dishIds.map((id) => getDishById(id)).filter((d): d is Dish => !!d);
  const cp = p.chapters[chapter.id] ?? {};
  const option = chapter.choice.options.find((o) => o.id === cp.choiceId);
  const status = chapterStatus(chapter, p);
  const stamped = !!cp.stamped;
  const next = journey.chapters.find((c) => c.number === chapter.number + 1);
  const tint = CHAPTER_TINT[chapter.id];
  const scene = SCENES[chapter.id];
  const share = async () => {
    if (!cp.photo || !dishes[0]) return;
    setSharing(true);
    try {
      const how = await shareIftar({ photo: cp.photo, dish: dishes.map((d) => d.name).join(" & "), dishArabic: dishes[0].nameArabic, night: chapter.number, journey: journey.title });
      if (how !== "cancelled") updateChapter(chapter.id, { sharedAt: new Date().toISOString() });
      if (how === "downloaded") toast({ title: "Card saved", description: "Post it to your story, or send it to family." });
    } catch {
      toast({ title: "Couldn't make the card", description: "Try again in a moment.", variant: "destructive" });
    } finally {
      setSharing(false);
    }
  };

  const pressSeason = () => {
    const season = currentSeason();
    if (season && addSeal({ id: sealId(season), name: season.name, sub: `${season.year} AH` })) {
      toast({ title: `${season.name} ${season.year} seal pressed`, description: "A seasonal seal now marks your Safarnama." });
    }
  };

  const stamp = () => {
    if (!option) return;
    updateChapter(chapter.id, { stamped: true, stampedAt: new Date().toISOString() });
    setJustStamped(true);
    pressSeason();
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
      pressSeason();
      if (!ok) toast({ title: "Photo too large to keep", description: "Your device storage is full; the stamp stays ink for now.", variant: "destructive" });
    } catch {
      toast({ title: "That photo couldn't be read", description: "Try a different one.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <header className="relative overflow-hidden px-4 pb-14 pt-16 text-center sm:px-6" style={tint ? { background: `linear-gradient(to bottom, ${tint.top}, ${tint.bottom})` } : undefined}>
        <div className={tint && chapter.number > 1 ? "text-[#f7efe0]" : "text-[hsl(var(--ink))]"}>
          <Link href={`/journey/${journey.id}/chapter/${chapter.id}`} className="inline-flex items-center gap-2 text-sm opacity-80 hover:opacity-100">
            <Glyph name="back" size={16} /> Back to the story
          </Link>
          <p className="mt-8 font-serif text-lg italic opacity-85">Night {ROMAN[chapter.number]} · {chapter.title}</p>
          <h1 className="mt-2 text-6xl leading-none sm:text-8xl">Tonight's Table</h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-20 px-4 pb-24 pt-14 sm:px-6">
        {(() => {
          const all = dedupe(scene?.collect ?? []);
          const got = all.filter((c) => (cp.basket ?? []).includes(basketKey(c.dishId, c.item)));
          return got.length > 0 ? (
            <p className="mx-auto max-w-2xl text-center font-serif text-xl italic text-[hsl(var(--date))]" data-testid="text-gathered">
              From the road you brought {got.map((c) => c.label.toLowerCase()).join(", ")}. {option ? `And ${option.souvenir.name.charAt(0).toLowerCase() + option.souvenir.name.slice(1)}.` : ""}
            </p>
          ) : null;
        })()}
        {dishes.map((d, i) => <RecipeCard key={d.id} dish={d} index={i} total={dishes.length} gathered={cp.basket ?? []} />)}

        {/* The stamp ceremony */}
        <section data-testid="section-stamp" className="folio mx-auto max-w-2xl px-8 py-14 text-center sm:px-14">
          <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
          <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
          <Corner className="absolute bottom-5 left-5 text-[hsl(var(--gold))]" flip="y" />
          <Corner className="absolute bottom-5 right-5 text-[hsl(var(--gold))]" flip="xy" />

          <p className="eyebrow">Your Safarnama · {journey.title}</p>
          <div className="relative mx-auto mt-8 flex h-[190px] w-[190px] items-center justify-center">
            <AnimatePresence mode="wait">
              <StampBadge key={`${status}-${justStamped}`} testId="stamp-chapter" animate={justStamped} size={180}
                label={chapter.title} sub={`NIGHT ${chapter.number}`}
                variant={status === "gold" ? "gold" : status === "ink" ? "ink" : "empty"} />
            </AnimatePresence>
          </div>

          {!option ? (
            <div className="mt-8">
              <p className="font-serif text-xl">Finish the story first.</p>
              <p className="mt-2 text-sm text-[hsl(var(--date)/0.8)]">The doorway you choose decides your souvenir.</p>
              <Link href={`/journey/${journey.id}/chapter/${chapter.id}`} className="ink-link mt-6 inline-block font-serif text-lg">Return to the story</Link>
            </div>
          ) : !stamped ? (
            <div className="mt-8">
              <p className="font-serif text-2xl">Read it together? Press your stamp.</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[hsl(var(--date)/0.8)]">
                You'll keep your souvenir, {option.souvenir.name.charAt(0).toLowerCase() + option.souvenir.name.slice(1)}, and tonight's codex cards.
              </p>
              <button data-testid="button-stamp" onClick={stamp} className="btn-ink mt-7">Press the stamp</button>
            </div>
          ) : (
            <motion.div initial={justStamped ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }} className="mt-8">
              <p className="font-serif text-2xl">{status === "gold" ? "Cooked, shared, gilded." : "Pressed in ink."}</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[hsl(var(--date)/0.8)]">
                {status === "gold" ? "Your photo turned this stamp to gold." : "Cooked tonight's dish? Add a photo and the stamp turns gold."}
              </p>
              <Link href={`/safarnama?tab=${cp.photo ? "wall" : "stamps"}`} data-testid="link-see-safarnama"
                className="mt-5 inline-flex items-center gap-2 border border-[hsl(var(--ink)/0.5)] px-4 py-2.5 text-sm transition-colors hover:border-[hsl(var(--ink))] hover:bg-[hsl(var(--vellum)/0.6)]">
                See it in your Safarnama <Glyph name="arrow" size={16} />
              </Link>
              {cp.photo && (
                <>
                  <img src={cp.photo} alt="Your dish" data-testid="img-dish-photo" className="mx-auto mt-6 max-h-64 border-[6px] border-white object-cover shadow-[0_18px_40px_-24px_rgba(20,12,8,0.5)]" />
                  <div className="mt-6">
                    <button data-testid="button-share-iftar" onClick={share} disabled={sharing} className="btn-ink">
                      {sharing ? "Making your card…" : "Share your iftar"} <Glyph name="arrow" size={18} />
                    </button>
                    <p className="mt-2 text-xs text-[hsl(var(--date)/0.7)]">A story-sized card of your dish. It also hangs on your Iftar Wall.</p>
                  </div>
                </>
              )}
              {chapter.closingGift && (
                <div className="mx-auto mt-8 max-w-sm border-t border-[hsl(var(--gold))] pt-5">
                  <p className="font-serif text-xl italic">{chapter.closingGift.title}</p>
                  <p className="mt-1 text-sm text-[hsl(var(--date)/0.8)]">{chapter.closingGift.description}</p>
                </div>
              )}
            </motion.div>
          )}

          {option && (
            <>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} data-testid="input-dish-photo" />
              <button data-testid="button-upload-photo" onClick={() => fileRef.current?.click()} disabled={uploading}
                className="mt-6 inline-flex items-center gap-2 text-sm text-[hsl(var(--lapis))] hover:text-[hsl(var(--terracotta))] disabled:opacity-50">
                <Glyph name="camera" size={16} />
                {uploading ? "Pressing…" : cp.photo ? "Replace your dish photo" : "Add a photo of your dish"}
              </button>
            </>
          )}
        </section>

        {stamped && scene?.givingLine && journey.giving && (
          <section className="mx-auto max-w-2xl bg-[hsl(var(--lapis))] px-8 py-12 text-center text-[#f3ecdf]" data-testid="section-giving-moment">
            <p className="font-serif text-lg italic opacity-80">Many hands</p>
            <p className="mt-2 font-serif text-3xl leading-snug">{scene.givingLine}</p>
<div className="mt-8 flex justify-center"><GiveLink query={journey.giving.query} label="Fill a bowl on LaunchGood" testId="link-fill-a-bowl" /></div>
          </section>
        )}

        {stamped && (
          <div className="text-center">
            <Divider className="mx-auto max-w-xs" />
            {next ? (
              <Link href={`/journey/${journey.id}`} data-testid="link-next" className="ink-link mt-8 inline-block font-serif text-2xl">
                Night {ROMAN[next.number]} awaits: {next.title}
              </Link>
            ) : (
              <Link href={`/journey/${journey.id}/complete`} data-testid="link-complete" className="btn-ink mt-8">
                {journey.fullMenu.title} <Glyph name="arrow" size={18} />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
