# Ticket: Crear Patient Edit Page

**ID**: `phase2-0008-patient-edit`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Crear página para editar pacientes existentes usando el PatientForm component pre-poblado con datos actuales, con manejo de errores y redirección a detalle después de actualizar.

**Component/Page**: `app/(dashboard)/patients/[id]/edit/page.tsx`

**User Story**: Como usuario, quiero editar la información de mis pacientes para mantener sus datos actualizados.

---

## Acceptance Criteria

- [x] **AC-1**: Página usa el componente `PatientForm` con datos pre-cargados
- [x] **AC-2**: Submit actualiza paciente vía `useUpdatePatient` mutation
- [x] **AC-3**: Success: muestra toast y redirige a página de detalle
- [x] **AC-4**: Error: muestra mensaje de error del backend
- [x] **AC-5**: Loading state mientras carga datos del paciente
- [x] **AC-6**: Loading state durante submit (botón deshabilitado + spinner)
- [x] **AC-7**: Botón "Cancelar" que vuelve a detalle del paciente
- [x] **AC-8**: Error state si paciente no existe (404)

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients/{id}` - Obtener paciente
  - `PUT /api/v1/patients/{id}` - Actualizar paciente

### Page Structure
```typescript
// app/(dashboard)/patients/[id]/edit/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { usePatient } from "@/lib/queries/patients";
import { useUpdatePatient } from "@/lib/mutations/patients";
import { PatientForm } from "@/components/forms/PatientForm";
import { PatientCreateFormData } from "@/lib/validations/patient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AxiosError } from "axios";

export default function PatientEditPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const patientId = Number(params.id);

  const { data: patient, isLoading, isError } = usePatient(patientId);
  const updatePatient = useUpdatePatient();

  const handleSubmit = async (data: PatientCreateFormData) => {
    try {
      await updatePatient.mutateAsync({
        id: patientId,
        data,
      });
      toast({
        title: "Paciente actualizado",
        description: "Los cambios han sido guardados exitosamente.",
      });
      router.push(`/patients/${patientId}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        toast({
          title: "Error al actualizar paciente",
          description: error.response?.data?.detail || "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (isError || !patient) {
    return <div>Error: Paciente no encontrado</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Editar Paciente</h1>
        <Button variant="outline" onClick={() => router.push(`/patients/${patientId}`)}>
          Cancelar
        </Button>
      </div>

      <div className="mx-auto max-w-2xl">
        <PatientForm
          initialData={patient}
          onSubmit={handleSubmit}
          isSubmitting={updatePatient.isPending}
          submitLabel="Guardar Cambios"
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
- Loading skeleton (mientras carga paciente)

### Dependencies
- **Blocked By**: `phase2-0003-patient-hooks`, `phase2-0005-patient-form`
- **Blocks**: None

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/patients/[id]/edit/page.tsx`
- [x] Importar `PatientForm`, `usePatient`, `useUpdatePatient`, router, toast

**Implementation**:
- [x] Obtener ID de paciente desde params
- [x] Llamar `usePatient(id)` para obtener datos actuales
- [x] Implementar loading state mientras carga paciente
- [x] Implementar error state si paciente no existe
- [x] Implementar `handleSubmit` con try/catch
- [x] Llamar `updatePatient.mutateAsync` con ID y datos
- [x] Manejar success: toast + redirect a `/patients/{id}`
- [x] Manejar error: toast con mensaje de error
- [x] Implementar layout de página con título
- [x] Implementar botón "Cancelar" que navega a `/patients/{id}`
- [x] Pasar `initialData` y props correctos a `PatientForm`

**Validation**:
- [x] Test manual: Formulario se pre-carga con datos del paciente
- [x] Test manual: Actualizar paciente con datos válidos funciona
- [x] Test manual: Success muestra toast y redirige a detalle
- [x] Test manual: Error del backend se muestra correctamente
- [x] Test manual: Botón cancelar funciona
- [x] Test manual: Loading state mientras carga paciente
- [x] Test manual: Loading state durante submit
- [x] Test manual: Error state si ID inválido
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Success Flow
1. Página carga paciente existente
2. Formulario se pre-pobla con datos actuales
3. Usuario modifica campos
4. Click en "Guardar Cambios"
5. PUT request a `/api/v1/patients/{id}`
6. Toast de éxito
7. Redirect a `/patients/{id}` (detalle)

### Error Handling
- Error al cargar paciente: Mostrar mensaje "Paciente no encontrado"
- Error al actualizar: Mostrar error del backend
- No redirigir si hay error en submit
- Usuario puede corregir y reintentar

### Cancel Behavior
- Botón "Cancelar" navega a `/patients/{id}` (detalle)
- Opcional: Confirmación si hay cambios sin guardar (future improvement)

### Loading States
1. **Initial load**: Mostrar skeleton mientras carga datos del paciente
2. **Submit**: Botón con spinner, deshabilitado

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Formulario se pre-carga correctamente
- [x] Actualizar paciente funciona end-to-end
- [x] Success y error flows funcionan correctamente
- [x] Toast notifications funcionan
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
