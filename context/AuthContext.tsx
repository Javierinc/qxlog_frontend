"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, LoginResponse } from "@/types/auth";
import { api, getAccessToken, clearTokens } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginResponse) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = getAccessToken();
      if (token) {
        try {
          // Fetch current user profile from backend (includes cirujano data)
          const response = await api.get<User>("/users/me");
          setUser(response.data);
          // Store user in localStorage for offline access
          if (typeof window !== "undefined") {
            localStorage.setItem("qxlog_user", JSON.stringify(response.data));
          }
        } catch (error: any) {
          console.error("Failed to fetch user profile:", error);

          // If 401, token is invalid - clear auth
          if (error.response?.status === 401) {
            clearTokens();
            if (typeof window !== "undefined") {
              localStorage.removeItem("qxlog_user");
            }
          } else {
            // On other errors, try to use cached user from localStorage
            const storedUser = localStorage.getItem("qxlog_user");
            if (storedUser) {
              try {
                setUser(JSON.parse(storedUser));
              } catch (parseError) {
                console.error("Failed to parse stored user:", parseError);
                clearTokens();
              }
            }
          }
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = (data: LoginResponse) => {
    setUser(data.user);
    // Store user in localStorage for persistence across page reloads
    if (typeof window !== "undefined") {
      localStorage.setItem("qxlog_user", JSON.stringify(data.user));
    }
  };

  const logout = () => {
    clearTokens();
    setUser(null);
    // Remove user from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("qxlog_user");
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    // Update user in localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("qxlog_user", JSON.stringify(updatedUser));
    }
  };

  const isAuthenticated = !!user;

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
