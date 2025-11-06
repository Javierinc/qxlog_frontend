# Ticket: Create Zod Validation Schemas (Auth)

**ID**: `phase1-0002-auth-validations`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 1h

---

## Description

Create Zod validation schemas for all authentication forms (login, register, forgot password, reset password). These schemas ensure type-safe form validation.

**File**: `lib/validations/auth.ts`

---

## Acceptance Criteria

- [x] **AC-1**: `loginSchema` validates email and password
- [x] **AC-2**: `registerSchema` validates email, password, full_name, and role
- [x] **AC-3**: `forgotPasswordSchema` validates email format
- [x] **AC-4**: `resetPasswordSchema` validates token and new_password
- [x] **AC-5**: Password minimum 8 characters enforced
- [x] **AC-6**: Email format validation (RFC 5322)
- [x] **AC-7**: TypeScript compiles without errors

---

## Technical Notes

### Validation Rules (from PRD)

**Email** (Auth):
- Format: Valid email (RFC 5322)
- Required field
- Max 255 characters

**Password**:
- Minimum 8 characters
- Must contain at least 1 letter and 1 number (recommended, not strictly enforced by backend)

**Full Name** (Register):
- Minimum 2 characters
- Maximum 100 characters
- Required field

**Role** (Register):
- Allowed values: "surgeon", "student", "resident"
- Required field

### Implementation Details

Created `lib/validations/auth.ts` with:

1. **loginSchema**:
   - Email validation (required, valid format)
   - Password validation (min 8 chars)

2. **registerSchema**:
   - Email validation (required, valid format, max 255)
   - Password validation (min 8 chars, letter + number pattern)
   - Full name validation (min 2, max 100 chars)
   - Role enum ("surgeon", "student", "resident")

3. **forgotPasswordSchema**:
   - Email validation (required, valid format)

4. **resetPasswordSchema**:
   - Token validation (required string)
   - New password validation (min 8 chars, letter + number pattern)
   - Confirm password validation (must match new_password)
   - Custom refine for password match

5. **Type exports**:
   - LoginFormData
   - RegisterFormData
   - ForgotPasswordFormData
   - ResetPasswordFormData

### Dependencies
- **Blocked By**: `phase1-0001-auth-types`
- **Blocks**: `phase1-0003-auth-hooks`, `phase1-0005-login-page`, `phase1-0006-register-page`, `phase1-0007-forgot-password`, `phase1-0008-reset-password`

---

## Implementation Checklist

**Setup**:
- [x] Create `lib/validations/auth.ts` file
- [x] Import Zod library

**Implementation**:
- [x] Create `loginSchema`:
  - email: valid email, required
  - password: min 8 chars, required
- [x] Create `registerSchema`:
  - email: valid email, max 255, required
  - password: min 8 chars, pattern (letter + number), required
  - full_name: min 2, max 100, required
  - role: enum ("surgeon", "student", "resident"), required
- [x] Create `forgotPasswordSchema`:
  - email: valid email, required
- [x] Create `resetPasswordSchema`:
  - token: string, required
  - new_password: min 8 chars, pattern (letter + number), required
  - confirm_password: must match new_password
- [x] Export all schemas

**Validation**:
- [x] TypeScript compiles without errors
- [x] All schemas export correctly
- [x] Validation rules match PRD specs

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Ticket status updated to "Done"
