# Ticket: Create Login Page

**ID**: `phase1-0005-login-page`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create login page with email/password form. Users can authenticate and access the dashboard. Includes error handling, loading states, and links to register and forgot password.

**Page**: `app/(auth)/login/page.tsx`

**User Story**: Como usuario registrado, quiero iniciar sesión con mi email y contraseña para acceder a mi bitácora quirúrgica.

---

## Acceptance Criteria

- [x] **AC-1**: Login form with email and password fields
- [x] **AC-2**: Form validation using React Hook Form + Zod
- [x] **AC-3**: Submit calls `useLogin` hook and handles response
- [x] **AC-4**: Redirect to `/` (dashboard) on successful login
- [x] **AC-5**: Display error message on failed login
- [x] **AC-6**: Loading state disables submit button during request
- [x] **AC-7**: Links to register page and forgot password page
- [x] **AC-8**: Responsive design (mobile, tablet, desktop)
- [x] **AC-9**: TypeScript compiles without errors

---

## Technical Notes

### API Integration
- **Endpoint**: `POST /auth/login`
- **Hook**: `useLogin` from `lib/mutations/auth.ts`

### UI Components (shadcn/ui)
- `components/ui/input.tsx` - Email and password inputs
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
│  │  Iniciar Sesión                   │  │
│  │  Accede a tu bitácora quirúrgica  │  │
│  │                                   │  │
│  │  Email:                           │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  Contraseña:                      │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  [¿Olvidaste tu contraseña?]      │  │
│  │                                   │  │
│  │  [   Iniciar Sesión   ]           │  │
│  │                                   │  │
│  │  ¿No tienes cuenta? Regístrate    │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### Route Group

Create `(auth)` route group for public pages (no layout):
- `app/(auth)/login/page.tsx`
- No sidebar/header (just centered form)

### Dependencies
- **Blocked By**: `phase1-0002-auth-validations`, `phase1-0003-auth-hooks`, `phase1-0004-auth-context`
- **Blocks**: None (independent page)

---

## Implementation Checklist

**Setup**:
- [x] Create `app/(auth)` directory
- [x] Create `app/(auth)/login` directory
- [x] Create `app/(auth)/login/page.tsx` file

**Implementation**:
- [x] Import shadcn/ui components (Input, Label, Button, Card)
- [x] Import useLogin hook and loginSchema
- [x] Setup React Hook Form with Zod resolver
- [x] Create form JSX:
  - Email input field
  - Password input field
  - Submit button (with loading state)
  - Error message display
  - Links to /register and /forgot-password
- [x] Handle form submission:
  - Call useLogin mutation
  - Show loading indicator
  - On success: redirect to / (dashboard)
  - On error: display error message
- [x] Style with Tailwind (centered, responsive)

**Validation**:
- [x] Form validation works (email format, required fields)
- [x] Submit button disabled during loading
- [x] Error messages display correctly
- [x] Redirect to dashboard works
- [x] Links to register/forgot-password work
- [x] Responsive on mobile/tablet/desktop
- [x] TypeScript compiles without errors

---

## Notes

- (auth) route group has no layout (just page content)
- Centered design, max-width ~400px
- Use toast notifications (sonner) for success messages
- Password input type="password" (hidden by default)

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Manual test: login with valid credentials works
- [x] Ticket status updated to "Done"
