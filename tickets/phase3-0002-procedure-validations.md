# Ticket: Create Zod Validation Schemas (Procedures)

**ID**: `phase3-0002-procedure-validations`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Crear esquemas de validación Zod para procedimientos quirúrgicos con validaciones específicas: fechas (no futuras, máximo 5 años atrás), complicaciones condicionales, y arrays de procedure_names.

**Component/Page**: `lib/validations/procedure.ts`

**User Story**: Como usuario, necesito validación en tiempo real al crear/editar procedimientos para prevenir errores de datos.

---

## Acceptance Criteria

- [x] **AC-1**: Schema `procedureCreateSchema` con todos los campos y validaciones
- [x] **AC-2**: Validación de fecha: `surgery_date` no puede ser futura
- [x] **AC-3**: Validación de fecha: `surgery_date` no más de 5 años en el pasado
- [x] **AC-4**: Validación condicional: si `has_complications=true`, `complications_description` es requerido
- [x] **AC-5**: Validación de `procedure_names`: mínimo 1 elemento, cada string min 2 caracteres
- [x] **AC-6**: Validación de `duration_minutes`: debe ser > 0
- [x] **AC-7**: TypeScript infiere tipos correctamente desde schemas (`.infer`)

---

## Technical Notes

### API Integration
- **Referencia**: API Contract v1.4.4, sección "Validation Rules"
- **Validaciones clave**:
  - `surgery_date`: no futuro, no más de 5 años pasado
  - `procedure_names`: array no vacío, strings válidos
  - `duration_minutes`: entero positivo > 0
  - `complications_description`: requerido si `has_complications=true`

### Validation Schema Structure
```typescript
// lib/validations/procedure.ts
import { z } from "zod";

// Helper: Validar fecha no futura y no más de 5 años atrás
const surgeryDateSchema = z.string()
  .datetime()
  .refine(
    (dateStr) => {
      const date = new Date(dateStr);
      const now = new Date();
      return date <= now;
    },
    { message: "La fecha de cirugía no puede ser futura" }
  )
  .refine(
    (dateStr) => {
      const date = new Date(dateStr);
      const fiveYearsAgo = new Date();
      fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
      return date >= fiveYearsAgo;
    },
    { message: "La fecha de cirugía no puede ser más de 5 años en el pasado" }
  );

// Schema principal para crear procedimiento
export const procedureCreateSchema = z.object({
  patient_id: z.string().uuid({ message: "ID de paciente inválido" }),

  // Procedure classification
  procedure_category: z.enum(["urgencias", "electiva", "especialista_llamado"], {
    required_error: "Categoría de procedimiento es requerida",
  }),
  procedure_names: z.array(
    z.string().min(2, "Nombre de procedimiento debe tener al menos 2 caracteres")
  ).min(1, "Debe especificar al menos un procedimiento"),

  // Medical data
  diagnosis: z.string().min(2, "Diagnóstico debe tener al menos 2 caracteres"),
  notes: z.string().optional(),

  // Classification
  asa_classification: z.enum(["I", "II", "III", "IV", "V", "VI"], {
    required_error: "Clasificación ASA es requerida",
  }),
  health_regime: z.enum(["publico", "privado", "isapre"], {
    required_error: "Régimen de salud es requerido",
  }),
  requires_icu: z.boolean().default(false),
  main_role: z.enum(["cirujano_principal", "ayudante_instructor", "ayudante"])
    .default("cirujano_principal"),
  surgeon_role: z.enum([
    "attending_surgeon",
    "chief_resident",
    "senior_resident",
    "junior_resident"
  ]).optional(),

  // Dates and duration
  surgery_date: surgeryDateSchema,
  duration_minutes: z.number()
    .int("Duración debe ser un número entero")
    .positive("Duración debe ser mayor a 0"),

  // Post-operative
  general_comments: z.string().optional(),
  recovery_status: z.string().optional(),
  followup_recommendations: z.string().optional(),

  // Complications (validación condicional)
  has_complications: z.boolean().default(false),
  complications_description: z.string().optional(),
}).refine(
  (data) => {
    // Si has_complications=true, complications_description es requerido
    if (data.has_complications && !data.complications_description) {
      return false;
    }
    return true;
  },
  {
    message: "Descripción de complicaciones es requerida cuando hay complicaciones",
    path: ["complications_description"],
  }
);

// Schema para editar (todos los campos opcionales excepto validaciones)
export const procedureUpdateSchema = procedureCreateSchema.partial()
  .refine(
    (data) => {
      if (data.has_complications && !data.complications_description) {
        return false;
      }
      return true;
    },
    {
      message: "Descripción de complicaciones es requerida cuando hay complicaciones",
      path: ["complications_description"],
    }
  );

// Inferir tipos TypeScript desde schemas
export type ProcedureCreateFormData = z.infer<typeof procedureCreateSchema>;
export type ProcedureUpdateFormData = z.infer<typeof procedureUpdateSchema>;
```

### Dependencies
- **Blocked By**: phase3-0001 (Procedure Types)
- **Blocks**:
  - phase3-0005 (Procedure Form Part 1)
  - phase3-0006 (Procedure Form Part 2)
  - phase3-0007 (Procedure Create Page)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `lib/validations/procedure.ts`
- [x] Importar zod y tipos de `types/procedure.ts`

**Implementation**:
- [x] Crear helper `surgeryDateSchema` con validaciones de fecha
- [x] Crear schema `procedureCreateSchema` con todos los campos
- [x] Implementar validación condicional para `complications_description`
- [x] Crear schema `procedureUpdateSchema` (partial)
- [x] Exportar tipos inferidos con `z.infer`
- [x] Agregar mensajes de error en español

**Validation**:
- [x] Verificar todos los Acceptance Criteria
- [x] Test validación de fecha futura (debe fallar)
- [x] Test validación de fecha > 5 años (debe fallar)
- [x] Test complications sin descripción (debe fallar)
- [x] Test procedure_names array vacío (debe fallar)
- [x] TypeScript compila sin errores

---

## Notes

- **Fecha futura**: QX Log es un sistema retrospectivo, las cirugías ya fueron realizadas
- **5 años máximo**: Límite razonable para evitar errores de tipeo (ej: 2015 vs 2025)
- **Validación condicional**: `.refine()` permite validaciones complejas que dependen de múltiples campos
- **Mensajes en español**: Todos los mensajes de error deben estar en español para UX consistente
- **Performance**: Zod es performante, validaciones síncronas no bloquean UI

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Test manual con React Hook Form funciona correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
