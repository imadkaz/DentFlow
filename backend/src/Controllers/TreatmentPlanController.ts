import { ValidationError } from "../util/exceptions/http/ValidationError";
import { getRequestContext } from "../util/requestContext";
import { Request, Response } from "express";
import { CreateTreatmentPlanUsecase } from "../usecases/TreatmentPlan/CreateTreatmentPlanUsecase";
import { UpdateTreatmentPlanUsecase } from "../usecases/TreatmentPlan/UpdateTreatmentPlanUsecase";
import { GetTreatmentPlanUsecase } from "../usecases/TreatmentPlan/GetTreatmentPlanUsecase";
import { DeleteTreatmentPlanUsecase } from "../usecases/TreatmentPlan/DeleteTreatmentPlanUsecase";
import { TreatmentPlan } from "../models/TreatmentPlan.model";
import { NotFoundError } from "../util/exceptions/http/NotFoundError";
import { GetPatientTreatmentsUsecase } from "../usecases/TreatmentPlan/GetPatientTreatmentUsecase";

export class TreatmentPlanController {
    constructor(
        private readonly createTreatmentPlanUsecase: CreateTreatmentPlanUsecase,
        private readonly updateTreatmentPlanUsecase: UpdateTreatmentPlanUsecase,
        private readonly getTreatmentPlanUsecase: GetTreatmentPlanUsecase,
        private readonly deleteTreatmentPlanUsecase: DeleteTreatmentPlanUsecase,
        private readonly getPatientTreatmentUsecase: GetPatientTreatmentsUsecase
    ){}

    createTreatment = async ( req: Request, res: Response ) => {
        const { clinicId } = getRequestContext(req);

        const input = req.body;

        const treatment = await this.createTreatmentPlanUsecase.execute({
            clinicId,
            patientId: input.patientId,
            doctorId: input.doctorId,
            treatmentType: input.treatmentType,
            startDate: this.requireDate(input.startDate, 'startDate'),
            endDate: this.toDate(input.endDate, 'endDate'),
            totalCost: input.totalCost,
            status: input.status,
            nextApptAt: this.toDate(input.nextApptAt, 'nextApptAt'),
        })

        res.status(201).json(this.toResponse(treatment))
    }

    updateTreatment = async ( req: Request, res: Response ) => {
        const { clinicId } = getRequestContext(req);

        const id = req.params.id as string;
        const input = req.body;
        
        if(!id){
            throw new NotFoundError("Treatment not found!")
        }

        const treatment = await this.updateTreatmentPlanUsecase.execute({
            id,
            clinicId,
            treatmentType: input.treatmentType,
            startDate: this.toDate(input.startDate, 'startDate'),
            endDate: this.toDate(input.endDate, 'endDate'),
            totalCost: input.totalCost,
            status: input.status,
            nextApptAt: this.toDate(input.nextApptAt, 'nextApptAt'),
        }) 

        res.status(200).json(this.toResponse(treatment))
    }

    getTreatment = async ( req: Request, res: Response ) => {
        const { clinicId } = getRequestContext(req);

        const id = req.params.id as string;
        if(!id){
            throw new NotFoundError("Treatment not found!")
        }
        const treatment = await this.getTreatmentPlanUsecase.execute(id, clinicId)
        res.status(200).json(this.toResponse(treatment))
    }
    getPatientTreatments = async (req: Request, res: Response) => {
        const { clinicId } = getRequestContext(req);
   
    const plans = await this.getPatientTreatmentUsecase.execute(req.params.patientId as string, clinicId);
    res.status(200).json(plans.map(p => this.toResponse(p)));
};

    deleteTreatment = async ( req: Request, res: Response ) => {
        const { clinicId } = getRequestContext(req);

        const id = req.params.id as string

        if(!id){
            throw new NotFoundError("Treatment not found!")
        }

        await this.deleteTreatmentPlanUsecase.execute(id, clinicId)

        res.status(204).send()
    }

    /** JSON has no dates: "2030-03-01" and full ISO strings both arrive as strings. */
    private toDate(value: unknown, field: string): Date | undefined {
        if (value === undefined || value === null) return undefined;
        const d = new Date(value as string);
        if (typeof value !== 'string' || Number.isNaN(d.getTime())) {
            throw new ValidationError(`${field} must be a valid date`);
        }
        return d;
    }

    private requireDate(value: unknown, field: string): Date {
        const d = this.toDate(value, field);
        if (!d) throw new ValidationError(`${field} is required`);
        return d;
    }

    private toResponse(treatmentPlan: TreatmentPlan){
        return {
            id: treatmentPlan.getId(),
            patientId: treatmentPlan.getPatientId(),
            doctorId: treatmentPlan.getDoctorId(),
            treatmentType: treatmentPlan.getTreatmentType(),
            startDate: treatmentPlan.getStartDate(),
            endDate: treatmentPlan.getEndDate(),
            totalCost: treatmentPlan.getTotalCost(),
            paidAmount: treatmentPlan.getPaidAmount(),
            status: treatmentPlan.getStatus(),
            nextApptAt: treatmentPlan.getNextAppAt(), 
        }
    }
}