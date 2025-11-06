# Ticket: Crear Patient Form Component

**ID**: `phase2-0005-patient-form`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Crear componente de formulario reutilizable para crear y editar pacientes, con validación en tiempo real de RUT, campos obligatorios, y cálculo automático de IMC.

**Component/Page**: `components/forms/PatientForm.tsx`

**User Story**: Como usuario, quiero un formulario intuitivo para crear/editar pacientes con validación de RUT chileno y cálculo automático de IMC.

---

## Acceptance Criteria

- [x] **AC-1**: Formulario incluye todos los campos: RUT, nombre, fecha nacimiento, género, altura, peso
- [x] **AC-2**: Validación de RUT con módulo 11 en tiempo real
- [x] **AC-3**: IMC se calcula automáticamente cuando hay altura y peso (display only)
- [x] **AC-4**: Errores de validación se muestran debajo de cada campo
- [x] **AC-5**: Botón submit deshabilitado mientras hay errores de validación
- [x] **AC-6**: Componente es reutilizable para create y edit modes
- [x] **AC-7**: Loading state durante submit (botón con spinner)
- [x] **AC-8**: Responsive design funciona en mobile/tablet/desktop

---

## Technical Notes

### API Integration
- No hace llamadas API directamente
- Recibe `onSubmit` callback como prop
- Será usado por páginas create y edit

### Component Structure
```typescript
// components/forms/PatientForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { patientCreateSchema, PatientCreateFormData } from "@/lib/validations/patient";
import { Patient } from "@/types/patient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PatientFormProps {
  initialData?: Patient;
  onSubmit: (data: PatientCreateFormData) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function PatientForm({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Guardar",
}: PatientFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PatientCreateFormData>({
    resolver: zodResolver(patientCreateSchema),
    defaultValues: initialData ? {
      rut: initialData.rut,
      full_name: initialData.full_name,
      date_of_birth: initialData.date_of_birth,
      gender: initialData.gender,
      height: initialData.height,
      weight: initialData.weight,
    } : undefined,
  });

  // Watch height and weight for BMI calculation
  const height = watch("height");
  const weight = watch("weight");
  const bmi = height && weight ? (weight / ((height / 100) ** 2)).toFixed(1) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Form fields */}
    </form>
  );
}
```

### Form Fields
1. **RUT** (required) - Input con validación módulo 11
2. **Nombre Completo** (required) - Input text, max 200 chars
3. **Fecha de Nacimiento** (required) - Input date
4. **Género** (required) - Select: M, F, Otro
5. **Altura** (optional) - Input number (cm)
6. **Peso** (optional) - Input number (kg)
7. **IMC** (calculated, display only) - Badge o texto

### Dependencies
- **Blocked By**: `phase2-0002-patient-validations`
- **Blocks**: `phase2-0006-patient-create`, `phase2-0008-patient-edit`

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `components/forms/PatientForm.tsx`
- [x] Importar shadcn/ui components (Button, Input, Label, Select)
- [x] Importar React Hook Form y Zod resolver
- [x] Importar schema de validación

**Implementation**:
- [x] Implementar interface `PatientFormProps`
- [x] Configurar useForm con zodResolver y defaultValues
- [x] Implementar campo RUT con validación
- [x] Implementar campo Nombre Completo
- [x] Implementar campo Fecha de Nacimiento (input type="date")
- [x] Implementar Select de Género (M/F/Otro)
- [x] Implementar campo Altura (number)
- [x] Implementar campo Peso (number)
- [x] Implementar cálculo automático de IMC
- [x] Implementar display de IMC (si hay altura y peso)
- [x] Implementar mensajes de error debajo de cada campo
- [x] Implementar botón submit con loading state
- [x] Implementar responsive layout (grid en desktop, stack en mobile)

**Validation**:
- [x] Test manual: RUT válido pasa validación
- [x] Test manual: RUT inválido muestra error
- [x] Test manual: Campos requeridos muestran error si vacíos
- [x] Test manual: IMC se calcula correctamente
- [x] Test manual: Botón submit deshabilitado si hay errores
- [x] Test responsive design en mobile/tablet/desktop
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### BMI Calculation Formula
```
BMI = peso (kg) / (altura (m))²
```
- Altura en cm → dividir por 100 para metros
- Redondear a 1 decimal
- Mostrar solo si ambos valores existen

### BMI Interpretation (optional display)
- < 18.5: Bajo peso
- 18.5 - 24.9: Normal
- 25.0 - 29.9: Sobrepeso
- ≥ 30.0: Obesidad

### RUT Format
- Usuario puede ingresar con o sin puntos/guión
- Validar formato interno
- Opcionalmente formatear en display (XX.XXX.XXX-X)

### Gender Options
```typescript
const genderOptions = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
  { value: 'Otro', label: 'Otro' },
];
```

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Validación de RUT funciona correctamente
- [x] IMC se calcula automáticamente
- [x] Formulario es reutilizable para create/edit
- [x] Responsive design funciona correctamente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
