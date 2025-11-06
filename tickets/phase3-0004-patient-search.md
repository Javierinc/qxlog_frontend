# Ticket: Create Patient Search Component

**ID**: `phase3-0004-patient-search`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 2.5 hours

---

## Description

Crear componente de búsqueda de pacientes con debounce, dropdown de resultados, y opción de crear nuevo paciente. Se usará en el formulario de procedimientos para seleccionar el paciente.

**Component/Page**: `components/shared/PatientSearchInput.tsx`

**User Story**: Como usuario, quiero buscar y seleccionar un paciente existente al crear un procedimiento, o indicar que es un paciente nuevo.

---

## Acceptance Criteria

- [x] **AC-1**: Input con búsqueda debounced (300ms)
- [x] **AC-2**: Búsqueda por RUT o nombre del paciente
- [x] **AC-3**: Dropdown muestra resultados (max 10)
- [x] **AC-4**: Click en resultado selecciona paciente y llena datos
- [x] **AC-5**: Opción "Crear nuevo paciente" al final de resultados
- [x] **AC-6**: Loading state mientras busca
- [x] **AC-7**: Empty state si no hay resultados
- [x] **AC-8**: Responsive en mobile

---

## Technical Notes

### Component Structure
```typescript
// components/shared/PatientSearchInput.tsx
import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { usePatients } from "@/lib/queries/patients";
import { Patient } from "@/types/patient";

interface PatientSearchInputProps {
  onSelectPatient: (patient: Patient) => void;
  onCreateNew: () => void;
  disabled?: boolean;
}

export function PatientSearchInput({
  onSelectPatient,
  onCreateNew,
  disabled = false,
}: PatientSearchInputProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 300);

  const { data, isLoading } = usePatients({
    search: debouncedSearch,
    page_size: 10,
  });

  // ... implementation
}
```

### Dependencies
- **Blocked By**:
  - phase2-0003 (Patient Query Hooks) - para `usePatients`
- **Blocks**:
  - phase3-0005 (Procedure Form Part 1)
- **Requires**:
  - `hooks/useDebounce.ts` (si no existe, crear)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `components/shared/PatientSearchInput.tsx`
- [x] Verificar que existe `hooks/useDebounce.ts`, si no, crear
- [x] Importar `usePatients` de `lib/queries/patients.ts`
- [x] Importar componentes shadcn/ui: Input, Popover, Command

**Implementation**:
- [x] Implementar input controlado con estado local
- [x] Implementar debounce del searchTerm (300ms)
- [x] Implementar query con `usePatients({ search: debouncedSearch })`
- [x] Implementar dropdown con resultados (usar Popover + Command)
- [x] Implementar opción "Crear nuevo paciente"
- [x] Implementar callback `onSelectPatient` cuando se selecciona
- [x] Implementar callback `onCreateNew` cuando se crea nuevo
- [x] Agregar loading skeleton
- [x] Agregar empty state

**Validation**:
- [x] Verificar todos los Acceptance Criteria
- [x] Test: búsqueda por RUT funciona
- [x] Test: búsqueda por nombre funciona
- [x] Test: debounce evita requests excesivos
- [x] Test: seleccionar paciente llama callback correcto
- [x] Test responsive en mobile

---

## Notes

- **Debounce**: Evita hacer request en cada keystroke, espera 300ms después del último cambio
- **Max 10 resultados**: Suficiente para mostrar en dropdown sin scroll excesivo
- **Command component**: shadcn/ui Command es ideal para listas searchables con keyboard navigation
- **Keyboard navigation**: Permitir arrow keys para navegar resultados y Enter para seleccionar

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Componente reutilizable y tipado
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
