import { useState } from "react";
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
import { Loader2 } from "lucide-react";

interface CreateProcedureModalProps {
  onClose: () => void;
  onCreate: (name: string) => void;
  isCreating: boolean;
}

export function CreateProcedureModal({
  onClose,
  onCreate,
  isCreating,
}: CreateProcedureModalProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(name.trim());
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Crear Procedimiento Personalizado</DialogTitle>
            <DialogDescription>
              Agrega un nuevo procedimiento a tu catálogo. Estará disponible en el autocomplete
              al crear cirugías.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="procedure-name">
                Nombre del Procedimiento <span className="text-red-500">*</span>
              </Label>
              <Input
                id="procedure-name"
                placeholder="Ej: Resección de tumor testicular"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={200}
                required
                autoFocus
                disabled={isCreating}
              />
              <p className="text-xs text-gray-500">
                Mínimo 2 caracteres, máximo 200 caracteres
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isCreating}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isCreating || name.trim().length < 2}
            >
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear Procedimiento"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
