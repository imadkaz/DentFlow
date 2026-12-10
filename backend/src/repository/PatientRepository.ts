import { PrismaClient } from "../generated/prisma/client";
import { PatientMapper } from "../mapper/Patient.mapper";
import { Patient } from "../models/Patient.model";
import { IPatientRepository } from "./interfaces/IPatientRepository";

export class PatientRepository implements IPatientRepository {

    constructor(private readonly prisma: PrismaClient) { }
    async findByClinicId(clinicId: string): Promise<Patient[]> {
        const rows = await this.prisma.patient.findMany({
            where: {clinicId},
            orderBy: [{name: 'desc'}, {email: "desc"}, {phone: "desc"}, {address: "desc"}, {totalVisit: "desc"}]
        })

        return rows.map(PatientMapper.toDomain)
    }

    async findByName(name: string, clinicId: string): Promise<Patient[]> {
    const rows = await this.prisma.patient.findMany({
        where: {
            clinicId,
            name: {
                contains: name,
                mode: 'insensitive',
            },
        },
    });
    return rows.map(PatientMapper.toDomain);
}

    async findById(id: string, clinicId: string): Promise<Patient | null> {
        const raw = await this.prisma.patient.findFirst({
            where: { id, clinicId }
        })
        return raw ? PatientMapper.toDomain(raw) : null;
    }

    async save(patient: Patient): Promise<Patient> {
        const raw = await this.prisma.patient.create({
            data: PatientMapper.toPersistence(patient)
        })
        return PatientMapper.toDomain(raw)
    }

    async update(patient: Patient): Promise<Patient> {
        const raw = await this.prisma.patient.update({
            where: { id: patient.getId() },
            data: PatientMapper.toPersistence(patient)
        })
        return PatientMapper.toDomain(raw)
    }
    async delete(id: string): Promise<void> {
        await this.prisma.patient.delete({where : {id}})
    }

}