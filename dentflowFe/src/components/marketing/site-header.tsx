"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { headerLinks, marketingContainer } from "./content";
import { Logo } from "./logo";
import { PillLink } from "./pill-link";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroTheme, setHeroTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onHeroTheme = (event: Event) => {
      const detail = (event as CustomEvent<"light" | "dark">).detail;
      if (detail === "light" || detail === "dark") {
        setHeroTheme(detail);
      }
    };
    window.addEventListener("dentflow:hero-theme", onHeroTheme);
    return () => window.removeEventListener("dentflow:hero-theme", onHeroTheme);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const transparent = isHome && !scrolled && !open;
  const onDarkHero = transparent && heroTheme === "dark";

  const linkClass = cn(
    "flex min-h-11 items-center rounded-full px-3 text-sm font-medium no-underline transition-colors hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
    onDarkHero
      ? "text-white/85 hover:text-white"
      : "text-[#526062] hover:text-[#132325]",
  );

  return (
    <header
      className={cn(
        "z-40 transition-colors duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        transparent
          ? "border-b border-transparent bg-transparent"
          : "border-b border-[#E3E8E6] bg-[#F7F7F5]/90 backdrop-blur-md",
      )}
    >
      <div className={`${marketingContainer} relative flex h-16 items-center justify-between gap-4`}>
        <Logo tone={onDarkHero ? "dark" : "light"} />

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
          aria-label="Primary"
        >
          {headerLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <PillLink href="/signup" variant={onDarkHero ? "frost" : "primary"}>
              Free demo
            </PillLink>
          </div>
          <button
            type="button"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59] lg:hidden",
              onDarkHero
                ? "text-white hover:bg-white/15"
                : "text-[#132325] hover:bg-[#E7F2F0]",
            )}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-[#E3E8E6] bg-[#F7F7F5] lg:hidden">
          <nav className={`${marketingContainer} flex flex-col py-3`} aria-label="Primary">
            {headerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-[#526062] no-underline hover:text-[#132325] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-[#E3E8E6] pt-3 sm:hidden">
              <PillLink
                href="/signup"
                className="justify-center"
              >
                Free demo
              </PillLink>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
