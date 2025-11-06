/**
 * ComplicationList Component
 *
 * Displays a filterable list of complications with actions
 */

"use client";

import { useState } from "react";
import { GradeBadge, TimingBadge, StatusBadge } from "./ComplicationBadge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Complication } from "@/types/complication";
import { Edit, Trash2, CheckCircle, Eye, AlertCircle } from "lucide-react";
import { CLAVIEN_DINDO_INFO, TIMING_CATEGORY_LABELS, type ClavienDindoGrade } from "@/lib/constants/clavien-dindo";

interface ComplicationListProps {
  complications: Complication[];
  onEdit: (complication: Complication) => void;
  onMarkResolved: (complication: Complication) => void;
  onDelete: (complicationId: string) => void;
  onViewDetail?: (complication: Complication) => void;
}

export function ComplicationList({
  complications,
  onEdit,
  onMarkResolved,
  onDelete,
  onViewDetail
}: ComplicationListProps) {
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [timingFilter, setTimingFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [complicationToDelete, setComplicationToDelete] = useState<string | null>(null);

  // Filter logic
  const filteredComplications = complications.filter(comp => {
    if (gradeFilter !== "all" && comp.clavien_dindo_grade !== gradeFilter) return false;
    if (timingFilter !== "all" && comp.timing_category !== timingFilter) return false;
    if (statusFilter === "resolved" && !comp.is_resolved) return false;
    if (statusFilter === "active" && comp.is_resolved) return false;
    return true;
  });

  const handleDeleteClick = (complicationId: string) => {
    setComplicationToDelete(complicationId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (complicationToDelete) {
      onDelete(complicationToDelete);
      setComplicationToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  const handleCancelDelete = () => {
    setComplicationToDelete(null);
    setDeleteDialogOpen(false);
  };

  if (complications.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground border rounded-lg bg-muted/20">
        <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">Sin complicaciones registradas</p>
        <p className="text-sm mt-2">
          Las complicaciones que se registren aparecerán aquí
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 bg-muted/30 rounded-lg">
        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Filtrar por Grado</label>
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Todos los grados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los grados</SelectItem>
              {(Object.keys(CLAVIEN_DINDO_INFO) as ClavienDindoGrade[]).map((grade) => (
                <SelectItem key={grade} value={grade}>
                  {CLAVIEN_DINDO_INFO[grade].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Filtrar por Momento</label>
          <Select value={timingFilter} onValueChange={setTimingFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Todos los momentos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los momentos</SelectItem>
              {Object.entries(TIMING_CATEGORY_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Filtrar por Estado</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Solo Activas</SelectItem>
              <SelectItem value="resolved">Solo Resueltas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Mostrando {filteredComplications.length} de {complications.length} complicaciones
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredComplications.map(complication => (
          <Card key={complication.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-2">
                    {complication.complication_type}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    <GradeBadge grade={complication.clavien_dindo_grade} />
                    <TimingBadge timing={complication.timing_category} />
                    <StatusBadge
                      isResolved={complication.is_resolved}
                      durationDays={complication.duration_days}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Detalles:
                </p>
                <p className="text-sm line-clamp-2">{complication.details}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Tratamiento:
                </p>
                <p className="text-sm line-clamp-2">{complication.treatment_required}</p>
              </div>

              {complication.comments && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Comentarios:
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {complication.comments}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                {onViewDetail && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onViewDetail(complication)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ver Detalle
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(complication)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>

                {!complication.is_resolved && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onMarkResolved(complication)}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Marcar Resuelta
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteClick(complication.id)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Eliminar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar complicación?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La complicación será eliminada permanentemente
              del registro del procedimiento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelDelete}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
