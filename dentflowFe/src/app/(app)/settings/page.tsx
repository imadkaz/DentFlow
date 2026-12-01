"use client";

import Link from "next/link";
import { Can } from "@/components/auth/can";
import { useCurrentMembership } from "@/context/membership-context";

export default function SettingsPage() {
  const { clinic } = useCurrentMembership();

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="text-sm text-muted">{clinic?.name}</p>
      </header>
      <main className="grid gap-3 p-4 sm:grid-cols-2 lg:max-w-2xl lg:p-6">
        <SettingsLink href="/settings/clinic" title="Clinic profile" desc="Name, contact, currency" />
        <Can area="locations">
          <SettingsLink href="/settings/locations" title="Locations" desc="Branches and addresses" />
        </Can>
        <Can area="subscription">
          <SettingsLink
            href="/settings/subscription"
            title="Subscription"
            desc="Plan, trial, billing period"
          />
        </Can>
        <SettingsLink
          href="/settings/placeholders"
          title="Out of scope"
          desc="Online booking, SMS, availability — TODO"
        />
      </main>
    </>
  );
}

function SettingsLink({
  href,
  title,
  desc,
}: {
  href: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] hover:border-accent-text/40"
    >
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted">{desc}</p>
    </Link>
  );
}