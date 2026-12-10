import { Router } from "express";
import { AppointmentController } from "../Controllers/AppointmentControllers";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { FRONT_DESK } from "../middleware/roles";

export const AppointmentRoutes = (appointmentController: AppointmentController) : Router => {
    const route = Router()

    route.post('/', authorize(...FRONT_DESK), asyncHandler(appointmentController.createAppointment))
    // all roles may update; a doctor is limited to their own appointments inside the usecase
    route.patch('/:id', asyncHandler(appointmentController.updateAppointment))
    route.get('/:id', asyncHandler(appointmentController.getAppointmentById))
    route.delete('/:id', authorize(...FRONT_DESK), asyncHandler(appointmentController.deleteAppointment))
    route.get('/patient/:patientId', asyncHandler(appointmentController.getPatientAppointment))
    route.get('/doctor/:doctorId', asyncHandler(appointmentController.getDoctorAppointment))

    return route
}
