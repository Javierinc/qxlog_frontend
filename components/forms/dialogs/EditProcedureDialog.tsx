"use client";

import { useState, FormEvent, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AxiosError } from "axios";
import type { CustomProcedureResponse, SelectedProcedure } from "@/lib/types/procedure";

interface EditProcedureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  procedure: SelectedProcedure | null;
  onSuccess: (updated: CustomProcedureResponse) => void;
}

export function EditProcedureDialog({
  open,
  onOpenChange,
  procedure,
  onSuccess,
}: EditProcedureDialogProps) {
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Update name when procedure changes
  useEffect(() => {
    if (procedure) {
      setName(procedure.name);
    }
  }, [procedure]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!procedure?.customId) {
      toast.error("No se puede editar este procedimiento");
      return;
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 200) {
      toast.error("El nombre debe tener entre 2 y 200 caracteres");
      return;
    }

    // Don't submit if name hasn't changed
    if (trimmedName === procedure.name) {
      onOpenChange(false);
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.patch<CustomProcedureResponse>(
        `/procedures/catalog/custom/${procedure.customId}`,
        { name: trimmedName }
      );

      const updated = response.data;

      toast.success(`Procedimiento actualizado a "${updated.name}"`);

      // Call success callback
      onSuccess(updated);

      // Close dialog
      onOpenChange(false);
    } catch (error) {
      console.error("Error editing custom procedure:", error);

      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          const errorData = error.response.data;
          if (errorData.detail?.includes("has been used")) {
            toast.error(
              "No puedes editar este procedimiento porque ya ha sido usado en registros quirúrgicos"
            );
          } else {
            toast.error("Ya existe un procedimiento con ese nombre");
          }
          return;
        }
        if (error.response?.status === 404) {
          toast.error(
            "Procedimiento no encontrado o no tienes permisos para editarlo"
          );
          return;
        }
        if (error.response?.status === 401) {
          toast.error("Sesión expirada. Por favor, inicia sesión nuevamente");
          return;
        }
      }

      toast.error("Error al editar el procedimiento");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar Procedimiento</DialogTitle>
            <DialogDescription>
              Modifica el nombre de tu procedimiento personalizado.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Solo puedes editar procedimientos que no han sido usados en
                ningún registro quirúrgico.
              </AlertDescription>
            </Alert>

            <div className="grid gap-2">
              <Label htmlFor="edit-procedure-name">
                Nombre del procedimiento{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-procedure-name"
                placeholder="Ej: Bypass aortocoronario cuádruple"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={200}
                required
                autoFocus
                disabled={isLoading}
              />
              <p className="text-sm text-muted-foreground">
                Mínimo 2 caracteres, máximo 200
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
