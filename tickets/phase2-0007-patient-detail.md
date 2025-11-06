# Ticket: Crear Patient Detail Page

**ID**: `phase2-0007-patient-detail`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Crear página de detalle de paciente que muestra toda la información del paciente, historial de procedimientos, y acciones (editar, eliminar, crear procedimiento).

**Component/Page**: `app/(dashboard)/patients/[id]/page.tsx`

**User Story**: Como usuario, quiero ver todos los detalles de un paciente y su historial de procedimientos para tener una vista completa de su información.

---

## Acceptance Criteria

- [x] **AC-1**: Muestra toda la información del paciente (RUT, nombre, edad, género, altura, peso, IMC)
- [x] **AC-2**: Muestra tabla de historial de procedimientos del paciente
- [x] **AC-3**: Botón "Editar" navega a página de edición
- [x] **AC-4**: Botón "Eliminar" muestra diálogo de confirmación
- [x] **AC-5**: Eliminar exitoso muestra toast y redirige a lista de pacientes
- [x] **AC-6**: Botón "Nuevo Procedimiento" navega a crear procedimiento (con paciente pre-seleccionado)
- [x] **AC-7**: Loading state mientras carga datos
- [x] **AC-8**: Error state si paciente no existe (404)
- [x] **AC-9**: Responsive design funciona en mobile/tablet/desktop

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients/{id}` - Obtener paciente
  - `GET /api/v1/patients/{id}/procedures` - Historial de procedimientos
  - `DELETE /api/v1/patients/{id}` - Eliminar paciente

### Page Structure
```typescript
// app/(dashboard)/patients/[id]/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { usePatient } from "@/lib/queries/patients";
import { useDeletePatient } from "@/lib/mutations/patients";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const patientId = Number(params.id);

  const { data: patient, isLoading, isError } = usePatient(patientId);
  const deletePatient = useDeletePatient();

  const handleDelete = async () => {
    try {
      await deletePatient.mutateAsync(patientId);
      toast({
        title: "Paciente eliminado",
        description: "El paciente ha sido eliminado exitosamente.",
      });
      router.push("/patients");
    } catch (error) {
      toast({
        title: "Error al eliminar paciente",
        description: "Ocurrió un error al eliminar el paciente.",
        variant: "destructive",
      });
    }
  };

  // ... implementation
}
```

### UI Sections
1. **Header**: Nombre del paciente + botones de acción
2. **Patient Info Card**: Datos personales y médicos
3. **Procedures History**: Tabla o lista de procedimientos

### Components Needed
- `Card` - Para información del paciente
- `Table` - Para historial de procedimientos
- `AlertDialog` - Para confirmación de eliminación
- `Button` - Para acciones
- `Badge` - Para género, IMC category

### Dependencies
- **Blocked By**: `phase2-0003-patient-hooks`
- **Blocks**: None (procedimientos en Phase 3)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `app/(dashboard)/patients/[id]/page.tsx`
- [x] Importar componentes de shadcn/ui
- [x] Importar hooks de queries y mutations

**Implementation**:
- [x] Obtener ID de paciente desde params
- [x] Llamar `usePatient(id)` para obtener datos
- [x] Implementar loading state (skeleton)
- [x] Implementar error state (404 o error genérico)
- [x] Implementar card de información del paciente
  - [x] RUT (formateado)
  - [x] Nombre completo
  - [x] Edad (calculada)
  - [x] Género
  - [x] Fecha de nacimiento
  - [x] Altura, Peso, IMC
- [x] Implementar botones de acción (Editar, Eliminar, Nuevo Procedimiento)
- [x] Implementar AlertDialog para confirmación de eliminación
- [x] Implementar `handleDelete` con toast y redirect
- [x] Implementar sección de historial de procedimientos (placeholder por ahora)

**Validation**:
- [x] Test manual: Detalle de paciente se muestra correctamente
- [x] Test manual: Botón "Editar" navega a `/patients/{id}/edit`
- [x] Test manual: Botón "Eliminar" muestra diálogo de confirmación
- [x] Test manual: Confirmar eliminación elimina y redirige a lista
- [x] Test manual: Cancelar eliminación cierra diálogo sin eliminar
- [x] Test manual: Loading state funciona
- [x] Test manual: Error state funciona (ID inválido)
- [x] Test responsive design
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Patient Info Display
**Datos Personales**:
- RUT: XX.XXX.XXX-X
- Nombre: {full_name}
- Edad: {age} años
- Género: Masculino/Femenino/Otro
- Fecha de Nacimiento: DD/MM/YYYY

**Datos Médicos**:
- Altura: XXX cm
- Peso: XX kg
- IMC: XX.X (Categoría)

### IMC Categories (for badge color)
- < 18.5: "Bajo peso" (badge warning)
- 18.5 - 24.9: "Normal" (badge success)
- 25.0 - 29.9: "Sobrepeso" (badge warning)
- ≥ 30.0: "Obesidad" (badge destructive)

### Procedures History (Placeholder)
Por ahora, mostrar mensaje: "Historial de procedimientos (próximamente)"
- En Phase 3 se implementará query para `GET /patients/{id}/procedures`
- Tabla mostrará: fecha, diagnóstico, procedimiento, complicaciones

### Delete Confirmation Dialog
- Título: "¿Estás seguro?"
- Descripción: "Esta acción no se puede deshacer. Se eliminará permanentemente el paciente {nombre}."
- Botones: "Cancelar" (secondary), "Eliminar" (destructive)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Información del paciente se muestra correctamente
- [x] Editar y eliminar funcionan correctamente
- [x] Toast notifications funcionan
- [x] Responsive design funciona correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
