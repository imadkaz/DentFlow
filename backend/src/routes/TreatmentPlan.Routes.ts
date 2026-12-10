import { Router } from "express";
import { TreatmentPlanController } from "../Controllers/TreatmentPlanController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { CLINICAL } from "../middleware/roles";

export const TreatmentPlanRoutes = (treatmentPlanController: TreatmentPlanController) : Router => {
    const route = Router();

    route.post('/', authorize(...CLINICAL), asyncHandler(treatmentPlanController.createTreatment))
    route.get('/patient/:patientId', asyncHandler(treatmentPlanController.getPatientTreatments))
    route.put('/:id', authorize(...CLINICAL), asyncHandler(treatmentPlanController.updateTreatment))
    route.get('/:id', asyncHandler(treatmentPlanController.getTreatment))
    route.delete('/:id', authorize(...CLINICAL), asyncHandler(treatmentPlanController.deleteTreatment))

    return route
}
