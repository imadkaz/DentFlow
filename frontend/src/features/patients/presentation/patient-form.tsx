'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/shared/components/ui/button';
import { SelectField, TextField } from '@/shared/components/ui/field';
import { humanize } from '@/shared/components/ui/badge';
import { FormError } from '@/shared/components/ui/states';
import { initialsOf } from '@/shared/utils/format';
import {
  PATIENT_STATUSES,
  patientFormSchema,
  type PatientFormValues,
} from '../domain/patient';

interface Props {
  defaultValues: PatientFormValues;
  submitLabel: string;
  onSubmit(values: PatientFormValues): Promise<unknown>;
  onCancel?(): void;
}

export function PatientForm({ defaultValues, submitLabel, onSubmit, onCancel }: Props) {
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<PatientFormValues>({ resolver: zodResolver(patientFormSchema), defaultValues });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        try {
          await onSubmit(values);
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <TextField
        label="Full name"
        error={errors.name?.message}
        {...register('name', {
          onBlur: () => {
            // Suggest initials until the user types their own.
            if (!dirtyFields.initials && !getValues('initials')) setValue('initials', initialsOf(getValues('name')));
          },
        })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Initials"
          maxLength={3}
          hint="3 letters, shown on avatars"
          error={errors.initials?.message}
          {...register('initials')}
        />
        <SelectField label="Status" error={errors.status?.message} {...register('status')}>
          {PATIENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {humanize(s)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
        <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
      </div>
      <TextField label="Address" error={errors.address?.message} {...register('address')} />
      <TextField label="Date of birth" type="date" error={errors.dateOfBirth?.message} {...register('dateOfBirth')} />
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
