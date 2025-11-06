import { z } from "zod";

// Login schema
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email es requerido")
    .email("Email inválido"),
  password: z
    .string()
    .min(8, "Contraseña debe tener al menos 8 caracteres"),
});

// Register schema
export const registerSchema = z.object({
  email: z
    .string()
    .min(1, "Email es requerido")
    .email("Email inválido")
    .max(255, "Email demasiado largo"),
  password: z
    .string()
    .min(8, "Contraseña debe tener al menos 8 caracteres")
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d)/,
      "Contraseña debe contener al menos una letra y un número"
    ),
  full_name: z
    .string()
    .min(2, "Nombre debe tener al menos 2 caracteres")
    .max(100, "Nombre demasiado largo"),
  role: z.enum(["surgeon", "student", "resident"], {
    message: "Rol inválido",
  }),
});

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email es requerido")
    .email("Email inválido"),
});

// Reset password schema
export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token es requerido"),
  new_password: z
    .string()
    .min(8, "Contraseña debe tener al menos 8 caracteres")
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d)/,
      "Contraseña debe contener al menos una letra y un número"
    ),
  confirm_password: z.string().min(1, "Confirmar contraseña es requerido"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Las contraseñas no coinciden",
  path: ["confirm_password"],
});

// Infer types from schemas
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
