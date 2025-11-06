# Ticket: Create Reset Password Page

**ID**: `phase1-0008-reset-password`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: Medium
**Estimated Time**: 1.5h

---

## Description

Create reset password page where users can set a new password using the token from the email. Validates token, accepts new password, and redirects to login after success.

**Page**: `app/(auth)/reset-password/page.tsx`

**User Story**: Como usuario que recibió un email de recuperación, quiero ingresar una nueva contraseña usando el token para recuperar acceso a mi cuenta.

---

## Acceptance Criteria

- [x] **AC-1**: Form with new password and confirm password fields
- [x] **AC-2**: Form validation using React Hook Form + Zod (resetPasswordSchema)
- [x] **AC-3**: Token extracted from URL query params (?token=xyz)
- [x] **AC-4**: Passwords must match validation
- [x] **AC-5**: Submit calls `useResetPassword` hook with token and new password
- [x] **AC-6**: Success message displayed, then redirect to /login after 2 seconds
- [x] **AC-7**: Error message if token is invalid or expired
- [x] **AC-8**: Loading state disables submit button during request
- [x] **AC-9**: Link back to login page
- [x] **AC-10**: TypeScript compiles without errors

---

## Technical Notes

### API Integration
- **Endpoint**: `POST /auth/reset-password`
- **Hook**: `useResetPassword` from `lib/mutations/auth.ts`

### URL Structure
```
/reset-password?token=abc123xyz456
```

Extract token using Next.js `useSearchParams`:
```typescript
import { useSearchParams } from "next/navigation";

const searchParams = useSearchParams();
const token = searchParams.get("token");
```

### UI Components (shadcn/ui)
- `components/ui/input.tsx` - Password inputs
- `components/ui/label.tsx` - Field labels
- `components/ui/button.tsx` - Submit button
- `components/ui/card.tsx` - Form container

### Layout Structure

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  QX Log Logo                      │  │
│  │                                   │  │
│  │  Resetear Contraseña              │  │
│  │  Ingresa tu nueva contraseña      │  │
│  │                                   │  │
│  │  Nueva Contraseña:                │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  Confirmar Contraseña:            │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  [   Cambiar Contraseña   ]       │  │
│  │                                   │  │
│  │  ← Volver a Iniciar Sesión        │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### Password Validation

From PRD:
- Minimum 8 characters
- Must contain at least 1 letter and 1 number (recommended)
- Passwords must match (confirm_password === new_password)

### Dependencies
- **Blocked By**: `phase1-0002-auth-validations`, `phase1-0003-auth-hooks`
- **Blocks**: None (independent page)

---

## Implementation Checklist

**Setup**:
- [x] Create `app/(auth)/reset-password` directory
- [x] Create `app/(auth)/reset-password/page.tsx` file
- [x] Mark page as client component ("use client")

**Implementation**:
- [x] Import shadcn/ui components
- [x] Import useResetPassword hook and resetPasswordSchema
- [x] Import useSearchParams from next/navigation
- [x] Extract token from URL params
- [x] Handle missing token case (show error)
- [x] Setup React Hook Form with Zod resolver
- [x] Create form JSX:
  - New password input (type="password")
  - Confirm password input (type="password")
  - Submit button (with loading state)
  - Success message (conditional)
  - Error message display
  - Link to /login
- [x] Handle form submission:
  - Call useResetPassword mutation with token and new_password
  - Show loading indicator
  - On success:
    - Display success message
    - Redirect to /login after 2 seconds
  - On error: display error (e.g., "Token inválido o expirado")
- [x] Style with Tailwind (centered, responsive)

**Validation**:
- [x] Token extraction works
- [x] Password validation works (min 8, pattern)
- [x] Confirm password match validation works
- [x] Submit button disabled during loading
- [x] Success message and redirect works
- [x] Error message for invalid/expired token
- [x] Link to login works
- [x] Responsive on mobile/tablet/desktop
- [x] TypeScript compiles without errors

---

## Notes

- Token is typically valid for 24 hours (backend configuration)
- After successful reset, user must login again (no auto-login)
- Use toast notification for success message
- Redirect using Next.js router.push("/login")

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Manual test: reset password with valid token works
- [x] Ticket status updated to "Done"
