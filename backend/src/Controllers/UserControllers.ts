import { getRequestContext } from "../util/requestContext";
import { NotFoundError } from "../util/exceptions/http/NotFoundError";
import { Request, Response } from "express";
import { CreateUserUsecase } from "../usecases/user/CreateUserUsecase";
import { DeleteUserUsecase } from "../usecases/user/DeleteUserUsecase";
import { GetUserUsecase } from "../usecases/user/GetUserUsecase";
import { UpdateUserUsecase } from "../usecases/user/UpdateUserUsecase";
import { User } from "../models/User.model";

export class UserController {
    constructor (
        private readonly getUserUsecase: GetUserUsecase,
        private readonly deleteUserUsecase: DeleteUserUsecase,
        private readonly updateUserUsecase: UpdateUserUsecase,
        private readonly createUserUsecase: CreateUserUsecase
    ){}

    createUser = async (req: Request, res: Response) => {
        const input = req.body;
        const user = await this.createUserUsecase.execute({
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            password: input.password,
        })

        res.status(201).json(this.toResponse(user));
    }

    getUserById = async (req: Request, res: Response) => {
        const id = this.ownUserId(req);
        const user = await this.getUserUsecase.executeById(id);
        res.status(200).json(this.toResponse(user));
    }

    getUserByEmail = async (req: Request, res: Response) => {
        const email = req.params.email;
        const user = await this.getUserUsecase.executeByEmail(email as string);
        res.status(200).json(this.toResponse(user));
    }

    deleteUser = async (req: Request, res: Response) => {
        const id = req.params.id;
        await this.deleteUserUsecase.execute(id as string);
        res.status(204).send();
    }

    updateUser = async (req: Request, res: Response) => {
        const id = this.ownUserId(req);
        const input = req.body;
        // Names only. Changing email or password needs re-authentication
        // (current password / email verification): deferred, not exposed here.
        const user = await this.updateUserUsecase.execute({
            id,
            firstName: input.firstName,
            lastName: input.lastName,
         });
        res.status(200).json(this.toResponse(user));
    }


        /** A user can only read or change THEIR OWN account; any other id is "not found". */
    private ownUserId(req: Request): string {
        const { userId } = getRequestContext(req);
        if (!userId || req.params.id !== userId) {
            throw new NotFoundError('User not found');
        }
        return userId;
    }

    private toResponse(user: User) {
        return {
            id: user.getId(),
            firstName: user.getFirstName(),
            lastName: user.getLastName(),
            email: user.getEmail(),
            createdAt: user.getCreatedAt(),
            updatedAt: user.getUpdatedAt(),
        }
    }
}