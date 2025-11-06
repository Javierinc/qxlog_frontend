/**
 * ComplicationForm Component
 *
 * Form for creating and editing complications with Clavien-Dindo classification
 */

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { complicationCreateSchema, type ComplicationFormData } from "@/lib/validations/complication";
import { CLAVIEN_DINDO_INFO, TIMING_CATEGORY_LABELS } from "@/lib/constants/clavien-dindo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import type { Complication } from "@/types/complication";

interface ComplicationFormProps {
  mode?: "create" | "edit";
  initialData?: Partial<Complication>;
  onSubmit: (data: ComplicationFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ComplicationForm({
  mode = "create",
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false
}: ComplicationFormProps) {
  const form = useForm<ComplicationFormData>({
    resolver: zodResolver(complicationCreateSchema),
    defaultValues: initialData ? {
      complication_type: initialData.complication_type || "",
      clavien_dindo_grade: initialData.clavien_dindo_grade,
      details: initialData.details || "",
      treatment_required: initialData.treatment_required || "",
      timing_category: initialData.timing_category,
      duration_days: initialData.duration_days ?? null,
      is_resolved: initialData.is_resolved ?? false,
      comments: initialData.comments || "",
    } : {
      complication_type: "",
      details: "",
      treatment_required: "",
      duration_days: null,
      is_resolved: false,
      comments: "",
    }
  });

  const isResolved = form.watch("is_resolved");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Complication Type */}
        <FormField
          control={form.control}
          name="complication_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Complicación *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: Sangrado postoperatorio, Infección de sitio quirúrgico"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Clavien-Dindo Grade */}
        <FormField
          control={form.control}
          name="clavien_dindo_grade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Clasificación Clavien-Dindo *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el grado de severidad" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(CLAVIEN_DINDO_INFO).map(([grade, info]) => (
                    <SelectItem key={grade} value={grade}>
                      {info.label} - {info.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Timing Category */}
        <FormField
          control={form.control}
          name="timing_category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Momento de la Complicación *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione cuándo ocurrió" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(TIMING_CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Details */}
        <FormField
          control={form.control}
          name="details"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Detalles de la Complicación *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describa en detalle la complicación, cómo se presentó, hallazgos clínicos..."
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>Mínimo 10 caracteres, máximo 2000</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Treatment Required */}
        <FormField
          control={form.control}
          name="treatment_required"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tratamiento Realizado *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describa el tratamiento, intervenciones, medicamentos utilizados..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Is Resolved */}
        <FormField
          control={form.control}
          name="is_resolved"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Complicación Resuelta</FormLabel>
                <FormDescription>
                  Marque si la complicación ya fue resuelta completamente
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        {/* Duration Days (conditional) */}
        {isResolved && (
          <FormField
            control={form.control}
            name="duration_days"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duración (días) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    max="365"
                    placeholder="Ej: 7"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value === "" ? null : parseInt(value));
                    }}
                  />
                </FormControl>
                <FormDescription>
                  Requerido cuando se marca como resuelta. Días desde inicio hasta resolución.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Comments */}
        <FormField
          control={form.control}
          name="comments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comentarios Adicionales (Opcional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Observaciones, evolución, consideraciones especiales..."
                  className="min-h-[80px]"
                  value={field.value || ""}
                  onChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Guardando..."
              : mode === "create"
                ? "Crear Complicación"
                : "Guardar Cambios"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
