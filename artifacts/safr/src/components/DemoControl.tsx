import { resetProgress, updateProgress, useProgress } from "@/lib/progress";
import { isDemoQuery, nightsAvailable } from "@/lib/unlock";
import { useToast } from "@/hooks/use-toast";

/** Small, quiet control so judges can move through nights in one sitting. */
export function DemoControl() {
  const p = useProgress();
  const { toast } = useToast();
  const night = nightsAvailable(p);
  return (
    <div data-testid="demo-control"
      className="fixed bottom-3 left-3 z-50 flex items-center gap-3 border border-[hsl(var(--gold)/0.5)] bg-[hsl(var(--ivory)/0.95)] px-3 py-1.5 text-xs text-[hsl(var(--date))] backdrop-blur">
      <span className="font-serif italic">Demo{isDemoQuery() ? " · all nights open" : ` · night ${night}`}</span>
      {!isDemoQuery() && (
        <button data-testid="button-demo-skip" className="ink-link"
          onClick={() => {
            updateProgress((x) => ({ ...x, demoExtraNights: x.demoExtraNights + 1 }));
            toast({ title: `Night ${night + 1} has arrived`, description: "The next chapter is open." });
          }}>
          Skip to next night
        </button>
      )}
      <button data-testid="button-demo-reset" className="ink-link"
        onClick={() => {
          resetProgress();
          toast({ title: "Demo reset", description: "Your Safarnama is blank again." });
        }}>
        Reset
      </button>
    </div>
  );
}
