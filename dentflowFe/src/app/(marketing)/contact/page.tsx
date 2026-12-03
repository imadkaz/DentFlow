import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";
import { marketingContainer } from "@/components/marketing/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Ask about the DentFlow workspace, plans, or the Bright Smile Dental demo.",
};

const facts = [
  {
    label: "Demo clinic",
    value: "Bright Smile Dental",
    detail: "hello@brightsmile.demo · +1 555-2000",
  },
  {
    label: "Main office",
    value: "100 Commerce Blvd",
    detail: "Austin, TX 78701",
  },
  {
    label: "Plans",
    value: "Free, Pro, Enterprise",
    detail: "$0 · $79 / month · $199 / month",
  },
];

export default function ContactPage() {
  return (
    <section className={`${marketingContainer} grid gap-12 py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-24`}>
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-primary">
          Contact
        </p>
        <h1 className="mt-3 max-w-[14ch] text-4xl font-semibold leading-[1.12] sm:text-5xl">
          Write the clinic desk
        </h1>
        <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-text">
          Questions about the workspace, the seat plans, or how the demo is set
          up. The sample clinic below is Bright Smile Dental.
        </p>
        <dl className="mt-10 space-y-6">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="font-mono text-xs uppercase tracking-wider text-muted">
                {fact.label}
              </dt>
              <dd className="mt-1 text-base font-medium text-text">{fact.value}</dd>
              <dd className="text-sm text-muted">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        <ContactForm />
      </div>
    </section>
  );
}
