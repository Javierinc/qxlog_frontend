"use client";

import { useState } from "react";
import { Plus, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  useProcedureCatalog,
  useCreateCustomProcedure,
  useUpdateCustomProcedure,
  useDeleteCustomProcedure,
} from "@/lib/queries/procedureCatalog";
import { CustomProcedure } from "@/types/procedureCatalog";
import { ProcedureCard } from "@/components/custom-procedures/ProcedureCard";
import { CreateProcedureModal } from "@/components/custom-procedures/CreateProcedureModal";
import { EditProcedureModal } from "@/components/custom-procedures/EditProcedureModal";
import { AxiosError } from "axios";

export default function CustomProceduresPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProcedure, setEditingProcedure] = useState<CustomProcedure | null>(null);

  const { toast } = useToast();
  const { data: catalog, isLoading } = useProcedureCatalog();
  const createMutation = useCreateCustomProcedure();
  const updateMutation = useUpdateCustomProcedure();
  const deleteMutation = useDeleteCustomProcedure();

  // Filter procedures by search query
  const filteredProcedures = catalog?.custom.filter((proc) =>
    proc.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Sort by times_used DESC, then alphabetically
  const sortedProcedures = [...filteredProcedures].sort((a, b) => {
    if (b.times_used !== a.times_used) {
      return b.times_used - a.times_used;
    }
    return a.name.localeCompare(b.name);
  });

  const handleCreate = async (name: string) => {
    try {
      await createMutation.mutateAsync({ name });
      toast({
        title: "Procedimiento creado",
        description: `"${name}" fue agregado a tu catálogo.`,
      });
      setShowCreateModal(false);
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          toast({
            title: "Este procedimiento ya existe",
            description: "Ya tienes un procedimiento con ese nombre en tu catálogo.",
            variant: "destructive",
          });
        } else if (error.response?.status === 422) {
          toast({
            title: "Nombre inválido",
            description: "El nombre debe tener entre 2 y 200 caracteres.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error al crear procedimiento",
            description: "Ocurrió un error inesperado. Intenta nuevamente.",
            variant: "destructive",
          });
        }
      }
    }
  };

  const handleUpdate = async (id: string, newName: string) => {
    try {
      await updateMutation.mutateAsync({ id, name: newName });
      toast({
        title: "Procedimiento actualizado",
        description: `El nombre fue actualizado a "${newName}".`,
      });
      setEditingProcedure(null);
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          const errorDetail = error.response?.data?.detail || "";
          if (errorDetail.includes("has been used")) {
            toast({
              title: "No se puede editar",
              description: "Este procedimiento ya fue usado en cirugías y no puede modificarse.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Nombre duplicado",
              description: "Ya existe otro procedimiento con ese nombre.",
              variant: "destructive",
            });
          }
        } else if (error.response?.status === 422) {
          toast({
            title: "Nombre inválido",
            description: "El nombre debe tener entre 2 y 200 caracteres.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error al actualizar",
            description: "Ocurrió un error inesperado. Intenta nuevamente.",
            variant: "destructive",
          });
        }
      }
    }
  };

  const handleDelete = async (procedure: CustomProcedure) => {
    const confirmed = confirm(
      `¿Eliminar "${procedure.name}"?\n\nEsta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(procedure.id);
      toast({
        title: "Procedimiento eliminado",
        description: `"${procedure.name}" fue eliminado de tu catálogo.`,
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          toast({
            title: "No se puede eliminar",
            description: `Este procedimiento ya fue usado ${procedure.times_used} veces y no puede eliminarse.`,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error al eliminar",
            description: "Ocurrió un error inesperado. Intenta nuevamente.",
            variant: "destructive",
          });
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Procedimientos Personalizados</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gestiona tu catálogo de procedimientos quirúrgicos
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Procedimiento
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          placeholder="Buscar en mis procedimientos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sortedProcedures.length === 0 && !searchQuery && (
        <div className="rounded-lg border border-dashed py-12 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <h3 className="text-lg font-medium">Aún no tienes procedimientos personalizados</h3>
            <p className="text-sm text-gray-500">
              Se crean automáticamente cuando usas nombres que no están en el catálogo estándar,
              o puedes crearlos manualmente con el botón{" "}
              <span className="font-semibold">Nuevo Procedimiento</span>.
            </p>
          </div>
        </div>
      )}

      {/* No Search Results */}
      {!isLoading && sortedProcedures.length === 0 && searchQuery && (
        <div className="rounded-lg border py-12 text-center">
          <p className="text-sm text-gray-500">
            No se encontraron procedimientos que coincidan con "{searchQuery}"
          </p>
        </div>
      )}

      {/* Procedures List */}
      {!isLoading && sortedProcedures.length > 0 && (
        <div className="space-y-3">
          {sortedProcedures.map((procedure) => (
            <ProcedureCard
              key={procedure.id}
              procedure={procedure}
              onEdit={() => setEditingProcedure(procedure)}
              onDelete={() => handleDelete(procedure)}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Info Box */}
      {!isLoading && catalog && catalog.custom.length > 0 && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
          <p className="font-medium">ℹ️ Información importante</p>
          <p className="mt-1">
            Los procedimientos que ya han sido usados en registros quirúrgicos no pueden ser
            modificados ni eliminados para mantener la integridad de tus datos históricos.
          </p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateProcedureModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
          isCreating={createMutation.isPending}
        />
      )}

      {/* Edit Modal */}
      {editingProcedure && (
        <EditProcedureModal
          procedure={editingProcedure}
          onClose={() => setEditingProcedure(null)}
          onUpdate={(newName) => handleUpdate(editingProcedure.id, newName)}
          isUpdating={updateMutation.isPending}
        />
      )}
    </div>
  );
}
