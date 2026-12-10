// src/routes/Clinic.Routes.ts
import { Router } from "express";
import { ClinicControllers } from "../Controllers/ClinicControllers";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { MANAGERS, OWNER_ONLY } from "../middleware/roles";

// Everything here is behind authenticate. A user can only reach their own clinic.
// There is no POST: a clinic is created by signup (the only way to get an owner + trial).
export function ClinicRoutes(clinicControllers: ClinicControllers): Router {
    const router = Router();
    router.get('/:id', asyncHandler(clinicControllers.getClinicById));
    router.patch('/:id', authorize(...MANAGERS), asyncHandler(clinicControllers.updateClinic));
    router.delete('/:id', authorize(...OWNER_ONLY), asyncHandler(clinicControllers.deleteClinic));

    return router;
}
