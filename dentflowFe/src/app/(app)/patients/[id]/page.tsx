import { PatientProfile } from "@/components/patients/patient-profile";

type Props = { params: Promise<{ id: string }> };

export default async function PatientDetailPage({ params }: Props) {
  const { id } = await params;
  return <PatientProfile patientId={id} />;
}