import { CustomProcedure } from "@/types/procedureCatalog";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Lock } from "lucide-react";

interface ProcedureCardProps {
  procedure: CustomProcedure;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

export function ProcedureCard({
  procedure,
  onEdit,
  onDelete,
  isDeleting,
}: ProcedureCardProps) {
  const isNeverUsed = procedure.times_used === 0;
  const isHeavilyUsed = procedure.times_used > 10;

  // Determine border color based on usage
  const getBorderColor = () => {
    if (isNeverUsed) return "border-l-yellow-400";
    if (isHeavilyUsed) return "border-l-green-500";
    return "border-l-blue-500";
  };

  // Usage badge
  const getUsageBadge = () => {
    if (isNeverUsed) {
      return (
        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
          ⚠️ Nunca usado
        </span>
      );
    }

    return (
      <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
        💼 Usado {procedure.times_used} {procedure.times_used === 1 ? "vez" : "veces"}
      </span>
    );
  };

  return (
    <div
      className={`rounded-lg border border-l-4 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${getBorderColor()}`}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: Name and Usage */}
        <div className="flex-1 space-y-2">
          <h3 className="text-lg font-medium text-gray-900">{procedure.name}</h3>
          {getUsageBadge()}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {isNeverUsed ? (
            <>
              {/* Edit Button - Only for never used */}
              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="hover:bg-blue-50"
              >
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </Button>

              {/* Delete Button - Only for never used */}
              <Button
                variant="outline"
                size="sm"
                onClick={onDelete}
                disabled={isDeleting}
                className="hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </>
          ) : (
            <>
              {/* Locked Edit Button */}
              <Button
                variant="outline"
                size="sm"
                disabled
                className="cursor-not-allowed opacity-60"
                title="No se puede editar (ya fue usado)"
              >
                <Lock className="mr-2 h-4 w-4" />
                Editar bloqueado
              </Button>

              {/* Locked Delete Button */}
              <Button
                variant="outline"
                size="sm"
                disabled
                className="cursor-not-allowed opacity-60"
                title="No se puede eliminar (ya fue usado)"
              >
                <Lock className="mr-2 h-4 w-4" />
                Eliminar bloqueado
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
