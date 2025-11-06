# Ticket: Create Auth Context

**ID**: `phase1-0004-auth-context`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create React Context for global authentication state management. Provides `useAuth` hook for accessing current user, login/logout functions, and loading states throughout the app.

**File**: `context/AuthContext.tsx`

---

## Acceptance Criteria

- [x] **AC-1**: `AuthContext` created with user state and auth functions
- [x] **AC-2**: `useAuth` hook exported for easy access
- [x] **AC-3**: Auto-refresh user data on mount (if token exists)
- [x] **AC-4**: Loading state while checking authentication
- [x] **AC-5**: Logout function clears tokens and user state
- [x] **AC-6**: Context integrated into app layout (already has Providers)
- [x] **AC-7**: TypeScript compiles without errors

---

## Technical Notes

### Context Structure

```typescript
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginResponse) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}
```

### Implementation Pattern

```typescript
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { User, LoginResponse } from "@/types/auth";
import { api, getAccessToken, clearTokens } from "@/lib/api";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on mount
    const checkAuth = async () => {
      const token = getAccessToken();
      if (token) {
        try {
          // Fetch current user from /auth/me endpoint
          const response = await api.get<User>("/auth/me");
          setUser(response.data);
        } catch (error) {
          clearTokens();
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = (data: LoginResponse) => {
    setUser(data.user);
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  // ... rest of implementation
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
```

### Integration

Add `AuthProvider` to existing `app/providers.tsx`:

```typescript
import { AuthProvider } from "@/context/AuthContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
      <ReactQueryDevtools />
    </QueryClientProvider>
  );
}
```

### Dependencies
- **Blocked By**: `phase1-0001-auth-types`, `phase1-0003-auth-hooks`
- **Blocks**: `phase1-0005-login-page`, `phase1-0006-register-page`, `phase1-0009-middleware`

---

## Implementation Checklist

**Setup**:
- [x] Create `context/AuthContext.tsx` file
- [x] Import necessary types and utilities

**Implementation**:
- [x] Create `AuthContextType` interface
- [x] Create `AuthContext` with createContext
- [x] Create `AuthProvider` component:
  - State: user, isLoading
  - useEffect: check auth on mount
  - login function: update user state
  - logout function: clear tokens and state
  - updateUser function: update user data
- [x] Create `useAuth` hook with error handling
- [x] Export AuthProvider and useAuth

**Integration**:
- [x] Update `app/providers.tsx` to include AuthProvider
- [x] Verify providers.tsx wraps QueryClientProvider correctly

**Validation**:
- [x] TypeScript compiles without errors
- [x] useAuth hook accessible from any component
- [x] Loading state works on initial mount
- [x] Logout clears tokens and redirects

---

## Notes

- AuthProvider should be inside QueryClientProvider (needs React Query for future queries)
- Auto-refresh checks `/auth/me` endpoint on mount
- If token is invalid, automatically clears and logs out
- Loading state prevents flash of unauthenticated content

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Ticket status updated to "Done"
