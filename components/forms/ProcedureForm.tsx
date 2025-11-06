/**
 * Procedure Form Component (Complete)
 *
 * Multi-mode form for creating/editing procedures
 * Part 1: Patient selection (existing or inline creation)
 * Part 2: All procedure fields
 */

"use client";

import { useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { procedureCreateSchema, ProcedureCreateFormData } from "@/lib/validations/procedure";
import type { Procedure } from "@/types/procedure";
import type { Patient } from "@/types/patient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RutInput } from "@/components/ui/rut-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientSearchInput } from "@/components/shared/PatientSearchInput";
import { User, Edit2, CheckCircle, Plus, X, Stethoscope, Clock, FileText, AlertCircle } from "lucide-react";

// ============================================================================
// TYPES AND CONSTANTS
// ============================================================================

interface ProcedureFormProps {
  mode?: "create" | "edit";
  initialData?: Procedure;
  onSubmit: (data: ProcedureCreateFormData) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

type PatientMode = "search" | "existing" | "new";

const genderOptions = [
  { value: "male", label: "Masculino" },
  { value: "female", label: "Femenino" },
  { value: "other", label: "Otro" },
  { value: "unknown", label: "Desconocido" },
];

const procedureCategoryOptions = [
  { value: "urgencias", label: "Urgencias" },
  { value: "electiva", label: "Electiva" },
  { value: "especialista_llamado", label: "Especialista Llamado" },
];

const asaOptions = [
  { value: "I", label: "ASA I - Paciente sano" },
  { value: "II", label: "ASA II - Enfermedad sistémica leve" },
  { value: "III", label: "ASA III - Enfermedad sistémica grave" },
  { value: "IV", label: "ASA IV - Enfermedad sistémica grave con amenaza vital" },
  { value: "V", label: "ASA V - Moribundo" },
  { value: "VI", label: "ASA VI - Muerte cerebral (donante)" },
];

const healthRegimeOptions = [
  { value: "publico", label: "Público" },
  { value: "privado", label: "Privado" },
  { value: "isapre", label: "Isapre" },
];

const mainRoleOptions = [
  { value: "cirujano_principal", label: "Cirujano Principal" },
  { value: "ayudante_instructor", label: "Ayudante Instructor" },
  { value: "ayudante", label: "Ayudante" },
];

const surgeonRoleOptions = [
  { value: "attending_surgeon", label: "Cirujano Titular" },
  { value: "chief_resident", label: "Residente Jefe" },
  { value: "senior_resident", label: "Residente Senior" },
  { value: "junior_resident", label: "Residente Junior" },
];

// ============================================================================
// COMPONENT
// ============================================================================

export function ProcedureForm({
  mode = "create",
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Guardar procedimiento",
}: ProcedureFormProps) {
  // Patient mode state
  const [patientMode, setPatientMode] = useState<PatientMode>(
    initialData ? "existing" : "search"
  );
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Procedure names state
  const [procedureNames, setProcedureNames] = useState<string[]>(
    initialData?.procedure_names || [""]
  );

  // Form with React Hook Form
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProcedureCreateFormData>({
    resolver: zodResolver(procedureCreateSchema),
    defaultValues: initialData
      ? {
          patient_id: initialData.patient_id,
          procedure_category: initialData.procedure_category,
          procedure_names: initialData.procedure_names,
          diagnosis: initialData.diagnosis,
          notes: initialData.notes || undefined,
          asa_classification: initialData.asa_classification,
          health_regime: initialData.health_regime,
          requires_icu: initialData.requires_icu,
          main_role: initialData.main_role,
          surgery_date: initialData.surgery_date,
          duration_minutes: initialData.duration_minutes,
          general_comments: initialData.general_comments || undefined,
          recovery_status: initialData.recovery_status || undefined,
          followup_recommendations: initialData.followup_recommendations || undefined,
          has_complications: initialData.has_complications,
          complications_description: initialData.complications_description || undefined,
        }
      : {
          has_complications: false,
          requires_icu: false,
          main_role: "cirujano_principal",
        },
  });

  // Watch fields for conditional rendering
  const has_complications = watch("has_complications");

  // Handle patient selection from search
  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setValue("patient_id", patient.id);
    setPatientMode("existing");
  };

  // Handle create new patient
  const handleCreateNew = () => {
    setSelectedPatient(null);
    setValue("patient_id", undefined);
    setPatientMode("new");
  };

  // Handle change patient
  const handleChangePatient = () => {
    setSelectedPatient(null);
    setValue("patient_id", undefined);
    setPatientMode("search");
  };

  // Handle procedure names
  const addProcedureName = () => {
    setProcedureNames([...procedureNames, ""]);
  };

  const removeProcedureName = (index: number) => {
    if (procedureNames.length > 1) {
      const newNames = procedureNames.filter((_, i) => i !== index);
      setProcedureNames(newNames);
      setValue("procedure_names", newNames.filter(n => n.trim() !== ""));
    }
  };

