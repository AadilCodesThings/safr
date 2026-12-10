import { FastForward, RotateCcw } from "lucide-react";
import { resetProgress, updateProgress, useProgress } from "@/lib/progress";
import { isDemoQuery, nightsAvailable } from "@/lib/unlock";
import { useToast } from "@/hooks/use-toast";

export function DemoControl() {
  const p = useProgress();
  const { toast } = useToast();
  const night = nightsAvailable(p);
  return (
    <div
      data-testid="demo-control"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full border border-[hsl(var(--lapis)/0.25)] bg-[hsl(42_62%_97%/0.94)] p-1 pl-3 shadow-lg backdrop-blur"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--lapis))]">
        Demo{isDemoQuery() ? " (all open)" : ""} · Night {night}
      </span>
      <button
        data-testid="button-demo-skip"
        onClick={() => {
          updateProgress((x) => ({ ...x, demoExtraNights: x.demoExtraNights + 1 }));
          toast({ title: `Night ${night + 1} has arrived`, description: "The next chapter is open." });
        }}
        className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--lapis))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--primary-foreground))] transition-transform active:scale-95"
      >
        <FastForward className="h-3.5 w-3.5" /> Skip to next night
      </button>
      <button
        data-testid="button-demo-reset"
        onClick={() => {
          resetProgress();
          toast({ title: "Demo reset", description: "Your Safarnama is fresh again." });
        }}
        title="Reset demo"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[hsl(var(--date))] transition-colors hover:bg-[hsl(var(--accent))]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span className="sr-only">Reset demo</span>
      </button>
    </div>
  );
}
