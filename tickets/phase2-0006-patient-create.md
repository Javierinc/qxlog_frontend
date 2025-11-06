# Ticket: Crear Patient Create Page

**ID**: `phase2-0006-patient-create`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Crear página para crear nuevos pacientes usando el PatientForm component, con manejo de errores y redirección a detalle después de crear exitosamente.

**Component/Page**: `app/(dashboard)/patients/new/page.tsx`

**User Story**: Como usuario, quiero crear nuevos pacientes con un formulario validado para mantener mi registro de pacientes actualizado.

---

## Acceptance Criteria

- [x] **AC-1**: Página usa el componente `PatientForm`
- [x] **AC-2**: Submit crea paciente vía `useCreatePatient` mutation
- [x] **AC-3**: Success: muestra toast y redirige a página de detalle del paciente creado
- [x] **AC-4**: Error: muestra mensaje de error del backend
- [x] **AC-5**: Loading state durante submit (botón deshabilitado + spinner)
- [x] **AC-6**: Breadcrumb o título "Nuevo Paciente" visible
- [x] **AC-7**: Botón "Cancelar" que vuelve a lista de pacientes

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `POST /api/v1/patients` - Crear paciente

### Page Structure
```typescript
// app/(dashboard)/patients/new/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useCreatePatient } from "@/lib/mutations/patients";
import { PatientForm } from "@/components/forms/PatientForm";
import { PatientCreateFormData } from "@/lib/validations/patient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AxiosError } from "axios";

export default function PatientCreatePage() {
  const router = useRouter();
  const { toast } = useToast();
  const createPatient = useCreatePatient();

  const handleSubmit = async (data: PatientCreateFormData) => {
    try {
      const patient = await createPatient.mutateAsync(data);
      toast({
        title: "Paciente creado",
        description: `${patient.full_name} ha sido creado exitosamente.`,
      });
      router.push(`/patients/${patient.id}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        toast({
          title: "Error al crear paciente",
          description: error.response?.data?.detail || "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Nuevo Paciente</h1>
        <Button variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>

      <div className="mx-auto max-w-2xl">
        <PatientForm
          onSubmit={handleSubmit}
          isSubmitting={createPatient.isPending}
          submitLabel="Crear Paciente"
        />
      </div>
    </div>
  );
}
```

### UI Components Needed
- `PatientForm` (from ticket 2-5)
- `Button` - Para cancelar
- `useToast` - Para notificaciones

### Dependencies
- **Blocked By**: `phase2-0003-patient-hooks`, `phase2-0005-patient-form`
- **Blocks**: None

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/patients/new/page.tsx`
- [x] Importar `PatientForm`, `useCreatePatient`, router, toast

**Implementation**:
- [x] Implementar `handleSubmit` con try/catch
- [x] Llamar `createPatient.mutateAsync` con datos del formulario
- [x] Manejar success: toast + redirect a `/patients/{id}`
- [x] Manejar error: toast con mensaje de error
- [x] Implementar layout de página con título
- [x] Implementar botón "Cancelar" que navega a `/patients`
- [x] Pasar props correctos a `PatientForm`

**Validation**:
- [x] Test manual: Crear paciente con datos válidos funciona
- [x] Test manual: Success muestra toast y redirige a detalle
- [x] Test manual: Error del backend se muestra correctamente
- [x] Test manual: Botón cancelar funciona
- [x] Test manual: Loading state durante submit
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Success Flow
1. Usuario llena formulario
2. Click en "Crear Paciente"
3. POST request a `/api/v1/patients`
4. Backend retorna paciente creado con ID
5. Toast de éxito
6. Redirect a `/patients/{id}` (detalle)

### Error Handling
- Mostrar error del backend si está disponible
- Error genérico si no hay mensaje específico
- No redirigir si hay error
- Usuario puede corregir y reintentar

### Cancel Behavior
- Botón "Cancelar" usa `router.back()` o navega a `/patients`
- Opcional: Confirmación si hay datos sin guardar (future improvement)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Crear paciente funciona end-to-end
- [x] Success y error flows funcionan correctamente
- [x] Toast notifications funcionan
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
