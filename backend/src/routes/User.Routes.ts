// src/routes/User.Routes.ts
import { Router } from "express";
import { UserController } from "../Controllers/UserControllers";
import { asyncHandler } from "../middleware/asyncHandler";

// Behind authenticate. A user can only read / edit their own account.
// No POST (signup creates users) and no DELETE (account deletion is deferred).
export function UserRoutes(userController: UserController): Router {
    const router = Router();

    router.get('/:id', asyncHandler(userController.getUserById));
    router.patch('/:id', asyncHandler(userController.updateUser));

    return router;
}
