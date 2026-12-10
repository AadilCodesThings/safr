import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { journeys } from "@content/journeys";
import { basketKey, resetProgress, updateProgress, useProgress } from "@/lib/progress";
import { isDemoQuery, nightsAvailable, setDemoMode } from "@/lib/unlock";
import { SCENES } from "@/lib/scenes";
import { demoSeason, setDemoSeason } from "@/lib/seasons";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/** "Demo controls": everything a presenter needs to show Safr in one sitting. */
export function DemoControl({ variant = "light" }: { variant?: "light" | "dark" }) {
  const p = useProgress();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const demo = isDemoQuery();
  const night = nightsAvailable(p, journeys.find((j) => p.begun?.[j.id])?.id);
  const touch = () => updateProgress((x) => ({ ...x })); // re-render listeners
  const season = demoSeason();

  const actions: { id: string; label: string; hint: string; run: () => void }[] = [
    {
      id: "open-all",
      label: demo ? "Every night is open" : "Open every night",
      hint: demo ? "Turn off to return to one chapter per night" : "Skip the nightly unlocks",
      run: () => {
        setDemoMode(!demo);
        touch();
        toast({ title: demo ? "Nightly unlocks restored" : "Every night is open" });
      },
    },
    {
      id: "next-night",
      label: "Skip to next night",
      hint: "The next night opens in every journey",
      run: () => {
        updateProgress((x) => ({ ...x, demoExtraNights: x.demoExtraNights + 1 }));
        toast({ title: `Night ${night + 1} has arrived` });
      },
    },
    {
      id: "season",
      label: season === "ramadan" ? "It's Ramadan (pretend)" : "Pretend it's Ramadan",
      hint: season === "ramadan" ? "Turn off to use today's real date" : "Stamping a night presses the Ramadan seal",
      run: () => {
        setDemoSeason(season === "ramadan" ? null : "ramadan");
        touch();
        toast({ title: season === "ramadan" ? "Back to today's date" : "It's Ramadan, for the demo", description: season === "ramadan" ? undefined : "Stamp any night to press the Ramadan seal." });
      },
    },
    {
      id: "complete",
      label: "Unlock all recipes",
      hint: "Stamp every chapter, both paths, full baskets",
      run: () => {
        setDemoMode(true);
        updateProgress((x) => {
          const chapters = { ...x.chapters };
          for (const j of journeys.filter((jj) => jj.status === "playable")) {
            for (const c of j.chapters) {
              const prev = chapters[c.id] ?? {};
              const all = c.choice.options.map((o) => o.id);
              chapters[c.id] = {
                ...prev,
                choiceId: prev.choiceId ?? all[0],
                paths: Array.from(new Set([...(prev.paths ?? []), ...all])),
                basket: Array.from(new Set([...(prev.basket ?? []), ...(SCENES[c.id]?.collect ?? []).map((k) => basketKey(k.dishId, k.item))])),
                stamped: true,
                stampedAt: prev.stampedAt ?? new Date().toISOString(),
              };
            }
          }
          return { ...x, chapters };
        });
        toast({ title: "Every recipe unlocked", description: "All stamps, souvenirs and codex cards are in the Safarnama." });
      },
    },
    {
      id: "reset",
      label: "Reset the experience",
      hint: "A blank Safarnama, back to night 1",
      run: () => {
        resetProgress();
        setDemoMode(false);
        setDemoSeason(null);
        touch();
        toast({ title: "Fresh start", description: "Your Safarnama is blank again." });
      },
    },
  ];

  const dark = variant === "dark";
  return (
    <div className="relative" data-testid="demo-control">
      <button
        onClick={() => setOpen((o) => !o)}
        data-testid="button-demo-controls"
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-1 text-[13px] transition-colors sm:px-2.5 sm:py-1.5 sm:text-sm",
          dark ? "text-[#f7efe0] hover:bg-white/10" : "border border-[hsl(var(--gold)/0.5)] text-[hsl(var(--date))] hover:bg-[hsl(var(--vellum)/0.6)]",
        )}
      >
        <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Demo controls</span>
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-[55]" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              data-free-scroll className="absolute right-0 top-full z-[56] mt-2 w-72 border border-[hsl(var(--gold)/0.6)] bg-[hsl(var(--ivory))] p-2 text-left text-[hsl(var(--ink))] shadow-lg"
            >
              <p className="px-3 pb-1 pt-2 font-serif text-lg italic">Demo controls</p>
              <p className="px-3 pb-2 text-xs text-[hsl(var(--date)/0.75)]">For presenting Safr. Changes stay in this browser.</p>
              {actions.map((a) => (
                <button
                  key={a.id}
                  data-testid={`button-demo-${a.id}`}
                  onClick={() => {
                    a.run();
                    setOpen(false);
                  }}
                  className={cn("block w-full px-3 py-2.5 text-left transition-colors hover:bg-[hsl(var(--vellum))]", a.id === "reset" && "mt-1 border-t border-[hsl(var(--border))] text-[hsl(var(--terracotta))]")}
                >
                  <span className="block text-sm font-medium">{a.label}</span>
                  <span className="block text-xs text-[hsl(var(--date)/0.7)]">{a.hint}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
