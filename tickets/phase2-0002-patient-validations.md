# Ticket: Crear Esquemas de Validación Zod para Patients

**ID**: `phase2-0002-patient-validations`
**Phase**: Phase 2 - Core Features (Patients)
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Crear esquemas de validación Zod para formularios de pacientes, incluyendo validación de RUT chileno con módulo 11 y validaciones de fechas.

**Component/Page**: `lib/validations/patient.ts`

**User Story**: Como usuario, quiero que los formularios de pacientes validen mis datos correctamente para evitar errores al guardar.

---

## Acceptance Criteria

- [x] **AC-1**: Schema `patientCreateSchema` creado para formulario de creación
- [x] **AC-2**: Schema `patientUpdateSchema` creado para formulario de edición
- [x] **AC-3**: Validación de RUT chileno con módulo 11 implementada
- [x] **AC-4**: Validación de fecha de nacimiento (no futura, mayor de edad opcional)
- [x] **AC-5**: Validación de height y weight (números positivos)
- [x] **AC-6**: Mensajes de error en español y descriptivos

---

## Technical Notes

### API Integration
- No hay endpoints específicos de validación
- Validación ocurre en el cliente antes de enviar a API

### Validation Schemas
```typescript
// lib/validations/patient.ts
import { z } from "zod";

// Validador de RUT chileno
const validateRut = (rut: string): boolean => {
  // Limpiar RUT (remover puntos y guión)
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '');

  // Separar número y dígito verificador
  const rutNumber = cleanRut.slice(0, -1);
  const verifier = cleanRut.slice(-1).toUpperCase();

  // Calcular dígito verificador con módulo 11
  let sum = 0;
  let multiplier = 2;

  for (let i = rutNumber.length - 1; i >= 0; i--) {
    sum += parseInt(rutNumber[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedVerifier = 11 - (sum % 11);
  const calculatedVerifier =
    expectedVerifier === 11 ? '0' :
    expectedVerifier === 10 ? 'K' :
    expectedVerifier.toString();

  return verifier === calculatedVerifier;
};

export const patientCreateSchema = z.object({
  rut: z.string()
    .min(1, "RUT es requerido")
    .refine(validateRut, "RUT inválido"),
  full_name: z.string()
    .min(1, "Nombre completo es requerido")
    .max(200, "Nombre no puede exceder 200 caracteres"),
  date_of_birth: z.string()
    .min(1, "Fecha de nacimiento es requerida")
    .refine((date) => new Date(date) <= new Date(), "Fecha no puede ser futura"),
  gender: z.enum(['M', 'F', 'Otro'], {
    errorMap: () => ({ message: "Género debe ser M, F u Otro" })
  }),
  height: z.number()
    .positive("Altura debe ser positiva")
    .max(300, "Altura inválida")
    .optional(),
  weight: z.number()
    .positive("Peso debe ser positivo")
    .max(500, "Peso inválido")
    .optional(),
});

export const patientUpdateSchema = patientCreateSchema.partial();

export type PatientCreateFormData = z.infer<typeof patientCreateSchema>;
export type PatientUpdateFormData = z.infer<typeof patientUpdateSchema>;
```

### Components
- Será usado por `PatientForm.tsx` (creado en ticket 2-5)

### Dependencies
- **Blocked By**: `phase2-0001-patient-types`
- **Blocks**: `phase2-0005-patient-form`

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `lib/validations/patient.ts`
- [x] Importar `zod`

**Implementation**:
- [x] Implementar función `validateRut` con algoritmo módulo 11
- [x] Crear `patientCreateSchema` con todas las validaciones
- [x] Crear `patientUpdateSchema` (partial de create)
- [x] Exportar tipos inferidos de schemas
- [x] Agregar mensajes de error en español

**Validation**:
- [x] Test manual: RUT válido pasa validación (ej: 12.345.678-5)
- [x] Test manual: RUT inválido falla validación (ej: 12.345.678-0)
- [x] Test manual: Fecha futura falla validación
- [x] Test manual: Altura/peso negativos fallan validación
- [x] Verificar todos los Acceptance Criteria

---

## Notes

### Algoritmo Módulo 11 para RUT
- RUT formato: XX.XXX.XXX-Y (Y es dígito verificador)
- Multiplicadores: 2, 3, 4, 5, 6, 7, 2, 3, 4... (de derecha a izquierda)
- Suma de productos módulo 11
- Dígito verificador: 11 - (suma % 11)
- Si resultado es 11 → 0, si es 10 → K

### Ejemplos de RUT válidos
- 12.345.678-5
- 18.765.432-1
- 11.111.111-1

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Validación de RUT funciona correctamente con casos de prueba
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
