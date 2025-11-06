// Patient Validation Schemas
// Based on API Contract v1.4.1

import { z } from "zod";

/**
 * Valida RUT chileno usando el algoritmo de módulo 11
 * @param rut - RUT en formato XX.XXX.XXX-X o XXXXXXXXX
 * @returns true si el RUT es válido, false en caso contrario
 */
const validateRut = (rut: string): boolean => {
  // Limpiar RUT (remover puntos y guión)
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '').trim();

  // Validar que tenga al menos 2 caracteres (número + verificador)
  if (cleanRut.length < 2) {
    return false;
  }

  // Separar número y dígito verificador
  const rutNumber = cleanRut.slice(0, -1);
  const verifier = cleanRut.slice(-1).toUpperCase();

  // Validar que el número sea numérico
  if (!/^\d+$/.test(rutNumber)) {
    return false;
  }

  // Calcular dígito verificador con módulo 11
  let sum = 0;
  let multiplier = 2;

  for (let i = rutNumber.length - 1; i >= 0; i--) {
    sum += parseInt(rutNumber[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedVerifier = 11 - (sum % 11);
  const calculatedVerifier =
    expectedVerifier === 11 ? '0' :
    expectedVerifier === 10 ? 'K' :
    expectedVerifier.toString();

  return verifier === calculatedVerifier;
};

export const patientCreateSchema = z.object({
  full_name: z.string()
    .min(2, "Nombre completo debe tener al menos 2 caracteres")
    .max(200, "Nombre no puede exceder 200 caracteres"),
  rut: z.string()
    .optional()
    .refine((val) => !val || validateRut(val), "RUT inválido"), // Optional but validated if provided
  date_of_birth: z.string()
    .optional()
    .refine((date) => {
      if (!date) return true; // Optional
      const birthDate = new Date(date);
      const today = new Date();
      return birthDate <= today;
    }, "Fecha no puede ser futura"),
  gender: z.enum(['male', 'female', 'other', 'unknown'], {
    message: "Género debe ser male, female, other o unknown"
  }),
  height_cm: z.number()
    .int("Altura debe ser un número entero")
    .min(30, "Altura mínima es 30 cm")
    .max(250, "Altura máxima es 250 cm")
    .optional()
    .or(z.literal(undefined)),
  weight_kg: z.number()
    .positive("Peso debe ser positivo")
    .min(0.5, "Peso mínimo es 0.5 kg")
    .max(500, "Peso máximo es 500 kg")
    .optional()
    .or(z.literal(undefined)),
  age: z.number()
    .int("Edad debe ser un número entero")
    .min(0, "Edad no puede ser negativa")
    .optional()
    .or(z.literal(undefined)),
  age_unit: z.enum(['years', 'months', 'days'], {
    message: "Unidad de edad debe ser years, months o days"
  })
    .optional()
    .or(z.literal(undefined)),
  age_range: z.enum([
    'neonato',
    'lactante',
    'preescolar',
    'escolar',
    'adolescente',
    'adulto',
    'adulto_mayor'
  ], {
    message: "Rango de edad inválido"
  })
    .optional()
    .or(z.literal(undefined)),
});

export const patientUpdateSchema = patientCreateSchema.partial();

// Quick update schema for clinical data only
export const patientQuickUpdateSchema = z.object({
  height_cm: z.number()
    .int()
    .min(30)
    .max(250)
    .optional(),
  weight_kg: z.number()
    .positive()
    .min(0.5)
    .max(500)
    .optional(),
  age: z.number()
    .int()
    .min(0)
    .optional(),
  age_unit: z.enum(['years', 'months', 'days'])
    .optional(),
  age_range: z.enum([
    'neonato',
    'lactante',
    'preescolar',
    'escolar',
    'adolescente',
    'adulto',
    'adulto_mayor'
  ])
    .optional(),
}).refine(
  (data) => Object.values(data).some((val) => val !== undefined),
  { message: "Al menos un campo debe ser proporcionado" }
);

export type PatientCreateFormData = z.infer<typeof patientCreateSchema>;
export type PatientUpdateFormData = z.infer<typeof patientUpdateSchema>;
export type PatientQuickUpdateFormData = z.infer<typeof patientQuickUpdateSchema>;
