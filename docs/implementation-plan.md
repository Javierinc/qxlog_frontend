# QX Log Frontend MVP - Implementation Plan

**Version**: 1.0
**Last Updated**: 2025-10-28
**Status**: Ready for Implementation
**Based on**: PRD Specs v1.0

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Technical Architecture](#technical-architecture)
3. [Development Phases](#development-phases)
4. [Phase Breakdown](#phase-breakdown)
5. [Dependencies Graph](#dependencies-graph)
6. [Timeline Estimate](#timeline-estimate)
7. [Risk Mitigation](#risk-mitigation)

---

## Overview

### Project Scope

**Goal**: Build complete frontend MVP for QX Log surgical logbook system.

**Duration**: 3-4 weeks (120-160 hours)
**Approach**: Incremental development with tickets
**Backend**: Already complete (API v1.4.0)
**UI/UX Reference**: [`docs/UI-SPECIFICATION.md`](UI-SPECIFICATION.md) - Visual design based on prototype screenshots

### Key Deliverables

1. ✅ Responsive web application (mobile, tablet, desktop)
2. ✅ Complete CRUD for Patients and Procedures
3. ✅ Dashboard with statistics
4. ✅ Sharing system with email invitations
5. ✅ Authentication and authorization
6. ✅ Docker deployment ready

---

## Technical Architecture

### Stack Decision

**Framework**: Next.js 14+ with App Router
- ✅ Server Components by default (performance)
- ✅ TypeScript strict mode (type safety)
- ✅ Built-in routing and optimization

**UI Layer**: Tailwind CSS + shadcn/ui
- ✅ Utility-first styling (fast development)
- ✅ Accessible components (WCAG AA)
- ✅ Customizable with Tailwind

**State Management**: TanStack Query v5
- ✅ Server state (queries, mutations, cache)
- ✅ Automatic refetching and invalidation
- ✅ No need for Redux/Zustand for API data

**Forms**: React Hook Form + Zod
- ✅ Performant form handling (minimal re-renders)
- ✅ Type-safe validation with Zod schemas
- ✅ Easy integration with shadcn/ui

**HTTP Client**: Axios
- ✅ Interceptors for auth tokens
- ✅ Automatic token refresh
- ✅ Better error handling than fetch

### Project Structure

```
qxlogfrontendmvp/
├── app/
│   ├── (auth)/              # Public routes (no layout)
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (dashboard)/         # Protected routes (with sidebar)
│   │   ├── page.tsx         # Dashboard
│   │   ├── patients/
│   │   │   ├── page.tsx     # Patient list
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx # Patient detail
│   │   │   └── new/
│   │   │       └── page.tsx # Create patient
│   │   ├── procedures/
│   │   │   ├── page.tsx     # Procedure list
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx # Procedure detail
│   │   │   ├── new/
│   │   │   │   └── page.tsx # Create procedure
│   │   │   └── shared/
│   │   │       └── page.tsx # Shared with me
│   │   ├── catalog/
│   │   │   └── page.tsx     # Procedure catalog
│   │   └── settings/
│   │       └── page.tsx     # User settings
│   ├── layout.tsx           # Root layout (providers)
│   └── globals.css
│
├── components/
│   ├── ui/                  # shadcn/ui base components
│   ├── forms/               # Complex forms
│   │   ├── PatientForm.tsx
│   │   ├── ProcedureForm.tsx
│   │   ├── ShareProcedureForm.tsx
│   │   └── ResetPasswordForm.tsx
│   ├── dashboard/           # Dashboard-specific
│   │   ├── StatsCard.tsx
│   │   ├── ProcedureChart.tsx
│   │   └── RecentProcedures.tsx
│   ├── layouts/             # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── MobileNav.tsx
│   └── shared/              # Reusable components
│       ├── DataTable.tsx
│       ├── SearchBar.tsx
│       ├── LoadingSpinner.tsx
│       └── EmptyState.tsx
│
├── lib/
│   ├── api.ts               # Axios client + interceptors
│   ├── queries/             # TanStack Query hooks (GET)
│   │   ├── patients.ts
│   │   ├── procedures.ts
│   │   ├── shares.ts
│   │   ├── dashboard.ts
│   │   ├── catalog.ts
│   │   └── auth.ts
│   ├── mutations/           # TanStack Mutations (POST/PUT/DELETE)
│   │   ├── patients.ts
│   │   ├── procedures.ts
│   │   ├── shares.ts
│   │   ├── catalog.ts
│   │   └── auth.ts
│   ├── validations/         # Zod schemas
│   │   ├── patient.ts
│   │   ├── procedure.ts
│   │   ├── share.ts
│   │   ├── catalog.ts
│   │   └── auth.ts
│   └── utils.ts             # Helper functions (cn, formatters)
│
├── types/
│   ├── api.ts               # Core API types
│   ├── patient.ts           # Patient types
│   ├── procedure.ts         # Procedure types
│   ├── share.ts             # Share types
│   ├── dashboard.ts         # Dashboard types
│   ├── catalog.ts           # Catalog types
│   └── auth.ts              # Auth types
│
├── hooks/                   # Custom React hooks
│   ├── useAuth.ts
│   ├── useDebounce.ts
│   └── useMediaQuery.ts
│
├── context/                 # React Context
│   └── AuthContext.tsx
│
└── middleware.ts            # Next.js middleware (auth)
```

---

## Development Phases

### Phase 0: Setup & Foundation (Week 1, Days 1-2)
**Duration**: 1-2 days
**Goal**: Project initialized, tools configured, Docker running

**Deliverables**:
- Next.js project with TypeScript
- Tailwind + shadcn/ui configured
- TanStack Query setup
- Axios client with interceptors
- Docker configuration
- Environment variables
- Project structure complete

---

### Phase 1: Authentication (Week 1, Days 3-5)
**Duration**: 3 days
**Goal**: Users can register, login, reset password

**Deliverables**:
- Login page
- Register page
- Forgot password page
- Reset password page
- Auth context (useAuth hook)
- Protected routes (middleware)
- Token management (localStorage)
- Auto-refresh mechanism

---

### Phase 2: Core Features - Patients (Week 2, Days 6-8)
**Duration**: 3 days
**Goal**: Complete CRUD for patients with search

**Deliverables**:
- Patient list with search (RUT + nombre)
- Patient create form (RUT validation)
- Patient detail view
- Patient edit form
- Pagination (20 items/page)
- Loading/error/empty states

---

### Phase 3: Core Features - Procedures (Week 2-3, Days 9-13)
**Duration**: 5 days
**Goal**: Complete CRUD for procedures with patient integration

**Deliverables**:
- Procedure list with filters
- Procedure create form (multi-step)
- Patient search/selection in form
- Inline patient creation
- Procedure detail view
- Procedure edit form
- Date validation (no future, max 5 years past)
- Conditional validation (complications)

---

### Phase 4: Dashboard & Analytics (Week 3, Days 14-16)
**Duration**: 3 days
**Goal**: Statistics dashboard functional

**Deliverables**:
- Dashboard layout
- 3 stats cards (total, last 30d, avg duration)
- Urgency distribution chart
- ASA distribution chart
- Recent procedures table
- Period filter (30d, 90d, 1y, all)

---

### Phase 5: Procedure Catalog (Week 3, Days 17-18)
**Duration**: 2 days
**Goal**: Personal catalog for frequent procedures

**Deliverables**:
- Catalog list page
- Add to catalog form
- Edit catalog item
- Integration with procedure form (select from catalog)

---

### Phase 6: Sharing System (Week 4, Days 19-21)
**Duration**: 3 days
**Goal**: Share procedures via email with read-only access

**Deliverables**:
- Share procedure modal
- Share list (pending/accepted/revoked)
- Revoke share button
- "Shared with me" page
- Accept invitation flow (with/without account)

---

### Phase 7: Polish & Deployment (Week 4, Days 22-24)
**Duration**: 3 days
**Goal**: Production-ready application

**Deliverables**:
- Responsive design polish (mobile, tablet)
- Loading states everywhere
- Error handling with toasts
- Accessibility audit (keyboard nav, ARIA)
- Lighthouse optimization (>80 score)
- Docker deployment tested
- Documentation updated

**UI/UX Reference**: All visual design decisions should follow [`docs/UI-SPECIFICATION.md`](UI-SPECIFICATION.md)

---

## Phase Breakdown

### Phase 0: Setup & Foundation

⚠️ **ORDEN CORREGIDO**: Docker primero, luego Next.js dentro del contenedor.

#### Ticket 0-1: Docker Configuration ⚠️ **PRIMERO**
**Time**: 2h
- Create Dockerfile with Node.js 18+ Alpine
- Create docker-compose.yml (frontend, backend, db, redis)
- Configure .dockerignore (node_modules, .next, .git)
- Setup volume for hot reload (/app, exclude node_modules)
- Configure environment variables (.env.example)
- Setup Docker network for service communication

**Razón**: Todo el desarrollo se hace en Docker. Configurar el entorno primero.

#### Ticket 0-2: Initialize Next.js Project (Inside Docker)
**Time**: 2h
- **⚠️ Ejecutar DENTRO del contenedor Docker**
- Run `docker-compose exec frontend npx create-next-app@latest`
- Create Next.js 14 with TypeScript
- Configure Tailwind CSS
- Setup folder structure
- Configure tsconfig.json (strict mode)
- Setup .env.example

#### Ticket 0-3: Install Core Dependencies
**Time**: 1h
- Install TanStack Query v5
- Install Axios
- Install React Hook Form + Zod
- Install date-fns, clsx, sonner
- Install lucide-react (icons)

#### Ticket 0-4: Setup shadcn/ui
**Time**: 1h
- Initialize shadcn/ui
- Install base components (button, input, label, card, select, textarea, dialog, badge, table)
- Configure cn() utility

#### Ticket 0-5: Configure TanStack Query Provider
**Time**: 1h
- Create providers.tsx
- Setup QueryClientProvider
- Configure React Query DevTools
- Add provider to root layout

#### Ticket 0-6: Setup Axios Client
**Time**: 2h
- Create lib/api.ts
- Configure base URL
- Add request interceptor (auth token)
- Add response interceptor (token refresh + error handling)
- Test connection to backend

**Phase 0 Total**: ~9 hours

**Dependencies**:
```
0-1 (Docker) → 0-2 (Next.js) → 0-3 (Dependencies) → [0-4, 0-5, 0-6]
```

---

### Phase 1: Authentication

#### Ticket 1-1: Create Type Definitions (Auth)
**Time**: 1h
- types/auth.ts (User, LoginRequest, LoginResponse, RegisterRequest, etc.)
- types/api.ts (ApiError, PaginatedResponse)

#### Ticket 1-2: Create Zod Validation Schemas (Auth)
**Time**: 1h
- lib/validations/auth.ts
- loginSchema
- registerSchema
- forgotPasswordSchema
- resetPasswordSchema

#### Ticket 1-3: Create Auth Query/Mutation Hooks
**Time**: 2h
- lib/mutations/auth.ts
- useLogin
- useRegister
- useForgotPassword
- useResetPassword
- useRefreshToken

#### Ticket 1-4: Create Auth Context
**Time**: 2h
- context/AuthContext.tsx
- useAuth hook
- Token management (localStorage)
- User state management
- Auto-refresh on mount

#### Ticket 1-5: Create Login Page
**Time**: 2h
- app/(auth)/login/page.tsx
- Login form with React Hook Form
- Email + password fields
- Error handling
- Redirect to dashboard on success
- Link to register and forgot password

#### Ticket 1-6: Create Register Page
**Time**: 2h
- app/(auth)/register/page.tsx
- Register form
- Email, password, full_name, role fields
- Role dropdown (surgeon, student)
- Auto-login after registration
- Link to login

#### Ticket 1-7: Create Forgot Password Page
**Time**: 1.5h
- app/(auth)/forgot-password/page.tsx
- Email input
- Submit sends reset email
- Success message
- Link back to login

#### Ticket 1-8: Create Reset Password Page
**Time**: 1.5h
- app/(auth)/reset-password/page.tsx
- Get token from URL params
- New password input
- Confirm password validation
- Success redirect to login

#### Ticket 1-9: Create Protected Route Middleware
**Time**: 2h
- middleware.ts
- Check auth token
- Redirect to /login if not authenticated
- Protect (dashboard) routes
- Allow public routes (auth)

**Phase 1 Total**: ~15 hours

---

### Phase 2: Core Features - Patients

#### Ticket 2-1: Create Type Definitions (Patients)
**Time**: 1h
- types/patient.ts
- Patient, PatientListItem, PatientCreateInput, PatientUpdateInput

#### Ticket 2-2: Create Zod Validation Schemas (Patients)
**Time**: 1.5h
- lib/validations/patient.ts
- patientSchema
- RUT validation with módulo 11
- Date of birth validation
- Gender enum validation

#### Ticket 2-3: Create Patient Query/Mutation Hooks
**Time**: 2h
- lib/queries/patients.ts: usePatients, usePatient
- lib/mutations/patients.ts: useCreatePatient, useUpdatePatient, useDeletePatient

#### Ticket 2-4: Create Patient List Page
**Time**: 3h
- app/(dashboard)/patients/page.tsx
- List with pagination (20 items)
- Search bar (debounced, 300ms)
- Search by RUT and nombre
- Loading/error/empty states
- Click row → navigate to detail

#### Ticket 2-5: Create Patient Form Component
**Time**: 3h
- components/forms/PatientForm.tsx
- Reusable for create and edit
- Fields: RUT, full_name, date_of_birth, gender, height, weight
- RUT validation with módulo 11
- Real-time validation with Zod
- BMI auto-calculation (display only)

#### Ticket 2-6: Create Patient Create Page
**Time**: 1.5h
- app/(dashboard)/patients/new/page.tsx
- Use PatientForm component
- Submit → create patient
- Success toast → redirect to detail

#### Ticket 2-7: Create Patient Detail Page
**Time**: 3h
- app/(dashboard)/patients/[id]/page.tsx
- Display patient data (card)
- Procedure history table
- Edit button → navigate to edit page
- Delete button with confirmation dialog
- "New Procedure for this patient" button

#### Ticket 2-8: Create Patient Edit Page
**Time**: 1.5h
- app/(dashboard)/patients/[id]/edit/page.tsx
- Use PatientForm with patient data
- Submit → update patient
- Success toast → redirect to detail

**Phase 2 Total**: ~16.5 hours

---

### Phase 3: Core Features - Procedures

#### Ticket 3-1: Create Type Definitions (Procedures)
**Time**: 1.5h
- types/procedure.ts
- Procedure, ProcedureListItem, ProcedureCreateInput, ProcedureUpdateInput
- All enums (category, ASA, health_regime, main_role, surgeon_role)

#### Ticket 3-2: Create Zod Validation Schemas (Procedures)
**Time**: 2h
- lib/validations/procedure.ts
- procedureSchema
- Date validation (no future, max 5 years past)
- Conditional validation (complications → description required)
- Duration > 0

#### Ticket 3-3: Create Procedure Query/Mutation Hooks
**Time**: 2h
- lib/queries/procedures.ts: useProcedures, useProcedure
- lib/mutations/procedures.ts: useCreateProcedure, useUpdateProcedure, useDeleteProcedure

#### Ticket 3-4: Create Patient Search Component
**Time**: 2.5h
- components/shared/PatientSearchInput.tsx
- Debounced search (RUT + nombre)
- Dropdown with results
- Select patient → populate readonly fields
- "Create new patient" option

#### Ticket 3-5: Create Procedure Form Component (Part 1: Patient Selection)
**Time**: 3h
- components/forms/ProcedureForm.tsx
- Step 1: Patient search/selection
- If patient not found → show inline patient fields
- Patient fields: RUT, full_name, date_of_birth, gender

#### Ticket 3-6: Create Procedure Form Component (Part 2: Procedure Fields)
**Time**: 4h
- components/forms/ProcedureForm.tsx
- Step 2: Procedure data
- Fields: procedure_date, diagnosis, procedure_names (multi-input)
- Fields: asa_classification, category, surgeon_role, main_role
- Fields: duration_minutes, requires_icu, health_regime
- Fields: has_complications (checkbox)
- Conditional: complications_description (if has_complications=true)

#### Ticket 3-7: Create Procedure Create Page
**Time**: 2h
- app/(dashboard)/procedures/new/page.tsx
- Use ProcedureForm component
- Handle patient creation (if new)
- Handle procedure creation
- Success toast → redirect to detail

#### Ticket 3-8: Create Procedure List Page
**Time**: 4h
- app/(dashboard)/procedures/page.tsx
- List with pagination
- Filters: category, ASA, health_regime, requires_icu, surgeon_role
- Date range filter (start_date, end_date)
- Search by patient name
- Loading/error/empty states

#### Ticket 3-9: Create Procedure Detail Page
**Time**: 3h
- app/(dashboard)/procedures/[id]/page.tsx
- Display all procedure data (cards)
- Patient info (card)
- Team members (if any)
- Edit button → navigate to edit page
- Delete button with confirmation
- Share button → open modal (Phase 6)

#### Ticket 3-10: Create Procedure Edit Page
**Time**: 2h
- app/(dashboard)/procedures/[id]/edit/page.tsx
- Use ProcedureForm with procedure data
- Patient readonly (cannot change patient)
- Submit → update procedure
- Success toast → redirect to detail

**Phase 3 Total**: ~26 hours

---

### Phase 4: Dashboard & Analytics

#### Ticket 4-1: Create Type Definitions (Dashboard)
**Time**: 0.5h
- types/dashboard.ts
- DashboardStats, RecentProcedureSummary, UrgencyDistribution, ASADistribution

#### Ticket 4-2: Create Dashboard Query Hook
**Time**: 1h
- lib/queries/dashboard.ts
- useDashboardStats (with period param)

#### Ticket 4-3: Create Stats Card Component
**Time**: 1.5h
- components/dashboard/StatsCard.tsx
- Reusable card for metrics
- Title, value, change indicator (optional)
- Icon (optional)

#### Ticket 4-4: Create Chart Components
**Time**: 3h
- components/dashboard/UrgencyChart.tsx (bar or pie chart)
- components/dashboard/ASAChart.tsx (bar or pie chart)
- Use Recharts library
- Responsive design

#### Ticket 4-5: Create Recent Procedures Table
**Time**: 2h
- components/dashboard/RecentProceduresTable.tsx
- Table with last 10 procedures
- Columns: patient, procedure, date, complications badge
- Click row → navigate to detail

#### Ticket 4-6: Create Dashboard Page
**Time**: 3h
- app/(dashboard)/page.tsx
- 3 stats cards (total, last 30d, avg duration)
- 2 charts (urgency, ASA)
- Recent procedures table
- Period selector dropdown (30d, 90d, 1y, all)
- Loading state for all sections

**Phase 4 Total**: ~11 hours

---

### Phase 5: Procedure Catalog

#### Ticket 5-1: Create Type Definitions (Catalog)
**Time**: 0.5h
- types/catalog.ts
- CatalogProcedure, CatalogCreateInput

#### Ticket 5-2: Create Zod Validation Schemas (Catalog)
**Time**: 0.5h
- lib/validations/catalog.ts
- catalogProcedureSchema

#### Ticket 5-3: Create Catalog Query/Mutation Hooks
**Time**: 1h
- lib/queries/catalog.ts: useCatalogProcedures
- lib/mutations/catalog.ts: useCreateCatalogItem, useUpdateCatalogItem, useDeleteCatalogItem

#### Ticket 5-4: Create Catalog List Page
**Time**: 2.5h
- app/(dashboard)/catalog/page.tsx
- List of catalog items (cards or table)
- Add new button → open dialog
- Edit/delete actions on each item

#### Ticket 5-5: Create Add to Catalog Dialog
**Time**: 2h
- components/catalog/AddCatalogDialog.tsx
- Form: name, description, typical_duration_minutes
- Submit → add to catalog
- Success toast

#### Ticket 5-6: Integrate Catalog with Procedure Form
**Time**: 2h
- Update ProcedureForm.tsx
- Add "Select from catalog" dropdown
- On select → auto-fill procedure_names, duration_minutes
- User can still edit after selection

**Phase 5 Total**: ~8.5 hours

---

### Phase 6: Sharing System

#### Ticket 6-1: Create Type Definitions (Shares)
**Time**: 0.5h
- types/share.ts
- ProcedureShare, CreateShareRequest, SharedWithMeItem

#### Ticket 6-2: Create Zod Validation Schemas (Shares)
**Time**: 0.5h
- lib/validations/share.ts
- shareSchema (email validation)

#### Ticket 6-3: Create Share Query/Mutation Hooks
**Time**: 1.5h
- lib/queries/shares.ts: useProcedureShares, useSharedWithMe
- lib/mutations/shares.ts: useCreateShare, useRevokeShare, useAcceptShare

#### Ticket 6-4: Create Share Procedure Modal
**Time**: 3h
- components/procedures/ShareProcedureModal.tsx
- Email input with validation
- Optional team member selection
- Submit → send invitation
- List of existing shares (pending, accepted, revoked)
- Revoke button for each share

#### Ticket 6-5: Integrate Share Modal with Procedure Detail
**Time**: 1h
- Update app/(dashboard)/procedures/[id]/page.tsx
- Add "Share" button
- Open ShareProcedureModal
- Refresh shares list after actions

#### Ticket 6-6: Create Shared With Me Page
**Time**: 2.5h
- app/(dashboard)/procedures/shared/page.tsx
- List of procedures shared with current user
- Columns: patient, procedure, shared by, date, my role
- Click row → navigate to detail (readonly)

#### Ticket 6-7: Create Accept Invitation Flow
**Time**: 3h
- app/accept-invitation/page.tsx
- Get token from URL params
- If not logged in → redirect to register/login with return URL
- After login → validate token
- Mark share as accepted
- Redirect to procedure detail

#### Ticket 6-8: Add Readonly Mode to Procedure Detail
**Time**: 1.5h
- Update app/(dashboard)/procedures/[id]/page.tsx
- Detect if current user is owner or viewer
- Hide edit/delete buttons if viewer
- Show badge "Shared by [name]" if viewer

**Phase 6 Total**: ~13.5 hours

---

### Phase 7: Polish & Deployment

#### Ticket 7-1: Dashboard Layout with Sidebar
**Time**: 3h
- components/layouts/Sidebar.tsx
- components/layouts/Header.tsx
- components/layouts/MobileNav.tsx
- app/(dashboard)/layout.tsx
- Responsive sidebar (collapsible on mobile)
- Navigation links
- User menu (logout)
- **Reference**: UI-SPECIFICATION.md sections "Layout Structure" and "Header/Sidebar Specifications"

#### Ticket 7-2: Loading States Everywhere
**Time**: 2h
- Review all pages
- Add <LoadingSpinner> components
- Add skeleton loaders for lists
- Add loading states in buttons (mutations)

#### Ticket 7-3: Error Handling with Toasts
**Time**: 2h
- Ensure all mutations have toast notifications
- Success toasts (green)
- Error toasts (red)
- Consistent messaging

#### Ticket 7-4: Empty States
**Time**: 1.5h
- Create EmptyState component
- Add to patient list (no patients)
- Add to procedure list (no procedures)
- Add to catalog (no items)
- Add to shared with me (no shared)

#### Ticket 7-5: Responsive Design Audit
**Time**: 3h
- Test all pages on mobile (375px, 414px)
- Test all pages on tablet (768px, 1024px)
- Test all pages on desktop (1280px+)
- Fix any layout issues
- Ensure forms work on mobile

#### Ticket 7-6: Accessibility Audit
**Time**: 2.5h
- Keyboard navigation test (tab, enter, esc)
- Add ARIA labels where missing
- Ensure focus states visible
- Test color contrast (WCAG AA)
- Add skip to content link

#### Ticket 7-7: Performance Optimization
**Time**: 2h
- Lighthouse audit (target >80)
- Optimize images (next/image)
- Add loading="lazy" to images
- Check bundle size
- Add dynamic imports for heavy components

#### Ticket 7-8: Docker Deployment Test
**Time**: 2h
- Test Docker build
- Test docker-compose up
- Verify environment variables work
- Test hot reload in Docker
- Document Docker commands in README

#### Ticket 7-9: Documentation Update
**Time**: 2h
- Update README.md with setup instructions
- Document environment variables
- Document Docker commands
- Add troubleshooting section
- Update WORKFLOW-GUIDE.md if needed

**Phase 7 Total**: ~20 hours

---

## Dependencies Graph

```
Phase 0 (Setup)
    ↓
    ├─→ Phase 1 (Auth)
    │       ↓
    │       ├─→ Phase 2 (Patients)
    │       │       ↓
    │       │       └─→ Phase 3 (Procedures)
    │       │               ↓
    │       │               ├─→ Phase 4 (Dashboard)
    │       │               ├─→ Phase 5 (Catalog)
    │       │               └─→ Phase 6 (Sharing)
    │       │                       ↓
    │       └─→ Phase 7 (Polish) ←─┘
```

**Critical Path**: Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 6
**Parallel Work**: Phase 4, 5 can start after Phase 3

---

## Timeline Estimate

### Conservative Estimate (Single Developer)

| Phase | Duration | Hours | Days @ 6h/day |
|-------|----------|-------|---------------|
| Phase 0: Setup | 9h | 9 | 1.5 |
| Phase 1: Auth | 15h | 15 | 2.5 |
| Phase 2: Patients | 16.5h | 16.5 | 2.75 |
| Phase 3: Procedures | 26h | 26 | 4.3 |
| Phase 4: Dashboard | 11h | 11 | 1.8 |
| Phase 5: Catalog | 8.5h | 8.5 | 1.4 |
| Phase 6: Sharing | 13.5h | 13.5 | 2.25 |
| Phase 7: Polish | 20h | 20 | 3.3 |
| **Total** | **120h** | **120** | **~20 days** |

**Calendar Time**: 4 weeks (20 working days @ 6 hours/day)

### Optimistic Estimate (Experienced Developer)

- **Total**: ~100 hours (~17 days @ 6h/day)
- **Calendar Time**: 3 weeks

### Pessimistic Estimate (Junior Developer or Blockers)

- **Total**: ~160 hours (~27 days @ 6h/day)
- **Calendar Time**: 5-6 weeks

---

## Risk Mitigation

### Technical Risks

#### Risk 1: Backend API Issues
**Probability**: Low
**Impact**: High
**Mitigation**:
- Backend already tested and complete
- Test API endpoints before implementing frontend feature
- Mock data for development if backend has issues

#### Risk 2: Validation Discrepancies
**Probability**: Medium (fechas no validadas en backend)
**Impact**: Medium
**Mitigation**:
- Implement strict frontend validation (dates, RUT)
- Document discrepancies for backend team
- Add extra validation layer in frontend

#### Risk 3: Performance Issues (Large Lists)
**Probability**: Low
**Impact**: Medium
**Mitigation**:
- Use pagination (already in backend)
- Implement virtualization if lists exceed 100 items
- Optimize with React.memo for expensive components

#### Risk 4: Responsive Design Complexity
**Probability**: Medium
**Impact**: Medium
**Mitigation**:
- Mobile-first approach
- Test on real devices early
- Use shadcn/ui components (already responsive)

### Schedule Risks

#### Risk 5: Scope Creep
**Probability**: Medium
**Impact**: High
**Mitigation**:
- Strict adherence to PRD
- "Out of Scope" section is non-negotiable
- All new features go to backlog post-MVP

#### Risk 6: Integration Delays
**Probability**: Low
**Impact**: Medium
**Mitigation**:
- Backend complete reduces risk
- Test API integration in Phase 0 (ticket 0-5)
- Parallel development not dependent on external teams

#### Risk 7: Unexpected Complexity in Sharing
**Probability**: Medium
**Impact**: Medium
**Mitigation**:
- Phase 6 is well-defined in backend
- Email invitation flow already implemented
- Break into small tickets (6-1 through 6-8)

---

## Success Metrics (Per Phase)

### Phase 0
- ✅ `npm run dev` works
- ✅ `npm run build` succeeds
- ✅ Docker container runs
- ✅ API connection tested

### Phase 1
- ✅ User can register
- ✅ User can login
- ✅ Protected routes redirect to login
- ✅ Token refresh works

### Phase 2
- ✅ User can create patient
- ✅ User can search patient by RUT
- ✅ RUT validation works (módulo 11)
- ✅ User can view patient detail

### Phase 3
- ✅ User can create procedure
- ✅ Procedure form validates dates (no future)
- ✅ Complications → description required
- ✅ Patient search/selection works
- ✅ Inline patient creation works

### Phase 4
- ✅ Dashboard shows 3 key metrics
- ✅ Charts render correctly
- ✅ Recent procedures table displays
- ✅ Period filter updates data

### Phase 5
- ✅ User can add procedure to catalog
- ✅ Catalog integrates with procedure form
- ✅ Selecting from catalog auto-fills data

### Phase 6
- ✅ User can share procedure by email
- ✅ Invitation email sent
- ✅ Recipient can accept and view procedure
- ✅ Owner can revoke share

### Phase 7
- ✅ All pages responsive (mobile, tablet, desktop)
- ✅ Lighthouse score > 80
- ✅ No TypeScript errors
- ✅ No ESLint critical warnings
- ✅ Docker deployment works

---

## Next Steps

**After Plan Approval**:
1. Create all tickets (Step 3) using this plan as reference
2. Begin implementation starting with Phase 0, Ticket 0-1
3. Work one ticket at a time using the work prompt
4. Update ticket status in real-time
5. Mark phase complete when all tickets in phase are done

**Ticket Creation Prompt**:
```
Follow the instructions and write each ticket for step 3.
Save them and stop when done.
```

---

## Appendix: Technology Choices Rationale

### Why Next.js 14 App Router?
- ✅ Server Components = better performance
- ✅ Built-in routing, no React Router needed
- ✅ Image optimization automatic
- ✅ Production-ready (used by Vercel, Netflix, Uber)

### Why TanStack Query?
- ✅ Industry standard for server state
- ✅ Automatic caching and revalidation
- ✅ No need for Redux for API data
- ✅ Better DevTools for debugging

### Why shadcn/ui over Material-UI?
- ✅ Lighter bundle size
- ✅ Customizable with Tailwind (no CSS-in-JS)
- ✅ Copy-paste components (no dependency lock-in)
- ✅ Already accessible (WCAG AA)

### Why React Hook Form + Zod?
- ✅ Minimal re-renders (performance)
- ✅ Type-safe validation
- ✅ Integrates perfectly with shadcn/ui
- ✅ Less boilerplate than Formik

### Why Axios over Fetch?
- ✅ Interceptors for token refresh
- ✅ Better error handling
- ✅ Request/response transformers
- ✅ Automatic JSON parsing

---

**End of Implementation Plan**

**Status**: Ready for Ticket Creation (Step 3)
