import { Link } from "wouter";
import { Star8 } from "@/components/ornament";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <Star8 size={28} className="text-[hsl(var(--gold))]" />
      <h1 className="mt-6 text-4xl">This road leads nowhere</h1>
      <p className="mt-3 text-[hsl(var(--date))]">The page you were looking for isn't on any map we know.</p>
      <Link href="/" className="ink-link mt-8 font-serif text-lg">Return to the journeys</Link>
    </div>
  );
}
