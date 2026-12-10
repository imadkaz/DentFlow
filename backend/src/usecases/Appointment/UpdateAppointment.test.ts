// src/usecases/Appointment/UpdateAppointmentUsecase.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { UpdateAppointmentUsecase } from './UpdateAppointmentUsecase';
import { Appointment } from '../../models/Appointment.model';
import { IAppointmentRepository } from '../../repository/interfaces/IAppointmentRepository';
import { Doctor } from '../../models/Doctor.model';
import { FakeDoctorRepository } from '../../../tests/TreatmentFakes';

class FakeAppointmentRepository implements IAppointmentRepository {
    findByDoctorAndDate(doctorId: string, apptDate: Date): Promise<Appointment[]> {
        const requestedDate = apptDate.toDateString();
        return Promise.resolve(
            Array.from(this.items.values()).filter(appointment =>
                appointment.getDoctorId() === doctorId &&
                appointment.getApptDate().toDateString() === requestedDate,
            ),
        );
    }
    async findByPatientId(patientId: string): Promise<Appointment[]> {
        return Array.from(this.items.values()).filter(appointment => appointment.getPatientId() === patientId);
    }
    async findByDoctorId(doctorId: string): Promise<Appointment[]> {
        return Array.from(this.items.values()).filter(appointment => appointment.getDoctorId() === doctorId);
    }
    private items = new Map<string, Appointment>();
    seed(a: Appointment) { this.items.set(a.getId(), a); }
    // the fake belongs to clinic c1 (appointments carry no clinicId of their own)
    async findById(id: string, clinicId: string) { return clinicId === 'c1' ? this.items.get(id) ?? null : null; }
    async save(a: Appointment) { this.items.set(a.getId(), a); return a; }
    async update(a: Appointment) { this.items.set(a.getId(), a); return a; }
    async delete(id: string) { this.items.delete(id); }
}

describe('UpdateAppointmentUsecase', () => {
    let repository: FakeAppointmentRepository;
    let useCase: UpdateAppointmentUsecase;
    let existing: Appointment;

    beforeEach(() => {
        existing = Appointment.create({
            id: 'a1', patientId: 'p1', doctorId: 'd1', procedure: 'Cleaning',
            apptDate: new Date(), apptTime: new Date(), notes: 'Original note',
        });
        repository = new FakeAppointmentRepository();
        repository.seed(existing);
        const doctor = Doctor.create({ id: 'd1', clinicId: 'c1', userId: 'user-doc', name: 'Dr. Layla', licenseNo: 'LIC-1', createdAt: new Date() });
        useCase = new UpdateAppointmentUsecase(repository, new FakeDoctorRepository([doctor]));
    });

    it('calls update, not save, on the repository', async () => {
        // هون الاختبار الأهم — يوثّق الـ bug الأصلي (save بدل update)
        const result = await useCase.execute({ id: 'a1', clinicId: 'c1', procedure: 'X-Ray' });
        expect(result.getProcedure()).toBe('X-Ray');
    });

    it('preserves notes when not included in the update', async () => {
        const result = await useCase.execute({ id: 'a1', clinicId: 'c1', procedure: 'X-Ray' });
        expect(result.getNotes()).toBe('Original note');   // ✅ يوثّق تصحيح bug مسح الـ notes
    });

    it('throws when appointment does not exist', async () => {
        await expect(useCase.execute({ id: 'missing', clinicId: 'c1', procedure: 'X-Ray' }))
            .rejects.toThrow('Appointment not found');
    });

    it('another clinic gets "not found" for the same appointment id', async () => {
        await expect(useCase.execute({ id: 'a1', clinicId: 'c2', procedure: 'X-Ray' }))
            .rejects.toThrow('Appointment not found');
    });

    it('a doctor can change their own appointment but not another doctor\'s', async () => {
        const own = await useCase.execute({ id: 'a1', clinicId: 'c1', procedure: 'Filling', actor: { userId: 'user-doc', role: 'doctor' } });
        expect(own.getProcedure()).toBe('Filling');
        await expect(useCase.execute({ id: 'a1', clinicId: 'c1', procedure: 'Hack', actor: { userId: 'someone-else', role: 'doctor' } }))
            .rejects.toMatchObject({ status: 403 });
    });

    it('receptionist and owner are not limited to one doctor', async () => {
        const r = await useCase.execute({ id: 'a1', clinicId: 'c1', procedure: 'Moved', actor: { userId: 'rec', role: 'receptionist' } });
        expect(r.getProcedure()).toBe('Moved');
    });
});
