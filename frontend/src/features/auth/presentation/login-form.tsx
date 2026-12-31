'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/shared/components/ui/button';
import { TextField } from '@/shared/components/ui/field';
import { FormError } from '@/shared/components/ui/states';
import { loginSchema, type LoginInput } from '../domain/schemas';
import { useAuth } from './auth-provider';

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        try {
          await login(values);
          router.replace('/dashboard');
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" loading={isSubmitting} className="w-full">
        Log in
      </Button>
      <p className="text-center text-sm text-muted">
        New clinic?{' '}
        <Link href="/signup" className="font-medium text-brand-strong hover:underline">
          Start your 14-day trial
        </Link>
      </p>
    </form>
  );
}
