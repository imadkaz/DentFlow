import { Router } from "express";
import { DoctorController } from "../Controllers/DoctorController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { MANAGERS } from "../middleware/roles";

export const  DoctorRoutes = (doctorController: DoctorController) : Router => {
    const route = Router();

    route.get('/', asyncHandler(doctorController.getClinicDoctor))
    route.post('/', authorize(...MANAGERS), asyncHandler(doctorController.createDoctor))
    route.patch('/:id', authorize(...MANAGERS), asyncHandler(doctorController.updateDoctor))
    route.get('/:id', asyncHandler(doctorController.getDoctorById))
    route.get('/email/:email', asyncHandler(doctorController.getDoctorByEmail))
    route.get('/licenseNo/:licenseNo', asyncHandler(doctorController.getDoctorByLicenseNo))
    route.delete('/:id', authorize(...MANAGERS), asyncHandler(doctorController.deleteDoctor))

    return route
}
