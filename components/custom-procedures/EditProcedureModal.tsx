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
import { Loader2, AlertTriangle } from "lucide-react";
import { CustomProcedure } from "@/types/procedureCatalog";

interface EditProcedureModalProps {
  procedure: CustomProcedure;
  onClose: () => void;
  onUpdate: (newName: string) => void;
  isUpdating: boolean;
}

export function EditProcedureModal({
  procedure,
  onClose,
  onUpdate,
  isUpdating,
}: EditProcedureModalProps) {
  const [name, setName] = useState(procedure.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(name.trim());
  };

  const hasChanges = name.trim() !== procedure.name;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar Procedimiento</DialogTitle>
            <DialogDescription>
              Actualiza el nombre de este procedimiento personalizado.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-procedure-name">
                Nombre del Procedimiento <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-procedure-name"
                placeholder="Nombre del procedimiento"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={200}
                required
                autoFocus
                disabled={isUpdating}
              />
              <p className="text-xs text-gray-500">
                Mínimo 2 caracteres, máximo 200 caracteres
              </p>
            </div>

            {/* Warning Box */}
            {procedure.times_used === 0 && (
              <div className="rounded-lg bg-yellow-50 p-3 text-sm">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-yellow-900">
                    <p className="font-medium">Solo puedes editar procedimientos que no han sido usados</p>
                    <p className="mt-1 text-xs">
                      Una vez que uses este procedimiento en una cirugía, no podrás modificar su nombre
                      para mantener la integridad de tus datos históricos.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isUpdating}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isUpdating || !hasChanges || name.trim().length < 2}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar Cambios"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
