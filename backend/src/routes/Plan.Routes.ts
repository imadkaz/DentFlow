import { Router } from "express";
import { PlanController } from "../Controllers/PlanController";
import { asyncHandler } from "../middleware/asyncHandler";

// Public: the landing page and signup form list plans before anyone is logged in.
export function PlanRoutes(planController: PlanController): Router {
    const router = Router();
    router.get('/', asyncHandler(planController.getPlans));
    return router;
}
