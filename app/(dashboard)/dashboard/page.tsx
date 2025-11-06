"use client";

import { useAuth } from "@/context/AuthContext";
import { useDashboardStats } from "@/lib/queries/dashboard";
import { StatsCard, RecentProcedures, DistributionChart } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FloatingActionButton } from "@/components/ui/floating-action-button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Users,
  Activity,
  Clock,
  AlertTriangle,
  TrendingUp,
  Loader2,
  Info
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading, error } = useDashboardStats();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Bienvenido, {user?.full_name}
          </h1>
          <p className="text-muted-foreground">
            Panel de control de QX Log - Tu bitácora quirúrgica
          </p>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold text-lg">No se pudieron cargar las estadísticas</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Intenta recargar la página o verifica tu conexión
                </p>
              </div>
              <Button onClick={() => window.location.reload()}>
                Reintentar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Preparar datos después de validar que stats existe

  // Preparar datos para gráficos con semántica médica de colores
  // Verde = estable/bajo riesgo, Amarillo = riesgo medio, Rojo = alto riesgo/urgente
  const urgencyData = [
    { label: "Urgencias", value: stats.procedures_by_urgency.urgencias, color: "#ef4444" }, // Rojo - alta urgencia
    { label: "Especialista Llamado", value: stats.procedures_by_urgency.especialista_llamado, color: "#f97316" }, // Naranja - urgencia media
    { label: "Electiva", value: stats.procedures_by_urgency.electiva, color: "#22c55e" }, // Verde - programada/estable
  ];

  const asaData = [
    { label: "ASA I", value: stats.procedures_by_asa.I, color: "#22c55e" }, // Verde - saludable
    { label: "ASA II", value: stats.procedures_by_asa.II, color: "#84cc16" }, // Verde lima - riesgo leve
    { label: "ASA III", value: stats.procedures_by_asa.III, color: "#eab308" }, // Amarillo - riesgo moderado
    { label: "ASA IV", value: stats.procedures_by_asa.IV, color: "#f97316" }, // Naranja - riesgo severo
    { label: "ASA V", value: stats.procedures_by_asa.V, color: "#ef4444" }, // Rojo - riesgo crítico
    { label: "ASA VI", value: stats.procedures_by_asa.VI, color: "#dc2626" }, // Rojo oscuro - muerte cerebral
  ].filter(item => item.value > 0); // Solo mostrar categorías con datos

  // Preparar datos Clavien-Dindo con colores progresivos de severidad
  const clavienDindoData = Object.entries(stats.clavien_dindo_distribution)
    .map(([grade, data]) => ({
      label: `Grado ${grade}`,
      value: data.count,
      percentage: data.percentage,
      color: getClavienDindoColor(grade),
    }))
    .filter(item => item.value > 0); // Solo mostrar grados con datos

  // Colores por severidad Clavien-Dindo
  function getClavienDindoColor(grade: string): string {
    const colorMap: Record<string, string> = {
      "I": "#22c55e",    // Verde - desviación sin requerir tratamiento
      "II": "#84cc16",   // Verde lima - requiere tratamiento farmacológico
      "IIIa": "#eab308", // Amarillo - requiere intervención sin anestesia general
      "IIIb": "#fb923c", // Naranja claro - requiere intervención con anestesia general
      "IVa": "#f97316",  // Naranja - disfunción de un órgano
      "IVb": "#ef4444",  // Rojo - disfunción multiorgánica
      "V": "#dc2626",    // Rojo oscuro - muerte del paciente
    };
    return colorMap[grade] || "#6b7280"; // Gris por defecto
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours === 0) return `${mins} min`;
    return `${hours}h ${mins}m`;
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="animate-fade-in">
          <h1 className="text-3xl font-bold tracking-tight">
            Bienvenido, {user?.full_name}
          </h1>
          <p className="text-muted-foreground">
            Panel de control de QX Log - Tu bitácora quirúrgica
          </p>
        </div>

        {/* First-time user onboarding */}
        {stats.total_procedures === 0 && (
          <Card className="border-blue-200 bg-blue-50/30 animate-fade-in">
            <CardContent className="pt-6">
              <div className="flex gap-4 items-start">
                <div className="rounded-full bg-blue-100 p-3 flex-shrink-0">
                  <Info className="h-6 w-6 text-blue-600" />
                </div>
                <div className="space-y-2 flex-1">
                  <h3 className="font-semibold text-blue-900">¡Bienvenido a tu bitácora quirúrgica!</h3>
                  <p className="text-sm text-blue-800">
                    Comienza registrando tu primer procedimiento para ver estadísticas, análisis de complicaciones y seguimiento de tu práctica quirúrgica.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <Link href="/procedures/new">
                      <Button size="sm">
                        <Activity className="h-4 w-4 mr-2" />
                        Registrar procedimiento
                      </Button>
                    </Link>
                    <Link href="/patients/new">
                      <Button size="sm" variant="outline">
                        <Users className="h-4 w-4 mr-2" />
                        Agregar paciente
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Main Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 animate-fade-in-up">
        <StatsCard
          title="Total Pacientes"
          value={stats.total_patients}
          description="Pacientes únicos registrados"
          icon={Users}
        />
        <StatsCard
          title="Total Procedimientos"
          value={stats.total_procedures}
          description="Todos los procedimientos"
          icon={Activity}
        />
        <StatsCard
          title="Últimos 30 días"
          value={stats.procedures_last_30_days}
          description="Procedimientos recientes"
          icon={Clock}
        />
        <StatsCard
          title="Duración Promedio"
          value={formatDuration(stats.avg_duration_minutes)}
          description="Tiempo promedio de procedimientos"
          icon={TrendingUp}
        />
      </div>

      {/* 1️⃣ Tasa de Complicaciones - Destacada */}
      <Card className="border-orange-200 bg-orange-50/50 animate-scale-in">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-semibold">Tasa de Complicaciones</CardTitle>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1 text-white">Definición:</p>
                <p className="text-white">Porcentaje de procedimientos con complicaciones reportadas según clasificación Clavien-Dindo.</p>
                <p className="mt-2 text-xs text-white opacity-90">
                  Se calcula dividiendo el número de procedimientos con al menos una complicación entre el total de procedimientos realizados.
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
          <AlertTriangle className="h-5 w-5 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-orange-600">
            {stats.complication_rate.toFixed(1)}%
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Porcentaje de procedimientos con complicaciones registradas
          </p>
        </CardContent>
      </Card>

      {/* 1.5️⃣ Distribución Clavien-Dindo */}
      {clavienDindoData.length > 0 && (
        <div className="animate-fade-in-up">
          <DistributionChart
            title="Clasificación Clavien-Dindo"
            description="Severidad de complicaciones registradas"
            data={clavienDindoData}
            total={clavienDindoData.reduce((sum, item) => sum + item.value, 0)}
            tooltipContent="Sistema de clasificación internacional que categoriza la severidad de las complicaciones quirúrgicas en 7 grados (I, II, IIIa, IIIb, IVa, IVb, V), desde desviaciones menores hasta muerte del paciente."
          />
        </div>
      )}

      {/* 2️⃣ Procedimientos Recientes */}
      <div className="animate-fade-in-up">
        <RecentProcedures procedures={stats.recent_procedures} />
      </div>

      {/* 3️⃣ Distribución ASA - Más prominente */}
      <div className="grid gap-4 md:grid-cols-2 animate-fade-in">
        <DistributionChart
          title="Distribución ASA"
          description="Clasificación de riesgo anestésico"
          data={asaData}
          total={stats.total_procedures}
          tooltipContent="Clasificación ASA (American Society of Anesthesiologists) que evalúa el estado físico del paciente previo a la cirugía. Desde ASA I (paciente sano) hasta ASA VI (paciente con muerte cerebral para donación de órganos)."
        />
        <DistributionChart
          title="Distribución por Categoría"
          description="Clasificación de procedimientos"
          data={urgencyData}
          total={stats.total_procedures}
          tooltipContent="Clasificación según urgencia del procedimiento: Urgencias (requiere intervención inmediata), Especialista Llamado (cirujano es convocado de urgencia), Electiva (cirugía programada con anticipación)."
        />
      </div>

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Módulos Disponibles</CardTitle>
          <CardDescription>Acceso rápido a las funcionalidades principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/patients">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 mt-0.5" />
                  <div className="text-left">
                    <div className="font-semibold">Gestión de Pacientes</div>
                    <div className="text-sm text-muted-foreground font-normal">
                      Ver, crear y editar pacientes
                    </div>
                  </div>
                </div>
              </Button>
            </Link>
            <Link href="/procedures">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex items-start gap-3">
                  <Activity className="h-5 w-5 mt-0.5" />
                  <div className="text-left">
                    <div className="font-semibold">Procedimientos</div>
                    <div className="text-sm text-muted-foreground font-normal">
                      Registro de cirugías y complicaciones
                    </div>
                  </div>
                </div>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Floating Action Button */}
      <FloatingActionButton />
      </div>
    </TooltipProvider>
  );
}
