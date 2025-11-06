"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: {
    full_name: string;
  };
  onLogout: () => void;
}

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-blue-600' },
  { href: '/patients', icon: Users, label: 'Pacientes', color: 'text-green-600' },
  { href: '/procedures', icon: ClipboardList, label: 'Procedimientos', color: 'text-orange-600' },
  { href: '/custom-procedures', icon: BookOpen, label: 'Mi Catálogo', color: 'text-purple-600' },
];

export function Sidebar({ user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load collapsed state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved !== null) {
      setIsCollapsed(saved === 'true');
    }
  }, []);

  // Save collapsed state to localStorage
  const toggleCollapsed = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebar-collapsed', String(newState));
  };

  // Get user initials
  const getInitials = (fullName: string) => {
    const names = fullName.trim().split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    const firstName = names[0];
    const lastName = names[names.length - 1];
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  };

  // Generate consistent pastel color
  const getAvatarColor = (fullName: string) => {
    const colors = [
      'bg-blue-200 text-blue-800',
      'bg-purple-200 text-purple-800',
      'bg-pink-200 text-pink-800',
      'bg-green-200 text-green-800',
      'bg-yellow-200 text-yellow-800',
      'bg-indigo-200 text-indigo-800',
      'bg-rose-200 text-rose-800',
      'bg-cyan-200 text-cyan-800',
    ];
    const index = fullName.length % colors.length;
    return colors[index];
  };

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r bg-background h-screen sticky top-0 transition-all duration-300",
        isCollapsed ? "w-20" : "w-72"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!isCollapsed && (
          <Link href="/dashboard">
            <h1 className="text-2xl font-bold tracking-tight">QXLOG</h1>
          </Link>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapsed}
          className={cn("ml-auto", isCollapsed && "mx-auto")}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isCollapsed && "justify-center px-2",
                  isActive && "bg-secondary"
                )}
              >
                <Icon className={cn("h-5 w-5", !isCollapsed && "mr-3", item.color)} />
                {!isCollapsed && <span>{item.label}</span>}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-4 space-y-3">
        {/* Avatar + User Info */}
        <Link href="/perfil">
          <div className={cn(
            "flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer transition-colors",
            isCollapsed && "justify-center"
          )}>
            <Avatar className={`h-10 w-10 ${getAvatarColor(user.full_name)}`}>
              <AvatarFallback className={getAvatarColor(user.full_name)}>
                {getInitials(user.full_name)}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate uppercase">{user.full_name}</p>
                <p className="text-xs text-muted-foreground">Ver perfil</p>
              </div>
            )}
          </div>
        </Link>

        {/* Logout Button */}
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50",
            isCollapsed && "justify-center px-2"
          )}
          onClick={onLogout}
        >
          <LogOut className={cn("h-5 w-5", !isCollapsed && "mr-3")} />
          {!isCollapsed && <span>Cerrar Sesión</span>}
        </Button>
      </div>
    </aside>
  );
}
