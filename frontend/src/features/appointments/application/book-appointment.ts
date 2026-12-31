import { ApiError } from '@/lib/http/errors';
import { dateOnly, formatDate } from '@/shared/utils/format';
import {
  findOverlap,
  toAppointmentPayload,
  type Appointment,
  type AppointmentFormOutput,
} from '../domain/appointment';
import type { AppointmentRepository } from '../infrastructure/appointment.repository';

/**
 * Use case: book (or reschedule) an appointment.
 * Depends on the repository interface, so tests pass a fake and never touch the network.
 */
export async function bookAppointment(
  repo: AppointmentRepository,
  form: AppointmentFormOutput,
  doctorSchedule: Appointment[],
  editingId?: string,
): Promise<Appointment> {
  const clash = findOverlap(form, doctorSchedule, editingId);
  if (clash) {
    // Same wording as the backend's 409, but without a round trip.
    throw new ApiError(
      409,
      `This doctor already has "${clash.procedure}" on ${formatDate(dateOnly(clash.apptDate))} at that time.`,
    );
  }
  const payload = toAppointmentPayload(form);
  return editingId ? repo.update(editingId, payload) : repo.create(payload);
}
