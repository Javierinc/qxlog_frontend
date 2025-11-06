"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AxiosError } from "axios";
import { useRegister } from "@/lib/mutations/auth";
import { useAuth } from "@/context/AuthContext";
import { registerSchema, type RegisterFormData } from "@/lib/validations/auth";
import type { ApiError } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordStrengthIndicator } from "@/components/auth/PasswordStrengthIndicator";

const roleOptions = [
  { value: "surgeon", label: "Cirujano Staff" },
  { value: "student", label: "Estudiante de Medicina" },
  { value: "resident", label: "Residente de Cirugía" },
];

export default function RegisterPage() {
  const router = useRouter();
  const { login: authLogin, isAuthenticated } = useAuth();
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const roleValue = watch("role");
  const passwordValue = watch("password");

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const response = await registerMutation.mutateAsync(data);
      authLogin(response);
      router.push("/");
    } catch (error) {
      // Error is handled by mutation (displayed below)
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl font-bold text-center tracking-tight">
            Crear Cuenta
          </CardTitle>
          <CardDescription className="text-center">
            Registra procedimientos, haz seguimiento de pacientes y construye tu portafolio quirúrgico profesional
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nombre Completo</Label>
              <Input
                id="full_name"
                type="text"
                placeholder="Juan Pérez"
                {...register("full_name")}
                disabled={registerMutation.isPending}
              />
              {errors.full_name && (
                <p className="text-sm text-red-500">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                {...register("email")}
                disabled={registerMutation.isPending}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <PasswordInput
                id="password"
                placeholder="••••••••"
                {...register("password")}
                disabled={registerMutation.isPending}
              />
              {errors.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
              <PasswordStrengthIndicator password={passwordValue || ""} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Rol</Label>
              <Select
                value={roleValue}
                onValueChange={(value) =>
                  setValue("role", value as "surgeon" | "student" | "resident", {
                    shouldValidate: true,
                  })
                }
                disabled={registerMutation.isPending}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Selecciona tu rol" />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.role && (
                <p className="text-sm text-red-500">{errors.role.message}</p>
              )}
            </div>

            {registerMutation.isError && (
              <div className="rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-800">
                  {registerMutation.error instanceof AxiosError
                    ? (registerMutation.error.response?.data as ApiError)
                        ?.detail || "Error al crear cuenta. Es posible que el email ya esté registrado."
                    : registerMutation.error?.message ||
                      "Error al crear cuenta. Por favor intenta de nuevo."}
                </p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Creando cuenta..." : "Crear Cuenta"}
            </Button>

            <div className="text-center text-sm text-gray-600">
              ¿Ya tienes cuenta?{" "}
              <Link
                href="/login"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Inicia sesión
              </Link>
            </div>

            <div className="pt-3 text-center text-xs text-gray-500">
              Al crear una cuenta, aceptas nuestros{" "}
              <Link
                href="/terms"
                className="text-blue-600 hover:text-blue-500 underline"
              >
                Términos de Servicio
              </Link>{" "}
              y{" "}
              <Link
                href="/privacy"
                className="text-blue-600 hover:text-blue-500 underline"
              >
                Política de Privacidad
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
