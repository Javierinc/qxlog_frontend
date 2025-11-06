/**
 * Procedure Wizard Component
 *
 * Multi-step wizard for creating/editing procedures
 * Provides guided step-by-step form with validation and progress tracking
 */

"use client";

import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Activity, ClipboardList, FileText, Users, Heart, ArrowLeft, ArrowRight, Save, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WizardStepIndicator, type WizardStep } from "@/components/ui/WizardStepIndicator";
import {
  PatientInfoStep,
  PhysicalDataStep,
  MedicalClassificationStep,
  MedicalInfoStep,
  MedicalTeamStep,
  PostOperativeStep,
} from "./wizard-steps";
import { procedureCreateSchema, type ProcedureCreateFormData } from "@/lib/validations/procedure";
import type { Procedure, ProcedureCreateInput } from "@/types/procedure";
import type { Patient } from "@/types/patient";

// ============================================================================
// WIZARD STEPS DEFINITION
// ============================================================================

const PROCEDURE_WIZARD_STEPS: WizardStep[] = [
  {
    id: 1,
    key: "patient-info",
    label: "Información del Paciente",
    icon: User,
    description: "Seleccione o busque el paciente",
    fields: ["patient_id"],
  },
  {
    id: 2,
    key: "physical-data",
    label: "Datos Físicos y Edad",
    icon: Activity,
    description: "Datos extraídos del paciente",
    fields: [],
    autoFilled: true,
  },
  {
    id: 3,
    key: "medical-classification",
    label: "Clasificación Médica",
    icon: ClipboardList,
    description: "Categoría y clasificación ASA",
    fields: ["procedure_category", "asa_classification", "health_regime"],
  },
  {
    id: 4,
    key: "medical-info",
    label: "Información Médica",
    icon: FileText,
    description: "Diagnóstico y procedimientos",
    fields: ["diagnosis", "procedure_names", "surgery_date", "duration_minutes"],
  },
  {
    id: 5,
    key: "medical-team",
    label: "Equipo Médico",
    icon: Users,
    description: "Roles del equipo médico",
    fields: ["main_role"],
  },
  {
    id: 6,
    key: "post-operative",
    label: "Post-Operatorio",
    icon: Heart,
    description: "Recuperación y complicaciones",
    fields: [],
  },
];

// ============================================================================
// TYPES
// ============================================================================

interface ProcedureWizardProps {
  mode?: "create" | "edit";
  initialData?: Procedure;
  onSubmit: (data: ProcedureCreateInput) => void; // Receives transformed data with string[]
  onCancel?: () => void;
  isSubmitting?: boolean;
  initialPatientId?: string; // Pre-select patient when coming from patient detail page
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ProcedureWizard({
  mode = "create",
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialPatientId,
}: ProcedureWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Initialize form with react-hook-form
  const form = useForm<ProcedureCreateFormData>({
    resolver: zodResolver(procedureCreateSchema),
    defaultValues: initialData
      ? {
          patient_id: initialData.patient?.id || "",
          procedure_category: initialData.procedure_category,
          procedure_names: initialData.procedure_names?.map((name) => ({
            name: name,
            type: 'custom' as const, // Edit mode doesn't have type info, assume custom
            customId: undefined,
            timesUsed: undefined,
          })) || [],
          diagnosis: initialData.diagnosis,
          notes: initialData.notes || "",
          asa_classification: initialData.asa_classification,
          health_regime: initialData.health_regime,
          requires_icu: initialData.requires_icu || false,
          main_role: initialData.main_role,
          team_members: initialData.team_members?.map((member) => ({
            full_name: member.full_name,
            role: member.role,
            email: null, // Email is not exposed in response
          })) || [],
          surgery_date: initialData.surgery_date
            ? new Date(initialData.surgery_date).toISOString().slice(0, 10)
            : "",
          duration_minutes: initialData.duration_minutes,
          general_comments: initialData.general_comments || "",
          recovery_status: initialData.recovery_status || "",
          followup_recommendations: initialData.followup_recommendations || "",
        }
      : {
          patient_id: initialPatientId || "",
          procedure_category: "",
          procedure_names: [],
          diagnosis: "",
          notes: "",
          asa_classification: "",
          health_regime: "",
          requires_icu: false,
          main_role: "cirujano_principal",
          team_members: [],
          surgery_date: "",
          duration_minutes: 0,
          general_comments: "",
          recovery_status: "",
          followup_recommendations: "",
        },
  });

  // Validate current step
  const validateStep = async (stepNumber: number): Promise<boolean> => {
    const step = PROCEDURE_WIZARD_STEPS.find((s) => s.id === stepNumber);
    if (!step || !step.fields || step.fields.length === 0) {
      // Step 2 (physical data) and Step 6 (post-op) have no required fields
      return true;
    }

    const isValid = await form.trigger(step.fields as any);
    return isValid;
  };

  // Handle next
  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    console.log("Step validation result:", { currentStep, isValid });

    if (!isValid) {
      console.error("Validation failed for step", currentStep);
      console.error("Form errors:", form.formState.errors);
      return;
    }

    // Mark current step as completed
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }

