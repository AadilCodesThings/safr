import { useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { StampBadge } from "@/components/StampBadge";
import { Corner, Divider, Glyph } from "@/components/ornament";
import { addSeal, downscaleImage, updateProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Form = {
  name: string;
  from: string;
  now: string;
  arrived: string;
  dish: string;
  backHome: string;
  inCanada: string;
  firstRamadan: string;
  photo?: string;
  email: string;
  consentOwnStory: boolean;
  consentPublish: boolean;
};

const EMPTY: Form = { name: "", from: "", now: "", arrived: "", dish: "", backHome: "", inCanada: "", firstRamadan: "", email: "", consentOwnStory: false, consentPublish: false };
const STEPS = ["Your family", "Your story", "Photo & permission"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-serif text-lg">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-[hsl(var(--date)/0.7)]">{hint}</span>}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

const input = "w-full border-0 border-b border-[hsl(var(--date)/0.35)] bg-transparent px-0 py-2 text-base outline-none transition-colors placeholder:text-[hsl(var(--date)/0.4)] focus:border-[hsl(var(--ink))]";
const area = "w-full resize-y border border-[hsl(var(--date)/0.25)] bg-[hsl(var(--ivory))] p-3 font-serif text-lg leading-relaxed outline-none placeholder:text-[hsl(var(--date)/0.4)] focus:border-[hsl(var(--ink))]";

export default function ShareStoryPage() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const canNext = [
    !!(f.name.trim() && f.from.trim() && f.now.trim()),
    !!(f.dish.trim() && f.backHome.trim() && f.inCanada.trim()),
    !!(/^\S+@\S+\.\S+$/.test(f.email) && f.consentOwnStory && f.consentPublish),
  ][step];

  const submit = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/stories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      updateProgress((p) => ({
        ...p,
        story: { name: f.name.trim(), from: f.from.trim(), now: f.now.trim(), dish: f.dish.trim(), backHome: f.backHome.trim(), photo: f.photo, at: new Date().toISOString(), status: "sent" },
      }));
      addSeal({ id: "storyteller", name: "Storyteller", sub: "SAFR STORIES" });
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-20 text-center sm:px-6" data-testid="story-sent">
        <div className="flex justify-center"><StampBadge variant="gold" size={170} label="Storyteller" sub="SAFR STORIES" center="✦" animate /></div>
        <h1 className="mt-8 text-5xl">Thank you, {f.name.split(" ")[0]}.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-[hsl(var(--date))]">
          Your story is on its way to us. We'll write to you before anything is published. Your family's page is in your Safarnama's Letters, with a Storyteller seal.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <Link href="/safarnama?tab=letters" className="btn-ink" data-testid="link-story-safarnama">See your family's page <Glyph name="arrow" size={18} /></Link>
          <Link href="/" className="ink-link font-serif text-lg">Back to Safr</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[hsl(var(--date)/0.8)] hover:text-[hsl(var(--ink))]">
        <Glyph name="back" size={16} /> Safr Stories
      </Link>
      <header className="mt-8 text-center">
        <p className="eyebrow">Safr Stories · celebrating Muslim immigrants in Canada</p>
        <h1 className="mt-2 text-5xl sm:text-6xl">Share your family's story</h1>
        <p className="mx-auto mt-4 max-w-md text-[hsl(var(--date))]">Three short steps. Write it the way you'd tell it at the table.</p>
      </header>

      {/* steps */}
      <ol className="mx-auto mt-10 flex max-w-md items-center justify-between gap-2 text-xs">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col items-center gap-2">
            <span className={cn("flex h-7 w-7 items-center justify-center border font-serif text-sm italic", i < step ? "border-[hsl(var(--gold))] bg-[hsl(var(--gold))] text-[hsl(var(--ivory))]" : i === step ? "border-[hsl(var(--ink))]" : "border-[hsl(var(--date)/0.3)] text-[hsl(var(--date)/0.5)]")} style={{ transform: "rotate(45deg)" }}>
              <span style={{ transform: "rotate(-45deg)" }}>{i + 1}</span>
            </span>
            <span className={i === step ? "text-[hsl(var(--ink))]" : "text-[hsl(var(--date)/0.6)]"}>{label}</span>
          </li>
        ))}
      </ol>

      <section className="folio mt-10 px-7 py-10 sm:px-12 sm:py-12">
        <Corner className="absolute left-5 top-5 text-[hsl(var(--gold))]" />
        <Corner className="absolute right-5 top-5 text-[hsl(var(--gold))]" flip="x" />
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: EASE }} className="space-y-8">
            {step === 0 && (
              <>
                <Field label="How should we name you?" hint="A first name, or 'The ___ family'. No surnames needed.">
                  <input data-testid="input-story-name" className={input} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="The Rahman family" />
                </Field>
                <div className="grid gap-8 sm:grid-cols-2">
                  <Field label="Where you came from">
                    <input data-testid="input-story-from" className={input} value={f.from} onChange={(e) => set("from", e.target.value)} placeholder="Lahore, Pakistan" />
                  </Field>
                  <Field label="Where you live now">
                    <input data-testid="input-story-now" className={input} value={f.now} onChange={(e) => set("now", e.target.value)} placeholder="Mississauga, Ontario" />
                  </Field>
                </div>
                <Field label="The year you arrived" hint="Optional">
                  <input data-testid="input-story-arrived" className={input + " max-w-[10rem]"} inputMode="numeric" value={f.arrived} onChange={(e) => set("arrived", e.target.value)} placeholder="2004" />
                </Field>
              </>
            )}
            {step === 1 && (
              <>
                <Field label="The dish" hint="The one your family can't do Ramadan without.">
                  <input data-testid="input-story-dish" className={input} value={f.dish} onChange={(e) => set("dish", e.target.value)} placeholder="Haleem" />
                </Field>
                <Field label="What did your family cook for iftar back home?">
                  <textarea data-testid="input-story-backhome" rows={4} className={area} value={f.backHome} onChange={(e) => set("backHome", e.target.value)} />
                </Field>
                <Field label="And what does it look like in Canada now?" hint="A swapped ingredient, a new tradition, a happy accident.">
                  <textarea data-testid="input-story-incanada" rows={4} className={area} value={f.inCanada} onChange={(e) => set("inCanada", e.target.value)} />
                </Field>
                <Field label="Tell us about your first Ramadan here" hint="Optional">
                  <textarea data-testid="input-story-first" rows={3} className={area} value={f.firstRamadan} onChange={(e) => set("firstRamadan", e.target.value)} />
                </Field>
              </>
            )}
            {step === 2 && (
              <>
                <Field label="A photo of the dish, or your family with it" hint="Optional. Only share a photo of people who are happy to be in it.">
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" data-testid="input-story-photo"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) set("photo", await downscaleImage(file));
                    }} />
                  {f.photo ? (
                    <div className="flex items-end gap-4">
                      <img src={f.photo} alt="Your photo" className="arch h-32 w-24 object-cover" />
                      <button type="button" onClick={() => set("photo", undefined)} className="ink-link text-sm">Remove</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} className="btn-line text-[hsl(var(--lapis))]">
                      <Glyph name="camera" size={16} /> Add a photo
                    </button>
                  )}
                </Field>
                <Field label="Your email" hint="So we can check with you before anything is published. Never shown.">
                  <input data-testid="input-story-email" type="email" className={input} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
                </Field>
                <div className="space-y-3 border-t border-[hsl(var(--border))] pt-6">
                  {([
                    ["consentOwnStory", "This is my own family's story, and everyone in the photo is happy to share it."],
                    ["consentPublish", "Safr may publish my words, the name above, and my photo, after checking with me first."],
                  ] as const).map(([k, text]) => (
                    <label key={k} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
                      <input type="checkbox" data-testid={`check-${k}`} checked={f[k]} onChange={(e) => set(k, e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--lapis))]" />
                      <span>{text}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {error && <p className="mt-6 text-sm text-[hsl(var(--terracotta))]" data-testid="text-story-error">{error}</p>}

        <div className="mt-10 flex items-center justify-between">
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 text-sm text-[hsl(var(--date))] hover:text-[hsl(var(--ink))]">
              <Glyph name="back" size={16} /> Back
            </button>
          ) : <span />}
          {step < STEPS.length - 1 ? (
            <button type="button" data-testid="button-story-next" disabled={!canNext} onClick={() => setStep(step + 1)} className="btn-ink">
              Next <Glyph name="arrow" size={18} />
            </button>
          ) : (
            <button type="button" data-testid="button-story-submit" disabled={!canNext || sending} onClick={submit} className="btn-ink">
              {sending ? "Sending…" : "Send our story"} <Glyph name="arrow" size={18} />
            </button>
          )}
        </div>
      </section>
      <Divider className="mx-auto mt-14 max-w-xs" />
      <p className="mx-auto mt-6 max-w-md text-center text-xs text-[hsl(var(--date)/0.7)]">
        Nothing is published without your say-so. We only show first names and cities.
      </p>
    </div>
  );
}
