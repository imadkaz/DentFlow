import { HttpException } from "./httpException";

export class UnauthorizedError extends HttpException {
    constructor(message: string = 'Unauthorized') {
        super(401, message);
        this.name = 'UnauthorizedError';
    }
}
