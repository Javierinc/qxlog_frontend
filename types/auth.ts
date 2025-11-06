import type { Cirujano } from "./userProfile";

// User entity (from backend)
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "surgeon" | "student" | "resident";
  is_active: boolean;
  is_verified: boolean;
  oauth_provider?: string | null;
  created_at: string;
  updated_at?: string;
  cirujano?: Cirujano | null; // Extended profile for surgeons (from GET /users/me)
}

// Login
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

// Register
export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: "surgeon" | "student" | "resident";
}

export interface RegisterResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

// Password Recovery
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

// Token Refresh
export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  token_type: string;
}
