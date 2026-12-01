"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { InputField } from "@/components/ui/input-field";
import { Button } from "@/components/ui/button";
import { useCurrentMembership } from "@/context/membership-context";
import { clinicApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { CURRENCIES } from "@/types";

const schema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().max(40).optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  currency: z.enum(CURRENCIES),
});

type Values = z.infer<typeof schema>;

export default function ClinicSettingsPage() {
  const { clinicId } = useCurrentMembership();
  const qc = useQueryClient();

  const clinic = useQuery({
    queryKey: queryKeys.clinic(clinicId ?? ""),
    queryFn: () => clinicApi.get(clinicId!),
    enabled: Boolean(clinicId),
  });

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: clinic.data
      ? {
          name: clinic.data.name,
          phone: clinic.data.phone ?? "",
          email: clinic.data.email ?? "",
          currency: clinic.data.currency,
        }
      : undefined,
  });

  const save = useMutation({
    mutationFn: (values: Values) =>
      clinicApi.update(
        {
          name: values.name,
          phone: values.phone || null,
          email: values.email || null,
          currency: values.currency,
        },
        clinicId!,
      ),
    onSuccess: () => {
      toast.success("Clinic profile saved");
      void qc.invalidateQueries({ queryKey: queryKeys.clinic(clinicId!) });
    },
    onError: () => toast.error("Save failed"),
  });

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <h1 className="text-xl font-semibold">Clinic profile</h1>
      </header>
      <main className="w-full p-4 lg:p-6">
        <form
          className="w-full space-y-4 rounded-2xl border border-border bg-surface p-6"
          onSubmit={form.handleSubmit((v) => save.mutate(v))}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField label="Clinic name" {...form.register("name")} />
            <InputField label="Phone" {...form.register("phone")} />
            <InputField label="Email" type="email" {...form.register("email")} />
            <label className="block text-sm">
              <span className="font-medium">Currency</span>
              <select
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3"
                {...form.register("currency")}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-xs text-muted">
            Logo upload — TODO when PATCH /api/clinic accepts multipart.
          </p>
          <div className="pt-2">
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}