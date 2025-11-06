# Ticket: Create Procedure Form Component (Part 1: Patient Selection)

**ID**: `phase3-0005-procedure-form-patient`
**Phase**: Phase 3 - Core Features (Procedures)
**Status**: Done
**Priority**: High
**Estimated Time**: 3 hours

---

## Description

Crear la primera parte del formulario de procedimientos: selección/búsqueda de paciente con opción de crear inline si no existe. Maneja dos modos: paciente existente vs nuevo paciente.

**Component/Page**: `components/forms/ProcedureForm.tsx` (Part 1)

**User Story**: Como usuario, quiero buscar un paciente existente o crear uno nuevo al registrar un procedimiento.

---

## Acceptance Criteria

- [x] **AC-1**: Usa `PatientSearchInput` para buscar paciente
- [x] **AC-2**: Al seleccionar paciente, muestra nombre en readonly y guarda `patient_id`
- [x] **AC-3**: Si selecciona "Crear nuevo", muestra campos inline: RUT, full_name, date_of_birth, gender
- [x] **AC-4**: Campos de paciente nuevo con validación (RUT opcional, gender requerido)
- [x] **AC-5**: Botón "Cambiar paciente" permite buscar otro
- [x] **AC-6**: Estado del formulario maneja ambos modos correctamente
- [x] **AC-7**: TypeScript tipado con React Hook Form

---

## Technical Notes

### Component Structure
```typescript
// components/forms/ProcedureForm.tsx
interface ProcedureFormProps {
  initialData?: Procedure;
  onSubmit: (data: ProcedureFormData) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

// State management
type PatientMode = 'search' | 'existing' | 'new';

export function ProcedureForm({...props}) {
  const [patientMode, setPatientMode] = useState<PatientMode>('search');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Form con React Hook Form
  const form = useForm<ProcedureFormData>({
    resolver: zodResolver(procedureCreateSchema),
  });

  // ... Part 1: Patient Selection UI
  // ... Part 2: Procedure Fields (next ticket)
}
```

### Form Data Structure
```typescript
interface ProcedureFormData {
  // Patient (either ID or inline data)
  patient_id?: string;
  patient_inline?: {
    rut?: string;
    full_name: string;
    date_of_birth?: string;
    gender: Gender;
  };

  // Procedure fields (Part 2)
  // ... resto de campos
}
```

### Dependencies
- **Blocked By**:
  - phase3-0001 (Types)
  - phase3-0002 (Validations)
  - phase3-0004 (Patient Search Component)
- **Blocks**:
  - phase3-0006 (Procedure Form Part 2)
  - phase3-0007 (Procedure Create Page)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `components/forms/ProcedureForm.tsx`
- [x] Importar `PatientSearchInput`
- [x] Importar `useForm` de react-hook-form
- [x] Importar componentes shadcn/ui necesarios

**Implementation - Patient Selection**:
- [x] Implementar estado `patientMode` (search/existing/new)
- [x] Implementar modo "search": muestra `PatientSearchInput`
- [x] Implementar modo "existing": muestra readonly con botón cambiar
- [x] Implementar modo "new": muestra campos inline (RUT, nombre, fecha, género)
- [x] Conectar con React Hook Form
- [x] Validar campos de paciente nuevo con Zod

**UI/UX**:
- [x] Sección con título "Paciente"
- [x] Transiciones smooth entre modos
- [x] Estados disabled cuando `isSubmitting`
- [x] Responsive design

**Validation**:
- [x] Test: seleccionar paciente existente guarda `patient_id`
- [x] Test: crear nuevo guarda `patient_inline` data
- [x] Test: cambiar paciente limpia datos previos
- [x] Test: validación funciona en ambos modos

---

## Notes

- **Dos modos**: Existing patient (solo `patient_id`) vs New patient (inline data)
- **Backend handling**: El backend creará el paciente automáticamente si recibe `patient_inline`
- **Validación inline**: Reutilizar `patientCreateSchema` para validar campos inline
- **UX**: Mostrar claramente qué paciente está seleccionado antes de continuar con procedure fields

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Part 1 funcional y testeado manualmente
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
