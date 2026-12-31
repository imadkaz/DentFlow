import type { Metadata } from 'next';
import { Providers } from '@/shared/providers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'DentFlow — dental clinic management', template: '%s · DentFlow' },
  description: 'Patients, appointments, treatment plans and billing for dental clinics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
