'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import {
  clinicFormSchema,
  profileFormSchema,
  type Clinic,
  type ClinicFormValues,
  type ProfileFormValues,
} from '@/features/clinic/domain/clinic';
import { useClinic, useUpdateClinic, useUpdateProfile } from '@/features/clinic/presentation/hooks';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/shared/components/ui/card';
import { TextField } from '@/shared/components/ui/field';
import { ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { formatDate } from '@/shared/utils/format';

export default function SettingsPage() {
  const clinic = useClinic();
  const { me, writable } = useAuth();
  const canEdit = useCan('clinic.update') && writable;

  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Clinic" description={canEdit ? undefined : 'Only owners and admins can edit these details.'} />
          <CardBody>
            {clinic.isLoading ? (
              <Spinner />
            ) : clinic.error ? (
              <ErrorState error={clinic.error} onRetry={() => clinic.refetch()} />
            ) : (
              <ClinicForm clinic={clinic.data!} editable={canEdit} />
            )}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Your profile" />
            <CardBody>{me && <ProfileForm firstName={me.user.firstName} lastName={me.user.lastName} email={me.user.email} editable={writable} />}</CardBody>
          </Card>

          <Card>
            <CardHeader title="Subscription" />
            <CardBody className="space-y-2 text-sm">
              {me?.subscription ? (
                <>
                  <p className="flex items-center gap-2">
                    Status:
                    <Badge tone={writable ? 'ok' : 'bad'}>{humanize(me.subscription.status)}</Badge>
                  </p>
                  <p className="text-muted">
                    {me.subscription.status === 'trialing' ? 'Trial ends' : 'Current period ends'}{' '}
                    {formatDate(me.subscription.currentPeriodEnd)}
                  </p>
                  <p className="text-xs text-muted">Online billing is coming soon.</p>
                </>
              ) : (
                <p className="text-muted">No subscription.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

function ClinicForm({ clinic, editable }: { clinic: Clinic; editable: boolean }) {
  const update = useUpdateClinic();
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ClinicFormValues>({
    resolver: zodResolver(clinicFormSchema),
    defaultValues: {
      name: clinic.name,
      phone: clinic.phone ?? '',
      email: clinic.email ?? '',
      currency: clinic.currency,
      logoUrl: clinic.logoUrl ?? '',
    },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        setSaved(false);
        try {
          await update.mutateAsync({ ...v, currency: v.currency.toUpperCase() });
          setSaved(true);
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <TextField label="Clinic name" disabled={!editable} error={errors.name?.message} {...register('name')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Phone" type="tel" disabled={!editable} error={errors.phone?.message} {...register('phone')} />
        <TextField label="Email" type="email" disabled={!editable} error={errors.email?.message} {...register('email')} />
      </div>
      <TextField
        label="Currency"
        maxLength={3}
        disabled={!editable}
        hint="Used to format prices. Does not convert existing amounts."
        error={errors.currency?.message}
        {...register('currency')}
      />
      <TextField label="Logo URL" disabled={!editable} error={errors.logoUrl?.message} {...register('logoUrl')} />
      {editable && (
        <div className="flex items-center justify-end gap-3">
          {saved && <span className="text-sm text-ok">Saved</span>}
          <Button type="submit" loading={isSubmitting}>
            Save clinic
          </Button>
        </div>
      )}
    </form>
  );
}

function ProfileForm({
  firstName,
  lastName,
  email,
  editable,
}: {
  firstName: string;
  lastName: string;
  email: string;
  editable: boolean;
}) {
  const update = useUpdateProfile();
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({ resolver: zodResolver(profileFormSchema), defaultValues: { firstName, lastName } });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        setSaved(false);
        try {
          await update.mutateAsync(v);
          setSaved(true);
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" disabled={!editable} error={errors.firstName?.message} {...register('firstName')} />
        <TextField label="Last name" disabled={!editable} error={errors.lastName?.message} {...register('lastName')} />
      </div>
      <TextField label="Email" value={email} disabled readOnly hint="Changing your email is not available yet." />
      {editable && (
        <div className="flex items-center justify-end gap-3">
          {saved && <span className="text-sm text-ok">Saved</span>}
          <Button type="submit" loading={isSubmitting}>
            Save profile
          </Button>
        </div>
      )}
    </form>
  );
}