  const updateProcedureName = (index: number, value: string) => {
    const newNames = [...procedureNames];
    newNames[index] = value;
    setProcedureNames(newNames);
    setValue("procedure_names", newNames.filter(n => n.trim() !== ""));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* PART 1: PATIENT SELECTION */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Paciente
            {mode === "edit" && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                (no editable)
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Edit Mode: Patient is readonly */}
          {mode === "edit" && initialData && (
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
              <input type="hidden" {...register("patient_id")} />
            </div>
          )}

          {/* Create Mode: Search */}
          {mode === "create" && patientMode === "search" && (
            <div className="space-y-2">
              <Label>Buscar paciente</Label>
              <PatientSearchInput
                onSelectPatient={handleSelectPatient}
                onCreateNew={handleCreateNew}
                disabled={isSubmitting}
              />
              <p className="text-xs text-gray-500">
                Busca por RUT o nombre, o crea un nuevo paciente
              </p>
            </div>
          )}

          {/* Create Mode: Existing Patient */}
          {mode === "create" && patientMode === "existing" && selectedPatient && (
            <div className="space-y-3">
              <div className="flex items-start justify-between rounded-lg border border-green-200 bg-green-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900">
                      {selectedPatient.full_name}
                    </p>
                    <div className="mt-1 space-y-0.5 text-sm text-green-700">
                      {selectedPatient.rut && <p>RUT: {selectedPatient.rut}</p>}
                      {selectedPatient.age !== null && selectedPatient.age !== undefined && (
                        <p>Edad: {selectedPatient.age} años</p>
                      )}
                      {selectedPatient.gender && (
                        <p>
                          Género:{" "}
                          {genderOptions.find((g) => g.value === selectedPatient.gender)
                            ?.label || selectedPatient.gender}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleChangePatient}
                  disabled={isSubmitting}
                >
                  <Edit2 className="h-4 w-4 mr-1" />
                  Cambiar
                </Button>
              </div>
              <input type="hidden" {...register("patient_id")} />
            </div>
          )}

          {/* Create Mode: New Patient (Inline Creation) */}
          {mode === "create" && patientMode === "new" && (
            <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-blue-900">Nuevo paciente</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleChangePatient}
                  disabled={isSubmitting}
                >
                  Buscar existente
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* RUT (optional) */}
                <div className="space-y-2">
                  <Label htmlFor="patient_rut">
                    RUT <span className="text-xs text-gray-500">(opcional)</span>
                  </Label>
                  <RutInput
                    id="patient_rut"
                    disabled={isSubmitting}
                    placeholder="12.345.678-9"
                  />
                  <p className="text-xs text-gray-500">
                    Puede dejarse vacío para pacientes de emergencia
                  </p>
                </div>

                {/* Full Name (required) */}
                <div className="space-y-2">
                  <Label htmlFor="patient_full_name">
                    Nombre completo <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="patient_full_name"
                    type="text"
                    disabled={isSubmitting}
                    placeholder="Juan Pérez García"
                  />
                </div>

                {/* Date of Birth (optional) */}
                <div className="space-y-2">
                  <Label htmlFor="patient_date_of_birth">
                    Fecha de nacimiento{" "}
                    <span className="text-xs text-gray-500">(opcional)</span>
                  </Label>
                  <Input
                    id="patient_date_of_birth"
                    type="date"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Gender (required) */}
                <div className="space-y-2">
                  <Label htmlFor="patient_gender">
                    Género <span className="text-red-500">*</span>
                  </Label>
                  <Select disabled={isSubmitting}>
                    <SelectTrigger id="patient_gender">
                      <SelectValue placeholder="Selecciona género" />
                    </SelectTrigger>
                    <SelectContent>
                      {genderOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <p className="text-xs text-blue-700">
                Este paciente será creado automáticamente al guardar el procedimiento
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* PART 2: PROCEDURE FIELDS */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Detalles del procedimiento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Classification */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Clasificación</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Procedure Category */}
              <div className="space-y-2">
                <Label htmlFor="procedure_category">
                  Categoría <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="procedure_category"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="procedure_category">
                        <SelectValue placeholder="Selecciona categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {procedureCategoryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.procedure_category && (
                  <p className="text-sm text-red-500">{errors.procedure_category.message}</p>
                )}
              </div>

              {/* ASA Classification */}
              <div className="space-y-2">
                <Label htmlFor="asa_classification">
                  Clasificación ASA <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="asa_classification"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="asa_classification">
                        <SelectValue placeholder="Selecciona ASA" />
                      </SelectTrigger>
                      <SelectContent>
                        {asaOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.asa_classification && (
                  <p className="text-sm text-red-500">{errors.asa_classification.message}</p>
                )}
              </div>

