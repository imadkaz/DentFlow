import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { daySteps, marketingContainer, roles } from "@/components/marketing/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "DentFlow follows a clinic day: the book, the chart, the treatment plan, and the balance, with a role for each person on the team.",
};

const linkButton = "no-underline hover:no-underline";

export default function AboutPage() {
  return (
    <>
      <section className={`${marketingContainer} py-16 lg:py-24`}>
        <p className="font-mono text-xs uppercase tracking-wider text-primary">
          About
        </p>
        <h1 className="mt-3 max-w-[18ch] text-4xl font-semibold leading-[1.12] sm:text-5xl">
          Built around the way a clinic already works
        </h1>
        <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-text">
          DentFlow keeps the front desk, the operatory, and the books on one
          record. A visit starts on the day board, lands on the patient, and
          ends as a balance the owner can see.
        </p>
      </section>

      <section className="border-t border-border bg-surface">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <h2 className="text-3xl font-semibold leading-tight">A clinic day</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2">
            {daySteps.map((step) => (
              <li key={step.index} className="border-t border-border pt-4">
                <p className="font-mono text-xs text-primary">{step.index}</p>
                <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-text">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-border">
        <div className={`${marketingContainer} py-16 lg:py-24`}>
          <h2 className="max-w-[16ch] text-3xl font-semibold leading-tight">
            Four roles, one record
          </h2>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-text">
            The demo roster at Bright Smile Dental is the permission model the
            product ships with.
          </p>
          <dl className="mt-10 divide-y divide-border border-y border-border">
            {roles.map((role) => (
              <div
                key={role.name}
                className="grid gap-2 py-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8"
              >
                <dt>
                  <span className="block font-heading text-lg font-semibold">
                    {role.name}
                  </span>
                  <span className="text-sm text-muted">{role.person}</span>
                </dt>
                <dd className="max-w-[62ch] text-sm leading-relaxed text-text">
                  {role.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className={`${marketingContainer} grid gap-10 py-16 lg:grid-cols-2 lg:py-24`}>
          <div>
            <h2 className="text-3xl font-semibold leading-tight">
              More than one clinic
            </h2>
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-text">
              A person can belong to more than one practice. Sign-in asks which
              clinic is active, and the workspace follows that choice.
            </p>
          </div>
          <div className="grid gap-4">
            <article className="rounded-2xl border border-primary bg-primary-soft p-5">
              <h3 className="text-lg font-semibold">Bright Smile Dental</h3>
              <p className="mt-2 text-sm leading-relaxed text-text">
                Main office, 100 Commerce Blvd, Austin. Alex Smith is the owner.
                The clinic is on a Pro trial, with Jamie, Riley, and Sam on the roster.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-background p-5">
              <h3 className="text-lg font-semibold">Harbor Dental Co-op</h3>
              <p className="mt-2 text-sm leading-relaxed text-text">
                The second membership on Alex’s login. Switching clinics keeps
                the same account and opens that practice’s own book.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary-soft">
        <div className={`${marketingContainer} flex flex-col gap-6 py-16 lg:flex-row lg:items-end lg:justify-between`}>
          <div>
            <h2 className="text-3xl font-semibold leading-tight">See it on the demo</h2>
            <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-text">
              The sign-in page opens on Bright Smile Dental. A new clinic starts
              in the wizard.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className={linkButton}>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className={linkButton}>
              <Link href="/contact">Contact</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
