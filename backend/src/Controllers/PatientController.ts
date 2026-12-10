import { parseDateOnly } from "../util/date";
import { getRequestContext } from "../util/requestContext";
import { Patient } from "../models/Patient.model";
import { CreatePatientUsecase } from "../usecases/Patient/CreatePatientUsecase";
import { DeletePatientUsecase } from "../usecases/Patient/DeletepatientUsecase";
import { GetPatientUsecase } from "../usecases/Patient/GetPatientUsecase";
import { UpdatePatientUsecase } from "../usecases/Patient/UpdatePatientUsecase";
import { Request, Response } from "express";
import { NotFoundError } from "../util/exceptions/http/NotFoundError";
import { GetClinicPatientUsecase } from "../usecases/Patient/GetClinicpatientUsecase";
export class PatientController {

    constructor(
        private readonly createPatientUsecase: CreatePatientUsecase,
        private readonly updatePatientUsecase: UpdatePatientUsecase,
        private readonly getPatientUsecase: GetPatientUsecase,
        private readonly deletePatientUsecase: DeletePatientUsecase,
        private readonly getClinicPatientUsecase: GetClinicPatientUsecase
    ){}

    createPatient = async (req: Request, res: Response) => {
        const input = await req.body;
        const { clinicId } = getRequestContext(req);


        const patient = await this.createPatientUsecase.execute({
            clinicId, // from the verified context, never from the body
            name: input.name,
            initials: input.initials,
            status: input.status,
            email: input.email,
            phone: input.phone,
            address: input.address,
            dateOfBirth: this.toDateOfBirth(input.dateOfBirth),
        })

        res.status(201).json(this.toResponse(patient))
    }

    updatePatient = async (req: Request, res: Response) => {
        const input = await req.body;
        const { clinicId } = getRequestContext(req);

        const id    = req.params.id;

        if(!id){
            throw new NotFoundError("Patient not found!")
        }

        const updatePatient = await this.updatePatientUsecase.execute({
            id: id as string,
            clinicId,
            name: input.name,
            initials: input.initials,
            status: input.status,
            email: input.email,
            phone: input.phone,
            address: input.address,
            dateOfBirth: this.toDateOfBirth(input.dateOfBirth),
        })

        res.status(200).json(this.toResponse(updatePatient))
    }

    getPatientById = async (req: Request, res: Response) => {
        const { clinicId } = getRequestContext(req);

        const id = req.params.id;

        if(!id){
            throw new NotFoundError("Patient not found!")
        }

        const getPatient = await this.getPatientUsecase.executeById(id as string, clinicId)
        
        res.status(200).json(this.toResponse(getPatient))
    }

    getPatientByName = async (req: Request, res: Response) => {
        const { clinicId } = getRequestContext(req);

        const name = req.params.name;
        if(!name){
            throw new NotFoundError("Patient not found!")
        }

        const getPatient = await this.getPatientUsecase.executeByName(name as string, clinicId)

        res.status(200).json(getPatient.map(patient => this.toResponse(patient)))
    }

    getClinicPatient = async (req: Request, res: Response) => {
        const { clinicId } = getRequestContext(req);


        const patients = await this.getClinicPatientUsecase.execute(clinicId)

        res.status(200).json(patients.map(p => this.toResponse(p)))
    }

    deletePatient = async (req: Request, res: Response) => {
        const { clinicId } = getRequestContext(req);

        const id = req.params.id;
        if(!id){
            throw new NotFoundError("Patient not found!")
        }
        await this.deletePatientUsecase.execute(id as string, clinicId)

        res.status(204).send()
        
    }

    /** undefined = not sent (keep), null = clear, otherwise strict 'YYYY-MM-DD'. */
    private toDateOfBirth(value: unknown): Date | null | undefined {
        if (value === undefined || value === null) return value;
        return parseDateOnly(value, 'dateOfBirth');
    }

    private toResponse(patient: Patient) {
        return {
            id: patient.getId(),
            clinicId: patient.getClinicId(),
            name: patient.getName(),
            initials: patient.getInitials(),
            status: patient.getStatus(),
            phone: patient.getPhone(),
            email: patient.getEmail(),
            address: patient.getAddress(),
            dateOfBirth: patient.getDateOfBirth(),
            createdAt: patient.getCreatedAt()
        }
    }

}