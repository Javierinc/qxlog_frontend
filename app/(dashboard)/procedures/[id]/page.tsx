"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useProcedure } from "@/lib/queries/procedures";
import { usePatient } from "@/lib/queries/patients";
import { useDeleteProcedure } from "@/lib/mutations/procedures";
import {
  useCreateComplication,
  useUpdateComplication,
  useDeleteComplication,
  useMarkComplicationResolved,
} from "@/lib/mutations/complications";
import {
  ComplicationSummary,
  ComplicationList,
  ComplicationModal,
} from "@/components/complications";
import type { Complication } from "@/types/complication";
import type { ComplicationFormData } from "@/lib/validations/complication";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Share2,
  User,
  Stethoscope,
  Clock,
  AlertTriangle,
  FileText,
  Activity,
  Plus,
  Download,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { AxiosError } from "axios";
import { api, getAccessToken } from "@/lib/api";

interface ApiError {
  detail: string;
}

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  } else if (mins === 0) {
    return `${hours} ${hours === 1 ? "hora" : "horas"}`;
  } else {
    return `${minutes} min (${hours}h ${mins}m)`;
  }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case "urgencias":
      return "Urgencias";
    case "electiva":
      return "Electiva";
    case "especialista_llamado":
      return "Especialista Llamado";
    default:
      return category;
  }
};

const getHealthRegimeLabel = (regime: string) => {
  switch (regime) {
    case "publico":
      return "Público";
    case "privado":
      return "Privado";
    case "isapre":
      return "Isapre";
    default:
      return regime;
  }
};

const getGenderLabel = (gender: string) => {
  switch (gender) {
    case "male":
      return "Masculino";
    case "female":
      return "Femenino";
    case "other":
      return "Otro";
    case "unknown":
      return "Desconocido";
    default:
      return gender;
  }
};

const getMainRoleLabel = (role: string) => {
  switch (role) {
    case "cirujano_principal":
      return "Cirujano Principal";
    case "ayudante_instructor":
      return "Ayudante Instructor";
    case "ayudante":
      return "Ayudante";
    default:
      return role;
  }
};

const getSurgeonRoleLabel = (role: string) => {
  switch (role) {
    case "attending_surgeon":
      return "Cirujano Tratante";
    case "chief_resident":
      return "Residente Jefe";
    case "senior_resident":
      return "Residente Senior";
    case "junior_resident":
      return "Residente Junior";
    default:
      return role;
  }
};

const getCategoryBadge = (category: string) => {
  switch (category) {
    case "urgencias":
      return <Badge variant="destructive">{getCategoryLabel(category)}</Badge>;
    case "electiva":
      return (
        <Badge variant="default" className="bg-green-600">
          {getCategoryLabel(category)}
        </Badge>
      );
    case "especialista_llamado":
      return (
        <Badge variant="default" className="bg-blue-600">
          {getCategoryLabel(category)}
        </Badge>
      );
    default:
      return <Badge variant="secondary">{getCategoryLabel(category)}</Badge>;
  }
};

