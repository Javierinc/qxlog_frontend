"use client";

import { useState, FormEvent } from "react";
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
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AxiosError } from "axios";
import type { CustomProcedureResponse } from "@/lib/types/procedure";

interface CreateProcedureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultName?: string;
  onSuccess: (procedure: CustomProcedureResponse) => void;
}

export function CreateProcedureDialog({
  open,
  onOpenChange,
  defaultName = "",
  onSuccess,
}: CreateProcedureDialogProps) {
  const [name, setName] = useState(defaultName);
  const [isLoading, setIsLoading] = useState(false);

  // Reset name when dialog opens with new defaultName
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen && defaultName) {
      setName(defaultName);
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 200) {
      toast.error("El nombre debe tener entre 2 y 200 caracteres");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post<CustomProcedureResponse>(
        "/procedures/catalog/custom",
        { name: trimmedName }
      );

      const created = response.data;

      toast.success(`Procedimiento "${created.name}" creado exitosamente`);

      // Call success callback
      onSuccess(created);

      // Close dialog and reset
      setName("");
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating custom procedure:", error);

      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          toast.error("Ya existe un procedimiento con ese nombre");
          return;
        }
        if (error.response?.status === 401) {
          toast.error("Sesión expirada. Por favor, inicia sesión nuevamente");
          return;
        }
      }

      toast.error("Error al crear el procedimiento personalizado");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Crear Procedimiento Personalizado</DialogTitle>
            <DialogDescription>
              Agrega un nuevo procedimiento a tu catálogo personal. Podrás
              editarlo mientras no lo hayas usado en ningún registro.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="procedure-name">
                Nombre del procedimiento{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="procedure-name"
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
              {isLoading ? "Creando..." : "Crear y Agregar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
