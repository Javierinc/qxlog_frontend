# Ticket: Create Auth Query/Mutation Hooks

**ID**: `phase1-0003-auth-hooks`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create TanStack Query mutation hooks for all authentication operations (login, register, forgot password, reset password, refresh token). These hooks handle API calls and state management.

**File**: `lib/mutations/auth.ts`

---

## Acceptance Criteria

- [x] **AC-1**: `useLogin` mutation hook created
- [x] **AC-2**: `useRegister` mutation hook created
- [x] **AC-3**: `useForgotPassword` mutation hook created
- [x] **AC-4**: `useResetPassword` mutation hook created
- [x] **AC-5**: `useRefreshToken` mutation hook created
- [x] **AC-6**: All hooks use Axios client from `lib/api.ts`
- [x] **AC-7**: Token management integrated (setAccessToken, setRefreshToken)
- [x] **AC-8**: TypeScript compiles without errors

---

## Technical Notes

### API Endpoints (from api-contract.md)

- `POST /auth/login` - Login with email/password
- `POST /auth/register` - Register new user
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token
- `POST /auth/refresh` - Refresh access token

### Implementation Details

Created `lib/mutations/auth.ts` with 5 mutation hooks:

1. **useLogin**:
   - POST /auth/login
   - Returns LoginResponse with user and tokens
   - Automatically stores tokens in localStorage on success

2. **useRegister**:
   - POST /auth/register
   - Returns RegisterResponse with user and tokens
   - Automatically stores tokens (auto-login) on success

3. **useForgotPassword**:
   - POST /auth/forgot-password
   - Returns ForgotPasswordResponse
   - No token storage (only sends email)

4. **useResetPassword**:
   - POST /auth/reset-password
   - Returns ResetPasswordResponse
   - Clears existing tokens on success (user must login again)

5. **useRefreshToken**:
   - POST /auth/refresh
   - Returns RefreshTokenResponse with new access_token
   - Updates access token in localStorage

All hooks:
- Use TanStack Query `useMutation`
- Import types from `@/types/auth`
- Use Axios client from `@/lib/api`
- Handle token management via `setAccessToken`, `setRefreshToken`, `clearTokens`

### Dependencies
- **Blocked By**: `phase1-0001-auth-types`, `phase1-0002-auth-validations`
- **Blocks**: `phase1-0004-auth-context`, `phase1-0005-login-page`, `phase1-0006-register-page`, `phase1-0007-forgot-password`, `phase1-0008-reset-password`

---

## Implementation Checklist

**Setup**:
- [x] Create `lib/mutations/auth.ts` file
- [x] Import TanStack Query (useMutation)
- [x] Import api client and token utilities
- [x] Import auth types

**Implementation**:
- [x] Create `useLogin` hook:
  - POST /auth/login
  - Save tokens on success
  - Return user data
- [x] Create `useRegister` hook:
  - POST /auth/register
  - Save tokens on success
  - Auto-login after registration
- [x] Create `useForgotPassword` hook:
  - POST /auth/forgot-password
  - No token storage (just sends email)
- [x] Create `useResetPassword` hook:
  - POST /auth/reset-password
  - No token storage (user must login after)
- [x] Create `useRefreshToken` hook:
  - POST /auth/refresh
  - Update access token
- [x] Export all hooks

**Validation**:
- [x] TypeScript compiles without errors
- [x] All hooks export correctly
- [x] Token management works

---

## Notes

- `useLogin` and `useRegister` store tokens automatically
- `useForgotPassword` only sends email, no authentication
- `useResetPassword` clears tokens (user must login again)
- `useRefreshToken` is called automatically by Axios interceptor, but exposed for manual use

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Ticket status updated to "Done"
