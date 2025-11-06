# Ticket: Create Type Definitions (Auth)

**ID**: `phase1-0001-auth-types`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 1h

---

## Description

Create TypeScript type definitions for authentication entities and API responses. This establishes the type foundation for all auth-related features.

**Files**: `types/auth.ts`, `types/api.ts`

---

## Acceptance Criteria

- [x] **AC-1**: `types/auth.ts` created with User, LoginRequest, LoginResponse, RegisterRequest, etc.
- [x] **AC-2**: `types/api.ts` created with ApiError and PaginatedResponse
- [x] **AC-3**: All types match backend API contract v1.4.0
- [x] **AC-4**: TypeScript compiles without errors
- [x] **AC-5**: Types are exported and reusable

---

## Technical Notes

### API Integration
- **Reference**: `docs/api-contract.md` - Auth endpoints section
- **Base URL**: `http://localhost:8000/api/v1`

### Implementation Details

**types/auth.ts** - Created with:
- User interface (id, email, full_name, role, timestamps)
- LoginRequest, LoginResponse
- RegisterRequest, RegisterResponse
- ForgotPasswordRequest, ForgotPasswordResponse
- ResetPasswordRequest, ResetPasswordResponse
- RefreshTokenRequest, RefreshTokenResponse

**types/api.ts** - Created with:
- ApiError interface (for error handling)
- PaginatedResponse<T> generic type (for future pagination)

### Dependencies
- **Blocked By**: None
- **Blocks**: `phase1-0002-auth-validations`, `phase1-0003-auth-hooks`, `phase1-0004-auth-context`

---

## Implementation Checklist

**Setup**:
- [x] Create `types/auth.ts` file
- [x] Create `types/api.ts` file

**Implementation**:
- [x] Define User interface
- [x] Define LoginRequest, LoginResponse
- [x] Define RegisterRequest, RegisterResponse
- [x] Define ForgotPasswordRequest, ResetPasswordRequest
- [x] Define RefreshTokenRequest, RefreshTokenResponse
- [x] Define ApiError interface
- [x] Define PaginatedResponse generic type
- [x] Export all types

**Validation**:
- [x] TypeScript compiles without errors
- [x] All exports work correctly
- [x] Types match API contract documentation

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Ticket status updated to "Done"
