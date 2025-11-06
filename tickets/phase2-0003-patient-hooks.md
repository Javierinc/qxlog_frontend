# Ticket: Crear Patient Query/Mutation Hooks

**ID**: `phase2-0003-patient-hooks`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Crear hooks de TanStack Query para operaciones CRUD de pacientes, incluyendo queries para listado/detalle y mutations para crear/editar/eliminar.

**Component/Page**: `lib/queries/patients.ts`, `lib/mutations/patients.ts`

**User Story**: Como desarrollador, necesito hooks reutilizables para interactuar con la API de pacientes de forma type-safe y con gestión automática de caché.

---

## Acceptance Criteria

- [x] **AC-1**: Hook `usePatients` creado para listar pacientes (con search y paginación)
- [x] **AC-2**: Hook `usePatient` creado para obtener detalle de un paciente
- [x] **AC-3**: Hook `useCreatePatient` creado para crear pacientes
- [x] **AC-4**: Hook `useUpdatePatient` creado para actualizar pacientes
- [x] **AC-5**: Hook `useDeletePatient` creado para eliminar pacientes
- [x] **AC-6**: Mutations invalidan cache correctamente después de operaciones
- [x] **AC-7**: TypeScript compila sin errores, tipos correctos inferidos

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients?search={query}&page={n}&limit={n}` - Lista pacientes
  - `GET /api/v1/patients/{id}` - Detalle de paciente
  - `POST /api/v1/patients` - Crear paciente
  - `PUT /api/v1/patients/{id}` - Actualizar paciente
  - `DELETE /api/v1/patients/{id}` - Eliminar paciente

### Query Hooks Structure
```typescript
// lib/queries/patients.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Patient, PatientListItem } from "@/types/patient";

interface PatientsParams {
  search?: string;
  page?: number;
  limit?: number;
}

interface PatientsResponse {
  patients: PatientListItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export const usePatients = (params: PatientsParams = {}) => {
  return useQuery({
    queryKey: ["patients", params],
    queryFn: async () => {
      const response = await api.get<PatientsResponse>("/patients", { params });
      return response.data;
    },
  });
};

export const usePatient = (id: number | string) => {
  return useQuery({
    queryKey: ["patients", id],
    queryFn: async () => {
      const response = await api.get<Patient>(`/patients/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};
```

### Mutation Hooks Structure
```typescript
// lib/mutations/patients.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Patient, PatientCreateInput, PatientUpdateInput } from "@/types/patient";

export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: PatientCreateInput) => {
      const response = await api.post<Patient>("/patients", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: PatientUpdateInput }) => {
      const response = await api.put<Patient>(`/patients/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patients", data.id] });
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
};
```

### Dependencies
- **Blocked By**: `phase2-0001-patient-types`
- **Blocks**: `phase2-0004-patient-list`, `phase2-0005-patient-form`, `phase2-0006-patient-create`, `phase2-0007-patient-detail`, `phase2-0008-patient-edit`

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `lib/queries/patients.ts`
- [x] Crear archivo `lib/mutations/patients.ts`
- [x] Importar dependencias (TanStack Query, api client, tipos)

**Implementation - Queries**:
- [x] Implementar `usePatients` con soporte de search y paginación
- [x] Implementar `usePatient` con enabled condicional
- [x] Definir interfaces para responses (PatientsResponse)

**Implementation - Mutations**:
- [x] Implementar `useCreatePatient` con invalidación de cache
- [x] Implementar `useUpdatePatient` con invalidación de cache específico
- [x] Implementar `useDeletePatient` con invalidación de cache

**Validation**:
- [x] Verificar que TypeScript compila sin errores
- [x] Verificar que tipos son inferidos correctamente
- [x] Revisar que queryKeys están bien estructurados para cache
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Query Keys Structure
- `["patients"]` - Lista de pacientes (sin filtros)
- `["patients", { search: "...", page: 1 }]` - Lista con filtros
- `["patients", id]` - Detalle de paciente específico

### Cache Invalidation Strategy
- Después de CREATE: invalidar `["patients"]` (todas las listas)
- Después de UPDATE: invalidar `["patients"]` y `["patients", id]`
- Después de DELETE: invalidar `["patients"]` (todas las listas)

### Pagination Defaults
- Default `page`: 1
- Default `limit`: 20
- Backend retorna `total_pages` para UI de paginación

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Hooks siguen patterns de TanStack Query v5
- [x] Cache invalidation funciona correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
