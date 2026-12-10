import bcrypt from 'bcrypt';
import { IMembershipRepository } from "../../repository/interfaces/IMembershipRepository";
import { IUserRepository } from "../../repository/interfaces/IUserRepository";
import { HttpException } from "../../util/exceptions/http/httpException";
import { UnauthorizedError } from "../../util/exceptions/http/UnauthorizedError";
import { BCRYPT_COST } from "../../util/password";
import { AuthResult, SessionIssuer } from "./SessionIssuer";
import { normalizeEmail } from "./SignupUsecase";

// Compared against when the email does not exist, so "unknown email" and
// "wrong password" take the same time and cannot be told apart.
const DUMMY_HASH = bcrypt.hashSync('dentflow-dummy-password', BCRYPT_COST);

export class LoginUsecase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly membershipRepository: IMembershipRepository,
        private readonly sessionIssuer: SessionIssuer,
    ) {}

    async execute(input: { email: unknown; password: unknown }): Promise<AuthResult> {
        const email = normalizeEmail(input.email);
        if (typeof input.password !== 'string' || input.password.length === 0) {
            throw new UnauthorizedError('Invalid email or password');
        }

        const user = await this.userRepository.findByEmail(email);
        const ok = await bcrypt.compare(input.password, user?.getPasswordHash() ?? DUMMY_HASH);
        if (!user || !ok) {
            throw new UnauthorizedError('Invalid email or password');
        }

        const memberships = await this.membershipRepository.findByUserId(user.getId());
        if (memberships.length === 0) {
            throw new HttpException(403, 'This account does not belong to any clinic');
        }
        return this.sessionIssuer.issue(user, memberships);
    }
}
