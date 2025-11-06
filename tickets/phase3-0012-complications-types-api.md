# Ticket: Complications System - Types & API Layer

**ID**: `phase3-0012-complications-types-api`
**Phase**: Phase 3 - Core Features (Procedures) - Complications v1.5.0
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Implementar la capa base del nuevo sistema de complicaciones estructuradas según API v1.5.0. Esto incluye tipos TypeScript, validaciones Zod, y mutations/queries para los endpoints CRUD de complicaciones. También actualizar el tipo `Procedure` eliminando campos deprecados.

**Component/Page**:
- `types/complication.ts` (nuevo)
- `types/procedure.ts` (modificar)
- `lib/validations/complication.ts` (nuevo)
- `lib/mutations/complications.ts` (nuevo)
- `lib/queries/complications.ts` (nuevo)
- `lib/constants/clavien-dindo.ts` (nuevo)

**User Story**: Como desarrollador, necesito la infraestructura base (tipos, validaciones, API calls) para trabajar con el nuevo sistema de complicaciones estructuradas con clasificación Clavien-Dindo.

---

## Acceptance Criteria

### Types & Interfaces
- [x] **AC-1**: Tipo `Complication` creado con todos los campos según API v1.5.0
- [x] **AC-2**: Tipo `ComplicationCreateRequest` para crear complicaciones
- [x] **AC-3**: Tipo `ComplicationUpdateRequest` para actualizar complicaciones
- [x] **AC-4**: Tipo `ComplicationsSummary` con estadísticas agregadas
- [x] **AC-5**: Tipo `Procedure` actualizado: campos deprecados eliminados, nuevos campos agregados
- [x] **AC-6**: Type `ClavienDindoGrade` con union type de grados válidos
- [x] **AC-7**: Type `TimingCategory` con union type de categorías temporales

### Validations
- [x] **AC-8**: Schema `complicationCreateSchema` con validación de todos los campos
- [x] **AC-9**: Validación condicional: si `is_resolved=true` entonces `duration_days` es REQUERIDO
- [x] **AC-10**: Validación: `complication_type` max 200 chars
- [x] **AC-11**: Validación: `details` max 2000 chars
- [x] **AC-12**: Validación: `treatment_required` max 1000 chars
- [x] **AC-13**: Validación: `duration_days` entre 0-365 cuando está presente

### API Mutations
- [x] **AC-14**: `useCreateComplication(procedureId)` - POST endpoint implementado
- [x] **AC-15**: `useUpdateComplication(procedureId, complicationId)` - PATCH endpoint
- [x] **AC-16**: `useDeleteComplication(procedureId, complicationId)` - DELETE endpoint
- [x] **AC-17**: Invalidación de cache de procedimiento al crear/actualizar/eliminar complicación

### API Queries
- [x] **AC-18**: `useComplications(procedureId, filters?)` - GET con filtros opcionales
- [x] **AC-19**: `useComplication(procedureId, complicationId)` - GET single
- [x] **AC-20**: Filtros soportados: `timing_category`, `is_resolved`, `clavien_dindo_grade`

### Constants
- [x] **AC-21**: Constante `CLAVIEN_DINDO_INFO` con label, descripción, color, severidad de cada grado
- [x] **AC-22**: Constante `TIMING_CATEGORY_LABELS` con labels en español
- [x] **AC-23**: Helper `getClavienDindoColor(grade)` retorna color según grado

---

## Technical Notes

### Complication Type Structure

```typescript
// types/complication.ts

export type ClavienDindoGrade = "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V";
export type TimingCategory = "intraoperative" | "immediate_postop" | "30day_followup";

export interface Complication {
  id: string;
  procedure_id: string;
  complication_type: string;
  clavien_dindo_grade: ClavienDindoGrade;
  details: string;
  treatment_required: string;
  duration_days: number | null;
  is_resolved: boolean;
  comments: string | null;
  timing_category: TimingCategory;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ComplicationCreateRequest {
  complication_type: string;
  clavien_dindo_grade: ClavienDindoGrade;
  details: string;
  treatment_required: string;
  duration_days?: number | null;
  is_resolved?: boolean;
  comments?: string | null;
  timing_category: TimingCategory;
}

export interface ComplicationUpdateRequest {
  complication_type?: string;
  clavien_dindo_grade?: ClavienDindoGrade;
  details?: string;
  treatment_required?: string;
  duration_days?: number | null;
  is_resolved?: boolean;
  comments?: string | null;
  timing_category?: TimingCategory;
}

export interface ComplicationsSummary {
  total_count: number;
  resolved_count: number;
  active_count: number;
  highest_grade: ClavienDindoGrade | null;
  by_grade: {
    I: number;
    II: number;
    IIIa: number;
    IIIb: number;
    IVa: number;
    IVb: number;
    V: number;
  };
  by_timing: {
    intraoperative: number;
    immediate_postop: number;
    "30day_followup": number;
  };
}
```

