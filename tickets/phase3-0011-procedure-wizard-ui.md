# Ticket: Implement Multi-Step Wizard UI for Procedure Form

**ID**: `phase3-0011-procedure-wizard-ui`
**Phase**: Phase 3 - Core Features (Procedures) - UI Enhancement
**Status**: Done
**Priority**: High
**Estimated Time**: 6 hours

---

## Description

Refactorizar el formulario de procedimientos para implementar un wizard multi-paso profesional que coincida con el diseño en `/docs/layouts`. El wizard debe mostrar progreso visual, navegación por pasos, y validación incremental.

**Component/Page**:
- `components/forms/ProcedureWizard.tsx` (nuevo)
- `components/ui/WizardStepIndicator.tsx` (nuevo)
- `app/(dashboard)/procedures/new/page.tsx` (modificar)
- `app/(dashboard)/procedures/[id]/edit/page.tsx` (modificar)

**User Story**: Como usuario médico, quiero completar el registro de procedimientos siguiendo un wizard guiado paso a paso con indicadores visuales claros de mi progreso, para facilitar la carga de información compleja de manera organizada.

---

## Design Reference

Ver archivos de diseño en `/docs/layouts/`:
- `vista-formulario-nuevo-procedimiento-info-paciente.png` - Paso 1
- `vista-formulario-nuevo-procedimiento-2.png` - Paso 4

**Elementos del diseño**:
- Barra de progreso horizontal con porcentaje
- 6 pasos con iconos y labels
- Pasos completados con checkmark verde
- Paso actual resaltado en azul
- Pasos futuros en gris
- Botones "Anterior" y "Siguiente"
- Indicador "Autoguardado activo"

---

## Acceptance Criteria

### Wizard Structure
- [x] **AC-1**: Wizard divide el formulario en 6 pasos claramente definidos
- [x] **AC-2**: Indicador visual muestra "Paso X de 6" y porcentaje de completado
- [x] **AC-3**: Barra de progreso horizontal refleja % de avance
- [x] **AC-4**: Cada paso tiene ícono representativo y label descriptivo
- [x] **AC-5**: Pasos completados muestran checkmark verde ✓
- [x] **AC-6**: Paso actual está resaltado en azul
- [x] **AC-7**: Pasos futuros están en gris/deshabilitado

### Navigation
- [x] **AC-8**: Botón "Siguiente" avanza al siguiente paso
- [x] **AC-9**: Botón "Anterior" retrocede al paso previo
- [x] **AC-10**: Botón "Siguiente" está deshabilitado si el paso actual no es válido
- [x] **AC-11**: En el último paso, botón "Siguiente" cambia a "Guardar Procedimiento"
- [x] **AC-12**: No se puede avanzar sin completar campos requeridos del paso actual

### Steps Content
- [x] **AC-13**: **Paso 1 - Información del Paciente**: Búsqueda y selección de paciente (existente en ProcedureForm)
- [x] **AC-14**: **Paso 2 - Datos Físicos y Clasificación**: Peso, altura, edad, IMC, ASA classification, régimen de salud (extraído de datos del paciente)
- [x] **AC-15**: **Paso 3 - Clasificación Médica**: Categoría del procedimiento
- [x] **AC-16**: **Paso 4 - Información Médica**: Diagnóstico, procedimientos a realizar (array), fecha, duración
- [x] **AC-17**: **Paso 5 - Equipo Médico**: Rol principal, rol del cirujano, requiere UCI
- [x] **AC-18**: **Paso 6 - Post-Operatorio**: Estado de recuperación, recomendaciones, complicaciones

### Data Handling
- [x] **AC-19**: Datos del paciente seleccionado se propagan a Paso 2 (peso, altura, edad son readonly)
- [x] **AC-20**: IMC se calcula automáticamente desde peso/altura del paciente
- [x] **AC-21**: Formulario preserva datos al navegar entre pasos
- [x] **AC-22**: Validación ocurre por paso, no por todo el formulario
- [x] **AC-23**: En modo "edit", Paso 1 muestra paciente como readonly (no modificable)

