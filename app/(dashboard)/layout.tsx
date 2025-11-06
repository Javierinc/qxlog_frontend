"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <Sidebar user={user} onLogout={handleLogout} />

      {/* Mobile Navigation */}
      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav user={user} onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 container mx-auto py-6 px-4 md:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