              {/* Health Regime */}
              <div className="space-y-2">
                <Label htmlFor="health_regime">
                  Régimen de salud <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="health_regime"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="health_regime">
                        <SelectValue placeholder="Selecciona régimen" />
                      </SelectTrigger>
                      <SelectContent>
                        {healthRegimeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.health_regime && (
                  <p className="text-sm text-red-500">{errors.health_regime.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Procedure Names (Array) */}
          <div className="space-y-2">
            <Label>
              Procedimientos <span className="text-red-500">*</span>
            </Label>
            <div className="space-y-2">
              {procedureNames.map((name, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={name}
                    onChange={(e) => updateProcedureName(index, e.target.value)}
                    placeholder="Ej: Colecistectomía laparoscópica"
                    disabled={isSubmitting}
                    className="flex-1"
                  />
                  {procedureNames.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeProcedureName(index)}
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addProcedureName}
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4 mr-1" />
                Agregar procedimiento
              </Button>
            </div>
            {errors.procedure_names && (
              <p className="text-sm text-red-500">{errors.procedure_names.message}</p>
            )}
            <p className="text-xs text-gray-500">
              Agrega múltiples procedimientos si se realizaron simultáneamente
            </p>
          </div>

          {/* Medical Data */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Datos médicos</h3>

            {/* Diagnosis */}
            <div className="space-y-2">
              <Label htmlFor="diagnosis">
                Diagnóstico preoperatorio <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="diagnosis"
                {...register("diagnosis")}
                placeholder="Describe el diagnóstico preoperatorio..."
                disabled={isSubmitting}
                rows={3}
              />
              {errors.diagnosis && (
                <p className="text-sm text-red-500">{errors.diagnosis.message}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">
                Notas del cirujano <span className="text-xs text-gray-500">(opcional)</span>
              </Label>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Notas adicionales sobre el procedimiento..."
                disabled={isSubmitting}
                rows={3}
              />
            </div>
          </div>

          {/* Roles */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Roles</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Main Role */}
              <div className="space-y-2">
                <Label htmlFor="main_role">Rol principal</Label>
                <Controller
                  name="main_role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="main_role">
                        <SelectValue placeholder="Selecciona rol" />
                      </SelectTrigger>
                      <SelectContent>
                        {mainRoleOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Time Fields */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Fecha y duración
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Surgery Date */}
              <div className="space-y-2">
                <Label htmlFor="surgery_date">
                  Fecha de cirugía <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="surgery_date"
                  type="datetime-local"
                  {...register("surgery_date")}
                  disabled={isSubmitting}
                />
                {errors.surgery_date && (
                  <p className="text-sm text-red-500">{errors.surgery_date.message}</p>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label htmlFor="duration_minutes">
                  Duración (minutos) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="duration_minutes"
                  type="number"
                  {...register("duration_minutes", { valueAsNumber: true })}
                  placeholder="120"
                  disabled={isSubmitting}
                  min="1"
                />
                {errors.duration_minutes && (
                  <p className="text-sm text-red-500">{errors.duration_minutes.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Post-operative */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Información post-operatoria <span className="text-xs text-gray-500 font-normal">(opcional)</span>
            </h3>

            <div className="space-y-4">
              {/* General Comments */}
              <div className="space-y-2">
                <Label htmlFor="general_comments">Comentarios generales</Label>
                <Textarea
                  id="general_comments"
                  {...register("general_comments")}
                  placeholder="Comentarios sobre el procedimiento..."
                  disabled={isSubmitting}
                  rows={2}
                />
              </div>

              {/* Recovery Status */}
              <div className="space-y-2">
                <Label htmlFor="recovery_status">Estado de recuperación</Label>
                <Textarea
                  id="recovery_status"
                  {...register("recovery_status")}
                  placeholder="Describe el estado de recuperación del paciente..."
                  disabled={isSubmitting}
                  rows={2}
                />
              </div>

              {/* Followup Recommendations */}
              <div className="space-y-2">
                <Label htmlFor="followup_recommendations">Recomendaciones de seguimiento</Label>
                <Textarea
                  id="followup_recommendations"
                  {...register("followup_recommendations")}
                  placeholder="Recomendaciones para el seguimiento del paciente..."
                  disabled={isSubmitting}
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* Flags and Complications */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Indicadores
            </h3>

            <div className="space-y-4">
              {/* Requires ICU */}
              <div className="flex items-center space-x-2">
                <Controller
                  name="requires_icu"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="requires_icu"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  )}
                />
                <Label
                  htmlFor="requires_icu"
                  className="text-sm font-normal cursor-pointer"
                >
                  Requiere UCI
                </Label>
              </div>

              {/* Has Complications */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Controller
                    name="has_complications"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        id="has_complications"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  <Label
                    htmlFor="has_complications"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Tuvo complicaciones
                  </Label>
                </div>

                {/* Conditional: Complications Description */}
                {has_complications && (
                  <div className="space-y-2 pl-6 border-l-2 border-amber-400">
                    <Label htmlFor="complications_description">
                      Descripción de complicaciones <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="complications_description"
                      {...register("complications_description")}
                      placeholder="Describe las complicaciones presentadas..."
                      disabled={isSubmitting}
                      rows={3}
                    />
                    {errors.complications_description && (
                      <p className="text-sm text-red-500">
                        {errors.complications_description.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSubmitting || (mode === "create" && patientMode === "search")}
        >
          {isSubmitting ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
