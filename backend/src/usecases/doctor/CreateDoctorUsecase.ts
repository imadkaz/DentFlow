
import { Doctor } from "../../models/Doctor.model";
import { IClinicRepository } from "../../repository/interfaces/IClinicRepository";
import { IDoctorRepository } from "../../repository/interfaces/IDoctorRepository";
import { IUserRepository } from "../../repository/interfaces/IUserRepository";
import { IMembershipRepository } from "../../repository/interfaces/IMembershipRepository";
import { ConflictError } from "../../util/exceptions/http/ConflictError";
import { NotFoundError } from "../../util/exceptions/http/NotFoundError";
import { randomUUID } from 'node:crypto'


export interface CreateDoctorInput{
    clinicId: string,
    userId: string,
    name: string,
    licenseNo: string,
    createdAt: Date,
    specialty?: string | null,
    email?: string ,
    phone?: string | null,
}
export class CreateDoctorUsecase{
    constructor(
        private readonly doctorRepository: IDoctorRepository,
        private readonly clinicRepository: IClinicRepository,
        private readonly userRepository  : IUserRepository,
        private readonly membershipRepository: IMembershipRepository
    ){}

    async execute(input: CreateDoctorInput): Promise<Doctor> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
        throw new NotFoundError('User not found');
    }
    const clinic = await this.clinicRepository.findById(input.clinicId);
    if (!clinic) {
        throw new NotFoundError('Clinic not found');
    }

    // The login account must already belong to THIS clinic. Otherwise anyone could
    // attach another clinic's user (or any registered user) to their doctor profile.
    // Same message as "no such user" so account existence does not leak.
    const membership = await this.membershipRepository.findByUserAndClinic(input.userId, input.clinicId);
    if (!membership) {
        throw new NotFoundError('User not found');
    }

    const doctorByL = await this.doctorRepository.isLicenseNoTaken(input.licenseNo); 
    if (doctorByL) {
        throw new ConflictError('A doctor with this license number already exists');
    }
    
    const doctorByE = input.email
        ? await this.doctorRepository.isEmailTaken(input.email)
        : false;
    if (input.email && doctorByE ) {
        throw new ConflictError('A doctor with this email already exists');
    }

    if (await this.doctorRepository.findByUserId(input.userId)) {
        throw new ConflictError('This user already has a doctor profile');
    }

    const doctor = Doctor.create({
        id: randomUUID(),
        clinicId: input.clinicId,   
        userId: input.userId,       
        name: input.name,
        licenseNo: input.licenseNo,
        specialty: input.specialty,
        email: input.email,
        phone: input.phone,
        createdAt: input.createdAt
    });

    return await this.doctorRepository.save(doctor);
}
}