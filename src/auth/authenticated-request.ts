export type AuthRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: number;
  email: string;
  role: AuthRole;
}

export interface AuthenticatedRequest {
  headers: {
    authorization?: string;
  };
  user: AuthUser;
}
