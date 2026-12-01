"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi, clinicApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input-field";

const stepSchemas = [
  z.object({
    first_name: z.string().min(1).max(80),
    last_name: z.string().min(1).max(80),
    email: z.string().email().max(255),
    password: z.string().min(8).max(128),
  }),
  z.object({
    clinic_name: z.string().min(1).max(120),
    clinic_phone: z.string().max(40).optional(),
    clinic_email: z.string().email().optional().or(z.literal("")),
  }),
  z.object({
    address: z.string().min(1).max(255),
    city: z.string().min(1).max(120),
    state: z.string().max(80).optional(),
    zip: z.string().max(20).optional(),
  }),
  z.object({
    license_no: z.string().min(1).max(40),
    specialty: z.string().max(120).optional(),
  }),
  z.object({
    plan_id: z.string().min(1),
  }),
];

const labels = ["Account", "Clinic", "Location", "Doctor profile", "Plan"];

export default function SignupPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const router = useRouter();

  const plans = useMutation({ mutationFn: () => clinicApi.plans() });

  const signup = useMutation({
    mutationFn: () => authApi.signup(data),
    onSuccess: () => {
      toast.success("Welcome to DentFlow — trial started");
      router.replace("/dashboard");
    },
    onError: () => toast.error("Signup failed (mock)"),
  });

  const form = useForm<Record<string, string>>({
    resolver: zodResolver(stepSchemas[step]) as never,
    defaultValues: data,
  });

  const onNext = form.handleSubmit((values) => {
    setData((prev) => ({ ...prev, ...values }));
    if (step === labels.length - 1) {
      signup.mutate();
    } else {
      setStep((s) => s + 1);
      if (step === 3 && !plans.data) plans.mutate();
    }
  });

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)]">
        <h1 className="font-heading text-2xl font-semibold text-primary">Start your clinic</h1>
        <ol className="mt-4 flex gap-1" aria-label="Progress">
          {labels.map((label, i) => (
            <li
              key={label}
              className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-border"}`}
            >
              <span className="sr-only">{label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-muted">
          Step {step + 1} of {labels.length}: {labels[step]}
        </p>

        <form className="mt-6 space-y-4" onSubmit={onNext}>
          {step === 0 ? (
            <>
              <InputField label="First name" {...form.register("first_name")} />
              <InputField label="Last name" {...form.register("last_name")} />
              <InputField label="Email" type="email" {...form.register("email")} />
              <InputField label="Password" type="password" {...form.register("password")} />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <InputField label="Clinic name" {...form.register("clinic_name")} />
              <InputField label="Clinic phone" {...form.register("clinic_phone")} />
              <InputField label="Clinic email" type="email" {...form.register("clinic_email")} />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <InputField label="Address" {...form.register("address")} />
              <InputField label="City" {...form.register("city")} />
              <InputField label="State" {...form.register("state")} />
              <InputField label="ZIP" {...form.register("zip")} />
            </>
          ) : null}
          {step === 3 ? (
            <>
              <InputField label="License number" {...form.register("license_no")} />
              <InputField label="Specialty" {...form.register("specialty")} />
            </>
          ) : null}
          {step === 4 ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Choose a plan</legend>
              {(plans.data ?? []).map((plan) => (
                <label key={plan.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-2">
                  <input type="radio" value={plan.id} {...form.register("plan_id")} />
                  <span className="text-sm">
                    {plan.name} — ${(plan.price_cents / 100).toFixed(2)}/mo · up to {plan.max_users} users
                  </span>
                </label>
              ))}
              {!plans.data && (
                <Button type="button" variant="secondary" onClick={() => plans.mutate()}>
                  Load plans
                </Button>
              )}
            </fieldset>
          ) : null}

          <div className="flex gap-2 pt-2">
            {step > 0 ? (
              <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            ) : null}
            <Button type="submit" disabled={signup.isPending}>
              {step === labels.length - 1 ? "Create clinic" : "Continue"}
            </Button>
          </div>
        </form>

        <p className="mt-4 text-center text-sm text-muted">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}