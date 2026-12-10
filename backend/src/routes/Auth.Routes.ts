import { RequestHandler, Router } from "express";
import { AuthController } from "../Controllers/AuthController";
import { asyncHandler } from "../middleware/asyncHandler";

// signup / login / refresh / logout are public (no access token yet, or it may be expired).
// /me is the first protected route.
export function AuthRoutes(authController: AuthController, authenticate: RequestHandler): Router {
    const router = Router();
    router.post('/signup', asyncHandler(authController.signup));
    router.post('/login', asyncHandler(authController.login));
    router.post('/refresh', asyncHandler(authController.refresh));
    router.post('/logout', asyncHandler(authController.logout));
    router.get('/me', authenticate, asyncHandler(authController.me));
    return router;
}
