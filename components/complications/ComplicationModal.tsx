/**
 * ComplicationModal Component
 *
 * Modal wrapper for creating, editing, and marking complications as resolved
 */

"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ComplicationForm } from "./ComplicationForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Complication } from "@/types/complication";
import type { ComplicationFormData } from "@/lib/validations/complication";
import { AlertCircle } from "lucide-react";

interface BaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface CreateModalProps extends BaseModalProps {
  mode: "create";
  procedureId: string;
  onSubmit: (data: ComplicationFormData) => Promise<void>;
}

interface EditModalProps extends BaseModalProps {
  mode: "edit";
  procedureId: string;
  complication: Complication;
  onSubmit: (data: ComplicationFormData) => Promise<void>;
}

interface ResolveModalProps extends BaseModalProps {
  mode: "resolve";
  complication: Complication;
  onSubmit: (durationDays: number) => Promise<void>;
}

type ComplicationModalProps = CreateModalProps | EditModalProps | ResolveModalProps;

export function ComplicationModal(props: ComplicationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [durationDays, setDurationDays] = useState<number>(0);

  // Reset state when modal closes
  useEffect(() => {
    if (!props.open) {
      setIsSubmitting(false);
      setError(null);
      setDurationDays(0);
    }
  }, [props.open]);

  const handleSubmit = async (data: ComplicationFormData | number) => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (props.mode === "resolve") {
        await props.onSubmit(data as number);
      } else {
        await props.onSubmit(data as ComplicationFormData);
      }

      // Success - close modal and call onSuccess callback
      props.onOpenChange(false);
      if (props.onSuccess) {
        props.onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar la complicación");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (!isSubmitting) {
      props.onOpenChange(false);
    }
  };

  // Resolve mode - simplified form
  if (props.mode === "resolve") {
    return (
      <Dialog open={props.open} onOpenChange={props.onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Marcar Complicación como Resuelta</DialogTitle>
            <DialogDescription>
              Ingrese la duración en días desde el inicio hasta la resolución de la complicación.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duración (días) *</Label>
              <Input
                id="duration"
                type="number"
                min="0"
                max="365"
                value={durationDays}
                onChange={(e) => setDurationDays(parseInt(e.target.value) || 0)}
                placeholder="Ej: 7"
                disabled={isSubmitting}
              />
              <p className="text-sm text-muted-foreground">
                Días transcurridos desde el inicio hasta la resolución
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => handleSubmit(durationDays)}
              disabled={isSubmitting || durationDays <= 0}
            >
              {isSubmitting ? "Guardando..." : "Marcar como Resuelta"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Create/Edit mode - full form
  const title = props.mode === "create"
    ? "Registrar Nueva Complicación"
    : "Editar Complicación";

  const description = props.mode === "create"
    ? "Complete los detalles de la complicación según la clasificación Clavien-Dindo."
    : "Modifique los detalles de la complicación existente.";

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-4 w-4 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <ComplicationForm
            mode={props.mode}
            initialData={props.mode === "edit" ? props.complication : undefined}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
