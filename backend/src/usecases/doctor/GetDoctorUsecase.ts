import { Doctor } from "../../models/Doctor.model";
import { IDoctorRepository } from "../../repository/interfaces/IDoctorRepository";
import { NotFoundError } from "../../util/exceptions/http/NotFoundError";

export class getDoctorUsecase{
    constructor(
        private readonly doctorRepository : IDoctorRepository
    ){}

    async executeById(id: string, clinicId: string) : Promise<Doctor> {
        const doctor = await this.doctorRepository.findById(id, clinicId)
        if(!doctor){
            throw new NotFoundError("Doctor Not found!");
        }

        return doctor
    }

    async executeByEmail(email: string, clinicId: string) : Promise<Doctor> {
        const doctor = await this.doctorRepository.findByEmail(email, clinicId)
        if(!doctor){
            throw new NotFoundError("Doctor Not found!");
        }

        return doctor
    }

    async executeByLicense(license: string, clinicId: string) : Promise<Doctor> {
        const doctor = await this.doctorRepository.findByLicenseNo(license, clinicId)
        if(!doctor){
            throw new NotFoundError("Doctor Not found!");
        }

        return doctor
    }
}