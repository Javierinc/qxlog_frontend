# Ticket: Create Procedure Edit Page

**ID**: `phase3-0010-procedure-edit`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Crear página de edición de procedimientos reutilizando ProcedureForm. El paciente asociado NO puede cambiarse (readonly), solo los datos del procedimiento pueden actualizarse.

**Component/Page**: `app/(dashboard)/procedures/[id]/edit/page.tsx`

**User Story**: Como cirujano, quiero editar los datos de un procedimiento ya registrado, excepto el paciente asociado.

---

## Acceptance Criteria

- [x] **AC-1**: Página en ruta `/procedures/[id]/edit`
- [x] **AC-2**: Usa `ProcedureForm` con `initialData`
- [x] **AC-3**: Información del paciente mostrada en readonly (no editable)
- [x] **AC-4**: Todos los campos del procedimiento editables
- [x] **AC-5**: Success toast con nombre del procedimiento
- [x] **AC-6**: Redirige a `/procedures/{id}` después de actualizar
- [x] **AC-7**: Error handling con toast destructive
- [x] **AC-8**: Botón "Cancelar" redirige a detalle

---

## Technical Notes

### Page Structure
```typescript
// app/(dashboard)/procedures/[id]/edit/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useProcedure } from "@/lib/queries/procedures";
import { useUpdateProcedure } from "@/lib/mutations/procedures";
import { ProcedureForm } from "@/components/forms/ProcedureForm";
import { useToast } from "@/hooks/use-toast";

export default function ProcedureEditPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: procedure, isLoading, error } = useProcedure(params.id);
  const updateProcedure = useUpdateProcedure();

  const handleSubmit = async (data: ProcedureFormData) => {
    try {
      const updated = await updateProcedure.mutateAsync({
        id: params.id,
        data,
      });

      toast({
        title: "Procedimiento actualizado",
        description: `Los cambios han sido guardados exitosamente.`,
      });

      router.push(`/procedures/${params.id}`);
    } catch (error) {
      // Error handling...
    }
  };

  if (isLoading) return <LoadingState />;
  if (error || !procedure) return <ErrorState />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar Procedimiento</h1>

      <ProcedureForm
        mode="edit" // Nuevo prop
        initialData={procedure}
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/procedures/${params.id}`)}
        isSubmitting={updateProcedure.isPending}
      />
    </div>
  );
}
```

### ProcedureForm Modifications
```typescript
// Actualizar ProcedureForm.tsx para soportar modo "edit"
interface ProcedureFormProps {
  mode?: 'create' | 'edit'; // Nuevo prop
  initialData?: Procedure;
  // ...
}

// En modo "edit":
// - Sección Patient Selection se muestra readonly con nombre del paciente
// - No se permite cambiar patient_id
// - Resto de campos editables normalmente
```

### Dependencies
- **Blocked By**:
  - phase3-0003 (Procedure Hooks)
  - phase3-0005 (Procedure Form Part 1)
  - phase3-0006 (Procedure Form Part 2)
  - phase3-0009 (Procedure Detail) - para botón editar
- **Blocks**: None

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/procedures/[id]/edit/page.tsx`
- [x] Importar `useProcedure` y `useUpdateProcedure`

**Implementation - Page**:
- [x] Implementar fetch de procedimiento actual
- [x] Implementar `handleSubmit` con update mutation
- [x] Implementar loading state mientras carga procedimiento
- [x] Implementar error state si procedimiento no existe
- [x] Implementar success toast y redirect

**Implementation - Form Modifications**:
- [x] Agregar prop `mode?: 'create' | 'edit'` a ProcedureForm
- [x] En modo "edit", mostrar patient info readonly
- [x] Deshabilitar PatientSearchInput en modo edit
- [x] Pre-llenar todos los campos con `initialData`
- [x] Asegurar que procedure_names array se llena correctamente

**Error Handling**:
- [x] 404 si procedimiento no existe
- [x] 403 si procedimiento no pertenece al usuario
- [x] 422 si validación falla
- [x] Toast con mensaje específico por error

**Validation**:
- [x] Test: cargar procedimiento existente funciona
- [x] Test: patient readonly, no editable
- [x] Test: actualizar campos funciona
- [x] Test: validaciones funcionan (fecha, duración, complications)
- [x] Test: cancelar regresa a detalle sin guardar

---

## Notes

- **Patient immutable**: Una vez creado un procedimiento, el paciente asociado no puede cambiarse (regla de negocio)
- **Partial update**: El backend acepta campos parciales, solo se actualizan los campos enviados
- **initialData**: Asegurar que arrays como `procedure_names` se manejan correctamente
- **Timestamp**: `updated_at` se actualiza automáticamente en el backend

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Página funcional end-to-end
- [x] ProcedureForm soporta modo edit
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
