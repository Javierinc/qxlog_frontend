"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

/**
 * Root landing page
 * - Redirects authenticated users to /dashboard
 * - Redirects unauthenticated users to /login
 *
 * NOTE: This is a temporary solution for Phase 2.
 * In Phase 7, this may be replaced with a proper landing page.
 */
export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading while checking auth status
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-lg text-gray-600">Cargando...</p>
    </div>
  );
}
