"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

type BillingCycle = "monthly" | "yearly";

interface PricingTier {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  summary: string;
  features: string[];
  cta: string;
  featured: boolean;
}

const tiers: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    summary: "For solo practitioners getting their clinic organized.",
    features: [
      "Up to 3 team users",
      "Day board & 15-min slots",
      "Double-slot conflict checks",
      "32-tooth interactive chart",
      "Patient ledger & invoices",
    ],
    cta: "Start on Free",
    featured: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 79,
    yearlyPrice: 63,
    summary: "For growing clinics running a full front-desk and doctor roster.",
    features: [
      "Up to 15 team users",
      "4 scoped role permissions",
      "Staged treatment plans",
      "Automated visit reminders",
      "Bright Smile live demo setup",
    ],
    cta: "Start on Pro",
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPrice: 199,
    yearlyPrice: 159,
    summary: "For multi-location dental groups managing shared rosters.",
    features: [
      "Up to 100 team users",
      "Multi-clinic account switcher",
      "Location & chair management",
      "Clinic-wide overdue billing",
      "Dedicated clinic onboarding",
    ],
    cta: "Start on Enterprise",
    featured: false,
  },
];

export function PricingSection() {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <div>
      {/* Centered header + Monthly / Yearly pill toggle */}
      <div className="mx-auto max-w-xl text-center">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#115E59]">
          Pricing
        </p>
        <h2 className="mt-2.5 text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
          Seats for the roster
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#526062] sm:text-base">
          No contracts. Every plan includes the full clinical workspace.
        </p>

        <div
          role="group"
          aria-label="Billing cycle"
          className="mt-7 inline-flex items-center rounded-full border border-[#E2E8E6] bg-white p-1 shadow-[0_4px_16px_rgba(19,35,37,0.04)]"
        >
          <button
            type="button"
            aria-pressed={cycle === "monthly"}
            onClick={() => setCycle("monthly")}
            className={cn(
              "rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
              cycle === "monthly"
                ? "bg-[#115E59] text-white shadow-sm"
                : "text-[#526062] hover:text-[#132325]",
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={cycle === "yearly"}
            onClick={() => setCycle("yearly")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
              cycle === "yearly"
                ? "bg-[#115E59] text-white shadow-sm"
                : "text-[#526062] hover:text-[#132325]",
            )}
          >
            Yearly
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-medium tracking-normal",
                cycle === "yearly"
                  ? "bg-white/20 text-white"
                  : "bg-[#E7F2F0] text-[#115E59]",
              )}
            >
              -20%
            </span>
          </button>
        </div>
      </div>

      {/* Unified white container with elevated center Pro card */}
      <div className="mt-14 lg:mt-16">
        <div className="grid items-stretch gap-6 rounded-3xl border border-[#E2E8E6] bg-white p-4 shadow-[0_18px_50px_rgba(19,35,37,0.05)] sm:p-6 lg:grid-cols-3 lg:gap-0 lg:p-0">
          {tiers.map((tier) => {
            const price = cycle === "monthly" ? tier.monthlyPrice : tier.yearlyPrice;

            if (tier.featured) {
              return (
                <article
                  key={tier.id}
                  className="relative z-10 flex flex-col rounded-3xl bg-gradient-to-b from-[#177872] via-[#115E59] to-[#0D4A46] p-7 text-white shadow-[0_28px_60px_rgba(17,94,89,0.28)] sm:p-8 lg:-my-8 lg:py-10"
                >
                  <div className="flex justify-end">
                    <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                      Most Popular
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-heading text-4xl font-bold tracking-tight text-white">
                      ${price}
                    </span>
                    <span className="text-sm text-white/75">/month</span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-semibold text-white">
                    {tier.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {tier.summary}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-white/95">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-white">
                          <Check className="size-3" strokeWidth={2.5} aria-hidden />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <Link
                      href="/signup"
                      className="flex h-11 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#115E59] no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E7F2F0] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {tier.cta}
                    </Link>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={tier.id}
                className="flex flex-col rounded-2xl p-6 sm:p-8 lg:p-10"
              >
                <div className="flex items-baseline gap-1.5 lg:mt-6">
                  <span className="font-heading text-4xl font-bold tracking-tight text-[#132325]">
                    ${price}
                  </span>
                  <span className="text-sm text-[#526062]">
                    {price === 0 ? "/forever" : "/month"}
                  </span>
                </div>

                <h3 className="mt-5 font-heading text-2xl font-semibold text-[#132325]">
                  {tier.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526062]">
                  {tier.summary}
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#526062]">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#E7F2F0] text-[#115E59]">
                        <Check className="size-3" strokeWidth={2.5} aria-hidden />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <Link
                    href="/signup"
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[#E7F2F0] px-5 text-sm font-semibold text-[#115E59] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D5EAE5] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]"
                  >
                    {tier.cta}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
