"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Activity, Users, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Cerrar menú con tecla Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 z-50">
      {/* Menú desplegable */}
      <div
        className={cn(
          "absolute bottom-16 right-0 mb-2 flex flex-col gap-2 transition-all duration-200 origin-bottom-right",
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        )}
      >
        {/* Opción: Nuevo Procedimiento */}
        <Link
          href="/procedures/new"
          onClick={() => setIsOpen(false)}
          className={cn(
            "flex items-center gap-3 bg-white dark:bg-gray-800 rounded-full shadow-lg",
            "pl-4 pr-5 py-3 hover:shadow-xl transition-all duration-200",
            "border border-gray-200 dark:border-gray-700",
            "hover:bg-gray-50 dark:hover:bg-gray-750",
            "group whitespace-nowrap"
          )}
        >
          <div className="bg-blue-500 p-2 rounded-full">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
            Registrar Procedimiento
          </span>
        </Link>

        {/* Opción: Registrar Paciente */}
        <Link
          href="/patients/new"
          onClick={() => setIsOpen(false)}
          className={cn(
            "flex items-center gap-3 bg-white dark:bg-gray-800 rounded-full shadow-lg",
            "pl-4 pr-5 py-3 hover:shadow-xl transition-all duration-200",
            "border border-gray-200 dark:border-gray-700",
            "hover:bg-gray-50 dark:hover:bg-gray-750",
            "group whitespace-nowrap"
          )}
        >
          <div className="bg-blue-500 p-2 rounded-full">
            <Users className="h-4 w-4 text-white" />
          </div>
          <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
            Registrar Paciente
          </span>
        </Link>
      </div>

      {/* Botón principal */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center justify-center rounded-full shadow-lg",
          "transition-all duration-200 hover:shadow-xl",
          "bg-blue-500 hover:bg-blue-600 active:bg-blue-700",
          "text-white focus:outline-none focus:ring-4 focus:ring-blue-300",
          // Tamaños responsivos
          "w-14 h-14 sm:w-16 sm:h-16",
          // Rotación del ícono cuando está abierto
          isOpen && "rotate-45"
        )}
        aria-label="Acciones rápidas"
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="w-6 h-6 sm:w-7 sm:h-7" />
        ) : (
          <Plus className="w-6 h-6 sm:w-7 sm:h-7" />
        )}
      </button>
    </div>
  );
}
