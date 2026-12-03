"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  Receipt,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { PillLink } from "@/components/marketing/pill-link";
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

  const current = slides[active];
  const isDark = current.theme === "dark";
  const CardIcon = current.floatingCard.icon;

  return (
    <section className="px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="DentFlow dashboard features hero showcase"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className={cn(
          "relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-between overflow-hidden rounded-3xl border transition-colors duration-700 sm:min-h-[600px] lg:min-h-[640px]",
          isDark
            ? "border-[#1E3538] bg-[#132325] text-white"
            : "border-[#D3E4E0] bg-gradient-to-br from-[#F6FAF9] via-[#E6F3EF] to-[#D4EAE4] text-[#132325]",
        )}
      >
        {/* Top animated progress bar */}
        {!isPaused ? (
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 z-30 h-1",
              isDark ? "bg-white/15" : "bg-[#115E59]/10",
            )}
          >
            <div
              key={active}
              className={cn(
                "animate-tab-progress h-full w-full",
                isDark
                  ? "bg-gradient-to-r from-[#8CE0D6] to-white"
                  : "bg-gradient-to-r from-[#115E59] to-[#299A98]",
              )}
              style={{ animationDuration: "5.5s" }}
            />
          </div>
        ) : null}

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
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className={cn(
                    "object-cover object-center transition-transform duration-[5500ms] ease-out",
                    isCurrent ? "scale-[1.06]" : "scale-100",
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#132325]/92 via-[#132325]/68 to-[#132325]/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#132325]/70 via-transparent to-[#132325]/25" />

                {/* Floating precision callout pinned over the right half of photo slides */}
                {slide.imageCallout ? (
                  <div className="hidden lg:flex absolute right-14 top-14 items-center gap-2.5 rounded-2xl border border-white/25 bg-[#132325]/55 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
                    <span className="size-2 rounded-full bg-[#8CE0D6] animate-pulse-teal" />
                    <div>
                      <p className="text-xs font-semibold leading-tight">{slide.imageCallout.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-white/75">
                        {slide.imageCallout.meta}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Main Hero Foreground Content */}
        <div className="relative z-20 grid flex-1 items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:px-14 lg:py-16">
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

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <PillLink
                href="/signup"
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                Free demo
              </PillLink>
              <PillLink
                href="/login"
                variant={isDark ? "frost" : "secondary"}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                Sign in to the demo
              </PillLink>
            </div>
          </div>

          {/* Right column: Floating dashboard-feature chips + glass status card */}
          <div className="flex flex-col items-start justify-end gap-3 self-end lg:col-span-6 lg:items-end">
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
      </div>
    </section>
  );
}
