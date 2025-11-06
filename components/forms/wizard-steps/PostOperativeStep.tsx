/**
 * Wizard Step 6: Post-Operative
 *
 * Recovery status, follow-up recommendations
 */

"use client";

import { UseFormReturn } from "react-hook-form";
import { Heart, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface PostOperativeStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PostOperativeStep({ form }: PostOperativeStepProps) {
  const { control } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Post-Operatorio
        </CardTitle>
        <CardDescription>
          Estado de recuperación (opcional)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Info Banner */}
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-900 font-medium mb-1">
                Información Post-Operatoria (Opcional)
              </p>
              <p className="text-sm text-blue-700">
                Estos campos son opcionales y pueden completarse posteriormente.
              </p>
            </div>
          </div>
        </div>

        {/* General Comments */}
        <FormField
          control={control}
          name="general_comments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comentarios Generales</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Observaciones generales sobre el procedimiento..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Cualquier observación relevante sobre cómo se desarrolló el
                procedimiento
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Recovery Status */}
        <FormField
          control={control}
          name="recovery_status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estado de Recuperación</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Ej: Paciente estable, en recuperación normal..."
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Estado actual del paciente post-procedimiento
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Follow-up Recommendations */}
        <FormField
          control={control}
          name="followup_recommendations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recomendaciones de Seguimiento</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Indicaciones y recomendaciones para seguimiento..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Complications Info Banner */}
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-amber-900 font-medium mb-1">
                Registro de Complicaciones
              </p>
              <p className="text-sm text-amber-700">
                Las complicaciones se registran <strong>después de crear el procedimiento</strong> usando
                la clasificación Clavien-Dindo. Podrá agregarlas desde la vista de detalle del procedimiento.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
