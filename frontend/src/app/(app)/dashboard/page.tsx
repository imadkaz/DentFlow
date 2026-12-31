'use client';

import { CalendarCheck, CalendarDays, Stethoscope, Users } from 'lucide-react';
import Link from 'next/link';
import { startMinutes } from '@/features/appointments/domain/appointment';
import { useClinicAppointments } from '@/features/appointments/presentation/hooks';
import { AppointmentList } from '@/features/appointments/presentation/appointment-list';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { usePatients } from '@/features/patients/presentation/hooks';
import { Card, CardBody, CardHeader, PageHeader } from '@/shared/components/ui/card';
import { dateOnly, todayInBeirut } from '@/shared/utils/format';

export default function DashboardPage() {
  const { me, clinicName } = useAuth();
  const patients = usePatients();
  const doctors = useDoctors();
  const appts = useClinicAppointments();
  const today = todayInBeirut();

  const todays = appts.data
    .filter((a) => dateOnly(a.apptDate) === today && a.status !== 'cancelled')
    .sort((a, b) => startMinutes(a) - startMinutes(b));
  const upcoming = appts.data.filter((a) => dateOnly(a.apptDate) > today && a.status !== 'cancelled').length;

  const stats = [
    { label: 'Today', value: todays.length, icon: CalendarCheck, href: '/appointments' },
    { label: 'Upcoming', value: upcoming, icon: CalendarDays, href: '/appointments' },
    { label: 'Patients', value: patients.data?.length, icon: Users, href: '/patients' },
    { label: 'Doctors', value: doctors.data?.length, icon: Stethoscope, href: '/doctors' },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${me?.user.firstName ?? ''}`} description={clinicName} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="transition-shadow hover:shadow-md">
              <CardBody className="flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-2xl font-semibold tabular-nums">{value ?? '–'}</p>
                  <p className="text-sm text-muted">{label}</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
      <Card>
        <CardHeader title="Today's schedule" description="Cancelled appointments are hidden." />
        <AppointmentList appointments={todays} emptyText="Nothing scheduled for today." />
      </Card>
    </>
  );
}
