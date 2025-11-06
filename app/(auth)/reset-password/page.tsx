"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AxiosError } from "axios";
import { useResetPassword } from "@/lib/mutations/auth";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/lib/validations/auth";
import type { ApiError } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isSuccess, setIsSuccess] = useState(false);
  const resetPasswordMutation = useResetPassword();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // Set token in form when component mounts
  useEffect(() => {
    if (token) {
      setValue("token", token);
    }
  }, [token, setValue]);

  // Redirect to login after successful reset
  useEffect(() => {
    if (isSuccess) {
      const timeout = setTimeout(() => {
        router.push("/login");
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [isSuccess, router]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPasswordMutation.mutateAsync(data);
      setIsSuccess(true);
    } catch (error) {
      // Error is handled by mutation (displayed below)
    }
  };

  // Handle missing token
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Token Inválido
            </CardTitle>
            <CardDescription className="text-center">
              El enlace de recuperación es inválido o ha expirado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">
                  No se encontró un token válido en la URL. Por favor solicita
                  un nuevo enlace de recuperación.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button asChild>
                  <Link href="/forgot-password">Solicitar Nuevo Enlace</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/login">Volver a Iniciar Sesión</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Resetear Contraseña
          </CardTitle>
          <CardDescription className="text-center">
            Ingresa tu nueva contraseña
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSuccess ? (
            <div className="space-y-4">
              <div className="rounded-md bg-green-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-green-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800">
                      Contraseña actualizada
                    </h3>
                    <div className="mt-2 text-sm text-green-700">
                      <p>
                        Tu contraseña ha sido cambiada exitosamente.
                        Redirigiendo a inicio de sesión...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Hidden token field */}
              <input type="hidden" {...register("token")} />

              <div className="space-y-2">
                <Label htmlFor="new_password">Nueva Contraseña</Label>
                <PasswordInput
                  id="new_password"
                  placeholder="••••••••"
                  {...register("new_password")}
                  disabled={resetPasswordMutation.isPending}
                />
                {errors.new_password && (
                  <p className="text-sm text-red-500">
                    {errors.new_password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm_password">Confirmar Contraseña</Label>
                <PasswordInput
                  id="confirm_password"
                  placeholder="••••••••"
                  {...register("confirm_password")}
                  disabled={resetPasswordMutation.isPending}
                />
                {errors.confirm_password && (
                  <p className="text-sm text-red-500">
                    {errors.confirm_password.message}
                  </p>
                )}
              </div>

              {resetPasswordMutation.isError && (
                <div className="rounded-md bg-red-50 p-3">
                  <p className="text-sm text-red-800">
                    {resetPasswordMutation.error instanceof AxiosError
                      ? (resetPasswordMutation.error.response?.data as ApiError)
                          ?.detail || resetPasswordMutation.error.message
                      : resetPasswordMutation.error?.message ||
                        "Token inválido o expirado. Por favor solicita un nuevo enlace."}
                  </p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending
                  ? "Cambiando contraseña..."
                  : "Cambiar Contraseña"}
              </Button>

              <div className="text-center">
                <Link
                  href="/login"
                  className="text-sm text-gray-600 hover:text-gray-500"
                >
                  ← Volver a Iniciar Sesión
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
