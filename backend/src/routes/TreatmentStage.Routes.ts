import { Router } from "express";
import { TreatmentStageController } from "../Controllers/TreatmentStageController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { CLINICAL } from "../middleware/roles";

export const TreatmentStageRoutes = (treatmentController: TreatmentStageController) : Router => {
    const route = Router();

    route.post('/', authorize(...CLINICAL), asyncHandler(treatmentController.create))
    route.get('/:id', asyncHandler(treatmentController.getStage))
    route.patch('/:id', authorize(...CLINICAL), asyncHandler(treatmentController.update))
    route.patch('/:id/complete', authorize(...CLINICAL), asyncHandler(treatmentController.completed))
    route.get('/plan/:planId', asyncHandler(treatmentController.getPlanStages));
    route.delete('/:id', authorize(...CLINICAL), asyncHandler(treatmentController.deleteStage))

    return route
}
