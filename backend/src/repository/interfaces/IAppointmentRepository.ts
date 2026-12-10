import { Appointment } from "../../models/Appointment.model";
import { ITenantRepository } from "./IRepository";

export interface IAppointmentRepository extends ITenantRepository<Appointment>{
    findByPatientId(patientId: string, clinicId: string): Promise<Appointment[]>;
    findByDoctorId(doctorId: string, clinicId: string): Promise<Appointment[]>;
    findByDoctorAndDate(doctorId: string, apptDate: Date): Promise<Appointment[]>;

}