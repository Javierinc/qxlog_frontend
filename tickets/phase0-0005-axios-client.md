# Ticket: Setup Axios Client with Interceptors

**ID**: `phase0-0005-axios-client`
**Phase**: Phase 0 - Setup & Foundation
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create lib/api.ts with Axios instance, request/response interceptors for auth tokens and error handling.

**Component/Page**: Setup/Configuration

---

## Acceptance Criteria

- [x] **AC-1**: Main functionality implemented
- [x] **AC-2**: Configuration tested and working
- [x] **AC-3**: No TypeScript errors
- [x] **AC-4**: Project compiles successfully

---

## Technical Notes

### Dependencies
- **Blocked By**: `phase0-0002-install-dependencies`
- **Blocks**: All API calls

### Implementation Details
- Created `lib/api.ts` with Axios instance configured:
  - Base URL from environment variable (`NEXT_PUBLIC_API_URL`)
  - Default timeout: 10 seconds
  - Content-Type: application/json
- **Request Interceptor**:
  - Automatically adds Authorization header with Bearer token
  - Retrieves token from localStorage
- **Response Interceptor**:
  - Handles 401 errors (token expiration)
  - Automatic token refresh with queue for concurrent requests
  - Redirects to /login on refresh failure
  - Clears tokens on authentication errors
- **Token Management**:
  - `getAccessToken()`, `setAccessToken()`, `clearTokens()`
  - `getRefreshToken()`, `setRefreshToken()`
  - Server-side safe (checks for window)
- **Error Handling**:
  - `getErrorMessage()` helper to extract error messages
  - `ApiError` type definition
- Environment variable already configured in `.env.example`

---

## Implementation Checklist

**Setup**:
- [x] Implement main functionality
- [x] Configure necessary files
- [x] Test configuration

**Validation**:
- [x] Verify functionality works
- [x] No errors in console
- [x] TypeScript compiles

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Ticket status updated to "Done"
