import { Router } from "express";
import { PatientController } from "../Controllers/PatientController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { FRONT_DESK } from "../middleware/roles";

export const PatientRoutes = (patientController: PatientController) : Router => {
    const route = Router()

    route.get('/', asyncHandler(patientController.getClinicPatient))
    route.post('/', authorize(...FRONT_DESK), asyncHandler(patientController.createPatient))
    route.patch('/:id', asyncHandler(patientController.updatePatient))
    route.delete('/:id', authorize(...FRONT_DESK), asyncHandler(patientController.deletePatient))
    route.get('/name/:name', asyncHandler(patientController.getPatientByName))
    route.get('/:id', asyncHandler(patientController.getPatientById))

    return route
}