    // Move to next step or submit
    if (currentStep < PROCEDURE_WIZARD_STEPS.length) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // Last step - submit the form
      console.log("Submitting form with data:", form.getValues());
      form.handleSubmit(handleFormSubmit)();
    }
  };

  // Handle previous
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle form submission
  const handleFormSubmit = (data: ProcedureCreateFormData) => {
    // Transform data for backend API
    const transformedData: ProcedureCreateInput = {
      patient_id: data.patient_id,
      procedure_category: data.procedure_category,
      // Transform procedure_names from SelectedProcedure[] to array of strings (names only)
      procedure_names: data.procedure_names.map((item) => item.name),
      diagnosis: data.diagnosis,
      notes: data.notes,
      asa_classification: data.asa_classification,
      health_regime: data.health_regime,
      requires_icu: data.requires_icu,
      main_role: data.main_role,
      // Transform team_members: convert empty string emails to null
      team_members: data.team_members?.map((member) => ({
        full_name: member.full_name,
        role: member.role,
        email: member.email && member.email.trim() !== "" ? member.email : null,
      })),
      // Transform surgery_date from YYYY-MM-DD to ISO datetime with default noon time
      surgery_date: `${data.surgery_date}T12:00:00Z`,
      duration_minutes: data.duration_minutes,
      general_comments: data.general_comments,
      recovery_status: data.recovery_status,
      followup_recommendations: data.followup_recommendations,
    };

    onSubmit(transformedData);
  };

  // Handle patient selection
  const handlePatientSelect = (patient: Patient | null) => {
    setSelectedPatient(patient);
  };

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <PatientInfoStep
            form={form}
            mode={mode}
            onPatientSelect={handlePatientSelect}
          />
        );
      case 2:
        return <PhysicalDataStep patient={selectedPatient} />;
      case 3:
        return <MedicalClassificationStep form={form} />;
      case 4:
        return <MedicalInfoStep form={form} />;
      case 5:
        return <MedicalTeamStep form={form} />;
      case 6:
        return <PostOperativeStep form={form} />;
      default:
        return null;
    }
  };

  const isLastStep = currentStep === PROCEDURE_WIZARD_STEPS.length;

  return (
    <FormProvider {...form}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">
            {mode === "edit" ? "Editar" : "Nuevo"} Procedimiento Médico
          </h1>
          <p className="text-gray-600">
            Complete la información del procedimiento paso a paso
          </p>
        </div>

        {/* Step Indicator */}
        <WizardStepIndicator
          steps={PROCEDURE_WIZARD_STEPS}
          currentStep={currentStep}
          completedSteps={completedSteps}
        />

        {/* Step Content */}
        <div className="mb-6">{renderStepContent()}</div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pb-8">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Anterior
          </Button>

          <div className="flex gap-2">
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancelar
              </Button>
            )}

            <Button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : isLastStep ? (
                <>
                  <Save className="mr-2 h-4 w-4" />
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
        </div>

        {/* Auto-save indicator */}
        <div className="text-center pb-4">
          <p className="text-sm text-gray-500">
            <Save className="inline h-4 w-4 mr-1" />
            Autoguardado activo
          </p>
        </div>
      </div>
    </FormProvider>
  );
}
