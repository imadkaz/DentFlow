import { http } from '@/lib/http/client';
import type { AuthResponse, Me, Plan } from '../domain/types';
import type { LoginInput, SignupInput } from '../domain/schemas';

export interface AuthRepository {
  login(input: LoginInput): Promise<AuthResponse>;
  signup(input: SignupInput): Promise<AuthResponse>;
  logout(refreshToken: string): Promise<void>;
  me(): Promise<Me>;
  plans(): Promise<Plan[]>;
}

export const authRepository: AuthRepository = {
  login: (input) => http.post<AuthResponse>('/auth/login', input, { auth: false }),
  signup: (input) => http.post<AuthResponse>('/auth/signup', input, { auth: false }),
  logout: (refreshToken) => http.post<void>('/auth/logout', { refreshToken }, { auth: false }),
  me: () => http.get<Me>('/auth/me'),
  plans: () => http.get<Plan[]>('/plans', { auth: false }),
};
