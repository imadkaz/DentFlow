'use client';

import { ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AppointmentForm } from '@/features/appointments/presentation/appointment-form';
import { AppointmentList } from '@/features/appointments/presentation/appointment-list';
import { usePatientAppointments } from '@/features/appointments/presentation/hooks';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { InvoicesPanel } from '@/features/billing/presentation/invoices-panel';
import { useCurrency } from '@/features/clinic/presentation/hooks';
import { MedicalRecordPanel } from '@/features/clinical/presentation/medical-record-panel';
import { TeethChart } from '@/features/clinical/presentation/teeth-chart';
import { PlansPanel } from '@/features/treatment-plans/presentation/plans-panel';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody } from '@/shared/components/ui/card';
import { Modal } from '@/shared/components/ui/modal';
import { ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { Tabs } from '@/shared/components/ui/tabs';
import { formatDate } from '@/shared/utils/format';
import { patientStatusTone, patientToFormValues, toPatientPayload } from '../domain/patient';
import { useDeletePatient, usePatient, useUpdatePatient } from './hooks';
import { PatientForm } from './patient-form';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'record', label: 'Medical record' },
  { id: 'teeth', label: 'Teeth' },
  { id: 'plans', label: 'Treatment plans' },
  { id: 'billing', label: 'Billing' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function PatientDetail({ id }: { id: string }) {
  const patient = usePatient(id);
  const [tab, setTab] = useState<TabId>('overview');
  const currency = useCurrency();
  const { writable } = useAuth();
  const canBook = useCan('appointment.create') && writable;
  const [booking, setBooking] = useState(false);

  if (patient.isLoading) return <Spinner />;
  if (patient.error)
    return (
      <div>
        <BackLink />
        <ErrorState error={patient.error} onRetry={() => patient.refetch()} />
      </div>
    );
  const p = patient.data!;

  return (
    <div className="space-y-6">
      <BackLink name={p.name} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-brand to-sky text-xl font-semibold text-white" aria-hidden>
            {p.initials}
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{p.name}</h1>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted">
              <Badge tone={patientStatusTone[p.status]}>{humanize(p.status)}</Badge>
              {p.dateOfBirth && <span>Born {formatDate(p.dateOfBirth)}</span>}
            </div>
          </div>
        </div>
        {canBook && (
          <Button onClick={() => setBooking(true)}>
            <Plus className="size-4" aria-hidden /> Create appointment
          </Button>
        )}
      </div>
      <Modal open={booking} title="Create appointment" onClose={() => setBooking(false)}>
        {booking && <AppointmentForm presetPatientId={id} onDone={() => setBooking(false)} />}
      </Modal>

      <Tabs<TabId> items={[...TABS]} value={tab} onChange={setTab} />

      {tab === 'overview' && <Overview id={id} />}
      {tab === 'appointments' && <PatientAppointments patientId={id} />}
      {tab === 'record' && <MedicalRecordPanel patientId={id} />}
      {tab === 'teeth' && <TeethChart patientId={id} />}
      {tab === 'plans' && <PlansPanel patientId={id} currency={currency} />}
      {tab === 'billing' && <InvoicesPanel patientId={id} currency={currency} />}
    </div>
  );
}

function BackLink({ name }: { name?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
      <Link href="/patients" className="hover:text-ink">
        Patients
      </Link>
      {name && (
        <>
          <ChevronRight className="size-3.5" aria-hidden />
          <span className="text-ink" aria-current="page">
            {name}
          </span>
        </>
      )}
    </nav>
  );
}

function Overview({ id }: { id: string }) {
  const { data: p } = usePatient(id);
  const update = useUpdatePatient(id);
  const remove = useDeletePatient();
  const router = useRouter();
  const { writable } = useAuth();
  const canUpdate = useCan('patient.update') && writable;
  const canDelete = useCan('patient.delete') && writable;
  const [editing, setEditing] = useState(false);
  if (!p) return null;

  const rows: [string, string][] = [
    ['Phone', p.phone ?? '—'],
    ['Email', p.email ?? '—'],
    ['Address', p.address ?? '—'],
    ['Date of birth', formatDate(p.dateOfBirth)],
    ['Patient since', formatDate(p.createdAt)],
  ];

  return (
    <Card>
      <CardBody className="space-y-5">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
              <dd className="mt-1 text-sm">{v}</dd>
            </div>
          ))}
        </dl>
        <FormError error={remove.error} />
        {(canUpdate || canDelete) && (
          <div className="flex gap-2 border-t border-line pt-4">
            {canUpdate && (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> Edit
              </Button>
            )}
            {canDelete && (
              <Button
                variant="ghost"
                loading={remove.isPending}
                onClick={async () => {
                  if (!window.confirm(`Delete ${p.name}? This removes their records and cannot be undone.`)) return;
                  try {
                    await remove.mutateAsync(id);
                    router.replace('/patients');
                  } catch {
                    /* shown above */
                  }
                }}
              >
                <Trash2 className="size-4 text-bad" /> Delete
              </Button>
            )}
          </div>
        )}
      </CardBody>
      <Modal open={editing} title="Edit patient" onClose={() => setEditing(false)}>
        {editing && (
          <PatientForm
            defaultValues={patientToFormValues(p)}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSubmit={async (values) => {
              await update.mutateAsync(toPatientPayload(values, 'update'));
              setEditing(false);
            }}
          />
        )}
      </Modal>
    </Card>
  );
}

function PatientAppointments({ patientId }: { patientId: string }) {
  const appts = usePatientAppointments(patientId);
  const { writable } = useAuth();
  const canCreate = useCan('appointment.create') && writable;
  const [booking, setBooking] = useState(false);

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button onClick={() => setBooking(true)}>
            <Plus className="size-4" /> Book appointment
          </Button>
        </div>
      )}
      <Card>
        {appts.isLoading ? (
          <Spinner />
        ) : appts.error ? (
          <ErrorState error={appts.error} onRetry={() => appts.refetch()} />
        ) : (
          <AppointmentList
            appointments={[...(appts.data ?? [])].sort((a, b) => b.apptDate.localeCompare(a.apptDate))}
            showPatient={false}
            emptyText="No appointments for this patient."
          />
        )}
      </Card>
      <Modal open={booking} title="Book appointment" onClose={() => setBooking(false)}>
        {booking && <AppointmentForm presetPatientId={patientId} onDone={() => setBooking(false)} />}
      </Modal>
    </div>
  );
}
