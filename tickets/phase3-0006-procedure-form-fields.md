# Ticket: Create Procedure Form Component (Part 2: Procedure Fields)

**ID**: `phase3-0006-procedure-form-fields`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 4 hours

---

## Description

Completar el formulario de procedimientos añadiendo todos los campos del procedimiento: clasificación, datos médicos, tiempos, complicaciones. Incluye validación condicional para complicaciones.

**Component/Page**: `components/forms/ProcedureForm.tsx` (Part 2)

**User Story**: Como usuario, quiero registrar todos los datos del procedimiento quirúrgico con validación en tiempo real.

---

## Acceptance Criteria

- [x] **AC-1**: Campos de clasificación: procedure_category, procedure_names (array), ASA, health_regime
- [x] **AC-2**: Campos médicos: diagnosis (required), notes (optional)
- [x] **AC-3**: Campos de roles: main_role, surgeon_role
- [x] **AC-4**: Campos de tiempo: surgery_date (datetime-local), duration_minutes
- [x] **AC-5**: Campos post-operatorios: general_comments, recovery_status, followup_recommendations (todos opcionales)
- [x] **AC-6**: Campo requires_icu (boolean checkbox)
- [x] **AC-7**: Campo has_complications (checkbox), si true → complications_description requerido
- [x] **AC-8**: Validación en tiempo real con Zod (fecha no futura, duration > 0)

---

## Technical Notes

### Form Fields Structure
```typescript
// Continúa en ProcedureForm.tsx después de Part 1

// Procedure Fields Section
<div className="space-y-6">
  {/* Clasificación */}
  <div className="grid gap-4 md:grid-cols-2">
    <FormField name="procedure_category" />
    <FormField name="asa_classification" />
    <FormField name="health_regime" />
  </div>

  {/* Procedure Names (Array) */}
  <FormField name="procedure_names" /> {/* Multi-input o tags */}

  {/* Datos Médicos */}
  <FormField name="diagnosis" />
  <FormField name="notes" />

  {/* Roles */}
  <div className="grid gap-4 md:grid-cols-2">
    <FormField name="main_role" />
    <FormField name="surgeon_role" />
  </div>

  {/* Fecha y Duración */}
  <div className="grid gap-4 md:grid-cols-2">
    <FormField name="surgery_date" type="datetime-local" />
    <FormField name="duration_minutes" type="number" />
  </div>

  {/* Post-operative */}
  <FormField name="general_comments" />
  <FormField name="recovery_status" />
  <FormField name="followup_recommendations" />

  {/* Flags */}
  <FormField name="requires_icu" type="checkbox" />
  <FormField name="has_complications" type="checkbox" />

  {/* Conditional: Complications Description */}
  {watchHasComplications && (
    <FormField name="complications_description" />
  )}
</div>
```

### Procedure Names Input
```typescript
// Opción 1: Multiple inputs with add/remove
const [procedureNames, setProcedureNames] = useState<string[]>(['']);

// Opción 2: Tags input (shadcn/ui o custom)
// User types, presses Enter → adds tag
```

### Dependencies
- **Blocked By**:
  - phase3-0005 (Procedure Form Part 1)
- **Blocks**:
  - phase3-0007 (Procedure Create Page)
  - phase3-0010 (Procedure Edit Page)

---

## Implementation Checklist

**Setup**:
- [x] Continuar en `components/forms/ProcedureForm.tsx`
- [x] Importar todos los components shadcn/ui necesarios
- [x] Importar `procedureCreateSchema` para validación

**Implementation - Basic Fields**:
- [x] Implementar selects para procedure_category, ASA, health_regime
- [x] Implementar input para diagnosis (textarea)
- [x] Implementar textarea para notes
- [x] Implementar selects para main_role y surgeon_role
- [x] Implementar datetime-local input para surgery_date
- [x] Implementar number input para duration_minutes

**Implementation - Array Input (procedure_names)**:
- [x] Implementar input múltiple para procedure_names
- [x] Botón "Agregar procedimiento"
- [x] Botón "Eliminar" por cada procedimiento
- [x] Validación: mínimo 1 procedimiento

**Implementation - Post-operative & Complications**:
- [x] Implementar textareas para campos post-op
- [x] Implementar checkbox requires_icu
- [x] Implementar checkbox has_complications
- [x] Mostrar complications_description solo si has_complications=true
- [x] Validar complications_description con Zod refine

**Validation**:
- [x] Test: todos los campos se validan correctamente
- [x] Test: surgery_date no acepta fecha futura
- [x] Test: duration_minutes no acepta valores ≤ 0
- [x] Test: complications_description requerido si has_complications
- [x] Test: procedure_names array no vacío

---

## Notes

- **datetime-local**: Input type HTML5, formato: `YYYY-MM-DDTHH:MM`
- **Procedure names array**: Permitir múltiples procedimientos (ej: Colecistectomía + Hernioplastia)
- **Validación condicional**: Usar `watch()` de React Hook Form para mostrar/ocultar complications_description
- **Post-operative opcional**: Estos campos pueden llenarse después (Phase 4 tendrá update post-op endpoint)
- **Responsive**: Grid 2 columnas en desktop, 1 en mobile

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Formulario completo funcional
- [x] Validación en tiempo real funciona
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