---

## Technical Notes

### Wizard Steps Definition

```typescript
const PROCEDURE_WIZARD_STEPS = [
  {
    id: 1,
    key: 'patient-info',
    label: 'Información del Paciente',
    icon: User,
    description: 'Seleccione o busque el paciente',
    fields: ['patient_id']
  },
  {
    id: 2,
    key: 'physical-data',
    label: 'Datos Físicos y Edad',
    icon: Activity,
    description: 'Datos extraídos del paciente',
    fields: [], // Readonly from patient
    autoFilled: true
  },
  {
    id: 3,
    key: 'medical-classification',
    label: 'Clasificación Médica',
    icon: ClipboardList,
    description: 'Categoría y clasificación ASA',
    fields: ['procedure_category', 'asa_classification', 'health_regime']
  },
  {
    id: 4,
    key: 'medical-info',
    label: 'Información Médica',
    icon: FileText,
    description: 'Diagnóstico y procedimientos',
    fields: ['diagnosis', 'procedure_names', 'surgery_date', 'duration_minutes', 'notes']
  },
  {
    id: 5,
    key: 'medical-team',
    label: 'Equipo Médico',
    icon: Users,
    description: 'Roles del equipo médico',
    fields: ['main_role', 'surgeon_role', 'requires_icu']
  },
  {
    id: 6,
    key: 'post-operative',
    label: 'Post-Operatorio',
    icon: Heart,
    description: 'Recuperación y complicaciones',
    fields: ['general_comments', 'recovery_status', 'followup_recommendations', 'has_complications', 'complications_description']
  }
];
```

### WizardStepIndicator Component

```typescript
interface WizardStepIndicatorProps {
  steps: WizardStep[];
  currentStep: number;
  completedSteps: number[];
}

export function WizardStepIndicator({ steps, currentStep, completedSteps }: WizardStepIndicatorProps) {
  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="mb-8">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">
          Paso {currentStep} de {steps.length}
        </span>
        <span className="text-sm font-semibold text-blue-600">
          {progressPercentage}% completado
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-gray-200 rounded-full mb-6">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Step Icons */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isPending = !isCompleted && !isCurrent;

          return (
            <div key={step.id} className="flex flex-col items-center">
              {/* Icon */}
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center mb-2",
                isCompleted && "bg-green-100 text-green-600",
                isCurrent && "bg-blue-100 text-blue-600",
                isPending && "bg-gray-100 text-gray-400"
              )}>
                {isCompleted ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <step.icon className="h-6 w-6" />
                )}
              </div>

              {/* Label */}
              <span className={cn(
                "text-xs text-center max-w-[80px]",
                isCurrent && "font-semibold text-blue-600",
                isPending && "text-gray-500"
              )}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### ProcedureWizard Component Structure

```typescript
interface ProcedureWizardProps {
  mode?: 'create' | 'edit';
  initialData?: Procedure;
  onSubmit: (data: ProcedureCreateFormData) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export function ProcedureWizard({ mode = 'create', initialData, onSubmit, onCancel, isSubmitting }: ProcedureWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const form = useForm<ProcedureCreateFormData>({
    resolver: zodResolver(procedureCreateSchema),
    defaultValues: initialData || {}
  });

  // Validate current step
  const validateStep = async (stepNumber: number): Promise<boolean> => {
    const step = PROCEDURE_WIZARD_STEPS.find(s => s.id === stepNumber);
    if (!step) return true;

    const isValid = await form.trigger(step.fields as any);
    return isValid;
  };

  // Handle next
  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (!isValid) return;

    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }

