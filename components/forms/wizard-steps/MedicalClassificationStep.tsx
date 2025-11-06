/**
 * Wizard Step 3: Medical Classification
 *
 * Procedure category, ASA classification, health regime
 */

"use client";

import { UseFormReturn } from "react-hook-form";
import { ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface MedicalClassificationStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function MedicalClassificationStep({
  form,
}: MedicalClassificationStepProps) {
  const { control } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          Clasificación Médica
        </CardTitle>
        <CardDescription>
          Categoría del procedimiento y clasificaciones médicas
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Procedure Category */}
        <FormField
          control={control}
          name="procedure_category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Categoría del Procedimiento <span className="text-red-500">*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione categoría del procedimiento" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="urgencias">Urgencias (Cirujano de turno)</SelectItem>
                  <SelectItem value="electiva">Electiva (Programada)</SelectItem>
                  <SelectItem value="especialista_llamado">Especialista Llamado</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Grid: ASA Classification and Health Regime */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* ASA Classification */}
          <FormField
            control={control}
            name="asa_classification"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Clasificación ASA <span className="text-red-500">*</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione ASA" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="I">ASA I - Paciente saludable</SelectItem>
                    <SelectItem value="II">ASA II - Enfermedad sistémica leve</SelectItem>
                    <SelectItem value="III">ASA III - Enfermedad sistémica grave</SelectItem>
                    <SelectItem value="IV">ASA IV - Enfermedad sistémica severa con amenaza constante</SelectItem>
                    <SelectItem value="V">ASA V - Paciente moribundo</SelectItem>
                    <SelectItem value="VI">ASA VI - Muerte cerebral</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Health Regime */}
          <FormField
            control={control}
            name="health_regime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Régimen de Salud <span className="text-red-500">*</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione régimen" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="publico">Público (FONASA)</SelectItem>
                    <SelectItem value="isapre">ISAPRE</SelectItem>
                    <SelectItem value="privado">Privado (Particular)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Requires ICU */}
        <FormField
          control={control}
          name="requires_icu"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requiere UCI</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Marque si el paciente requerirá cuidados intensivos post-operatorios
                </p>
              </div>
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
