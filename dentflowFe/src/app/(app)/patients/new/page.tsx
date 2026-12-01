"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCurrentMembership } from "@/context/membership-context";
import { patientsApi } from "@/lib/api";
import { patientFormSchema, type PatientFormValues } from "@/lib/schemas/patient";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input-field";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 3);
}

export default function NewPatientPage() {
  const { clinicId } = useCurrentMembership();
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: { status: "new" as const, initials: "", name: "" },
  });

  const create = useMutation({
    mutationFn: (values: PatientFormValues) =>
      patientsApi.create(
        {
          ...values,
          email: values.email || null,
          phone: values.phone || null,
          address: values.address || null,
          date_of_birth: values.date_of_birth || null,
          initials: values.initials || initialsFromName(values.name),
        },
        clinicId!,
      ),
    onSuccess: (patient) => {
      toast.success("Patient created");
      void qc.invalidateQueries({ queryKey: ["patients"] });
      router.push(`/patients/${patient.id}`);
    },
    onError: () => toast.error("Could not create patient"),
  });

  const name = form.watch("name");
  if (name && !form.getValues("initials")) {
    form.setValue("initials", initialsFromName(name), { shouldValidate: false });
  }

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <h1 className="text-xl font-semibold">Add patient</h1>
      </header>
      <main className="w-full p-4 lg:p-6">
        <form
          className="w-full space-y-4 rounded-2xl border border-border bg-surface p-6"
          onSubmit={form.handleSubmit((v) => create.mutate(v))}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField label="Full name" error={form.formState.errors.name?.message} {...form.register("name")} />
            <InputField label="Initials (max 3)" error={form.formState.errors.initials?.message} {...form.register("initials")} />
            <InputField label="Email" type="email" {...form.register("email")} />
            <InputField label="Phone" {...form.register("phone")} />
            <InputField label="Address" {...form.register("address")} />
            <InputField label="Date of birth" type="date" {...form.register("date_of_birth")} />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={create.isPending}>
              Save patient
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}