    if (currentStep < PROCEDURE_WIZARD_STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      form.handleSubmit(onSubmit)();
    }
  };

  // Handle previous
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return <PatientInfoStep form={form} mode={mode} />;
      case 2: return <PhysicalDataStep patient={selectedPatient} />;
      case 3: return <MedicalClassificationStep form={form} />;
      case 4: return <MedicalInfoStep form={form} />;
      case 5: return <MedicalTeamStep form={form} />;
      case 6: return <PostOperativeStep form={form} />;
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Nuevo Procedimiento Médico</h1>
        <p className="text-gray-600">Complete la información del procedimiento paso a paso</p>
      </div>

      {/* Step Indicator */}
      <WizardStepIndicator
        steps={PROCEDURE_WIZARD_STEPS}
        currentStep={currentStep}
        completedSteps={completedSteps}
      />

      {/* Step Content */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <FormProvider {...form}>
            {renderStepContent()}
          </FormProvider>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Anterior
        </Button>

        <Button
          type="button"
          onClick={handleNext}
          disabled={isSubmitting}
        >
          {currentStep === PROCEDURE_WIZARD_STEPS.length ? (
            <>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Guardar Procedimiento
            </>
          ) : (
            <>
              Siguiente
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {/* Auto-save indicator */}
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-500">
          <Save className="inline h-4 w-4 mr-1" />
          Autoguardado activo
        </p>
      </div>
    </div>
  );
}
```

### Physical Data Step (Step 2)

**Importante**: Este paso muestra datos del paciente seleccionado en Paso 1:

```typescript
interface PhysicalDataStepProps {
  patient: Patient | null;
}

function PhysicalDataStep({ patient }: PhysicalDataStepProps) {
  if (!patient) {
    return (
      <div className="text-center py-8 text-gray-500">
        Primero debe seleccionar un paciente en el paso anterior
      </div>
    );
  }

  // Calculate BMI
  const bmi = patient.weight && patient.height
    ? (patient.weight / Math.pow(patient.height / 100, 2)).toFixed(1)
    : null;

  // Calculate age from date_of_birth
  const age = patient.date_of_birth
    ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
    : null;

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          <Info className="inline h-4 w-4 mr-1" />
          Los siguientes datos son extraídos del registro del paciente y no pueden modificarse.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ReadonlyField label="Peso" value={`${patient.weight} kg`} />
        <ReadonlyField label="Altura" value={`${patient.height} cm`} />
        <ReadonlyField label="Edad" value={age ? `${age} años` : 'No disponible'} />
        <ReadonlyField label="IMC" value={bmi ? `${bmi} kg/m²` : 'No disponible'} />
      </div>

      {/* Age classification (Pediatric, Adult, Geriatric) */}
      <ReadonlyField
        label="Clasificación de Edad"
        value={
          age && age < 18 ? 'Pediátrico' :
          age && age >= 65 ? 'Geriátrico' :
          'Adulto'
        }
      />
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
        {value}
      </div>
    </div>
  );
}
```

### Dependencies
- **Modifies**:
  - `ProcedureForm.tsx` - Se convierte en componente interno usado por el wizard
- **Creates**:
  - `ProcedureWizard.tsx`
  - `WizardStepIndicator.tsx`
  - Step components (PatientInfoStep, PhysicalDataStep, etc.)
- **Uses**:
  - Existing validation schemas
  - Existing Patient and Procedure types
  - shadcn/ui components (Card, Button, etc.)

---

## Implementation Checklist

### Setup
- [ ] Crear `components/forms/ProcedureWizard.tsx`
- [ ] Crear `components/ui/WizardStepIndicator.tsx`
- [ ] Crear directorio `components/forms/wizard-steps/`
- [ ] Importar iconos necesarios de lucide-react

### WizardStepIndicator Component
- [ ] Implementar barra de progreso con porcentaje
- [ ] Implementar grid de pasos con iconos
- [ ] Implementar estados visuales (completed/current/pending)
- [ ] Implementar animaciones de transición
- [ ] Hacer responsive (stack vertical en mobile)

### ProcedureWizard Component
- [ ] Implementar state management (currentStep, completedSteps)
- [ ] Implementar validación por paso con `form.trigger()`
- [ ] Implementar navegación (handleNext, handlePrevious)
- [ ] Implementar renderizado condicional de pasos
- [ ] Implementar lógica de botón final (Guardar vs Siguiente)

### Step Components
- [ ] **PatientInfoStep**: Extraer del ProcedureForm actual (búsqueda de paciente)
- [ ] **PhysicalDataStep**: Mostrar datos readonly del paciente (peso, altura, edad, IMC)
- [ ] **MedicalClassificationStep**: procedure_category, asa_classification, health_regime
- [ ] **MedicalInfoStep**: diagnosis, procedure_names, surgery_date, duration_minutes, notes
- [ ] **MedicalTeamStep**: main_role, surgeon_role, requires_icu
- [ ] **PostOperativeStep**: recovery_status, followup_recommendations, complications

### Integration
- [ ] Modificar `/procedures/new/page.tsx` para usar `ProcedureWizard`
- [ ] Modificar `/procedures/[id]/edit/page.tsx` para usar `ProcedureWizard` con mode="edit"
- [ ] Asegurar que la navegación entre pasos preserva datos del formulario
- [ ] Implementar paso 2 con datos auto-poblados desde el paciente seleccionado

### Patient Data Extraction (Step 2)
- [ ] Obtener peso del paciente desde `selectedPatient.weight`
- [ ] Obtener altura del paciente desde `selectedPatient.height`
- [ ] Calcular edad desde `selectedPatient.date_of_birth`
- [ ] Calcular IMC: `weight / (height/100)^2`
- [ ] Determinar clasificación de edad (pediátrico/adulto/geriátrico)
- [ ] Mostrar todos los campos como readonly

### Testing
- [ ] Test: navegación entre pasos funciona correctamente
- [ ] Test: validación bloquea avance si paso incompleto
- [ ] Test: datos se preservan al ir y volver entre pasos
- [ ] Test: paso 2 muestra datos correctos del paciente seleccionado
- [ ] Test: modo edit funciona correctamente con wizard
- [ ] Test: botón final muestra "Guardar" en último paso
- [ ] Test: responsive funciona en mobile

---

## Notes

### Important Considerations

1. **Datos del Paciente**: El Paso 2 extrae peso, altura, edad, IMC automáticamente del paciente seleccionado en Paso 1. Estos campos son **readonly** y no modificables.

2. **Validación Incremental**: Solo validar los campos del paso actual, no todo el formulario. Usar `form.trigger(fields)` para validación parcial.

3. **Preservación de Datos**: React Hook Form mantiene el state completo del formulario, solo cambia qué campos se muestran.

4. **Modo Edit**: En modo edit, el Paso 1 debe mostrar el paciente asociado como readonly (no se puede cambiar el paciente de un procedimiento existente).

5. **Progress Calculation**: Porcentaje = (pasos completados / total pasos) * 100

6. **Auto-save**: Por ahora solo mostrar el indicador visual, implementación real en Phase 4.

7. **Responsive Design**: En mobile (<768px), los iconos de pasos deben ser más pequeños o stack verticalmente.

8. **Accessibility**: Asegurar navegación por teclado (Tab, Enter) y ARIA labels apropiados.

---

## Definition of Done

- [ ] Todos los Acceptance Criteria cumplidos
- [ ] Todos los items del Implementation Checklist completados
- [ ] TypeScript compila sin errores
- [ ] Wizard funciona en modo create y edit
- [ ] Validación por paso funciona correctamente
- [ ] Datos del paciente se extraen correctamente en Paso 2
- [ ] UI coincide con el diseño en `/docs/layouts`
- [ ] Responsive design funciona en mobile y tablet
- [ ] Código sigue patterns de TECHNICAL-GUIDE.md
- [ ] Ticket status actualizado a "Done"
