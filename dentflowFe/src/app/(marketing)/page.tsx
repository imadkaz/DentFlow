import Image from "next/image";
import Link from "next/link";
import {
  Building,
  Calendar,
  ClipboardList,
  KeyRound,
  Play,
  Plus,
  Receipt,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { faqs, marketingContainer } from "@/components/marketing/content";
import { PillLink } from "@/components/marketing/pill-link";
import { HeroSection } from "@/components/marketing/hero-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { WorkflowSection } from "@/components/marketing/workflow-section";

const capabilities: { title: string; body: string; icon: LucideIcon }[] = [
  {
    title: "Chair Schedule",
    body: "The day board lists who is confirmed, waiting, or in the chair.",
    icon: Calendar,
  },
  {
    title: "Double-Slot Prevention",
    body: "A new visit checks the doctor’s book before it is saved.",
    icon: ShieldCheck,
  },
  {
    title: "Tooth Charting",
    body: "The odontogram sits on the patient, next to the medical record.",
    icon: Stethoscope,
  },
  {
    title: "Treatment Plans",
    body: "Stages move one at a time, with one active plan per patient.",
    icon: ClipboardList,
  },
  {
    title: "Patient Ledger",
    body: "Invoices and payments keep the balance beside the visit.",
    icon: Receipt,
  },
  {
    title: "Role Permissions",
    body: "Owner, admin, doctor, and reception each see their own work.",
    icon: KeyRound,
  },
  {
    title: "Multi-Clinic Roster",
    body: "One login can switch between Bright Smile Dental and Harbor Dental Co-op.",
    icon: Building,
  },
  {
    title: "Instant Demo Mode",
    body: "Sign in opens the Bright Smile Dental workspace.",
    icon: Play,
  },
];

const metrics = [
  {
    value: "42%",
    tag: "No-shows",
    body: "Drop in missed visits with automated reminders",
  },
  {
    value: "3 min",
    tag: "Intake",
    body: "Average front-desk check-in and slot booking",
  },
  {
    value: "4 roles",
    tag: "Access",
    body: "Scoped views for Owner, Admin, Doctor, and Reception",
  },
  {
    value: "100%",
    tag: "Sync",
    body: "Chair, tooth chart, and ledger updated in real time",
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#F7F7F5] text-[#132325]">
      <HeroSection />

      {/* Workflow */}
      <section id="workflow" className="scroll-mt-24 bg-white">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <WorkflowSection />
        </div>
      </section>

      {/* Metrics */}
      <section className="bg-[#F7F7F5]">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="max-w-[16ch] text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
                Proven clinic efficiency in numbers
              </h2>
            </div>
            <p className="max-w-[36ch] text-sm leading-relaxed text-[#526062] sm:pb-1">
              Reception confirms the book. The doctor charts the tooth. The owner sees who still owes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => (
              <article
                key={metric.tag}
                className="flex flex-col justify-between rounded-3xl border border-[#E2E8E6] bg-white p-6 shadow-[0_8px_24px_rgba(19,35,37,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#115E59]/30 hover:shadow-[0_16px_36px_rgba(19,35,37,0.07)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-heading text-4xl font-semibold tracking-tight text-[#132325] sm:text-[2.75rem]">
                    {metric.value}
                  </p>
                  <span className="rounded-full bg-[#E7F2F0] px-2.5 py-1 font-mono text-[11px] font-medium text-[#115E59]">
                    {metric.tag}
                  </span>
                </div>
                <p className="mt-6 text-sm leading-relaxed text-[#526062]">
                  {metric.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 bg-white">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <h2 className="max-w-[18ch] text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
            Everything your front desk and doctors need
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group rounded-3xl border border-[#E2E8E6] bg-[#FAFBF9] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#115E59]/30 hover:bg-white hover:shadow-[0_16px_36px_rgba(19,35,37,0.06)]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F2F0] text-[#115E59] transition-colors duration-300 group-hover:bg-[#115E59] group-hover:text-white">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <h3 className="text-base font-semibold text-[#132325]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#526062]">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 bg-[#F7F7F5]">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <PricingSection />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-white">
        <div className={`${marketingContainer} py-14 lg:py-20`}>
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
                Before you open a clinic
              </h2>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-[#526062] sm:text-base">
                Quick answers on plans, team roles, multi-clinic switching, and the live Bright Smile Dental demo.
              </p>

              <div className="mt-6 rounded-3xl border border-[#D3E4E0] bg-gradient-to-br from-[#EAF4F1] to-[#F6FAF9] p-6">
                <p className="font-heading text-lg font-semibold text-[#132325]">
                  Still have questions?
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#526062]">
                  Need help choosing a plan or setting up your clinic? Reach out to our team —{" "}
                  <Link
                    href="/contact"
                    className="inline-block border-b-2 border-[#115E59] pb-0.5 font-semibold text-[#115E59] no-underline transition-colors hover:border-[#0D4A46] hover:text-[#0D4A46] hover:no-underline"
                  >
                    Contact us
                  </Link>
                </p>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {faqs.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-[#E2E8E6] bg-[#FAFBF9] px-5 transition-all duration-200 hover:border-[#115E59]/30 open:border-[#115E59]/35 open:bg-white open:shadow-[0_10px_28px_rgba(19,35,37,0.05)]"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-sm font-semibold text-[#132325] transition-colors hover:text-[#115E59] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59] sm:text-base [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E7F2F0] text-[#115E59] transition-all duration-200 group-open:rotate-45 group-open:bg-[#115E59] group-open:text-white"
                      aria-hidden
                    >
                      <Plus className="size-4" />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-4 text-sm leading-relaxed text-[#526062]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA bookend */}
      <section className="bg-[#F7F7F5] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-[#D3E4E0] bg-gradient-to-br from-[#F4FAF8] via-white to-[#EAF4F1] shadow-[0_18px_48px_rgba(19,35,37,0.06)] lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7 lg:p-14">
            <h2 className="max-w-[16ch] text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
              Open the clinic on the demo
            </h2>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-[#526062] sm:text-base">
              Sign in as Bright Smile Dental, or walk through the wizard and land in that same workspace.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <PillLink
                href="/signup"
                className="px-7 transition-transform duration-200 hover:-translate-y-0.5"
              >
                Free demo
              </PillLink>
              <PillLink
                href="/contact"
                variant="secondary"
                className="px-7 transition-transform duration-200 hover:-translate-y-0.5"
              >
                Contact
              </PillLink>
            </div>
          </div>

          <div className="relative min-h-[240px] lg:col-span-5 lg:min-h-full">
            <Image
              src="/images/hero-dental-clinic.jpg"
              alt="Bright modern dental clinic treatment room"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
