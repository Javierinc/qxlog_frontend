# Ticket: Install Core Dependencies

**ID**: `phase0-0002-install-dependencies`
**Phase**: Phase 0 - Setup & Foundation
**Status**: Done
**Priority**: High
**Estimated Time**: 1 hour

---

## Description

Install all core npm dependencies required for the project: TanStack Query, Axios, React Hook Form, Zod, date-fns, and utility libraries.

**Component/Page**: Package installation

---

## Acceptance Criteria

- [x] **AC-1**: TanStack Query v5 installed
- [x] **AC-2**: Axios installed and configured
- [x] **AC-3**: React Hook Form + @hookform/resolvers installed
- [x] **AC-4**: Zod installed for validation
- [x] **AC-5**: Utility libraries installed (date-fns, clsx, tailwind-merge, sonner, lucide-react)
- [x] **AC-6**: All dependencies in package.json, project compiles

---

## Technical Notes

### Commands
```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install axios
npm install react-hook-form @hookform/resolvers zod
npm install date-fns clsx tailwind-merge
npm install sonner lucide-react
```

### Dependencies
- **Blocked By**: `phase0-0002-setup-nextjs`
- **Blocks**: `phase0-0004-shadcn-setup`, `phase0-0005-tanstack-query-provider`, `phase0-0006-axios-client`

---

## Implementation Checklist

**Setup**:
- [x] Install TanStack Query and DevTools
- [x] Install Axios
- [x] Install React Hook Form ecosystem
- [x] Install utility libraries
- [x] Run `npm install` to verify lock file

**Validation**:
- [x] `npm run build` succeeds
- [x] No dependency conflicts
- [x] package.json has all dependencies listed

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] Project builds without errors
- [x] Ticket status updated to "Done"
