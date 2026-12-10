import { AppointmentRepository } from "../../repository/AppointmentRepository";
import { NotFoundError } from "../../util/exceptions/http/NotFoundError";

export class DeleteAppointmentUsecase {
    constructor(
        private readonly appointmentRepository: AppointmentRepository
    ){}

    async execute(id: string, clinicId: string): Promise<void>{
                const appointment = await this.appointmentRepository.findById(id, clinicId);
                if (!appointment) {
                    throw new NotFoundError('Appointment not found');
                }
                await this.appointmentRepository.delete(id);
    }
}