# Ticket: Create Procedure Detail Page

**ID**: `phase3-0009-procedure-detail`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Crear página de detalle de procedimiento mostrando toda la información: datos del procedimiento, información del paciente, clasificación médica, tiempos, complicaciones, y snapshot clínico. Con botones de editar, eliminar y compartir (placeholder).

**Component/Page**: `app/(dashboard)/procedures/[id]/page.tsx`

**User Story**: Como cirujano, quiero ver todos los detalles de un procedimiento registrado incluyendo información del paciente y datos médicos.

---

## Acceptance Criteria

- [x] **AC-1**: Muestra todos los datos del procedimiento en cards organizadas
- [x] **AC-2**: Card de información del paciente (nombre, RUT, edad, snapshot clínico)
- [x] **AC-3**: Card de clasificación (ASA, categoría, régimen, roles)
- [x] **AC-4**: Card de datos médicos (diagnóstico, procedimientos, notas)
- [x] **AC-5**: Card de tiempos (fecha, duración, ICU)
- [x] **AC-6**: Card de complicaciones (si las hay)
- [x] **AC-7**: Botones: Editar, Eliminar (con confirmación), Compartir (placeholder)
- [x] **AC-8**: Loading y error states

---

## Technical Notes

### Page Structure
```typescript
// app/(dashboard)/procedures/[id]/page.tsx
"use client";

import { useProcedure } from "@/lib/queries/procedures";
import { useDeleteProcedure } from "@/lib/mutations/procedures";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function ProcedureDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { data: procedure, isLoading, error } = useProcedure(params.id);
  const deleteProcedure = useDeleteProcedure();

  // ... render cards
}
```

### Card Organization
```
┌─ Patient Info Card ─────────────┐
│ Nombre, RUT, Edad                │
│ Snapshot: Peso, Altura, BMI      │
└──────────────────────────────────┘

┌─ Procedure Info Card ───────────┐
│ Procedimientos: [array]          │
│ Diagnóstico                      │
│ Notas                            │
└──────────────────────────────────┘

┌─ Classification Card ───────────┐
│ ASA, Categoría, Régimen          │
│ Rol principal, Rol cirujano      │
│ Requiere UCI: Yes/No             │
└──────────────────────────────────┘

┌─ Timing Card ───────────────────┐
│ Fecha cirugía: DD/MM/YYYY HH:MM  │
│ Duración: X minutos (X horas)    │
└──────────────────────────────────┘

┌─ Post-operative Card ───────────┐
│ Comentarios generales            │
│ Estado recuperación              │
│ Recomendaciones seguimiento      │
└──────────────────────────────────┘

┌─ Complications Card (si aplica) ┐
│ Badge: Complicaciones            │
│ Descripción                      │
└──────────────────────────────────┘
```

### Dependencies
- **Blocked By**:
  - phase3-0003 (Procedure Hooks)
- **Blocks**: None

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/procedures/[id]/page.tsx`
- [x] Importar `useProcedure` hook
- [x] Importar components shadcn/ui

**Implementation - Data Fetching**:
- [x] Implementar `useProcedure(id)` con loading state
- [x] Implementar error handling
- [x] Implementar 404 si procedimiento no existe

**Implementation - UI Cards**:
- [x] Card: Patient Info con link a `/patients/{patient_id}`
- [x] Card: Procedure Info con procedure_names como lista
- [x] Card: Classification con badges para category y ASA
- [x] Card: Timing con formato de fecha/hora y duración convertida a horas
- [x] Card: Post-operative (solo si tiene datos)
- [x] Card: Complications (solo si `has_complications=true`)
- [x] Mostrar snapshot clínico (peso, altura, BMI) del paciente al momento de cirugía

**Implementation - Actions**:
- [x] Botón "Editar" → `/procedures/{id}/edit`
- [x] Botón "Eliminar" con `AlertDialog` de confirmación
- [x] Botón "Compartir" (disabled con tooltip "Disponible en Phase 6")
- [x] Implementar delete con toast y redirect a lista

**Validation**:
- [x] Test: todos los datos se muestran correctamente
- [x] Test: link a paciente funciona
- [x] Test: botón editar navega correctamente
- [x] Test: botón eliminar con confirmación funciona
- [x] Test: responsive en mobile

---

## Notes

- **Snapshot clínico**: Mostrar peso, altura, BMI, edad del paciente **al momento de la cirugía** (campos `patient_*` del procedimiento), no los actuales
- **Procedure names**: Si son múltiples, mostrar como lista numerada o con bullets
- **Duration format**: Convertir minutos a formato legible (ej: "90 min (1.5 hrs)")
- **Date format**: Mostrar fecha y hora en formato local español
- **Empty fields**: Si campos opcionales están null, mostrar "No especificado" o similar

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Página funcional con todos los datos
- [x] Responsive en mobile
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
