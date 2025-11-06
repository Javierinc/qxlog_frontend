"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  patientCreateSchema,
  patientUpdateSchema,
  PatientCreateFormData
} from "@/lib/validations/patient";
import { Patient } from "@/types/patient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RutInput } from "@/components/ui/rut-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Info } from "lucide-react";

interface PatientFormProps {
  initialData?: Patient;
  onSubmit: (data: PatientCreateFormData) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const genderOptions = [
  { value: "male", label: "Masculino" },
  { value: "female", label: "Femenino" },
  { value: "other", label: "Otro" },
  { value: "unknown", label: "Desconocido" }, // New in v1.4.1
];

export function PatientForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = "Guardar",
}: PatientFormProps) {
  // Use appropriate schema: updateSchema for editing, createSchema for creating
  const schema = initialData ? patientUpdateSchema : patientCreateSchema;

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<PatientCreateFormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData
      ? {
          rut: initialData.rut,
          full_name: initialData.full_name,
          date_of_birth: initialData.date_of_birth,
          gender: initialData.gender,
          height_cm: initialData.height_cm, // Updated field name
          weight_kg: initialData.weight_kg, // Updated field name
        }
      : undefined,
  });

  // Watch height and weight for BMI calculation
  const height_cm = watch("height_cm");
  const weight_kg = watch("weight_kg");

  // Calculate BMI
  const bmi =
    height_cm && weight_kg && height_cm > 0
      ? (weight_kg / ((height_cm / 100) ** 2)).toFixed(1)
      : null;

  // Get BMI category with color and range
  const getBmiCategory = (bmiValue: number) => {
    if (bmiValue < 18.5) return {
      text: "Bajo peso",
      color: "text-yellow-600",
      range: "<18.5",
      description: "Indica un peso inferior al recomendado según la OMS. Puede asociarse con déficit nutricional."
    };
    if (bmiValue < 25) return {
      text: "Normal",
      color: "text-green-600",
      range: "18.5–24.9",
      description: "Peso saludable según la Organización Mundial de la Salud (OMS)."
    };
    if (bmiValue < 30) return {
      text: "Sobrepeso",
      color: "text-orange-600",
      range: "25–29.9",
      description: "Indica un exceso de peso moderado. Puede aumentar el riesgo de complicaciones quirúrgicas."
    };
    return {
      text: "Obesidad",
      color: "text-red-600",
      range: "≥30",
      description: "Peso significativamente superior al recomendado. Requiere consideraciones especiales en el perioperatorio."
    };
  };

  const bmiCategory = bmi ? getBmiCategory(parseFloat(bmi)) : null;

  // Validate anthropometric ranges
  const isHeightValid = height_cm ? height_cm >= 50 && height_cm <= 250 : true;
  const isWeightValid = weight_kg ? weight_kg >= 1 && weight_kg <= 300 : true;

  // Debug: Log form data before submit
  const handleFormSubmit = (data: PatientCreateFormData) => {
    onSubmit(data);
  };

  return (
    <TooltipProvider>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {/* Sección: Datos personales */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-700">Datos personales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Nombre Completo */}
              <div className="space-y-2">
                <Label htmlFor="full_name">
                  Nombre Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="full_name"
                  placeholder="Juan Pérez González"
                  {...register("full_name")}
                  disabled={isSubmitting}
                />
                {errors.full_name && (
                  <p className="text-sm text-red-500">{errors.full_name.message}</p>
                )}
              </div>

              {/* RUT - Now Optional */}
              <div className="space-y-2">
                <Label htmlFor="rut">
                  RUT <span className="text-xs text-gray-500">(opcional)</span>
                </Label>
                <Controller
                  name="rut"
                  control={control}
                  render={({ field }) => (
                    <RutInput
                      id="rut"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Convertir string vacío a undefined
                        field.onChange(value === "" ? undefined : value);
                      }}
                      disabled={isSubmitting || (initialData?.rut ? true : false)}
                    />
                  )}
                />
                {errors.rut && (
                  <p className="text-sm text-red-500">{errors.rut.message}</p>
                )}
                {initialData?.rut ? (
                  <p className="text-xs text-amber-600">
                    El RUT no puede modificarse una vez registrado
                  </p>
                ) : (
                  <p className="text-xs text-gray-500">
                    Puede dejarse vacío para pacientes de emergencia
                  </p>
                )}
              </div>

              {/* Fecha de Nacimiento - Now Optional */}
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">
                  Fecha de Nacimiento <span className="text-xs text-gray-500">(opcional)</span>
                </Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  {...register("date_of_birth", {
                    setValueAs: (v) => v === "" || v === null ? undefined : v
                  })}
                  disabled={isSubmitting}
                />
                {errors.date_of_birth && (
                  <p className="text-sm text-red-500">{errors.date_of_birth.message}</p>
                )}
              </div>

              {/* Género */}
              <div className="space-y-2">
                <Label htmlFor="gender">
                  Género <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="gender">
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
                  )}
                />
                {errors.gender && (
                  <p className="text-sm text-red-500">{errors.gender.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección: Mediciones corporales */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-700">Mediciones corporales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Altura - Updated field name */}
              <div className="space-y-2">
                <Label htmlFor="height_cm">Altura (cm)</Label>
                <Input
                  id="height_cm"
                  type="number"
                  placeholder="170"
                  {...register("height_cm", {
                    setValueAs: (v) => {
                      // Handle empty values
                      if (v === "" || v === null || v === undefined) return undefined;
                      // Parse to integer
                      const parsed = parseInt(v, 10);
                      // Return undefined if NaN (invalid number)
                      return isNaN(parsed) ? undefined : parsed;
                    }
                  })}
                  disabled={isSubmitting}
                  className={!isHeightValid ? "border-orange-500" : ""}
                />
                {errors.height_cm && (
                  <p className="text-sm text-red-500">{errors.height_cm.message}</p>
                )}
                {!isHeightValid && (
                  <p className="text-sm text-orange-600">
                    ⚠️ Valor fuera del rango esperado (50-250 cm)
                  </p>
                )}
              </div>

              {/* Peso - Updated field name */}
              <div className="space-y-2">
                <Label htmlFor="weight_kg">Peso (kg)</Label>
                <Input
                  id="weight_kg"
                  type="number"
                  step="0.1"
                  placeholder="70"
                  {...register("weight_kg", {
                    setValueAs: (v) => {
                      // Handle empty values
                      if (v === "" || v === null || v === undefined) return undefined;
                      // Parse to float
                      const parsed = parseFloat(v);
                      // Return undefined if NaN (invalid number)
                      return isNaN(parsed) ? undefined : parsed;
                    }
                  })}
                  disabled={isSubmitting}
                  className={!isWeightValid ? "border-orange-500" : ""}
                />
                {errors.weight_kg && (
                  <p className="text-sm text-red-500">{errors.weight_kg.message}</p>
                )}
                {!isWeightValid && (
                  <p className="text-sm text-orange-600">
                    ⚠️ Valor fuera del rango esperado (1-300 kg)
                  </p>
                )}
              </div>
            </div>

            {/* IMC Display */}
            {bmi ? (
              <div className="rounded-lg border bg-blue-50/30 p-5 mt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-sm font-medium text-gray-700">
                        Índice de Masa Corporal (IMC)
                      </p>
                      {bmiCategory && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-gray-500 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p className="text-white font-semibold mb-1">Rango: {bmiCategory.range}</p>
                            <p className="text-white text-sm">{bmiCategory.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{bmi}</p>
                  </div>
                  {bmiCategory && (
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-1">Categoría</p>
                      <p className={`text-lg font-semibold ${bmiCategory.color}`}>
                        {bmiCategory.text}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              height_cm || weight_kg ? (
                <div className="rounded-lg border bg-gray-50 p-4 mt-6">
                  <p className="text-sm text-gray-600 text-center">
                    Ingresa altura y peso para calcular el IMC
                  </p>
                </div>
              ) : null
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </form>
    </TooltipProvider>
  );
}
