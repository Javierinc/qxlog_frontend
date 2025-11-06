# Ticket: Create Protected Route Middleware

**ID**: `phase1-0009-middleware`
**Phase**: Phase 1 - Authentication
**Status**: Done
**Priority**: High
**Estimated Time**: 2h

---

## Description

Create Next.js middleware to protect dashboard routes. Checks for authentication token and redirects unauthenticated users to login. Allows public access to auth pages.

**File**: `middleware.ts` (root level)

---

## Acceptance Criteria

- [x] **AC-1**: Middleware checks for access token in request
- [x] **AC-2**: Unauthenticated users redirected to `/login` when accessing protected routes
- [x] **AC-3**: Authenticated users can access all dashboard routes
- [x] **AC-4**: Public routes (`/login`, `/register`, `/forgot-password`, `/reset-password`) accessible without authentication
- [x] **AC-5**: Authenticated users accessing `/login` or `/register` redirected to `/`
- [x] **AC-6**: Middleware runs on all routes except static files, API routes, and _next
- [x] **AC-7**: TypeScript compiles without errors

---

## Technical Notes

### Protected Routes (require authentication)
- `/` (dashboard)
- `/patients/*`
- `/procedures/*`
- `/catalog/*`
- `/settings/*`

### Public Routes (no authentication required)
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`

### Middleware Implementation Pattern

```typescript
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("qxlog_access_token")?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const publicRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];
  const isPublicRoute = publicRoutes.includes(pathname);

  // If user is authenticated and tries to access public routes, redirect to dashboard
  if (token && isPublicRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // If user is not authenticated and tries to access protected routes, redirect to login
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)",
  ],
};
```

### Token Storage

**Important**: Currently using localStorage for tokens, but middleware runs on server and cannot access localStorage. Two options:

1. **Option A (MVP)**: Check for token in cookies (migrate token storage to cookies)
2. **Option B (Current)**: Use localStorage in client, add middleware that checks a cookie set by client

**Recommended for MVP**: Keep localStorage but add a session cookie on login for middleware.

Update `lib/api.ts` to set a cookie when storing tokens:
```typescript
export const setAccessToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
    // Also set cookie for middleware
    document.cookie = `qxlog_access_token=${token}; path=/; max-age=3600; SameSite=Strict`;
  }
};
```

### Dependencies
- **Blocked By**: `phase1-0004-auth-context`
- **Blocks**: None (but needed for security)

---

## Implementation Checklist

**Setup**:
- [x] Create `middleware.ts` file in root directory
- [x] Update `lib/api.ts` to set cookies on token storage

**Implementation - lib/api.ts**:
- [x] Update `setAccessToken` to also set cookie
- [x] Update `clearTokens` to also clear cookie

**Implementation - middleware.ts**:
- [x] Import Next.js types
- [x] Define public routes array
- [x] Create middleware function:
  - Extract token from cookies
  - Check if route is public
  - If authenticated + public route → redirect to /
  - If not authenticated + protected route → redirect to /login
  - Otherwise → allow request
- [x] Export middleware config (matcher)

**Validation**:
- [x] Unauthenticated users redirected to /login when accessing /
- [x] Authenticated users can access dashboard
- [x] Authenticated users redirected from /login to /
- [x] Public routes accessible without login
- [x] TypeScript compiles without errors

---

## Notes

- Middleware runs on Edge runtime (limited Node.js APIs)
- Cannot use localStorage in middleware (server-side)
- Cookie approach is more secure and SSR-friendly
- Consider migrating fully to httpOnly cookies post-MVP for better security

---

## Definition of Done

- [x] All Acceptance Criteria met
- [x] All Implementation Checklist items completed
- [x] TypeScript compiles without errors
- [x] Manual test: protected routes require authentication
- [x] Ticket status updated to "Done"
