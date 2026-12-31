'use client';

import { useRouter } from 'next/navigation';
import { patientToFormValues, toPatientPayload } from '@/features/patients/domain/patient';
import { useCreatePatient } from '@/features/patients/presentation/hooks';
import { PatientForm } from '@/features/patients/presentation/patient-form';
import { Card, CardBody, PageHeader } from '@/shared/components/ui/card';

export default function NewPatientPage() {
  const router = useRouter();
  const create = useCreatePatient();

  return (
    <>
      <PageHeader title="New patient" />
      <Card className="max-w-2xl">
        <CardBody>
          <PatientForm
            defaultValues={patientToFormValues()}
            submitLabel="Create patient"
            onCancel={() => router.back()}
            onSubmit={async (values) => {
              const patient = await create.mutateAsync(toPatientPayload(values, 'create'));
              router.replace(`/patients/${patient.id}`);
            }}
          />
        </CardBody>
      </Card>
    </>
  );
}
