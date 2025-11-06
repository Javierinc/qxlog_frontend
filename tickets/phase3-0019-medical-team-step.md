# Ticket: Medical Team Step - Equipo Médico

**ID**: `phase3-0019-medical-team-step`
**Phase**: Phase 3 - Procedure Management
**Status**: Done
**Priority**: High
**Estimated Time**: 4 hours

---

## Description

Implementar el step "Equipo Médico" en el wizard de procedimientos para permitir al cirujano especificar su rol principal durante el procedimiento y agregar otros miembros del equipo que participaron. Los miembros del equipo son inmutables después de crear el procedimiento para preservar la integridad histórica del registro quirúrgico.

**Component/Page**: `components/forms/wizard-steps/TeamStep.tsx`

**User Story**: Como cirujano, quiero especificar mi rol principal y los miembros de mi equipo durante el procedimiento para mantener un registro completo y preciso del personal involucrado en cada cirugía.

---

## Acceptance Criteria

- [x] **AC-1**: El campo "Tu Rol en Este Procedimiento" muestra un select con 3 opciones (Cirujano Principal, Ayudante Instructor, Ayudante) con "Cirujano Principal" como valor por defecto
- [x] **AC-2**: El botón "+ Agregar Miembro del Equipo" permite agregar formularios dinámicos sin límite de cantidad
- [x] **AC-3**: Cada miembro del equipo tiene 3 campos: Nombre Completo (obligatorio, 2-200 chars), Rol (opcional, 7 opciones), y Email (opcional con validación)
- [x] **AC-4**: El botón "× Eliminar" en cada miembro remueve correctamente el formulario del array
- [x] **AC-5**: Se muestra un alert informativo: "Los miembros del equipo no podrán editarse después de crear el procedimiento"
- [x] **AC-6**: La validación funciona correctamente: main_role obligatorio, full_name obligatorio si se agrega miembro, email válido si se proporciona
- [x] **AC-7**: Los datos se envían correctamente en el request con main_role y team_members[] (puede ser array vacío)
- [x] **AC-8**: TypeScript sin errores, tipos alineados con el API contract

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `POST /api/v1/procedures` - Request incluye `main_role` (string) y `team_members` (array)
  - Response incluye `main_role`, `team_members[]` con `has_email` boolean (email no se expone)

### Types
```typescript
// lib/types/procedure.ts
type MainRole =
  | "cirujano_principal"
  | "ayudante_instructor"
  | "ayudante"

type TeamMemberRole =
  | "surgeon"
  | "first_assistant"
  | "second_assistant"
  | "resident"
  | "anesthesiologist"
  | "other"
  | null

interface TeamMemberInput {
  full_name: string
  role: TeamMemberRole
  email: string | null
}

interface TeamMemberResponse {
  id: string
  procedure_id: string
  full_name: string
  role: TeamMemberRole
  has_email: boolean
  created_at: string
}

// Actualizar ProcedureCreateInput
interface ProcedureCreateInput {
  // ... campos existentes
  main_role: MainRole
  team_members: TeamMemberInput[]
}
```

### Components
- `components/forms/wizard-steps/TeamStep.tsx` - Nuevo step para equipo médico
- `lib/validations/procedure.ts` - Agregar validaciones para main_role y team_members
- `components/forms/ProcedureWizard.tsx` - Verificar integración del step

### Validation Schema
```typescript
// lib/validations/procedure.ts
main_role: z.enum(["cirujano_principal", "ayudante_instructor", "ayudante"])
  .default("cirujano_principal"),

team_members: z.array(
  z.object({
    full_name: z.string()
      .min(2, "Nombre debe tener al menos 2 caracteres")
      .max(200, "Nombre debe tener máximo 200 caracteres"),
    role: z.enum([
      "surgeon",
      "first_assistant",
      "second_assistant",
      "resident",
      "anesthesiologist",
      "other"
    ]).nullable().optional(),
    email: z.string().email("Email inválido").nullable().optional(),
  })
).default([])
```

### UI Labels Mapping
**Main Role**:
- `cirujano_principal` → "Cirujano Principal"
- `ayudante_instructor` → "Ayudante Instructor"
- `ayudante` → "Ayudante"

**Team Member Roles**:
- `surgeon` → "Cirujano (adicional)"
- `first_assistant` → "Primer Ayudante"
- `second_assistant` → "Segundo Ayudante"
- `resident` → "Residente"
- `anesthesiologist` → "Anestesiólogo"
- `other` → "Otro"
- `null` → "Sin especificar"

### Dependencies
- **Blocked By**: phase3-0011 (Procedure Wizard UI)
- **Blocks**: Ninguno

---

## Implementation Checklist

**Setup**:
- [x] Actualizar `lib/types/procedure.ts` con MainRole, TeamMemberRole, TeamMemberInput, TeamMemberResponse
- [x] Actualizar `ProcedureCreateInput` para incluir main_role y team_members
- [x] Actualizar `lib/validations/procedure.ts` con validaciones de main_role y team_members

**Implementation**:
- [x] Crear `components/forms/wizard-steps/TeamStep.tsx` o actualizar si existe
- [x] Implementar select para main_role con labels en español y valor por defecto
- [x] Implementar botón "+ Agregar Miembro del Equipo" con useFieldArray
- [x] Implementar formulario de miembro con full_name, role (select), email
- [x] Implementar botón "× Eliminar" por cada miembro
- [x] Agregar Alert informativo sobre inmutabilidad
- [x] Implementar validación en tiempo real (errores de campo)
- [x] Verificar integración en ProcedureWizard (incluir step si no está)

**Validation**:
- [x] Verificar todos los Acceptance Criteria
- [x] Test manual: agregar/eliminar miembros dinámicamente
- [x] Test validación: nombre vacío, email inválido
- [x] Test submit: con equipo vacío, con 1 miembro, con múltiples miembros
- [x] Verificar TypeScript compila sin errores

---

## Notes

- **Inmutabilidad**: Los team_members NO pueden editarse después de crear el procedimiento (solo en POST, no en PATCH)
- **Privacidad**: full_name y email están encriptados en BD, response solo devuelve has_email
- **Sin límite**: Puede agregar tantos miembros como necesite
- **Valores opcionales**: team_members puede ser [], role puede ser null, email puede ser null
- **Referencia completa**: Ver especificación completa en el mensaje del usuario con estructura visual, casos de prueba y recomendaciones de UX

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores (preexisting errors unrelated to this ticket)
- [x] Validación funciona correctamente (main_role obligatorio, full_name obligatorio por miembro, email válido)
- [x] Request/Response alineados con API contract (docs/api-contract.md líneas 512-545, 980-991, 1014-1031)
- [x] Ticket status actualizado a "Done"
