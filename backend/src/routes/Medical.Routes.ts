import { Router } from "express";
import { MedicalController } from "../Controllers/MedicalController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { CLINICAL } from "../middleware/roles";

export const MedicalRoutes = (medicalController: MedicalController) : Router => {
    const route = Router();

    route.post('/', authorize(...CLINICAL), asyncHandler(medicalController.CreateMedical))
    route.patch('/:id', authorize(...CLINICAL), asyncHandler(medicalController.UpdateMedical))
    route.get('/:id', asyncHandler(medicalController.GetMedical))
    route.get('/patient/:patientId', asyncHandler(medicalController.GetPatientMedical))
    route.delete('/:id', authorize(...CLINICAL), asyncHandler(medicalController.DeleteMedical))

    return route
}
