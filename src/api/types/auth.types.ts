export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthApiResponse<T> {
  success: boolean;
  data: T;
  error: unknown | null;
  timestamp: string;
}

export interface AdminSessionResponse {
  adminAccountId: string;
  authUserId: string;
  email: string;
  authorities: string[];
}

export interface AuthSessionData {
  authenticated: boolean;
  administrator?: AdminSessionResponse;
}

export interface AuthSessionResponse {
  authenticated: boolean;
  administrator?: AdminSessionResponse;
  message?: string;
}

export interface AuthOperationResponse {
  success: boolean;
  message?: string;
  remoteRevocationConfirmed?: boolean;
}

export interface AuthBffResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  remoteRevocationConfirmed?: boolean;
}
