# Ticket: Crear Definiciones de Tipos para Patients

**ID**: `phase2-0001-patient-types`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 1 hour

---

## Description

Crear todas las definiciones de tipos TypeScript necesarias para el módulo de gestión de pacientes, incluyendo tipos para API, formularios y listados.

**Component/Page**: `types/patient.ts`

**User Story**: Como desarrollador, necesito tipos TypeScript completos para pacientes para asegurar type-safety en toda la aplicación.

---

## Acceptance Criteria

- [x] **AC-1**: Tipo `Patient` creado con todos los campos del modelo de backend
- [x] **AC-2**: Tipo `PatientListItem` creado para listados (subset de Patient)
- [x] **AC-3**: Tipo `PatientCreateInput` creado para formulario de creación
- [x] **AC-4**: Tipo `PatientUpdateInput` creado para formulario de edición
- [x] **AC-5**: Enum `Gender` creado con valores ('M', 'F', 'Otro')
- [x] **AC-6**: TypeScript compila sin errores

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients` - Retorna `Patient[]`
  - `GET /api/v1/patients/{id}` - Retorna `Patient`
  - `POST /api/v1/patients` - Acepta `PatientCreateInput`, retorna `Patient`
  - `PUT /api/v1/patients/{id}` - Acepta `PatientUpdateInput`, retorna `Patient`
  - `DELETE /api/v1/patients/{id}` - Retorna `204 No Content`

### Types Structure
```typescript
// types/patient.ts
export type Gender = 'M' | 'F' | 'Otro';

export interface Patient {
  id: number;
  rut: string;
  full_name: string;
  date_of_birth: string; // ISO date
  gender: Gender;
  height?: number; // cm
  weight?: number; // kg
  bmi?: number; // calculated
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
  owner_id: number;
}

export interface PatientListItem {
  id: number;
  rut: string;
  full_name: string;
  date_of_birth: string;
  gender: Gender;
  age: number; // calculated by backend
}

export interface PatientCreateInput {
  rut: string;
  full_name: string;
  date_of_birth: string; // ISO date (YYYY-MM-DD)
  gender: Gender;
  height?: number;
  weight?: number;
}

export interface PatientUpdateInput {
  rut?: string;
  full_name?: string;
  date_of_birth?: string;
  gender?: Gender;
  height?: number;
  weight?: number;
}
```

### Dependencies
- **Blocked By**: None (can start immediately)
- **Blocks**: `phase2-0002-patient-validations`, `phase2-0003-patient-hooks`

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `types/patient.ts`

**Implementation**:
- [x] Definir enum `Gender`
- [x] Definir interface `Patient`
- [x] Definir interface `PatientListItem`
- [x] Definir interface `PatientCreateInput`
- [x] Definir interface `PatientUpdateInput`

**Validation**:
- [x] Verificar que TypeScript compila sin errores (`npx tsc --noEmit`)
- [x] Verificar que todos los Acceptance Criteria están cumplidos
- [x] Revisar que los tipos coinciden con API Contract (docs/api-contract.md)

---

## Notes

- Los tipos deben coincidir exactamente con el API Contract v1.4.0
- `bmi` es calculado por el backend, no se envía en create/update
- `age` en PatientListItem es calculado por el backend
- Las fechas usan formato ISO 8601 (YYYY-MM-DD para dates, YYYY-MM-DDTHH:mm:ss para datetimes)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Tipos coinciden con API Contract
- [x] Ticket status actualizado a "Done"
