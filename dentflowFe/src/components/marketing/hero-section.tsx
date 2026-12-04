"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Receipt,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { HeroToothVisual } from "@/components/marketing/hero-tooth-visual";
import { cn } from "@/lib/cn";

type SlideTheme = "light" | "dark";

interface HeroSlide {
  id: string;
  step: string;
  navLabel: string;
  theme: SlideTheme;
  badge: string;
  title: string;
  subtitle: string;
  image?: string;
  imageAlt?: string;
  imageCallout?: {
    title: string;
    meta: string;
  };
  floatingCard: {
    icon: LucideIcon;
    title: string;
    detail: string;
    status: string;
  };
  chips: string[];
}

const slides: HeroSlide[] = [
  {
    id: "odontogram",
    step: "01",
    navLabel: "Tooth Chart",
    theme: "light",
    badge: "32-TOOTH ODONTOGRAM",
    title: "Chart every tooth, surface, and clinical note.",
    subtitle:
      "Click any tooth across upper 1–16 and lower 32–17 to update status, mark surfaces, and keep the patient’s full dental record right beside their visits.",
    floatingCard: {
      icon: ClipboardList,
      title: "Tooth #16 · In treatment",
      detail: "Healthy · Needs care · In treatment · Completed",
      status: "Synced",
    },
    chips: ["32-Tooth Chart", "Surface Markers", "Medical Record"],
  },
  {
    id: "schedule",
    step: "02",
    navLabel: "Chair Schedule",
    theme: "dark",
    badge: "TODAY’S AGENDA & CHAIRS",
    title: "One live board from check-in to the chair.",
    subtitle:
      "Move patients smoothly from Pending and Confirmed to In Chair and Completed—with automatic double-slot conflict checks before any visit is saved.",
    image: "/images/hero-dental-clinic.jpg",
    imageAlt: "Bright modern dental clinic treatment room with a teal dental chair",
    imageCallout: {
      title: "Chair 1 · Conflict-Free",
      meta: "Pending → Confirmed → In Chair → Done",
    },
    floatingCard: {
      icon: CalendarClock,
      title: "Today’s Chair Schedule",
      detail: "15-min slots · Double-booking prevented",
      status: "Live",
    },
    chips: ["Agenda Timeline", "Conflict Check", "4 Team Roles"],
  },
  {
    id: "plans-billing",
    step: "03",
    navLabel: "Plans & Billing",
    theme: "dark",
    badge: "TREATMENT PLANS & LEDGER",
    title: "Follow every treatment stage straight into billing.",
    subtitle:
      "Advance one active treatment plan per patient stage-by-stage while clinic-wide invoices surface overdue balances first and record every payment.",
    image: "/images/hero-dental-care.jpg",
    imageAlt: "Dentist reviewing 3D tooth reconstruction radiographs for a treatment plan",
    imageCallout: {
      title: "Stage 2 · Crown Prep",
      meta: "One active plan · Linked to patient ledger",
    },
    floatingCard: {
      icon: Receipt,
      title: "Patient Ledger & Invoices",
      detail: "$680.00 paid · $240.00 balance due",
      status: "Overdue first",
    },
    chips: ["Staged Plans", "Overdue-First Invoices", "Multi-Clinic"],
  },
];

