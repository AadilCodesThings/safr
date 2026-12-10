import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BookMarked, Compass } from "lucide-react";
import { DemoControl } from "./DemoControl";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const nav = [
    { href: "/", label: "Journeys", icon: Compass, active: loc === "/" || loc.startsWith("/journey") },
    { href: "/safarnama", label: "Safarnama", icon: BookMarked, active: loc.startsWith("/safarnama") },
  ];
  return (
    <div className="min-h-[100dvh]">
      <header className="sticky top-0 z-40 border-b border-[hsl(var(--border)/0.7)] bg-[hsl(var(--background)/0.85)] backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" data-testid="link-home" className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold tracking-tight text-[hsl(var(--lapis))]">Safr</span>
            <span className="font-arabic text-lg text-[hsl(var(--saffron))]">سفر</span>
          </Link>
          <nav className="flex gap-1">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.label.toLowerCase()}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
                  n.active ? "bg-[hsl(var(--lapis))] text-[hsl(var(--primary-foreground))]" : "hover:bg-[hsl(var(--accent))]",
                )}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="pb-28">{children}</main>
      <DemoControl />
    </div>
  );
}
