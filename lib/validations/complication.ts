/**
 * Complication Validation Schemas
 *
 * Zod schemas for validating complication data
 * API Version: 1.5.0
 */

import { z } from "zod";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

/**
 * Schema for creating a new complication
 * Includes conditional validation: duration_days is required when is_resolved=true
 */
export const complicationCreateSchema = z
  .object({
    /** Type/name of the complication */
    complication_type: z
      .string({
        required_error: "El tipo de complicación es requerido",
      })
      .min(1, "El tipo de complicación no puede estar vacío")
      .max(200, "El tipo de complicación no puede exceder 200 caracteres"),

    /** Clavien-Dindo severity grade */
    clavien_dindo_grade: z.enum(
      ["I", "II", "IIIa", "IIIb", "IVa", "IVb", "V"],
      {
        required_error: "Debe seleccionar un grado Clavien-Dindo",
        invalid_type_error: "Grado Clavien-Dindo inválido",
      }
    ),

    /** Detailed description of the complication */
    details: z
      .string({
        required_error: "Los detalles de la complicación son requeridos",
      })
      .min(10, "Los detalles deben tener al menos 10 caracteres")
      .max(2000, "Los detalles no pueden exceder 2000 caracteres"),

    /** Treatment/intervention performed */
    treatment_required: z
      .string({
        required_error: "El tratamiento requerido es obligatorio",
      })
      .min(1, "Debe especificar el tratamiento realizado")
      .max(1000, "El tratamiento no puede exceder 1000 caracteres"),

    /** When the complication occurred */
    timing_category: z.enum(
      ["intraoperative", "immediate_postop", "30day_followup"],
      {
        required_error: "Debe seleccionar una categoría temporal",
        invalid_type_error: "Categoría temporal inválida",
      }
    ),

    /** Duration in days from onset to resolution */
    duration_days: z
      .number({
        invalid_type_error: "La duración debe ser un número",
      })
      .int("La duración debe ser un número entero")
      .min(0, "La duración no puede ser negativa")
      .max(365, "La duración no puede exceder 365 días")
      .nullable()
      .optional(),

    /** Whether the complication has been resolved */
    is_resolved: z.boolean().optional(),

    /** Additional comments or observations */
    comments: z
      .string()
      .max(1000, "Los comentarios no pueden exceder 1000 caracteres")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => {
      // Conditional validation: if is_resolved is true, duration_days is REQUIRED
      if (data.is_resolved && !data.duration_days && data.duration_days !== 0) {
        return false;
      }
      return true;
    },
    {
      message:
        "La duración en días es obligatoria cuando se marca como resuelta",
      path: ["duration_days"],
    }
  );

/**
 * Schema for updating an existing complication
 * All fields are optional (partial update)
 */
export const complicationUpdateSchema = complicationCreateSchema.partial();

/**
 * Type inference for form data
 */
export type ComplicationFormData = z.infer<typeof complicationCreateSchema>;

/**
 * Type inference for update data
 */
export type ComplicationUpdateFormData = z.infer<
  typeof complicationUpdateSchema
>;
