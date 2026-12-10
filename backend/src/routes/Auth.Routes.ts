import { Router } from "express";
import { AuthController } from "../Controllers/AuthController";
import { asyncHandler } from "../middleware/asyncHandler";

// Public by nature: nobody has a token yet.
export function AuthRoutes(authController: AuthController): Router {
    const router = Router();
    router.post('/signup', asyncHandler(authController.signup));
    router.post('/login', asyncHandler(authController.login));
    router.post('/refresh', asyncHandler(authController.refresh));
    router.post('/logout', asyncHandler(authController.logout));
    return router;
}
