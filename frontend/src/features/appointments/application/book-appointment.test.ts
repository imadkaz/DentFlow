import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/http/errors';
import type { Appointment, AppointmentFormOutput } from '../domain/appointment';
import type { AppointmentRepository } from '../infrastructure/appointment.repository';
import { bookAppointment } from './book-appointment';

const form: AppointmentFormOutput = {
  patientId: 'p1',
  doctorId: 'd1',
  procedure: 'Filling',
  apptDate: '2031-01-05',
  apptTime: '10:00',
  durationMin: 30,
  notes: '',
};
const saved = { id: 'new' } as Appointment;

function fakeRepo(): AppointmentRepository {
  return {
    byDoctor: vi.fn(),
    byPatient: vi.fn(),
    create: vi.fn().mockResolvedValue(saved),
    update: vi.fn().mockResolvedValue(saved),
    remove: vi.fn(),
  };
}

describe('bookAppointment (depends on an interface, no network)', () => {
  it('creates with the time of day as an ISO the backend accepts', async () => {
    const repo = fakeRepo();
    await bookAppointment(repo, form, []);
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ apptDate: '2031-01-05', apptTime: '2031-01-05T10:00:00.000Z', durationMin: 30 }),
    );
  });
  it('updates instead of creating when editing', async () => {
    const repo = fakeRepo();
    await bookAppointment(repo, form, [], 'abc');
    expect(repo.update).toHaveBeenCalledWith('abc', expect.any(Object));
    expect(repo.create).not.toHaveBeenCalled();
  });
  it('refuses an overlapping slot with a 409 without calling the server', async () => {
    const repo = fakeRepo();
    const clash = {
      id: 'x', doctorId: 'd1', procedure: 'Cleaning', status: 'confirmed', durationMin: 30,
      apptDate: '2031-01-05T00:00:00.000Z', apptTime: '1970-01-01T10:15:00.000Z',
    } as Appointment;
    await expect(bookAppointment(repo, form, [clash])).rejects.toBeInstanceOf(ApiError);
    expect(repo.create).not.toHaveBeenCalled();
  });
});