export function HeroSection() {
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () => {
    setActive((current) => (current - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setActive((current) => (current + 1) % slides.length);
  };

  const current = slides[active];
  const isDark = current.theme === "dark";
  const CardIcon = current.floatingCard.icon;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent<"light" | "dark">("dentflow:hero-theme", {
        detail: current.theme,
      }),
    );
  }, [current.theme]);

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="DentFlow dashboard features hero showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={cn(
        "relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden border-b transition-colors duration-700",
        isDark
          ? "border-[#1E3538] bg-[#132325] text-white"
          : "border-[#D3E4E0] bg-gradient-to-br from-[#F6FAF9] via-[#E6F3EF] to-[#D4EAE4] text-[#132325]",
      )}
    >

        {/* Full-bleed background visual layers (crossfading carousel) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {slides.map((slide, index) => {
            const isCurrent = index === active;

            if (!slide.image) {
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isCurrent}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 ease-in-out",
                    isCurrent ? "opacity-100" : "opacity-0",
                  )}
                >
                  <div className="absolute -left-20 -top-24 size-96 rounded-full bg-white/70 blur-3xl" />
                  <div className="absolute -bottom-24 right-1/4 size-96 rounded-full bg-[#299A98]/15 blur-3xl" />

                  <div className="absolute inset-y-0 right-0 flex w-full items-center justify-center opacity-35 sm:opacity-55 lg:w-[58%] lg:opacity-100">
                    <HeroToothVisual />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={slide.id}
                aria-hidden={!isCurrent}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-in-out",
                  isCurrent ? "opacity-100" : "opacity-0",
                )}
              >
                <Image
                  src={slide.image}
                  alt={slide.imageAlt ?? ""}
                  fill
                  preload={index === 1}
                  sizes="100vw"
                  className={cn(
                    "object-cover object-center transition-transform duration-[5500ms] ease-out",
                    isCurrent ? "scale-[1.06]" : "scale-100",
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#132325]/92 via-[#132325]/68 to-[#132325]/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#132325]/70 via-transparent to-[#132325]/35" />
              </div>
            );
          })}
        </div>

        {/* Vertically centered left / right carousel arrows (desktop only) */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className={cn(
            "absolute left-5 top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 lg:flex",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
            isDark
              ? "border-white/25 bg-[#132325]/45 text-white hover:bg-[#132325]/75"
              : "border-[#CBDCD8] bg-white/85 text-[#132325] shadow-sm hover:bg-white",
          )}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className={cn(
            "absolute right-5 top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 lg:flex",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
            isDark
              ? "border-white/25 bg-[#132325]/45 text-white hover:bg-[#132325]/75"
              : "border-[#CBDCD8] bg-white/85 text-[#132325] shadow-sm hover:bg-white",
          )}
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>

        {/* Main Hero Foreground Content */}
        <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-5 pb-14 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:grid-cols-12 lg:px-20 lg:pb-20 lg:pt-36">
          {/* Left editorial typography & CTAs */}
          <div className="lg:col-span-6">
            <p
              key={`badge-${current.id}`}
              className={cn(
                "animate-panel-enter inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] transition-colors",
                isDark
                  ? "border border-white/20 bg-white/10 text-white backdrop-blur-md"
                  : "bg-[#115E59] text-white shadow-sm",
              )}
            >
              <span className="size-1.5 rounded-full bg-[#8CE0D6] animate-pulse" aria-hidden />
              {current.badge}
            </p>

            <h1
              key={`title-${current.id}`}
              className={cn(
                "animate-panel-enter mt-5 max-w-[15ch] text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.4rem]",
                isDark ? "text-white" : "text-[#132325]",
              )}
            >
              {current.title}
            </h1>

            <p
              key={`sub-${current.id}`}
              className={cn(
                "animate-panel-enter mt-5 max-w-[46ch] text-base leading-relaxed sm:text-[17px]",
                isDark ? "text-white/80" : "text-[#4D5D60]",
              )}
            >
              {current.subtitle}
            </p>
          </div>

          {/* Right column: Floating dashboard-feature chips + glass status card (desktop only) */}
          <div className="hidden flex-col items-end justify-end gap-3 self-end lg:col-span-6 lg:flex">
            <div
              key={`chips-${current.id}`}
              className="animate-panel-enter flex flex-wrap gap-2 lg:justify-end"
            >
              {current.chips.map((chip) => (
                <span
                  key={chip}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors",
                    isDark
                      ? "border border-white/20 bg-white/10 text-white/95"
                      : "border border-white/85 bg-white/85 text-[#132325] shadow-sm",
                  )}
                >
                  <Sparkles className="size-3 text-[#299A98]" aria-hidden />
                  {chip}
                </span>
              ))}
            </div>

            <div
              key={`card-${current.id}`}
              className="animate-float-delayed flex items-center gap-3.5 rounded-2xl border border-white/85 bg-white/95 px-4 py-3 text-[#132325] shadow-[0_16px_40px_rgba(19,35,37,0.14)] backdrop-blur-md"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F2F0] text-[#115E59]">
                <CardIcon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold leading-tight text-[#132325]">
                    {current.floatingCard.title}
                  </p>
                  <span className="rounded-full bg-[#E7F2F0] px-2 py-0.5 font-mono text-[10px] font-medium text-[#115E59]">
                    {current.floatingCard.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#526062]">{current.floatingCard.detail}</p>
              </div>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE5E2] bg-[#F7FAF9] text-[#115E59]">
                <ArrowUpRight className="size-3.5" aria-hidden />
              </span>
            </div>
          </div>
        </div>

        {/* Bottom centered dot indicators (mobile & tablet only) */}
        <div
          className="relative z-20 flex items-center justify-center gap-2 pb-6 lg:hidden"
          role="tablist"
          aria-label="Hero slides"
        >
          {slides.map((slide, index) => {
            const selected = index === active;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Slide ${index + 1}: ${slide.navLabel}`}
                onClick={() => setActive(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
                  selected
                    ? isDark
                      ? "w-7 bg-white"
                      : "w-7 bg-[#115E59]"
                    : isDark
                      ? "w-2 bg-white/40 hover:bg-white/70"
                      : "w-2 bg-[#115E59]/30 hover:bg-[#115E59]/55",
                )}
              />
            );
          })}
        </div>
    </section>
  );
}
