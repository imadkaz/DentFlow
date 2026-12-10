import { IDoctorRepository } from "../../repository/interfaces/IDoctorRepository";
import { HttpException } from "../../util/exceptions/http/httpException";
import { Appointment, AppointmentStatus } from "../../models/Appointment.model";
import { IAppointmentRepository } from "../../repository/interfaces/IAppointmentRepository";
import { NotFoundError } from "../../util/exceptions/http/NotFoundError";

export interface UpdateAppointmentInput {
    id: string,
    clinicId: string,
    /** Who is asking. A doctor may only change THEIR OWN appointments. */
    actor?: { userId: string, role: string },
    procedure?: string,
    apptDate?: Date,
    apptTime?: Date,
    durationMin?: number,
    status?: AppointmentStatus,
    notes?: string | null,
}

export class UpdateAppointmentUsecase {
    constructor(
        private readonly appointmentRepository: IAppointmentRepository,
        private readonly doctorRepository: IDoctorRepository
    ) { }

    async execute(input: UpdateAppointmentInput): Promise<Appointment> {
        const existingAppointment = await this.appointmentRepository.findById(input.id, input.clinicId)
        if (!existingAppointment) {
            throw new NotFoundError("Appointment not found")
        }

        if (input.actor?.role === 'doctor') {
            const doctor = await this.doctorRepository.findById(existingAppointment.getDoctorId(), input.clinicId)
            if (!doctor || doctor.getUserId() !== input.actor.userId) {
                throw new HttpException(403, 'Doctors can only change their own appointments')
            }
        }

        const update = Appointment.create({
            id: existingAppointment.getId(),
            patientId: existingAppointment.getPatientId(),
            doctorId: existingAppointment.getDoctorId(),
            procedure: input.procedure !== undefined ? input.procedure : existingAppointment.getProcedure(),
            apptDate: input.apptDate !== undefined ? input.apptDate : existingAppointment.getApptDate(),
            apptTime: input.apptTime !== undefined ? input.apptTime : existingAppointment.getApptTime(),
            durationMin: input.durationMin !== undefined ? input.durationMin : existingAppointment.getDurationMin(),
            status: input.status !== undefined ? input.status : existingAppointment.getStatus(),
            notes: input.notes !== undefined ? input.notes : existingAppointment.getNotes(),
            createdAt: existingAppointment.getCreatedAt(),
            updatedAt: new Date()
        })

        return this.appointmentRepository.update(update)
    }
}