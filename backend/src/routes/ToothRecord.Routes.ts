import { Router } from "express";
import { ToothRecordController } from "../Controllers/ToothRecordController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { CLINICAL } from "../middleware/roles";

export const ToothRecordRoutes = (toothRecordController: ToothRecordController): Router => {
    const router = Router();
    router.get('/:patientId/teeth', asyncHandler(toothRecordController.getPatientTeeth));
    router.put('/:patientId/teeth/:num', authorize(...CLINICAL), asyncHandler(toothRecordController.upsertToothRecord));
    return router;
};
