
import { PrismaClient } from "../generated/prisma/client";
import { DoctorMapper } from "../mapper/Doctor.mapper";
import { Doctor } from "../models/Doctor.model";
import { IDoctorRepository } from "./interfaces/IDoctorRepository";




export class DoctorRepository implements IDoctorRepository{
    constructor(private readonly prisma: PrismaClient){}

    async save(doctor: Doctor): Promise<Doctor>{
        const raw = await this.prisma.doctor.create({
            data: DoctorMapper.toPersistence(doctor)
        })
        return DoctorMapper.toDomain(raw)
    }

    async update(doctor: Doctor): Promise<Doctor> {
        const raw = await this.prisma.doctor.update({
            where: {id: doctor.getId()},
            data: DoctorMapper.toPersistence(doctor)
        })

        return DoctorMapper.toDomain(raw)
    }

    async findByEmail(email: string, clinicId: string) : Promise<Doctor | null>{
        const raw = await this.prisma.doctor.findFirst({
            where: {email, clinicId}
        })

        return raw ? DoctorMapper.toDomain(raw) : null;
    }

    async findById (id: string, clinicId: string) : Promise<Doctor | null> {
        const raw = await this.prisma.doctor.findFirst({
            where: {id, clinicId}
        })

        return raw ? DoctorMapper.toDomain(raw) : null ;
    }
    
    async findByLicenseNo(licenseNo: string, clinicId: string) : Promise<Doctor | null> {
        const raw = await this.prisma.doctor.findFirst({
            where: {licenseNo, clinicId}
        })

        return raw ? DoctorMapper.toDomain(raw) : null;
    }

    async isLicenseNoTaken(licenseNo: string): Promise<boolean> {
        return (await this.prisma.doctor.count({ where: { licenseNo } })) > 0;
    }

    async isEmailTaken(email: string): Promise<boolean> {
        return (await this.prisma.doctor.count({ where: { email } })) > 0;
    }

    async findByUserId(userId: string) : Promise<Doctor | null> {
        const raw = await this.prisma.doctor.findUnique({
            where: {userId}
        })

        return raw ? DoctorMapper.toDomain(raw) : null;
    }

    async delete(id: string) : Promise<void> {
        await this.prisma.doctor.delete({ where: {id} });
    }

    async findByClinicId(clinicId: string): Promise<Doctor[]> {
        const rows = await this.prisma.doctor.findMany({
            where: { clinicId },
            orderBy: [ {name: 'desc'}, {licenseNo: 'desc'}, {specialty: 'desc'}]
        })

        return rows.map(DoctorMapper.toDomain)
    }
}
