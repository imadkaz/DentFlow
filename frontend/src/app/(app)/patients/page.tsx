'use client';

import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { patientStatusTone } from '@/features/patients/domain/patient';
import { usePatients } from '@/features/patients/presentation/hooks';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Card, PageHeader } from '@/shared/components/ui/card';
import { EmptyState, ErrorState, Spinner } from '@/shared/components/ui/states';
import { Table, Td, Th } from '@/shared/components/ui/table';
import { formatDate } from '@/shared/utils/format';

export default function PatientsPage() {
  // useSearchParams needs a Suspense boundary during static rendering.
  return (
    <Suspense fallback={<Spinner />}>
      <PatientsFromUrl />
    </Suspense>
  );
}

/** The topbar search navigates to /patients?q=...: re-mount the view so it picks the new query up. */
function PatientsFromUrl() {
  const q = useSearchParams().get('q') ?? '';
  return <PatientsView key={q} initialQuery={q} />;
}

function PatientsView({ initialQuery }: { initialQuery: string }) {
  const patients = usePatients();
  const { writable } = useAuth();
  const canCreate = useCan('patient.create') && writable;
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients.data ?? [];
    return (patients.data ?? []).filter(
      (p) => p.name.toLowerCase().includes(q) || p.phone?.includes(q) || p.email?.toLowerCase().includes(q),
    );
  }, [patients.data, query]);

  return (
    <>
      <PageHeader
        title="Patients"
        description={patients.data ? `${patients.data.length} in your clinic` : undefined}
        action={
          canCreate && (
            <Link
              href="/patients/new"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-medium text-white hover:bg-brand-strong"
            >
              <Plus className="size-4" /> New patient
            </Link>
          )
        }
      />
      <Card>
        <div className="border-b border-line p-4">
          <label className="relative block max-w-sm">
            <span className="sr-only">Search patients</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, phone or email"
              className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </label>
        </div>
        {patients.isLoading ? (
          <Spinner />
        ) : patients.error ? (
          <ErrorState error={patients.error} onRetry={() => patients.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={query ? 'No patient matches your search' : 'No patients yet'}
            description={query ? undefined : 'Add your first patient to get started.'}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Patient</Th>
                <Th>Contact</Th>
                <Th>Status</Th>
                <Th>Added</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-paper/60">
                  <Td>
                    <Link href={`/patients/${p.id}`} className="flex items-center gap-3 font-medium hover:text-brand-strong">
                      <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-strong">
                        {p.initials}
                      </span>
                      {p.name}
                    </Link>
                  </Td>
                  <Td className="text-muted">{p.phone ?? p.email ?? '—'}</Td>
                  <Td>
                    <Badge tone={patientStatusTone[p.status]}>{humanize(p.status)}</Badge>
                  </Td>
                  <Td className="text-muted">{formatDate(p.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
