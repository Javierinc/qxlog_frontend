"use client";

import { useRouter } from "next/navigation";
import { useProcedure } from "@/lib/queries/procedures";
import { useUpdateProcedure } from "@/lib/mutations/procedures";
import { ProcedureWizard } from "@/components/forms/ProcedureWizard";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AxiosError } from "axios";
import type { ProcedureCreateInput } from "@/types/procedure";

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

export default function ProcedureEditPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: procedure, isLoading, error } = useProcedure(params.id);
  const updateProcedure = useUpdateProcedure();

  const handleSubmit = async (data: ProcedureCreateInput) => {
    try {
      // Data is already transformed by ProcedureWizard
      await updateProcedure.mutateAsync({
        id: params.id,
        data,
      });

      toast({
        title: "Procedimiento actualizado",
        description: "Los cambios han sido guardados exitosamente.",
      });

      router.push(`/procedures/${params.id}`);
    } catch (error) {
      if (error instanceof AxiosError) {
        const apiError = error.response?.data as ApiError;
        const statusCode = error.response?.status;
        let errorMessage = "Ocurrió un error inesperado";
        let errorTitle = "Error al actualizar procedimiento";

        if (apiError?.detail) {
          if (typeof apiError.detail === "string") {
            errorMessage = apiError.detail;
            // Special handling for specific error cases
            if (statusCode === 404) {
              errorTitle = "Procedimiento no encontrado";
            } else if (statusCode === 403) {
              errorTitle = "Sin permisos";
              errorMessage =
                "No tienes permisos para editar este procedimiento.";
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
          title: "Error al actualizar procedimiento",
          description: "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  const handleCancel = () => {
    router.push(`/procedures/${params.id}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
            <p className="text-muted-foreground">Cargando procedimiento...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-destructive">Error al cargar procedimiento</p>
          <Button onClick={() => router.push("/procedures")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Procedimientos
          </Button>
        </div>
      </div>
    );
  }

  // Not found state
  if (!procedure) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-muted-foreground">Procedimiento no encontrado</p>
          <Button onClick={() => router.push("/procedures")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Procedimientos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <ProcedureWizard
        mode="edit"
        initialData={procedure}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={updateProcedure.isPending}
      />
    </div>
  );
}
