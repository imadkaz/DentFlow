"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { headerLinks, marketingContainer } from "./content";
import { Logo } from "./logo";
import { PillLink } from "./pill-link";

const linkClass =
  "flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-[#526062] no-underline hover:text-[#132325] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E8E6] bg-[#F7F7F5]/85 backdrop-blur-md">
      <div className={`${marketingContainer} relative flex h-16 items-center justify-between gap-4`}>
        <Logo />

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
            <PillLink href="/signup">Free demo</PillLink>
          </div>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-[#132325] hover:bg-[#E7F2F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59] lg:hidden"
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
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-[#E3E8E6] pt-3 sm:hidden">
              <PillLink href="/signup" className="justify-center">
                Free demo
              </PillLink>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
