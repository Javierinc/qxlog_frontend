/**
 * Wizard Step 4: Medical Information
 *
 * Diagnosis, procedures to perform, date, duration, notes
 */

"use client";

import { UseFormReturn } from "react-hook-form";
import { FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProcedureCombobox } from "@/components/forms/ProcedureCombobox";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface MedicalInfoStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function MedicalInfoStep({ form }: MedicalInfoStepProps) {
  const { control } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Información Médica
        </CardTitle>
        <CardDescription>
          Especifique diagnóstico y procedimientos a realizar
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Diagnosis */}
        <FormField
          control={control}
          name="diagnosis"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Diagnóstico Principal <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Ej: Apendicitis aguda, Colecistitis, etc."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Mínimo 10 caracteres
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Procedure Names */}
        <FormField
          control={control}
          name="procedure_names"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Procedimientos a Realizar <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <ProcedureCombobox
                  value={field.value}
                  onChange={field.onChange}
                  maxItems={5}
                  placeholder="Buscar o escribir procedimiento..."
                />
              </FormControl>
              <FormDescription>
                Seleccione del catálogo o escriba procedimientos personalizados
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Grid: Surgery Date and Duration */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Surgery Date */}
          <FormField
            control={control}
            name="surgery_date"
            render={({ field }) => {
              // Calculate max date (today) in YYYY-MM-DD format
              const today = new Date().toISOString().split('T')[0];

              return (
                <FormItem>
                  <FormLabel>
                    Fecha del Procedimiento <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      max={today}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Fecha en que se realizó el procedimiento
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          {/* Duration */}
          <FormField
            control={control}
            name="duration_minutes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Duración (minutos) <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Ej: 120"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                </FormControl>
                <FormDescription>
                  Duración estimada o real del procedimiento
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Notes (Optional) */}
        <FormField
          control={control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas Adicionales (Opcional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Observaciones, consideraciones especiales, etc."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Cualquier información adicional relevante sobre el procedimiento
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
