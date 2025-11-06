# Ticket: Create Type Definitions (Procedures)

**ID**: `phase3-0001-procedure-types`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Crear todas las definiciones de tipos TypeScript para el modelo de procedimientos quirúrgicos, incluyendo todos los enums requeridos por el API Contract v1.4.4.

**Component/Page**: `types/procedure.ts`

**User Story**: Como desarrollador, necesito tipos TypeScript completos y seguros para trabajar con procedimientos en el frontend.

---

## Acceptance Criteria

- [x] **AC-1**: Interfaz `Procedure` completa con todos los campos del API Contract v1.4.4
- [x] **AC-2**: Interfaz `ProcedureListItem` para vistas de lista (incluye patient_name)
- [x] **AC-3**: Interfaz `ProcedureCreateInput` con campos requeridos y opcionales correctos
- [x] **AC-4**: Interfaz `ProcedureUpdateInput` con todos los campos opcionales
- [x] **AC-5**: Todos los enums definidos: `ProcedureCategory`, `ASAClassification`, `HealthRegime`, `MainRole`, `SurgeonRole`
- [x] **AC-6**: Tipos exportados correctamente para uso en otros módulos
- [x] **AC-7**: TypeScript compila sin errores

---

## Technical Notes

### API Integration
- **Referencia**: API Contract v1.4.4, sección "Procedure (Full Model)"
- **Endpoints relacionados**:
  - `GET /api/v1/procedures` - Retorna `ProcedureListItem[]`
  - `GET /api/v1/procedures/{id}` - Retorna `Procedure`
  - `POST /api/v1/procedures` - Acepta `ProcedureCreateInput`
  - `PUT /api/v1/procedures/{id}` - Acepta `ProcedureUpdateInput`

### Types Structure
```typescript
// types/procedure.ts

// Enums
export type ProcedureCategory = 'urgencias' | 'electiva' | 'especialista_llamado';
export type ASAClassification = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
export type HealthRegime = 'publico' | 'privado' | 'isapre';
export type MainRole = 'cirujano_principal' | 'ayudante_instructor' | 'ayudante';
export type SurgeonRole = 'attending_surgeon' | 'chief_resident' | 'senior_resident' | 'junior_resident';

// Full Procedure Model (for detail view)
export interface Procedure {
  // IDs
  id: string;
  patient_id: string;
  surgeon_id: string;

  // Procedure classification
  procedure_category: ProcedureCategory;
  procedure_names: string[]; // Array de nombres

  // Medical data (encrypted in backend, plain text in frontend)
  diagnosis: string;
  notes: string | null;

  // Classification
  asa_classification: ASAClassification;
  health_regime: HealthRegime;
  requires_icu: boolean;
  main_role: MainRole;
  surgeon_role: SurgeonRole;

  // Dates and duration
  surgery_date: string; // ISO datetime
  duration_minutes: number;

  // Post-operative (encrypted)
  general_comments: string | null;
  recovery_status: string | null;
  followup_recommendations: string | null;

  // Complications
  has_complications: boolean;
  complications_description: string | null;

  // v1.4.2: Clinical snapshot at surgery time
  patient_height_cm: number | null;
  patient_weight_kg: number | null;
  patient_age: number | null;
  patient_age_unit: string | null;
  patient_age_range: string | null;
  patient_bmi: number | null;

  // Metadata
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// List Item (for list views, includes patient name)
export interface ProcedureListItem {
  id: string;
  patient_id: string;
  patient_name: string; // Decrypted by backend
  procedure_category: ProcedureCategory;
  procedure_names: string[];
  surgery_date: string;
  duration_minutes: number;
  asa_classification: ASAClassification;
  health_regime: HealthRegime;
  has_complications: boolean;
  requires_icu: boolean;
  surgeon_role: SurgeonRole;
  created_at: string;
}

// Create Input (for POST /procedures)
export interface ProcedureCreateInput {
  patient_id: string; // Required

  // Procedure classification
  procedure_category: ProcedureCategory; // Required
  procedure_names: string[]; // Required, min 1 element

  // Medical data
  diagnosis: string; // Required
  notes?: string;

  // Classification
  asa_classification: ASAClassification; // Required
  health_regime: HealthRegime; // Required
  requires_icu?: boolean; // Optional, default false
  main_role?: MainRole; // Optional, default cirujano_principal
  surgeon_role?: SurgeonRole; // Optional

  // Dates and duration
  surgery_date: string; // Required, ISO datetime
  duration_minutes: number; // Required, > 0

  // Post-operative (optional)
  general_comments?: string;
  recovery_status?: string;
  followup_recommendations?: string;

  // Complications
  has_complications?: boolean; // Optional, default false
  complications_description?: string; // Required if has_complications=true
}

// Update Input (for PUT /procedures/{id})
export interface ProcedureUpdateInput {
  // All fields optional for partial updates
  procedure_category?: ProcedureCategory;
  procedure_names?: string[];
  diagnosis?: string;
  notes?: string;
  asa_classification?: ASAClassification;
  health_regime?: HealthRegime;
  requires_icu?: boolean;
  main_role?: MainRole;
  surgeon_role?: SurgeonRole;
  surgery_date?: string;
  duration_minutes?: number;
  general_comments?: string;
  recovery_status?: string;
  followup_recommendations?: string;
  has_complications?: boolean;
  complications_description?: string;
}
```

### Dependencies
- **Blocked By**: None (puede empezar inmediatamente)
- **Blocks**:
  - phase3-0002 (Zod Validations)
  - phase3-0003 (Query/Mutation Hooks)
  - phase3-0005 (Procedure Form Part 1)
  - phase3-0006 (Procedure Form Part 2)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `types/procedure.ts`
- [x] Revisar API Contract v1.4.4 sección "Procedure (Full Model)"

**Implementation**:
- [x] Definir todos los tipos enums (5 tipos)
- [x] Definir interfaz `Procedure` (modelo completo)
- [x] Definir interfaz `ProcedureListItem` (vista lista)
- [x] Definir interfaz `ProcedureCreateInput` (crear)
- [x] Definir interfaz `ProcedureUpdateInput` (editar)
- [x] Agregar comentarios JSDoc para campos importantes
- [x] Exportar todos los tipos

**Validation**:
- [x] Verificar todos los Acceptance Criteria
- [x] `npm run type-check` pasa sin errores
- [x] Tipos son accesibles desde otros módulos

---

## Notes

- **Campos encrypted**: diagnosis, notes, general_comments, recovery_status, followup_recommendations, complications_description son encriptados en el backend pero llegan como plain text al frontend (transparent encryption)
- **Clinical snapshot (v1.4.2)**: Los campos `patient_*` son un snapshot inmutable del estado clínico del paciente al momento de la cirugía
- **Validación condicional**: Si `has_complications=true`, entonces `complications_description` es requerido (esto se valida en Zod, no en TypeScript)
- **Arrays**: `procedure_names` es un array porque un procedimiento puede incluir múltiples cirugías simultáneas

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores (`npm run type-check`)
- [x] Archivo sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
