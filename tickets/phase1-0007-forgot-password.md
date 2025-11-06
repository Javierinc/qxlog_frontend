# Ticket: Create Forgot Password Page

**ID**: `phase1-0007-forgot-password`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: Medium
**Estimated Time**: 1.5h

---

## Description

Create forgot password page where users can request a password reset email. Simple form with email input. Backend sends reset email with token.

**Page**: `app/(auth)/forgot-password/page.tsx`

**User Story**: Como usuario que olvidó su contraseña, quiero solicitar un email de recuperación para poder resetear mi password.

---

## Acceptance Criteria

- [x] **AC-1**: Form with single email input field
- [x] **AC-2**: Form validation using React Hook Form + Zod (forgotPasswordSchema)
- [x] **AC-3**: Submit calls `useForgotPassword` hook
- [x] **AC-4**: Success message displayed after submission ("Revisa tu email...")
- [x] **AC-5**: Error message if email not found (optional, backend may not reveal this)
- [x] **AC-6**: Loading state disables submit button during request
- [x] **AC-7**: Link back to login page
- [x] **AC-8**: Responsive design (mobile, tablet, desktop)
- [x] **AC-9**: TypeScript compiles without errors

---

## Technical Notes

### API Integration
- **Endpoint**: `POST /auth/forgot-password`
- **Hook**: `useForgotPassword` from `lib/mutations/auth.ts`

### UI Components (shadcn/ui)
- `components/ui/input.tsx` - Email input
- `components/ui/label.tsx` - Field label
- `components/ui/button.tsx` - Submit button
- `components/ui/card.tsx` - Form container

### Layout Structure

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  QX Log Logo                      │  │
│  │                                   │  │
│  │  Recuperar Contraseña             │  │
│  │  Te enviaremos un email para      │  │
│  │  resetear tu contraseña           │  │
│  │                                   │  │
│  │  Email:                           │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  [   Enviar Email   ]             │  │
│  │                                   │  │
│  │  ← Volver a Iniciar Sesión        │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### Success Message

After successful submission:
```
✅ Email enviado
Si existe una cuenta con ese email, recibirás un enlace para resetear tu contraseña.
Revisa tu bandeja de entrada y spam.
```

### Dependencies
- **Blocked By**: `phase1-0002-auth-validations`, `phase1-0003-auth-hooks`
- **Blocks**: None (independent page)

---

## Implementation Checklist

**Setup**:
- [x] Create `app/(auth)/forgot-password` directory
- [x] Create `app/(auth)/forgot-password/page.tsx` file

**Implementation**:
- [x] Import shadcn/ui components
- [x] Import useForgotPassword hook and forgotPasswordSchema
- [x] Setup React Hook Form with Zod resolver
- [x] Create form JSX:
  - Email input field
  - Submit button (with loading state)
  - Success message (conditional)
  - Error message display (if applicable)
  - Link to /login
- [x] Handle form submission:
  - Call useForgotPassword mutation
  - Show loading indicator
  - On success: display success message
  - On error: display generic error (don't reveal if email exists)
- [x] Style with Tailwind (centered, responsive)

**Validation**:
- [x] Email validation works
- [x] Submit button disabled during loading
- [x] Success message displays correctly
- [x] Link to login works
- [x] Responsive on mobile/tablet/desktop
- [x] TypeScript compiles without errors

---

## Notes

- Backend may not reveal if email exists (security best practice)
- Always show success message, even if email not found
- User stays on page after submission (can re-submit if needed)
- Reset email contains token that expires in 24 hours

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Manual test: submit email and check success message
- [x] Ticket status updated to "Done"
