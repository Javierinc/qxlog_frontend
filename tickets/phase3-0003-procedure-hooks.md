# Ticket: Create Procedure Query/Mutation Hooks

**ID**: `phase3-0003-procedure-hooks`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Crear hooks de TanStack Query para obtener y manipular procedimientos: queries (GET) para listar y obtener detalles, mutations (POST/PUT/DELETE) para crear, actualizar y eliminar.

**Component/Page**: `lib/queries/procedures.ts` + `lib/mutations/procedures.ts`

**User Story**: Como desarrollador, necesito hooks reutilizables para interactuar con la API de procedimientos.

---

## Acceptance Criteria

- [x] **AC-1**: Hook `useProcedures()` con filtros opcionales (category, ASA, date_range, etc.)
- [x] **AC-2**: Hook `useProcedure(id)` para obtener detalle de un procedimiento
- [x] **AC-3**: Hook `useCreateProcedure()` con invalidación de cache automática
- [x] **AC-4**: Hook `useUpdateProcedure()` con invalidación de cache del procedimiento específico
- [x] **AC-5**: Hook `useDeleteProcedure()` con invalidación de cache de lista
- [x] **AC-6**: Manejo de errores con tipos `AxiosError`
- [x] **AC-7**: TypeScript tipado correctamente con tipos de `types/procedure.ts`

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/procedures` - Lista paginada con filtros
  - `GET /api/v1/procedures/{id}` - Detalle de procedimiento
  - `POST /api/v1/procedures` - Crear procedimiento
  - `PUT /api/v1/procedures/{id}` - Actualizar procedimiento
  - `DELETE /api/v1/procedures/{id}` - Eliminar procedimiento (soft delete)

### Query Hooks Structure
```typescript
// lib/queries/procedures.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Procedure,
  ProcedureListItem,
  ProcedureCategory,
  ASAClassification,
  HealthRegime,
  SurgeonRole
} from "@/types/procedure";

// Tipos para query params
interface ProceduresParams {
  page?: number;
  page_size?: number;
  patient_id?: string;
  start_date?: string;
  end_date?: string;
  procedure_category?: ProcedureCategory;
  asa_classification?: ASAClassification;
  has_complications?: boolean;
  health_regime?: HealthRegime;
  requires_icu?: boolean;
  surgeon_role?: SurgeonRole;
  order_by?: "surgery_date" | "created_at" | "duration_minutes";
  order?: "asc" | "desc";
}

interface ProceduresResponse {
  data: ProcedureListItem[];
  pagination: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

/**
 * Hook para obtener lista de procedimientos con filtros
 */
export const useProcedures = (params: ProceduresParams = {}) => {
  return useQuery({
    queryKey: ["procedures", params],
    queryFn: async () => {
      // Filtrar parámetros vacíos para evitar enviar strings vacíos
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, value]) =>
          value !== undefined && value !== "" && value !== null
        )
      );
      const response = await api.get<ProceduresResponse>("/procedures", {
        params: cleanParams,
      });
      return response.data;
    },
  });
};

/**
 * Hook para obtener detalle de un procedimiento
 */
export const useProcedure = (id: string) => {
  return useQuery({
    queryKey: ["procedures", id],
    queryFn: async () => {
      const response = await api.get<Procedure>(`/procedures/${id}`);
      return response.data;
    },
    enabled: !!id, // Solo ejecutar si hay ID
  });
};
```

### Mutation Hooks Structure
```typescript
// lib/mutations/procedures.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Procedure,
  ProcedureCreateInput,
  ProcedureUpdateInput,
} from "@/types/procedure";

/**
 * Hook para crear un nuevo procedimiento
 */
export const useCreateProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ProcedureCreateInput) => {
      const response = await api.post<Procedure>("/procedures", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidar todas las listas de procedimientos
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
    },
  });
};

/**
 * Hook para actualizar un procedimiento existente
 */
export const useUpdateProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProcedureUpdateInput }) => {
      const response = await api.put<Procedure>(`/procedures/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidar listas de procedimientos
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
      // Invalidar el procedimiento específico
      queryClient.invalidateQueries({ queryKey: ["procedures", data.id] });
    },
  });
};

/**
 * Hook para eliminar un procedimiento (soft delete)
 */
export const useDeleteProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/procedures/${id}`);
    },
    onSuccess: () => {
      // Invalidar todas las listas de procedimientos
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
    },
  });
};
```

### Dependencies
- **Blocked By**:
  - phase3-0001 (Procedure Types)
- **Blocks**:
  - phase3-0007 (Procedure Create Page)
  - phase3-0008 (Procedure List Page)
  - phase3-0009 (Procedure Detail Page)
  - phase3-0010 (Procedure Edit Page)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `lib/queries/procedures.ts`
- [x] Crear archivo `lib/mutations/procedures.ts`
- [x] Importar tipos de `types/procedure.ts`
- [x] Importar `api` de `lib/api.ts`

**Implementation - Queries**:
- [x] Implementar `useProcedures()` con params opcionales
- [x] Implementar filtrado de params vacíos (clean params)
- [x] Implementar `useProcedure(id)` con `enabled: !!id`
- [x] Tipar correctamente response con interfaces

**Implementation - Mutations**:
- [x] Implementar `useCreateProcedure()` con cache invalidation
- [x] Implementar `useUpdateProcedure()` con invalidación específica
- [x] Implementar `useDeleteProcedure()` con invalidación de listas
- [x] Agregar tipos correctos para params

**Validation**:
- [x] Verificar todos los Acceptance Criteria
- [x] Test manual: crear procedimiento invalida cache
- [x] Test manual: actualizar procedimiento actualiza detalle
- [x] Test manual: eliminar procedimiento remueve de lista
- [x] TypeScript compila sin errores

---

## Notes

- **Clean params**: Filtrar parámetros vacíos evita errores 422 del backend (igual que en patients)
- **Query keys**: Usar arrays para keys permite invalidación granular (`["procedures"]` vs `["procedures", id]`)
- **Enabled option**: `enabled: !!id` previene queries cuando no hay ID (evita errores)
- **Cache invalidation**: `invalidateQueries` automáticamente refetch datos si componentes están montados
- **Soft delete**: DELETE no elimina físicamente, solo marca como deleted (backend usa `deleted_at`)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Hooks exportados correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
