/**
 * Wizard Step 1: Patient Information
 *
 * Patient search and selection for procedure
 */

"use client";

import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { User, CheckCircle, Info, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PatientSearchInput } from "@/components/shared/PatientSearchInput";
import { PatientCard } from "@/components/shared/PatientCard";
import { usePatient } from "@/lib/queries/patients";
import type { Patient } from "@/types/patient";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface PatientInfoStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
  mode?: "create" | "edit";
  onPatientSelect?: (patient: Patient | null) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PatientInfoStep({
  form,
  mode = "create",
  onPatientSelect,
}: PatientInfoStepProps) {
  const [patientMode, setPatientMode] = useState<"search" | "existing">("search");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [loadingPreselection, setLoadingPreselection] = useState(false);

  const { setValue, watch } = form;
  const patientId = watch("patient_id");

  // Fetch patient if ID is provided (pre-selection from patient detail page)
  const {
    data: preSelectedPatient,
    isLoading: isFetchingPatient,
    error: patientFetchError,
  } = usePatient(patientId, {
    enabled: !!patientId && !selectedPatient && mode === "create",
  });

  // Auto-select patient when pre-loaded from URL
  useEffect(() => {
    if (preSelectedPatient && !selectedPatient && mode === "create") {
      handleSelectPatient(preSelectedPatient);
    }
  }, [preSelectedPatient, selectedPatient, mode]);

  // Handle patient selection from search
  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setValue("patient_id", patient.id, { shouldValidate: true });
    setPatientMode("existing");
    onPatientSelect?.(patient);
  };

  // Handle change patient
  const handleChangePatient = () => {
    setSelectedPatient(null);
    setValue("patient_id", "", { shouldValidate: true });
    setPatientMode("search");
    onPatientSelect?.(null);
  };

  // Handle create new patient
  const handleCreateNew = () => {
    // TODO: Open patient creation modal or navigate to patient form
    console.log("Create new patient - TODO");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Información del Paciente
          {mode === "edit" && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              (no editable)
            </span>
          )}
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? "Seleccione el paciente para este procedimiento"
            : "Paciente asignado a este procedimiento"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Loading State: Fetching pre-selected patient */}
        {mode === "create" && isFetchingPatient && !selectedPatient && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Loader2 className="h-5 w-5 text-blue-600 mt-0.5 animate-spin" />
              <div>
                <p className="font-medium text-blue-900">
                  Cargando información del paciente...
                </p>
                <p className="mt-1 text-sm text-blue-700">
                  Por favor espere mientras obtenemos los datos del paciente.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error State: Failed to load pre-selected patient */}
        {mode === "create" && patientFetchError && !selectedPatient && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {patientFetchError.message?.includes("404") || patientFetchError.message?.includes("not found")
                ? "El paciente no fue encontrado. Por favor, busque otro paciente."
                : patientFetchError.message?.includes("Network") || patientFetchError.message?.includes("network")
                ? "Error al cargar el paciente. Verifique su conexión e intente nuevamente."
                : "Ocurrió un error al cargar el paciente. Por favor, busque manualmente."}
            </AlertDescription>
          </Alert>
        )}

        {/* Edit Mode: Patient is readonly */}
        {mode === "edit" && selectedPatient && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-gray-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">
                  Paciente asignado (no modificable)
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  El paciente asociado a un procedimiento no puede cambiarse una vez creado.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Create Mode: Search */}
        {mode === "create" && patientMode === "search" && !isFetchingPatient && (
          <div className="space-y-4">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">
                    Buscar paciente existente
                  </p>
                  <p className="mt-1 text-sm text-blue-700">
                    Busque por RUT o nombre del paciente. Si no existe, puede crear uno nuevo.
                  </p>
                </div>
              </div>
            </div>

            <PatientSearchInput
              onSelectPatient={handleSelectPatient}
              onCreateNew={handleCreateNew}
              selectedPatient={selectedPatient}
            />
          </div>
        )}

        {/* Create Mode: Selected Patient */}
        {mode === "create" && patientMode === "existing" && selectedPatient && (
          <div className="space-y-4">
            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-900">
                  Paciente seleccionado
                </span>
              </div>
            </div>

            <PatientCard
              patient={selectedPatient}
              showActions={false}
              onChangePatient={handleChangePatient}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
