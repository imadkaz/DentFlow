import { RefreshToken } from "../../models/RefreshToken.model";

export interface IRefreshTokenRepository {
    save(token: RefreshToken): Promise<void>;
}
