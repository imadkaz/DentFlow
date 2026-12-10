import { Request, Response } from "express";
import { LoginUsecase } from "../usecases/Auth/LoginUsecase";
import { AuthResult } from "../usecases/Auth/SessionIssuer";
import { SignupUsecase } from "../usecases/Auth/SignupUsecase";
import { RefreshUsecase } from "../usecases/Auth/RefreshUsecase";
import { LogoutUsecase } from "../usecases/Auth/LogoutUsecase";

export class AuthController {
    constructor(
        private readonly signupUsecase: SignupUsecase,
        private readonly loginUsecase: LoginUsecase,
        private readonly refreshUsecase: RefreshUsecase,
        private readonly logoutUsecase: LogoutUsecase,
    ) {}

    signup = async (req: Request, res: Response) => {
        const input = req.body ?? {};
        // Only these fields are read; anything else in the body (role, clinicId, planId...) is ignored.
        const result = await this.signupUsecase.execute({
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            password: input.password,
            clinicName: input.clinicName,
        });
        res.status(201).json(this.toResponse(result));
    }

    login = async (req: Request, res: Response) => {
        const input = req.body ?? {};
        const result = await this.loginUsecase.execute({ email: input.email, password: input.password });
        res.status(200).json(this.toResponse(result));
    }

    refresh = async (req: Request, res: Response) => {
        const result = await this.refreshUsecase.execute({ refreshToken: (req.body ?? {}).refreshToken });
        res.status(200).json(result);
    }

    logout = async (req: Request, res: Response) => {
        await this.logoutUsecase.execute({ refreshToken: (req.body ?? {}).refreshToken });
        res.status(204).send();
    }

    private toResponse(r: AuthResult) {
        return {
            accessToken: r.accessToken,
            refreshToken: r.refreshToken,
            expiresIn: r.expiresIn,
            user: {
                id: r.user.getId(),
                firstName: r.user.getFirstName(),
                lastName: r.user.getLastName(),
                email: r.user.getEmail(),
            },
            memberships: r.memberships,
        };
    }
}
