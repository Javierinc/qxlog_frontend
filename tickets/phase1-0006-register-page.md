# Ticket: Create Register Page

**ID**: `phase1-0006-register-page`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create registration page for new users. Collects email, password, full name, and role (surgeon, student, resident). Auto-login after successful registration.

**Page**: `app/(auth)/register/page.tsx`

**User Story**: Como nuevo usuario, quiero crear una cuenta con mi email, nombre y rol para comenzar a usar QX Log.

---

## Acceptance Criteria

- [x] **AC-1**: Register form with email, password, full_name, and role fields
- [x] **AC-2**: Form validation using React Hook Form + Zod (registerSchema)
- [x] **AC-3**: Role dropdown with options: surgeon, student, resident
- [x] **AC-4**: Submit calls `useRegister` hook and handles response
- [x] **AC-5**: Auto-login after successful registration (tokens stored)
- [x] **AC-6**: Redirect to `/` (dashboard) after registration
- [x] **AC-7**: Display error message on failed registration (e.g., email already exists)
- [x] **AC-8**: Loading state disables submit button during request
- [x] **AC-9**: Link to login page ("¿Ya tienes cuenta? Inicia sesión")
- [x] **AC-10**: Responsive design (mobile, tablet, desktop)
- [x] **AC-11**: TypeScript compiles without errors

---

## Technical Notes

### API Integration
- **Endpoint**: `POST /auth/register`
- **Hook**: `useRegister` from `lib/mutations/auth.ts`

### UI Components (shadcn/ui)
- `components/ui/input.tsx` - Text inputs
- `components/ui/label.tsx` - Field labels
- `components/ui/select.tsx` - Role dropdown
- `components/ui/button.tsx` - Submit button
- `components/ui/card.tsx` - Form container

### Form Fields

| Field | Type | Validation | Required |
|-------|------|------------|----------|
| email | email input | Valid email, max 255 | Yes |
| password | password input | Min 8 chars, letter + number | Yes |
| full_name | text input | Min 2, max 100 | Yes |
| role | select dropdown | surgeon, student, resident | Yes |

### Layout Structure

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  QX Log Logo                      │  │
│  │                                   │  │
│  │  Crear Cuenta                     │  │
│  │  Comienza tu bitácora quirúrgica  │  │
│  │                                   │  │
│  │  Nombre Completo:                 │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  Email:                           │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  Contraseña:                      │  │
│  │  [________________]               │  │
│  │                                   │  │
│  │  Rol:                             │  │
│  │  [Selecciona tu rol  ▾]           │  │
│  │                                   │  │
│  │  [   Crear Cuenta   ]             │  │
│  │                                   │  │
│  │  ¿Ya tienes cuenta? Inicia sesión │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### Role Options (Spanish)

```typescript
const roleOptions = [
  { value: "surgeon", label: "Cirujano Staff" },
  { value: "student", label: "Estudiante de Medicina" },
  { value: "resident", label: "Residente de Cirugía" },
];
```

### Dependencies
- **Blocked By**: `phase1-0002-auth-validations`, `phase1-0003-auth-hooks`, `phase1-0004-auth-context`
- **Blocks**: None (independent page)

---

## Implementation Checklist

**Setup**:
- [x] Create `app/(auth)/register` directory
- [x] Create `app/(auth)/register/page.tsx` file

**Implementation**:
- [x] Import shadcn/ui components
- [x] Import useRegister hook and registerSchema
- [x] Import useAuth hook (for auto-login)
- [x] Setup React Hook Form with Zod resolver
- [x] Create form JSX:
  - Full name input
  - Email input
  - Password input
  - Role select dropdown (with Spanish labels)
  - Submit button (with loading state)
  - Error message display
  - Link to /login
- [x] Handle form submission:
  - Call useRegister mutation
  - Show loading indicator
  - On success:
    - Call useAuth().login() with response data
    - Redirect to / (dashboard)
  - On error: display error message
- [x] Style with Tailwind (centered, responsive)

**Validation**:
- [x] Form validation works (all fields, password strength)
- [x] Role dropdown shows Spanish labels
- [x] Submit button disabled during loading
- [x] Error messages display correctly (e.g., "Email already exists")
- [x] Auto-login and redirect works
- [x] Link to login works
- [x] Responsive on mobile/tablet/desktop
- [x] TypeScript compiles without errors

---

## Notes

- Auto-login: After successful registration, tokens are already stored by `useRegister` hook, just need to update AuthContext user state
- Password field should have type="password"
- Use toast notification for success message
- Role labels in Spanish for better UX

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Manual test: register new user and auto-login works
- [x] Ticket status updated to "Done"