### Updated Procedure Type

```typescript
// types/procedure.ts - MODIFICAR

export interface Procedure {
  // ... campos existentes ...

  // ELIMINAR estos campos:
  // has_complications: boolean; ❌
  // complications_description: string | null; ❌
  // has_30day_complications: boolean | null; ❌
  // complications_30day_description: string | null; ❌

  // AGREGAR estos campos:
  complications: Complication[];
  complications_summary: ComplicationsSummary;
}
```

### Zod Validation Schema

```typescript
// lib/validations/complication.ts

import { z } from "zod";

export const complicationCreateSchema = z.object({
  complication_type: z.string()
    .min(1, "El tipo de complicación es requerido")
    .max(200, "Máximo 200 caracteres"),

  clavien_dindo_grade: z.enum(["I", "II", "IIIa", "IIIb", "IVa", "IVb", "V"], {
    required_error: "Debe seleccionar un grado Clavien-Dindo"
  }),

  details: z.string()
    .min(10, "Los detalles deben tener al menos 10 caracteres")
    .max(2000, "Máximo 2000 caracteres"),

  treatment_required: z.string()
    .min(1, "El tratamiento requerido es obligatorio")
    .max(1000, "Máximo 1000 caracteres"),

  timing_category: z.enum(["intraoperative", "immediate_postop", "30day_followup"], {
    required_error: "Debe seleccionar una categoría temporal"
  }),

  duration_days: z.number()
    .int("Debe ser un número entero")
    .min(0, "No puede ser negativo")
    .max(365, "Máximo 365 días")
    .nullable()
    .optional(),

  is_resolved: z.boolean().default(false),

  comments: z.string()
    .max(1000, "Máximo 1000 caracteres")
    .nullable()
    .optional(),
}).refine(
  (data) => {
    // Si is_resolved es true, duration_days es OBLIGATORIO
    if (data.is_resolved && !data.duration_days) {
      return false;
    }
    return true;
  },
  {
    message: "La duración en días es obligatoria cuando se marca como resuelta",
    path: ["duration_days"],
  }
);

export const complicationUpdateSchema = complicationCreateSchema.partial();

export type ComplicationFormData = z.infer<typeof complicationCreateSchema>;
```

### API Mutations

```typescript
// lib/mutations/complications.ts

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Complication,
  ComplicationCreateRequest,
  ComplicationUpdateRequest
} from "@/types/complication";

// Create complication
export const useCreateComplication = (procedureId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ComplicationCreateRequest) => {
      const response = await api.post<Complication>(
        `/procedures/${procedureId}/complications`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate procedure query to refresh complications list
      queryClient.invalidateQueries({
        queryKey: ["procedure", procedureId]
      });
      queryClient.invalidateQueries({
        queryKey: ["complications", procedureId]
      });
    },
  });
};

// Update complication
export const useUpdateComplication = (procedureId: string, complicationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ComplicationUpdateRequest) => {
      const response = await api.patch<Complication>(
        `/procedures/${procedureId}/complications/${complicationId}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procedure", procedureId] });
      queryClient.invalidateQueries({ queryKey: ["complications", procedureId] });
      queryClient.invalidateQueries({ queryKey: ["complication", complicationId] });
    },
  });
};

// Delete complication (soft delete)
export const useDeleteComplication = (procedureId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (complicationId: string) => {
      await api.delete(
        `/procedures/${procedureId}/complications/${complicationId}`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procedure", procedureId] });
      queryClient.invalidateQueries({ queryKey: ["complications", procedureId] });
    },
  });
};
```

### API Queries

```typescript
// lib/queries/complications.ts

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Complication } from "@/types/complication";

interface ComplicationsFilters {
  timing_category?: string;
  is_resolved?: boolean;
  clavien_dindo_grade?: string;
}

// List complications
export const useComplications = (
  procedureId: string,
  filters?: ComplicationsFilters
) => {
  return useQuery({
    queryKey: ["complications", procedureId, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.timing_category) {
        params.append("timing_category", filters.timing_category);
      }
      if (filters?.is_resolved !== undefined) {
        params.append("is_resolved", String(filters.is_resolved));
      }
      if (filters?.clavien_dindo_grade) {
        params.append("clavien_dindo_grade", filters.clavien_dindo_grade);
      }

      const response = await api.get<Complication[]>(
        `/procedures/${procedureId}/complications?${params}`
      );
      return response.data;
    },
    enabled: !!procedureId,
  });
};

