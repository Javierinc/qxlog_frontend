# Ticket: Crear Patient List Page

**ID**: `phase2-0004-patient-list`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Crear página de listado de pacientes con búsqueda por RUT/nombre, paginación, y navegación a detalle. Incluye loading, error y empty states.

**Component/Page**: `app/(dashboard)/patients/page.tsx`

**User Story**: Como usuario, quiero ver una lista de todos mis pacientes con búsqueda para encontrar rápidamente un paciente específico.

---

## Acceptance Criteria

- [x] **AC-1**: Lista de pacientes muestra RUT, nombre, edad, género
- [x] **AC-2**: Búsqueda por RUT o nombre con debounce de 300ms funciona correctamente
- [x] **AC-3**: Paginación con 20 items por página implementada
- [x] **AC-4**: Click en fila de paciente navega a página de detalle
- [x] **AC-5**: Botón "Nuevo Paciente" navega a formulario de creación
- [x] **AC-6**: Loading state muestra skeleton o spinner
- [x] **AC-7**: Error state muestra mensaje descriptivo
- [x] **AC-8**: Empty state muestra mensaje cuando no hay pacientes
- [x] **AC-9**: Responsive design funciona en mobile/tablet/desktop

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients?search={query}&page={page}&limit=20`

### Components
```typescript
// app/(dashboard)/patients/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePatients } from "@/lib/queries/patients";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function PatientsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, error } = usePatients({
    search: debouncedSearch,
    page,
    limit: 20,
  });

  // ... implementation
}
```

### UI Elements Needed
- `Button` - Para "Nuevo Paciente"
- `Input` - Para búsqueda
- `Table` - Para lista de pacientes
- `Pagination` - Para navegación entre páginas
- Skeleton o Spinner para loading state

### Dependencies
- **Blocked By**: `phase2-0003-patient-hooks`
- **Blocks**: None (independiente de otros tickets)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/patients/page.tsx`
- [x] Importar componentes de shadcn/ui necesarios
- [x] Importar `usePatients` hook
- [x] Crear hook `useDebounce` si no existe

**Implementation**:
- [x] Implementar estado de búsqueda con debounce
- [x] Implementar estado de paginación
- [x] Implementar tabla con columnas: RUT, Nombre, Edad, Género, Acciones
- [x] Implementar click en fila para navegar a detalle
- [x] Implementar botón "Nuevo Paciente"
- [x] Implementar componente de paginación
- [x] Implementar loading state (skeleton loader)
- [x] Implementar error state (mensaje + retry)
- [x] Implementar empty state (sin pacientes o sin resultados)

**Validation**:
- [x] Test manual: Búsqueda funciona correctamente
- [x] Test manual: Debounce funciona (no hace request por cada tecla)
- [x] Test manual: Paginación navega correctamente
- [x] Test manual: Click en fila navega a detalle
- [x] Test manual: Botón "Nuevo Paciente" funciona
- [x] Test manual: Loading state aparece al cargar
- [x] Test responsive design en mobile/tablet/desktop
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Debounce Hook
Si no existe, crear `hooks/useDebounce.ts`:
```typescript
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

### Empty State Messages
- Sin pacientes: "No hay pacientes registrados. Crea tu primer paciente."
- Sin resultados de búsqueda: "No se encontraron pacientes para '{search}'"

### Table Columns
1. RUT (formateado: XX.XXX.XXX-X)
2. Nombre Completo
3. Edad (calculada por backend)
4. Género (M/F/Otro)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Búsqueda y paginación funcionan correctamente
- [x] Todos los estados (loading/error/empty) funcionan
- [x] Responsive design funciona correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
