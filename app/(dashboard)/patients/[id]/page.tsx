"use client";

import { useRouter } from "next/navigation";
import { usePatient } from "@/lib/queries/patients";
import { useDeletePatient } from "@/lib/mutations/patients";
import { useProcedures } from "@/lib/queries/procedures";
import { Button } from "@/components/ui/button";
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
import { ArrowLeft, Edit, Trash2, Plus, Calendar, Clock } from "lucide-react";
import { AxiosError } from "axios";
import { Badge } from "@/components/ui/badge";

interface ApiError {
  detail: string;
}

const formatRut = (rut: string) => {
  const cleaned = rut.replace(/\./g, "").replace(/-/g, "");
  if (cleaned.length < 2) return rut;

  const verifier = cleaned.slice(-1);
  const number = cleaned.slice(0, -1);

  const formatted = number.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${formatted}-${verifier}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-CL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/**
 * Calcula la edad de forma inteligente según el rango etario:
 * - Neonatos (< 28 días): muestra días
 * - Lactantes (28 días - 2 años): muestra meses
 * - Mayores (> 2 años): muestra años
 */
const calculateAge = (dateOfBirth: string): { value: number; unit: string; display: string } => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);

  // Calcular diferencia total en milisegundos
  const diffMs = today.getTime() - birthDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Neonato: < 28 días → mostrar días
  if (diffDays < 28) {
    return {
      value: diffDays,
      unit: 'días',
      display: `${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    };
  }

  // Lactante: 28 días - 2 años → mostrar meses
  if (diffDays < 730) { // 730 días ≈ 2 años
    // Calcular meses de forma precisa
    let months = (today.getFullYear() - birthDate.getFullYear()) * 12;
    months += today.getMonth() - birthDate.getMonth();

    // Ajustar si el día actual es menor que el día de nacimiento
    if (today.getDate() < birthDate.getDate()) {
      months--;
    }

    return {
      value: months,
      unit: 'meses',
      display: `${months} ${months === 1 ? 'mes' : 'meses'}`
    };
  }

  // Mayor de 2 años → mostrar años
  let years = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    years--;
  }

  return {
    value: years,
    unit: 'años',
    display: `${years} ${years === 1 ? 'año' : 'años'}`
  };
};

const getBmiCategory = (bmi: number) => {
  if (bmi < 18.5)
    return { text: "Bajo peso", color: "text-yellow-600 bg-yellow-50" };
  if (bmi < 25)
    return { text: "Normal", color: "text-green-600 bg-green-50" };
  if (bmi < 30)
    return { text: "Sobrepeso", color: "text-orange-600 bg-orange-50" };
  return { text: "Obesidad", color: "text-red-600 bg-red-50" };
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
      return "Otro";
  }
};

export default function PatientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: patient, isLoading, error } = usePatient(params.id);
  const deletePatient = useDeletePatient();

  // Debug: Log patient data
  console.log("📋 Patient detail page - patient data:", {
    id: patient?.id,
    height_cm: patient?.height_cm,
    weight_kg: patient?.weight_kg,
    bmi: patient?.bmi
  });

  // Fetch procedures for this patient
  const { data: proceduresData, isLoading: proceduresLoading } = useProcedures({
    patient_id: params.id,
  });

  const handleDelete = async () => {
    try {
      await deletePatient.mutateAsync(params.id);
      toast({
        title: "Paciente eliminado",
        description: `${patient?.full_name} ha sido eliminado exitosamente.`,
      });
      router.push("/patients");
    } catch (error) {
      if (error instanceof AxiosError) {
        toast({
          title: "Error al eliminar paciente",
          description:
            (error.response?.data as ApiError)?.detail ||
            "Ocurrió un error inesperado",
          variant: "destructive",
        });
      }
    }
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

  const ageData = patient.date_of_birth ? calculateAge(patient.date_of_birth) : null;
  const bmiCategory = patient.bmi ? getBmiCategory(patient.bmi) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/patients")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {patient.full_name}
            </h1>
            <p className="text-muted-foreground">
              {patient.rut ? `RUT: ${formatRut(patient.rut)}` : "Sin RUT"}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/patients/${params.id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Editar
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
                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Se eliminará permanentemente
                  el paciente <strong>{patient.full_name}</strong> y todos sus
                  datos asociados.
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

      {/* Patient Information */}
      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>
            Datos demográficos y antropométricos del paciente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            {patient.date_of_birth && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Fecha de Nacimiento
                </p>
                <p className="text-lg">{formatDate(patient.date_of_birth)}</p>
              </div>
            )}

            {(ageData || (patient.age !== null && patient.age !== undefined)) && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Edad</p>
                <p className="text-lg">
                  {ageData ? ageData.display : `${patient.age} ${patient.age_unit || 'años'}`}
                </p>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Género
              </p>
              <p className="text-lg">{getGenderLabel(patient.gender)}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Altura
              </p>
              <p className="text-lg">
                {patient.height_cm ? `${patient.height_cm} cm` : (
                  <span className="text-muted-foreground">No registrada</span>
                )}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Peso
              </p>
              <p className="text-lg">
                {patient.weight_kg ? `${patient.weight_kg} kg` : (
                  <span className="text-muted-foreground">No registrado</span>
                )}
              </p>
            </div>

            {patient.bmi && bmiCategory && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">IMC</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg">{patient.bmi.toFixed(1)}</p>
                  <span
                    className={`text-sm px-2 py-1 rounded-md font-medium ${bmiCategory.color}`}
                  >
                    {bmiCategory.text}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Procedures Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Procedimientos</CardTitle>
              <CardDescription>
                Historial de procedimientos del paciente
              </CardDescription>
            </div>
            <Button onClick={() => router.push(`/procedures/new?patient_id=${params.id}`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Procedimiento
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {proceduresLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <p>Cargando procedimientos...</p>
            </div>
          ) : proceduresData?.data && proceduresData.data.length > 0 ? (
            <div className="space-y-4">
              {proceduresData.data.map((procedure) => (
                <div
                  key={procedure.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                  onClick={() => router.push(`/procedures/${procedure.id}`)}
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">
                        {procedure.procedure_names.join(", ")}
                      </h3>
                      <Badge variant="outline">
                        {procedure.procedure_category === "urgencias"
                          ? "Urgencia"
                          : procedure.procedure_category === "electiva"
                          ? "Electiva"
                          : "Especialista Llamado"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(procedure.surgery_date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {procedure.duration_minutes} min
                      </span>
                      <span>ASA {procedure.asa_classification}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    Ver detalle
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <p className="mb-4">Este paciente no tiene procedimientos registrados</p>
              <Button
                variant="outline"
                onClick={() => router.push(`/procedures/new?patient_id=${params.id}`)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Registrar primer procedimiento
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metadata */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p>Creado: {new Date(patient.created_at).toLocaleString("es-CL")}</p>
        <p>
          Última actualización:{" "}
          {new Date(patient.updated_at).toLocaleString("es-CL")}
        </p>
      </div>
    </div>
  );
}
