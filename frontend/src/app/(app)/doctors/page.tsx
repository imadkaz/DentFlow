'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { doctorFormSchema, toDoctorFields, type Doctor, type DoctorFormValues } from '@/features/doctors/domain/doctor';
import { useCreateDoctor, useDeleteDoctor, useDoctors, useUpdateDoctor } from '@/features/doctors/presentation/hooks';
import { Button } from '@/shared/components/ui/button';
import { Card, PageHeader } from '@/shared/components/ui/card';
import { TextField } from '@/shared/components/ui/field';
import { Modal } from '@/shared/components/ui/modal';
import { EmptyState, ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { Table, Td, Th } from '@/shared/components/ui/table';

export default function DoctorsPage() {
  const doctors = useDoctors();
  const { writable } = useAuth();
  const canManage = useCan('doctor.manage') && writable;
  const remove = useDeleteDoctor();
  const [editing, setEditing] = useState<Doctor | 'new' | null>(null);

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Doctor profiles are used for scheduling and treatment plans."
        action={
          canManage && (
            <Button onClick={() => setEditing('new')}>
              <Plus className="size-4" /> Add doctor
            </Button>
          )
        }
      />
      <FormError error={remove.error} />
      <Card className="mt-2">
        {doctors.isLoading ? (
          <Spinner />
        ) : doctors.error ? (
          <ErrorState error={doctors.error} onRetry={() => doctors.refetch()} />
        ) : doctors.data?.length === 0 ? (
          <EmptyState title="No doctors yet" description="Add a doctor profile before booking appointments." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Specialty</Th>
                <Th>License</Th>
                <Th>Contact</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {doctors.data?.map((d) => (
                <tr key={d.id}>
                  <Td className="font-medium">{d.name}</Td>
                  <Td>{d.specialty ?? '—'}</Td>
                  <Td className="text-muted">{d.licenseNo}</Td>
                  <Td className="text-muted">{d.phone ?? d.email ?? '—'}</Td>
                  <Td>
                    {canManage && (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" aria-label={`Edit ${d.name}`} onClick={() => setEditing(d)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Delete ${d.name}`}
                          onClick={() => {
                            if (window.confirm(`Delete ${d.name}?`)) remove.mutate(d.id);
                          }}
                        >
                          <Trash2 className="size-4 text-bad" />
                        </Button>
                      </div>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      <Modal open={editing !== null} title={editing === 'new' ? 'Add doctor' : 'Edit doctor'} onClose={() => setEditing(null)}>
        {editing && <DoctorForm doctor={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  );
}

function DoctorForm({ doctor, onDone }: { doctor?: Doctor; onDone(): void }) {
  const { me } = useAuth();
  const create = useCreateDoctor();
  const update = useUpdateDoctor(doctor?.id ?? '');
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorFormSchema),
    defaultValues: {
      name: doctor?.name ?? '',
      licenseNo: doctor?.licenseNo ?? '',
      specialty: doctor?.specialty ?? '',
      phone: doctor?.phone ?? '',
      email: doctor?.email ?? '',
    },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          if (doctor) {
            // The backend can only change these fields; the license is fixed after creation.
            await update.mutateAsync({
              name: v.name,
              specialty: v.specialty,
              phone: v.phone,
              email: v.email,
            });
          } else {
            // No staff invite flow yet: the profile is linked to the logged-in user.
            await create.mutateAsync({ userId: me!.user.id, ...toDoctorFields(v) });
          }
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      {!doctor && (
        <p className="rounded-xl bg-info-soft px-3 py-2 text-xs text-info">
          This profile will be linked to your own account. Inviting other staff members is coming later.
        </p>
      )}
      <TextField label="Full name" error={errors.name?.message} {...register('name')} />
      <TextField
        label="License number"
        disabled={!!doctor}
        hint={doctor ? 'Cannot be changed' : 'Must be unique'}
        error={errors.licenseNo?.message}
        {...register('licenseNo')}
      />
      <TextField label="Specialty" error={errors.specialty?.message} {...register('specialty')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
        <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {doctor ? 'Save changes' : 'Add doctor'}
        </Button>
      </div>
    </form>
  );
}
