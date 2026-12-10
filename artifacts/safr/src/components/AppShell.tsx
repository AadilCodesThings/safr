import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { DemoControl } from "./DemoControl";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const immersive = /^\/journey\/[^/]+\/chapter\/[^/]+\/?$/.test(loc) || loc === "/begin";
  const nav = [
    { href: "/", label: "Journeys", short: undefined as string | undefined, active: loc === "/" || loc.startsWith("/journey") },
    { href: "/recipes", label: "Recipe Book", short: "Recipes", active: loc.startsWith("/recipes") },
    { href: "/safarnama", label: "Safarnama", active: loc.startsWith("/safarnama") },
  ];
  return (
    <div className="min-h-[100dvh]">
      {!immersive && (
        <header className="sticky top-0 z-40 border-b border-[hsl(var(--gold)/0.35)] bg-[hsl(var(--background)/0.92)] backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/" data-testid="link-home" className="flex items-baseline gap-2.5">
              <span className="font-serif text-[1.65rem] leading-none text-[hsl(var(--ink))]">Safr</span>
              <span className="hidden font-arabic text-xl leading-none text-[hsl(var(--terracotta))] sm:inline">سفر</span>
            </Link>
            <nav className="flex items-center gap-3.5 text-[13px] sm:gap-6 sm:text-sm">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} data-testid={`link-nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={cn("py-1 transition-colors", n.active ? "border-b border-[hsl(var(--ink))] text-[hsl(var(--ink))]" : "text-[hsl(var(--date)/0.75)] hover:text-[hsl(var(--ink))]")}>
                  {n.short ? (<><span className="sm:hidden">{n.short}</span><span className="hidden sm:inline">{n.label}</span></>) : n.label}
                </Link>
              ))}
              <DemoControl />
            </nav>
          </div>
        </header>
      )}
      <main className={immersive ? "" : "pb-28"}>{children}</main>
    </div>
  );
}