export default function ProcedureDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: procedure, isLoading, error } = useProcedure(params.id);
  const { data: patient } = usePatient(procedure?.patient_id || "", { enabled: !!procedure?.patient_id });
  const deleteProcedure = useDeleteProcedure();

  // Complications state
  const [complicationModalOpen, setComplicationModalOpen] = useState(false);
  const [complicationModalMode, setComplicationModalMode] = useState<"create" | "edit" | "resolve">("create");
  const [editingComplication, setEditingComplication] = useState<Complication | null>(null);

  // PDF download state
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  // Complications mutations
  const createComplication = useCreateComplication(params.id);
  const updateComplication = useUpdateComplication(params.id, editingComplication?.id || "");
  const deleteComplication = useDeleteComplication(params.id);
  const markResolved = useMarkComplicationResolved(params.id, editingComplication?.id || "");

  const handleDownloadPDF = async () => {
    setIsDownloadingPDF(true);

    try {
      const token = getAccessToken();

      if (!token) {
        toast({
          title: "Error de autenticación",
          description: "Por favor inicia sesión nuevamente",
          variant: "destructive",
        });
        return;
      }

      // Llamar al endpoint usando axios
      const response = await api.get(`/procedures/${params.id}/pdf`, {
        responseType: "blob", // Importante: indicar que esperamos binary data
      });

      // Extraer filename del header Content-Disposition
      const contentDisposition = response.headers["content-disposition"];
      let filename = `procedimiento_${params.id}.pdf`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Crear blob y descargar
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();

      // Limpiar de forma segura después de un pequeño delay
      setTimeout(() => {
        if (link.parentNode) {
          document.body.removeChild(link);
        }
        window.URL.revokeObjectURL(url);
      }, 100);

      // Mostrar confirmación
      toast({
        title: "PDF descargado",
        description: "El reporte quirúrgico se descargó exitosamente",
      });
    } catch (error) {
      console.error("Error downloading PDF:", error);

      if (error instanceof AxiosError) {
        const status = error.response?.status;

        if (status === 401) {
          toast({
            title: "Sesión expirada",
            description: "Por favor inicia sesión nuevamente",
            variant: "destructive",
          });
          return;
        }

        if (status === 403) {
          toast({
            title: "Acceso denegado",
            description: "No tienes permiso para descargar este procedimiento",
            variant: "destructive",
          });
          return;
        }

        if (status === 404) {
          toast({
            title: "Procedimiento no encontrado",
            description: "El procedimiento ha sido eliminado o no existe",
            variant: "destructive",
          });
          return;
        }

        if (status === 500) {
          toast({
            title: "Error del servidor",
            description: "Ocurrió un error al generar el PDF. Intenta nuevamente en unos momentos",
            variant: "destructive",
          });
          return;
        }
      }

      toast({
        title: "Error al descargar",
        description: "No se pudo descargar el PDF. Verifica tu conexión e intenta nuevamente",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProcedure.mutateAsync(params.id);
      toast({
        title: "Procedimiento eliminado",
        description: "El procedimiento ha sido eliminado exitosamente.",
      });
      router.push("/procedures");
    } catch (error) {
      if (error instanceof AxiosError) {
        toast({
          title: "Error al eliminar procedimiento",
          description:
            (error.response?.data as ApiError)?.detail ||
            "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
  };

  // Complication handlers
  const handleCreateComplication = () => {
    setEditingComplication(null);
    setComplicationModalMode("create");
    setComplicationModalOpen(true);
  };

  const handleEditComplication = (complication: Complication) => {
    setEditingComplication(complication);
    setComplicationModalMode("edit");
    setComplicationModalOpen(true);
  };

  const handleMarkResolved = (complication: Complication) => {
    setEditingComplication(complication);
    setComplicationModalMode("resolve");
    setComplicationModalOpen(true);
  };

  const handleDeleteComplication = async (complicationId: string) => {
    try {
      await deleteComplication.mutateAsync(complicationId);
      toast({
        title: "Complicación eliminada",
        description: "La complicación ha sido eliminada exitosamente.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la complicación",
        variant: "destructive",
      });
    }
  };

  const handleComplicationSubmit = async (data: ComplicationFormData | number) => {
    try {
      if (complicationModalMode === "create") {
        await createComplication.mutateAsync(data as ComplicationFormData);
        toast({
          title: "Complicación creada",
          description: "La complicación ha sido registrada exitosamente.",
        });
      } else if (complicationModalMode === "edit") {
        await updateComplication.mutateAsync(data as ComplicationFormData);
        toast({
          title: "Complicación actualizada",
          description: "Los cambios han sido guardados exitosamente.",
        });
      } else if (complicationModalMode === "resolve") {
        await markResolved.mutateAsync(data as number);
        toast({
          title: "Complicación resuelta",
          description: "La complicación ha sido marcada como resuelta.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar la complicación",
        variant: "destructive",
      });
      throw error; // Re-throw para que el modal maneje el error
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Cargando procedimiento...</p>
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

  const surgeryDate = format(new Date(procedure.surgery_date), "PPP p", {
    locale: es,
  });

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/procedures")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Detalle de Procedimiento</h1>
            <p className="text-sm text-muted-foreground">
              {procedure.procedure_names.join(", ")}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleDownloadPDF}
            disabled={isDownloadingPDF}
          >
            {isDownloadingPDF ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generando PDF...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Descargar PDF
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/procedures/${params.id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Button>
          <Button
            variant="outline"
            disabled
            title="Disponible en Phase 6"
          >
            <Share2 className="mr-2 h-4 w-4" />
            Compartir
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar procedimiento?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. El procedimiento será
                  eliminado permanentemente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Patient Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Información del Paciente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Paciente
              </p>
              <Link
                href={`/patients/${procedure.patient_id}`}
                className="text-lg font-medium text-blue-600 hover:underline"
              >
                Ver perfil del paciente →
              </Link>
            </div>

            {/* Clinical Snapshot at time of surgery */}
            <div className="rounded-lg border bg-gray-50 p-3">
              <p className="mb-2 text-sm font-medium">
                Snapshot Clínico (al momento de la cirugía)
              </p>

              {/* Patient Name */}
              {patient && (
                <div className="mb-3 pb-3 border-b">
                  <p className="text-muted-foreground text-xs">Paciente</p>
                  <p className="font-semibold text-base">{patient.full_name}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                {/* Gender */}
                {patient && (
                  <div>
                    <p className="text-muted-foreground">Género</p>
                    <p className="font-medium">{getGenderLabel(patient.gender)}</p>
                  </div>
                )}

                {/* Age */}
                <div>
                  <p className="text-muted-foreground">Edad</p>
                  <p className="font-medium">
                    {procedure.patient_age !== null ? (
                      <>
                        {procedure.patient_age}{" "}
                        {procedure.patient_age_unit || "años"}
                        {procedure.patient_age_range && (
                          <span className="text-muted-foreground">
                            {" "}
                            ({procedure.patient_age_range})
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-muted-foreground">No registrado</span>
                    )}
                  </p>
                </div>

                {/* Height */}
                <div>
                  <p className="text-muted-foreground">Altura</p>
                  <p className="font-medium">
                    {procedure.patient_height_cm !== null ? (
                      `${procedure.patient_height_cm} cm`
                    ) : (
                      <span className="text-muted-foreground">No registrada</span>
                    )}
                  </p>
                </div>

                {/* Weight */}
                <div>
                  <p className="text-muted-foreground">Peso</p>
                  <p className="font-medium">
                    {procedure.patient_weight_kg !== null ? (
                      `${procedure.patient_weight_kg} kg`
                    ) : (
                      <span className="text-muted-foreground">No registrado</span>
                    )}
                  </p>
                </div>

                {/* BMI */}
                <div>
                  <p className="text-muted-foreground">BMI</p>
                  <p className="font-medium">
                    {procedure.patient_bmi !== null ? (
                      procedure.patient_bmi.toFixed(1)
                    ) : (
                      <span className="text-muted-foreground">No registrado</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Classification Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Clasificación
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Categoría
                </p>
                <div className="mt-1">
                  {getCategoryBadge(procedure.procedure_category)}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  ASA
                </p>
                <Badge variant="outline" className="mt-1">
                  {procedure.asa_classification}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Régimen de Salud
                </p>
                <p className="mt-1 font-medium">
                  {getHealthRegimeLabel(procedure.health_regime)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Requiere UCI
                </p>
                {procedure.requires_icu ? (
                  <Badge variant="destructive" className="mt-1">
                    Sí
                  </Badge>
                ) : (
                  <Badge variant="default" className="mt-1 bg-green-600">
                    No
                  </Badge>
                )}
              </div>
            </div>
            <div className="border-t pt-3">
              <div className="grid gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Rol Principal
                  </p>
                  <p className="font-medium">
                    {getMainRoleLabel(procedure.main_role)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Procedure Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Datos del Procedimiento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Procedimientos Realizados
              </p>
              <ul className="mt-1 list-inside list-disc space-y-1">
                {procedure.procedure_names.map((name, index) => (
                  <li key={index} className="font-medium">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Diagnóstico
              </p>
              <p className="mt-1">{procedure.diagnosis}</p>
            </div>
            {procedure.notes && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Notas
                </p>
                <p className="mt-1 text-sm">{procedure.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timing Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Información de Tiempos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Fecha de Cirugía
              </p>
              <p className="mt-1 font-medium">{surgeryDate}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Duración
              </p>
              <p className="mt-1 font-medium">
                {formatDuration(procedure.duration_minutes)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Post-operative Card */}
        {(procedure.general_comments ||
          procedure.recovery_status ||
          procedure.followup_recommendations) && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Información Post-operatoria
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {procedure.general_comments && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Comentarios Generales
                  </p>
                  <p className="mt-1">{procedure.general_comments}</p>
                </div>
              )}
              {procedure.recovery_status && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Estado de Recuperación
                  </p>
                  <p className="mt-1">{procedure.recovery_status}</p>
                </div>
              )}
              {procedure.followup_recommendations && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Recomendaciones de Seguimiento
                  </p>
                  <p className="mt-1">{procedure.followup_recommendations}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Complications Section - New System */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Complicaciones
                </CardTitle>
                <CardDescription>
                  Registro de complicaciones usando clasificación Clavien-Dindo
                </CardDescription>
              </div>
              <Button onClick={handleCreateComplication}>
                <Plus className="mr-2 h-4 w-4" />
                Agregar Complicación
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Summary */}
            <ComplicationSummary summary={procedure.complications_summary} />

            {/* List */}
            <ComplicationList
              complications={procedure.complications || []}
              onEdit={handleEditComplication}
              onMarkResolved={handleMarkResolved}
              onDelete={handleDeleteComplication}
            />
          </CardContent>
        </Card>
      </div>

      {/* Complication Modal */}
      {complicationModalMode === "create" && (
        <ComplicationModal
          mode="create"
          open={complicationModalOpen}
          onOpenChange={setComplicationModalOpen}
          procedureId={params.id}
          onSubmit={handleComplicationSubmit}
          onSuccess={() => {
            setComplicationModalOpen(false);
            setEditingComplication(null);
          }}
        />
      )}
      {complicationModalMode === "edit" && editingComplication && (
        <ComplicationModal
          mode="edit"
          open={complicationModalOpen}
          onOpenChange={setComplicationModalOpen}
          procedureId={params.id}
          complication={editingComplication}
          onSubmit={handleComplicationSubmit}
          onSuccess={() => {
            setComplicationModalOpen(false);
            setEditingComplication(null);
          }}
        />
      )}
      {complicationModalMode === "resolve" && editingComplication && (
        <ComplicationModal
          mode="resolve"
          open={complicationModalOpen}
          onOpenChange={setComplicationModalOpen}
          complication={editingComplication}
          onSubmit={handleComplicationSubmit}
          onSuccess={() => {
            setComplicationModalOpen(false);
            setEditingComplication(null);
          }}
        />
      )}

      {/* Metadata */}
      <div className="mt-6 rounded-lg border bg-gray-50 p-4">
        <p className="text-xs text-muted-foreground">
          Creado:{" "}
          {format(new Date(procedure.created_at), "PPP p", { locale: es })} •
          Última actualización:{" "}
          {format(new Date(procedure.updated_at), "PPP p", { locale: es })}
        </p>
      </div>
    </div>
  );
}
