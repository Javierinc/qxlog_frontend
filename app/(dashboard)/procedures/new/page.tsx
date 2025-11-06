"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCreateProcedure } from "@/lib/mutations/procedures";
import { ProcedureWizard } from "@/components/forms/ProcedureWizard";
import type { ProcedureCreateInput } from "@/types/procedure";
import { useToast } from "@/hooks/use-toast";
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

export default function ProcedureCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const createProcedure = useCreateProcedure();

  // Get patient_id from URL query params if provided
  const initialPatientId = searchParams.get("patient_id") || undefined;

  const handleSubmit = async (data: ProcedureCreateInput) => {
    try {
      // Create the procedure (data is already transformed by ProcedureWizard)
      const procedure = await createProcedure.mutateAsync(data);

      toast({
        title: "Procedimiento creado",
        description: `Procedimiento registrado exitosamente.`,
      });

      router.push(`/procedures/${procedure.id}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        const apiError = error.response?.data as ApiError;
        const statusCode = error.response?.status;
        let errorMessage = "Ocurrió un error inesperado";
        let errorTitle = "Error al crear procedimiento";

        if (apiError?.detail) {
          if (typeof apiError.detail === "string") {
            errorMessage = apiError.detail;
            // Special handling for specific error cases
            if (statusCode === 404) {
              errorTitle = "Paciente no encontrado";
            } else if (statusCode === 400) {
              errorTitle = "Datos inválidos";
            }
          } else if (Array.isArray(apiError.detail)) {
            // Handle FastAPI validation errors (422)
            errorMessage = apiError.detail
              .map((err) => `${err.loc.join(".")}: ${err.msg}`)
              .join(", ");
            errorTitle = "Error de validación";
          }
        }

        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error al crear procedimiento",
          description: "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="container mx-auto py-8">
      <ProcedureWizard
        mode="create"
        onSubmit={handleSubmit}
        onCancel={() => router.push("/procedures")}
        isSubmitting={createProcedure.isPending}
        initialPatientId={initialPatientId}
      />
    </div>
  );
}
