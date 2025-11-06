# Ticket: Create Procedure List Page

**ID**: `phase3-0008-procedure-list`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 4 hours

---

## Description

Crear la página de lista de procedimientos con paginación, filtros avanzados (categoría, ASA, régimen, fecha), y búsqueda por nombre de paciente. Tabla responsive con estados de carga y vacío.

**Component/Page**: `app/(dashboard)/procedures/page.tsx`

**User Story**: Como cirujano, quiero ver todos mis procedimientos con filtros para encontrar casos específicos rápidamente.

---

## Acceptance Criteria

- [x] **AC-1**: Tabla con columnas: Paciente, Procedimiento(s), Fecha, ASA, Categoría, Complicaciones badge
- [x] **AC-2**: Paginación (20 items por página)
- [x] **AC-3**: Filtros: category, ASA, health_regime, requires_icu, surgeon_role
- [x] **AC-4**: Date range filter (start_date, end_date)
- [x] **AC-5**: Búsqueda por nombre de paciente (debounced)
- [x] **AC-6**: Click en fila → navega a detalle
- [x] **AC-7**: Botón "Registrar Procedimiento" → `/procedures/new`
- [x] **AC-8**: Loading, error, y empty states

---

## Technical Notes

### Page Structure
```typescript
// app/(dashboard)/procedures/page.tsx
"use client";

import { useState } from "react";
import { useProcedures } from "@/lib/queries/procedures";
import { useDebounce } from "@/hooks/useDebounce";
import { DataTable } from "@/components/shared/DataTable";

export default function ProceduresPage() {
  const [filters, setFilters] = useState({
    page: 1,
    page_size: 20,
    search: "",
    procedure_category: "",
    asa_classification: "",
    health_regime: "",
    requires_icu: undefined,
    surgeon_role: "",
    start_date: "",
    end_date: "",
  });

  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, isLoading, error } = useProcedures({
    ...filters,
    search: debouncedSearch,
  });

  // ... filtros UI, tabla, paginación
}
```

### Table Columns
```typescript
const columns = [
  { header: "Paciente", accessorKey: "patient_name" },
  { header: "Procedimiento(s)", accessorKey: "procedure_names" }, // Join array
  { header: "Fecha", accessorKey: "surgery_date" }, // Format datetime
  { header: "ASA", accessorKey: "asa_classification" },
  { header: "Categoría", accessorKey: "procedure_category" }, // Badge
  { header: "Complicaciones", accessorKey: "has_complications" }, // Badge yes/no
];
```

### Dependencies
- **Blocked By**:
  - phase3-0003 (Procedure Hooks)
- **Blocks**: None

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/procedures/page.tsx`
- [x] Importar `useProcedures` hook
- [x] Importar componentes shadcn/ui: Table, Select, Input, Button

**Implementation - Filters**:
- [x] Implementar input de búsqueda con debounce
- [x] Implementar selects para category, ASA, health_regime, surgeon_role
- [x] Implementar checkbox para requires_icu
- [x] Implementar date inputs para start_date y end_date
- [x] Conectar filtros con query hook

**Implementation - Table**:
- [x] Crear tabla con columnas definidas
- [x] Formatear surgery_date (mostrar fecha y hora)
- [x] Mostrar procedure_names como lista o join
- [x] Badge para procedure_category
- [x] Badge para has_complications (verde/rojo)
- [x] Click row → navigate to `/procedures/{id}`

**Implementation - Pagination**:
- [x] Botones Previous/Next
- [x] Mostrar "Página X de Y"
- [x] Deshabilitar botones cuando no hay más páginas

**Implementation - States**:
- [x] Loading skeleton mientras carga
- [x] Error state con mensaje
- [x] Empty state cuando no hay procedimientos

**Validation**:
- [x] Test: filtros actualizan tabla correctamente
- [x] Test: paginación funciona
- [x] Test: búsqueda por paciente funciona
- [x] Test: click en fila navega a detalle
- [x] Test responsive en mobile

---

## Notes

- **Procedure names array**: Mostrar como lista separada por comas o usar chips/badges
- **Date formatting**: Usar `date-fns` para formatear fechas en español
- **Badges**: Categoría usa colores (urgencias=rojo, electiva=verde, especialista_llamado=azul)
- **Responsive**: En mobile, considerar card layout en lugar de tabla
- **Performance**: Con paginación, máximo 20 items renderizados a la vez

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Filtros y paginación funcionales
- [x] Responsive en mobile
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