// Get single complication
export const useComplication = (procedureId: string, complicationId: string) => {
  return useQuery({
    queryKey: ["complication", complicationId],
    queryFn: async () => {
      const response = await api.get<Complication>(
        `/procedures/${procedureId}/complications/${complicationId}`
      );
      return response.data;
    },
    enabled: !!procedureId && !!complicationId,
  });
};
```

### Clavien-Dindo Constants

```typescript
// lib/constants/clavien-dindo.ts

export interface ClavienDindoInfo {
  label: string;
  description: string;
  color: string;
  severity: number;
}

export const CLAVIEN_DINDO_INFO: Record<string, ClavienDindoInfo> = {
  "I": {
    label: "Grado I",
    description: "Desviación del curso postoperatorio sin necesidad de tratamiento farmacológico",
    color: "green",
    severity: 1
  },
  "II": {
    label: "Grado II",
    description: "Requiere tratamiento farmacológico",
    color: "yellow",
    severity: 2
  },
  "IIIa": {
    label: "Grado IIIa",
    description: "Requiere intervención sin anestesia general",
    color: "orange",
    severity: 3
  },
  "IIIb": {
    label: "Grado IIIb",
    description: "Requiere intervención con anestesia general",
    color: "orange",
    severity: 4
  },
  "IVa": {
    label: "Grado IVa",
    description: "Disfunción orgánica única requiriendo UCI",
    color: "red",
    severity: 5
  },
  "IVb": {
    label: "Grado IVb",
    description: "Disfunción multiorgánica requiriendo UCI",
    color: "red",
    severity: 6
  },
  "V": {
    label: "Grado V",
    description: "Muerte del paciente",
    color: "black",
    severity: 7
  }
};

export const TIMING_CATEGORY_LABELS: Record<string, string> = {
  intraoperative: "Intraoperatoria",
  immediate_postop: "Postoperatorio Inmediato",
  "30day_followup": "Seguimiento 30 días"
};

export function getClavienDindoColor(grade: string): string {
  return CLAVIEN_DINDO_INFO[grade]?.color || "gray";
}

export function getClavienDindoSeverity(grade: string): number {
  return CLAVIEN_DINDO_INFO[grade]?.severity || 0;
}
```

---

## Implementation Checklist

### Setup
- [x] Crear archivo `types/complication.ts`
- [x] Crear archivo `lib/validations/complication.ts`
- [x] Crear archivo `lib/mutations/complications.ts`
- [x] Crear archivo `lib/queries/complications.ts`
- [x] Crear archivo `lib/constants/clavien-dindo.ts`

### Types
- [x] Definir `ClavienDindoGrade` type
- [x] Definir `TimingCategory` type
- [x] Definir interfaz `Complication`
- [x] Definir interfaz `ComplicationCreateRequest`
- [x] Definir interfaz `ComplicationUpdateRequest`
- [x] Definir interfaz `ComplicationsSummary`
- [x] Actualizar interfaz `Procedure` (eliminar campos viejos, agregar nuevos)

### Validations
- [x] Implementar `complicationCreateSchema` con Zod
- [x] Implementar validación condicional para `duration_days`
- [x] Implementar `complicationUpdateSchema` (partial)
- [x] Exportar tipo `ComplicationFormData`

### Mutations
- [x] Implementar `useCreateComplication`
- [x] Implementar `useUpdateComplication`
- [x] Implementar `useDeleteComplication`
- [x] Configurar invalidación de queries correctamente

### Queries
- [x] Implementar `useComplications` con filtros
- [x] Implementar `useComplication` para detalle
- [x] Configurar query keys correctamente

### Constants
- [x] Definir `CLAVIEN_DINDO_INFO` con todos los grados
- [x] Definir `TIMING_CATEGORY_LABELS`
- [x] Implementar helper `getClavienDindoColor`
- [x] Implementar helper `getClavienDindoSeverity`

### Testing
- [x] TypeScript compila sin errores
- [x] Todos los tipos se exportan correctamente
- [x] Validación de Zod funciona con datos válidos
- [x] Validación de Zod rechaza datos inválidos
- [x] Validación condicional de `duration_days` funciona

---

## Dependencies

- **Blocked By**: Ninguno (es la base)
- **Blocks**:
  - phase3-0013 (UI Components)
  - phase3-0014 (Integration)

---

## Notes

- Este ticket NO incluye UI - solo la capa de datos y lógica
- Los endpoints del backend deben estar disponibles (`/procedures/{id}/complications`)
- Esta es la base para los siguientes tickets de UI
- NO modificar el wizard aún - eso va en ticket phase3-0014

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Tipos exportados correctamente
- [x] Validaciones funcionan correctamente
- [x] Mutations y queries implementados
- [x] Constants helpers disponibles
- [x] Ticket status actualizado a "Done"
