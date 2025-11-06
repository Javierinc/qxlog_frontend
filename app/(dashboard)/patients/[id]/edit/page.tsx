"use client";

import { useRouter } from "next/navigation";
import { usePatient } from "@/lib/queries/patients";
import { useUpdatePatient } from "@/lib/mutations/patients";
import { PatientForm } from "@/components/forms/PatientForm";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ArrowLeft } from "lucide-react";
import { AxiosError } from "axios";
import type { PatientUpdateInput } from "@/types/patient";

interface ApiError {
  detail: string;
}

export default function PatientEditPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: patient, isLoading, error } = usePatient(params.id);
  const updatePatient = useUpdatePatient();

  const handleSubmit = async (data: PatientUpdateInput) => {
    try {
      const updated = await updatePatient.mutateAsync({
        id: params.id,
        data,
      });
      toast({
        title: "Cambios guardados",
        description: "La información del paciente se actualizó correctamente.",
      });
      router.push(`/patients/${params.id}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        const statusCode = error.response?.status;
        const apiError = error.response?.data as ApiError;
        let errorTitle = "Error al actualizar paciente";
        let errorMessage = "Ocurrió un error inesperado";

        if (apiError?.detail) {
          errorMessage = apiError.detail;
        }

        // Special handling for specific status codes (v1.4.4)
        if (statusCode === 400) {
          errorTitle = "No se puede modificar el RUT";
          errorMessage = "El paciente ya tiene un RUT registrado. No es posible modificarlo. Contacte a soporte si necesita correcciones.";
        } else if (statusCode === 409) {
          errorTitle = "RUT duplicado";
        }

        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  };

  const handleCancel = () => {
    router.push(`/patients/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Cargando paciente...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive">Error al cargar paciente</p>
        <Button onClick={() => router.push("/patients")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Pacientes
        </Button>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Paciente no encontrado</p>
        <Button onClick={() => router.push("/patients")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Pacientes
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Pacientes", href: "/patients" },
          { label: patient.full_name, href: `/patients/${params.id}` },
          { label: "Editar" },
        ]}
      />

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/patients/${params.id}`)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Paciente</h1>
          <p className="text-muted-foreground">{patient.full_name}</p>
        </div>
      </div>

      {/* Form */}
      <PatientForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        initialData={patient}
        isSubmitting={updatePatient.isPending}
      />
    </div>
  );
}
