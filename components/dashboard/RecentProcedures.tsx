import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecentProcedureSummary } from "@/types/dashboard";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { Clock, AlertTriangle, ClipboardPlus } from "lucide-react";
import Link from "next/link";

interface RecentProceduresProps {
  procedures: RecentProcedureSummary[];
}

export function RecentProcedures({ procedures }: RecentProceduresProps) {
  const router = useRouter();

  // Determinar si un procedimiento es reciente (últimas 24 horas)
  const isRecent = (surgeryDate: string) => {
    const now = new Date();
    const procedureDate = new Date(surgeryDate);
    const diffHours = (now.getTime() - procedureDate.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
  };

  if (procedures.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Procedimientos Recientes</CardTitle>
          <CardDescription>Últimos 5 procedimientos realizados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="rounded-full bg-blue-50 p-4">
              <ClipboardPlus className="h-8 w-8 text-blue-600" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">Aún no hay procedimientos registrados</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Comienza tu bitácora quirúrgica registrando tu primer procedimiento. Los datos aparecerán aquí automáticamente.
              </p>
            </div>
            <Link href="/procedures/new">
              <Button className="mt-2">
                <ClipboardPlus className="h-4 w-4 mr-2" />
                Registrar primer procedimiento
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Procedimientos Recientes</CardTitle>
        <CardDescription>Últimos 5 procedimientos realizados</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {procedures.map((procedure, index) => (
            <div
              key={procedure.id}
              className={`flex items-start justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer transition-smooth hover:shadow-md hover:scale-[1.01] animate-fade-in-up ${
                isRecent(procedure.surgery_date) ? "animate-pulse-subtle border-blue-200 bg-blue-50/30" : ""
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => router.push(`/procedures/${procedure.id}`)}
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium leading-none">
                    {procedure.patient_name}
                  </p>
                  {procedure.has_complications && (
                    <Badge variant="destructive" className="h-5 px-1.5">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Complicación
                    </Badge>
                  )}
                  <Badge variant="outline" className="h-5 px-1.5 text-xs">
                    ASA {procedure.asa_classification}
                  </Badge>
                  {isRecent(procedure.surgery_date) && (
                    <Badge className="h-5 px-1.5 text-xs bg-blue-500">
                      Nuevo
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {procedure.procedure_type}
                </p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {format(new Date(procedure.surgery_date), "PPp", { locale: es })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
