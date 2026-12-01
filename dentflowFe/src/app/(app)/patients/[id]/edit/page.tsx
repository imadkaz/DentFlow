"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { patientsApi } from "@/lib/api";
import { patientFormSchema, type PatientFormValues } from "@/lib/schemas/patient";
import { queryKeys } from "@/lib/query-keys";
import { useCurrentMembership } from "@/hooks/use-current-membership";
import { InputField } from "@/components/ui/input-field";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";

export default function EditPatientPage() {
  const { id } = useParams<{ id: string }>();
  const { clinicId } = useCurrentMembership();
  const router = useRouter();
  const qc = useQueryClient();

  const patient = useQuery({
    queryKey: queryKeys.patient(clinicId ?? "", id),
    queryFn: () => patientsApi.get(id, clinicId!),
    enabled: Boolean(clinicId && id),
  });

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    values: patient.data
      ? {
          name: patient.data.name,
          initials: patient.data.initials,
          email: patient.data.email ?? "",
          phone: patient.data.phone ?? "",
          address: patient.data.address ?? "",
          date_of_birth: patient.data.date_of_birth ?? "",
          status: patient.data.status,
        }
      : undefined,
  });

  const save = useMutation({
    mutationFn: (values: PatientFormValues) =>
      patientsApi.update(
        id,
        {
          ...values,
          email: values.email || null,
          phone: values.phone || null,
          address: values.address || null,
          date_of_birth: values.date_of_birth || null,
        },
        clinicId!,
      ),
    onSuccess: () => {
      toast.success("Patient saved");
      void qc.invalidateQueries({ queryKey: queryKeys.patient(clinicId!, id) });
      router.push(`/patients/${id}`);
    },
    onError: () => toast.error("Save failed"),
  });

  if (patient.isLoading) return <StateMessage variant="loading" title="Loading…" className="m-6" />;
  if (!patient.data) return <StateMessage variant="error" title="Not found" className="m-6" />;

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <h1 className="text-xl font-semibold">Edit patient</h1>
      </header>
      <main className="w-full p-4 lg:p-6">
        <form
          className="w-full space-y-4 rounded-2xl border border-border bg-surface p-6"
          onSubmit={form.handleSubmit((v) => save.mutate(v))}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField label="Full name" {...form.register("name")} />
            <InputField label="Initials" {...form.register("initials")} />
            <InputField label="Email" type="email" {...form.register("email")} />
            <InputField label="Phone" {...form.register("phone")} />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={save.isPending}>
              Save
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