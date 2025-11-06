# Ticket: Create Procedure Create Page

**ID**: `phase3-0007-procedure-create`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Crear la página para registrar nuevos procedimientos quirúrgicos. Usa ProcedureForm completo, maneja creación de paciente inline si es necesario, y redirige al detalle después del éxito.

**Component/Page**: `app/(dashboard)/procedures/new/page.tsx`

**User Story**: Como cirujano, quiero registrar un procedimiento quirúrgico que ya realicé, con opción de crear el paciente si no existe.

---

## Acceptance Criteria

- [x] **AC-1**: Página en ruta `/procedures/new`
- [x] **AC-2**: Usa `ProcedureForm` component
- [x] **AC-3**: Si paciente inline, primero crea paciente, luego procedimiento
- [x] **AC-4**: Si paciente existente, solo crea procedimiento
- [x] **AC-5**: Success toast con nombre del paciente
- [x] **AC-6**: Redirige a `/procedures/{id}` después de crear
- [x] **AC-7**: Error handling con toast destructive
- [x] **AC-8**: Botón "Cancelar" redirige a `/procedures`

---

## Technical Notes

### Page Structure
```typescript
// app/(dashboard)/procedures/new/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useCreateProcedure } from "@/lib/mutations/procedures";
import { useCreatePatient } from "@/lib/mutations/patients";
import { ProcedureForm } from "@/components/forms/ProcedureForm";
import { useToast } from "@/hooks/use-toast";

export default function ProcedureCreatePage() {
  const router = useRouter();
  const { toast } = useToast();
  const createProcedure = useCreateProcedure();
  const createPatient = useCreatePatient();

  const handleSubmit = async (data: ProcedureFormData) => {
    try {
      let patientId = data.patient_id;

      // Si hay patient_inline, crear paciente primero
      if (data.patient_inline) {
        const newPatient = await createPatient.mutateAsync(data.patient_inline);
        patientId = newPatient.id;
      }

      // Crear procedimiento
      const procedure = await createProcedure.mutateAsync({
        ...data,
        patient_id: patientId!,
      });

      toast({
        title: "Procedimiento creado",
        description: `Procedimiento registrado exitosamente.`,
      });

      router.push(`/procedures/${procedure.id}`);
    } catch (error) {
      // Error handling...
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Registrar Procedimiento</h1>
        <p className="text-muted-foreground">
          Registra un procedimiento quirúrgico ya realizado
        </p>
      </div>

      <ProcedureForm
        onSubmit={handleSubmit}
        onCancel={() => router.push("/procedures")}
        isSubmitting={createProcedure.isPending || createPatient.isPending}
      />
    </div>
  );
}
```

### Dependencies
- **Blocked By**:
  - phase3-0003 (Procedure Hooks)
  - phase3-0005 (Procedure Form Part 1)
  - phase3-0006 (Procedure Form Part 2)
- **Blocks**: None (independent)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/procedures/new/page.tsx`
- [x] Importar `ProcedureForm`
- [x] Importar mutation hooks

**Implementation**:
- [x] Implementar `handleSubmit` con lógica de patient inline
- [x] Crear paciente primero si `patient_inline` existe
- [x] Usar `patient_id` resultante para crear procedimiento
- [x] Implementar error handling con try/catch
- [x] Implementar success toast
- [x] Implementar redirect a detalle
- [x] Implementar botón cancelar

**UI/UX**:
- [x] Header con título y descripción
- [x] Loading state mientras crea (isSubmitting)
- [x] Error toast con mensaje claro

**Validation**:
- [x] Test: crear procedimiento con paciente existente funciona
- [x] Test: crear procedimiento + paciente inline funciona
- [x] Test: error muestra toast correcto
- [x] Test: redirect funciona después de éxito
- [x] Test: cancelar regresa a lista

---

## Notes

- **Orden de creación**: Paciente primero, luego procedimiento (si inline)
- **Transaction-like**: Aunque no es transaction real, fallar en crear procedimiento después de crear paciente es aceptable (paciente queda creado)
- **Toast message**: Mostrar nombre del procedimiento y paciente para confirmar
- **Loading state**: `isSubmitting` debe ser true durante ambas mutations si inline

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Página funcional end-to-end
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
