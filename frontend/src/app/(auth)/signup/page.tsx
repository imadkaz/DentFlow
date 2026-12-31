import type { Metadata } from 'next';
import { SignupForm } from '@/features/auth/presentation/signup-form';

export const metadata: Metadata = { title: 'Create your clinic' };

export default function SignupPage() {
  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Create your clinic</h1>
      <p className="mb-6 mt-1 text-sm text-muted">You will be the owner. Add your team later.</p>
      <SignupForm />
    </>
  );
}
