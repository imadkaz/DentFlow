'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody } from '@/shared/components/ui/card';
import { SelectField, TextAreaField } from '@/shared/components/ui/field';
import { ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import {
  BLOOD_TYPES,
  medicalRecordFormSchema,
  medicalRecordToForm,
  toMedicalRecordPayload,
  type MedicalRecord,
  type MedicalRecordFormValues,
} from '../domain/clinical';
import { useMedicalRecord, useSaveMedicalRecord } from './hooks';

export function MedicalRecordPanel({ patientId }: { patientId: string }) {
  const record = useMedicalRecord(patientId);
  const { writable } = useAuth();
  const canWrite = useCan('clinical.write') && writable;
  const [editing, setEditing] = useState(false);

  if (record.isLoading) return <Spinner />;
  if (record.error) return <ErrorState error={record.error} onRetry={() => record.refetch()} />;

  if (editing || (!record.data && canWrite)) {
    return (
      <Card>
        <CardBody>
          <RecordForm
            patientId={patientId}
            record={record.data ?? null}
            onDone={() => setEditing(false)}
            canCancel={!!record.data}
          />
        </CardBody>
      </Card>
    );
  }

  const r = record.data;
  return (
    <Card>
      <CardBody className="space-y-5">
        {!r ? (
          <p className="text-sm text-muted">No medical record has been created for this patient.</p>
        ) : (
          <>
            <TagRow label="Allergies" items={r.allergies} tone="bad" />
            <TagRow label="Conditions" items={r.conditions} tone="warn" />
            <TagRow label="Medications" items={r.medications} tone="info" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Blood type" value={r.bloodType ?? '—'} />
              <Info label="Notes" value={r.notes || '—'} />
            </div>
          </>
        )}
        {canWrite && r && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            Edit record
          </Button>
        )}
      </CardBody>
    </Card>
  );
}

function TagRow({ label, items, tone }: { label: string; items: string[]; tone: 'bad' | 'warn' | 'info' }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      {items.length === 0 ? (
        <p className="text-sm text-muted">None recorded</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((i) => (
            <Badge key={i} tone={tone}>
              {i}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  );
}

function RecordForm({
  patientId,
  record,
  onDone,
  canCancel,
}: {
  patientId: string;
  record: MedicalRecord | null;
  onDone(): void;
  canCancel: boolean;
}) {
  const save = useSaveMedicalRecord(patientId, record?.id);
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MedicalRecordFormValues>({
    resolver: zodResolver(medicalRecordFormSchema),
    defaultValues: medicalRecordToForm(record),
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await save.mutateAsync(toMedicalRecordPayload(v));
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <TextAreaField label="Allergies" hint="Separate with commas" {...register('allergies')} />
      <TextAreaField label="Conditions" hint="Separate with commas" {...register('conditions')} />
      <TextAreaField label="Medications" hint="Separate with commas" {...register('medications')} />
      <SelectField label="Blood type" error={errors.bloodType?.message} {...register('bloodType')}>
        <option value="">Unknown</option>
        {BLOOD_TYPES.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </SelectField>
      <TextAreaField label="Notes" error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2">
        {canCancel && (
          <Button variant="secondary" onClick={onDone}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          Save record
        </Button>
      </div>
    </form>
  );
}
