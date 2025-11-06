import { useMutation } from "@tanstack/react-query";
import { api, setAccessToken, setRefreshToken, clearTokens } from "@/lib/api";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from "@/types/auth";

// Login mutation
export const useLogin = () => {
  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await api.post<LoginResponse>("/auth/login", data);
      return response.data;
    },
    onSuccess: (data) => {
      // Store tokens in localStorage
      setAccessToken(data.access_token);
      setRefreshToken(data.refresh_token);
    },
  });
};

// Register mutation
export const useRegister = () => {
  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await api.post<RegisterResponse>("/auth/register", data);
      return response.data;
    },
    onSuccess: (data) => {
      // Store tokens in localStorage (auto-login)
      setAccessToken(data.access_token);
      setRefreshToken(data.refresh_token);
    },
  });
};

// Forgot password mutation
export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (data: ForgotPasswordRequest) => {
      const response = await api.post<ForgotPasswordResponse>(
        "/auth/forgot-password",
        data
      );
      return response.data;
    },
    // No token storage - just sends email
  });
};

// Reset password mutation
export const useResetPassword = () => {
  return useMutation({
    mutationFn: async (data: ResetPasswordRequest) => {
      const response = await api.post<ResetPasswordResponse>(
        "/auth/reset-password",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      // Clear any existing tokens (user must login again)
      clearTokens();
    },
  });
};

// Refresh token mutation
export const useRefreshToken = () => {
  return useMutation({
    mutationFn: async (data: RefreshTokenRequest) => {
      const response = await api.post<RefreshTokenResponse>(
        "/auth/refresh",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Update access token
      setAccessToken(data.access_token);
    },
  });
};
