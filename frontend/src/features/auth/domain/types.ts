export const ROLES = ['owner', 'admin', 'doctor', 'receptionist'] as const;
export type Role = (typeof ROLES)[number];

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Membership {
  clinicId: string;
  clinicName: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
  memberships: Membership[];
}

export interface Me {
  user: AuthUser;
  current: { clinicId: string; role: Role };
  memberships: Membership[];
  subscription: {
    status: SubscriptionStatus;
    planId: string;
    currentPeriodEnd: string;
  } | null;
  /** false => writes return 402 (trial over / unpaid). */
  writable: boolean;
}

export interface Plan {
  id: string;
  name: string;
  priceCents: number;
  billingCycle: 'monthly' | 'yearly';
  maxUsers: number | null;
  maxClinics: number | null;
}
