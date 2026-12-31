import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/presentation/login-form';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Log in to your clinic.</p>
      <LoginForm />
    </>
  );
}
