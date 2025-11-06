/**
 * Procedure Validation Schemas
 * Based on API Contract v1.5.0
 * Zod schemas for procedure forms with complex validations
 */

import { z } from "zod";

// ============================================================================
// HELPER SCHEMAS
// ============================================================================

/**
 * Surgery date validation helper
 * - Accepts YYYY-MM-DD format (frontend uses type="date")
 * - Cannot be in the future (retrospective system)
 * - Cannot be more than 5 years in the past (prevents typos)
 * - Will be transformed to ISO datetime when submitting to backend
 */
const surgeryDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: "Debe ser una fecha válida (YYYY-MM-DD)" })
  .refine(
    (dateStr) => {
      const date = new Date(dateStr);
      const now = new Date();
      now.setHours(23, 59, 59, 999); // Allow today
      return date <= now;
    },
    { message: "La fecha de cirugía no puede ser futura" }
  )
  .refine(
    (dateStr) => {
      const date = new Date(dateStr);
      const fiveYearsAgo = new Date();
      fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
      return date >= fiveYearsAgo;
    },
    { message: "La fecha de cirugía no puede ser más de 5 años en el pasado" }
  );

// ============================================================================
// CREATE SCHEMA
// ============================================================================

/**
 * Schema for creating a new procedure
 * All required fields with specific validations
 */
export const procedureCreateSchema = z
  .object({
    // Patient relationship
    patient_id: z.string().uuid({ message: "ID de paciente inválido" }),

    // Procedure classification
    procedure_category: z.enum(
      ["urgencias", "electiva", "especialista_llamado"],
      {
        message: "Categoría de procedimiento es requerida",
      }
    ),
    procedure_names: z
      .array(
        z.object({
          name: z.string().min(2, "Nombre de procedimiento debe tener al menos 2 caracteres"),
          type: z.enum(['predefined', 'custom']),
          customId: z.string().uuid().optional(),
          timesUsed: z.number().optional(),
        })
      )
      .min(1, "Debe especificar al menos un procedimiento"),

    // Medical data
    diagnosis: z
      .string()
      .min(2, "Diagnóstico debe tener al menos 2 caracteres"),
    notes: z.string().optional(),

    // Classification and administrative
    asa_classification: z.enum(["I", "II", "III", "IV", "V", "VI"], {
      message: "Clasificación ASA es requerida",
    }),
    health_regime: z.enum(["publico", "privado", "isapre"], {
      message: "Régimen de salud es requerido",
    }),
    requires_icu: z.boolean().default(false),
    main_role: z
      .enum(["cirujano_principal", "ayudante_instructor", "ayudante"])
      .default("cirujano_principal"),

    // Team members (v1.5.2) - Optional array
    team_members: z
      .array(
        z.object({
          full_name: z
            .string()
            .min(2, "Nombre debe tener al menos 2 caracteres")
            .max(200, "Nombre debe tener máximo 200 caracteres"),
          role: z
            .enum([
              "surgeon",
              "first_assistant",
              "second_assistant",
              "resident",
              "anesthesiologist",
              "other",
            ])
            .nullable()
            .optional(),
          email: z
            .string()
            .email("Email inválido")
            .nullable()
            .optional()
            .or(z.literal("")),
        })
      )
      .default([]),

    // Dates and duration
    surgery_date: surgeryDateSchema,
    duration_minutes: z
      .number()
      .int("Duración debe ser un número entero")
      .positive("Duración debe ser mayor a 0"),

    // Post-operative (optional)
    general_comments: z.string().optional(),
    recovery_status: z.string().optional(),
    followup_recommendations: z.string().optional(),
  });

// ============================================================================
// UPDATE SCHEMA
// ============================================================================

/**
 * Schema for updating an existing procedure
 * All fields are optional (partial update)
 */
export const procedureUpdateSchema = procedureCreateSchema.partial();

// ============================================================================
// INFERRED TYPES
// ============================================================================

/**
 * TypeScript types inferred from Zod schemas
 * Use these types for form data with React Hook Form
 */
export type ProcedureCreateFormData = z.infer<typeof procedureCreateSchema>;
export type ProcedureUpdateFormData = z.infer<typeof procedureUpdateSchema>;
