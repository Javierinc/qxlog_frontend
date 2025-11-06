"use client";

import { useRouter } from "next/navigation";
import { useCreatePatient } from "@/lib/mutations/patients";
import { PatientForm } from "@/components/forms/PatientForm";
import { PatientCreateFormData } from "@/lib/validations/patient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { AxiosError } from "axios";

interface ValidationError {
  type: string;
  loc: string[];
  msg: string;
  input?: any;
  ctx?: any;
  url?: string;
}

interface ApiError {
  detail?: string | ValidationError[];
}

export default function PatientCreatePage() {
  const router = useRouter();
  const { toast } = useToast();
  const createPatient = useCreatePatient();

  const handleSubmit = async (data: PatientCreateFormData) => {
    try {
      const patient = await createPatient.mutateAsync(data);
      toast({
        title: "Paciente creado",
        description: `${patient.full_name} fue registrado correctamente.`,
      });
      router.push(`/patients/${patient.id}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        const apiError = error.response?.data as ApiError;
        const statusCode = error.response?.status;
        let errorMessage = "Ocurrió un error inesperado";
        let errorTitle = "Error al crear paciente";

        if (apiError?.detail) {
          if (typeof apiError.detail === "string") {
            errorMessage = apiError.detail;
            // Special handling for duplicate RUT (409 Conflict)
            if (statusCode === 409) {
              errorTitle = "RUT duplicado";
            }
          } else if (Array.isArray(apiError.detail)) {
            // Handle FastAPI validation errors (422)
            errorMessage = apiError.detail
              .map((err) => `${err.loc.join(".")}: ${err.msg}`)
              .join(", ");
          }
        }

        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error al crear paciente",
          description: "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/patients")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nuevo Paciente</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Registra un nuevo paciente para asociar procedimientos y seguimientos postoperatorios
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        <PatientForm
          onSubmit={handleSubmit}
          onCancel={() => router.push("/patients")}
          isSubmitting={createPatient.isPending}
          submitLabel="Crear Paciente"
        />
      </div>
    </div>
  );
}
