/**
 * ProcedureCombobox Component
 *
 * Autocomplete combobox for selecting surgical procedures from catalog
 * Features: multi-selection, real-time search, custom procedures CRUD, badges
 */

"use client";

import { useState, useEffect } from "react";
import { Check, ChevronsUpDown, X, Loader2, AlertCircle, Plus, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useProcedureCatalog,
  useSearchProcedures,
} from "@/lib/queries/procedureCatalog";
import { CreateProcedureDialog } from "@/components/forms/dialogs/CreateProcedureDialog";
import { EditProcedureDialog } from "@/components/forms/dialogs/EditProcedureDialog";
import type {
  SelectedProcedure,
  SearchResult,
  CustomProcedureResponse,
  ProcedureCatalog
} from "@/lib/types/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface ProcedureComboboxProps {
  value: SelectedProcedure[];                          // Array de procedimientos seleccionados con metadata
  onChange: (values: SelectedProcedure[]) => void;     // Callback cuando cambian las selecciones
  placeholder?: string;                                // Placeholder del input
  maxItems?: number;                                   // Máximo de procedimientos permitidos
  disabled?: boolean;                                  // Deshabilita el componente
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Enriquece nombres de procedimientos con metadata del catálogo
 * Combina resultados de búsqueda (nombres) con metadata (type, customId, timesUsed)
 */
function enrichSearchResults(
  names: string[],
  catalog: ProcedureCatalog | undefined
): SearchResult[] {
  if (!catalog) {
    // Sin catálogo, asumir que todos son custom (free input mode)
    return names.map(name => ({
      name,
      type: 'custom' as const,
      customId: undefined,
      timesUsed: 0,
    }));
  }

  return names.map(name => {
    // Buscar en custom procedures
    const customProc = catalog.custom.find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );

    if (customProc) {
      return {
        name,
        type: 'custom' as const,
        customId: customProc.id,
        timesUsed: customProc.times_used,
      };
    }

    // Si no es custom, es predefined
    return {
      name,
      type: 'predefined' as const,
      customId: undefined,
      timesUsed: undefined,
    };
  });
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ProcedureCombobox({
  value,
  onChange,
  placeholder = "Buscar o escribir procedimiento...",
  maxItems = 5,
  disabled = false,
}: ProcedureComboboxProps) {
  // State management
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProc, setEditingProc] = useState<SelectedProcedure | null>(null);

  // Queries
  const { data: catalog, isLoading: isCatalogLoading, error: catalogError } = useProcedureCatalog();
  const { data: searchResults, isLoading: isSearching } = useSearchProcedures(debouncedQuery);

  // Debounce search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  /**
   * Procedimientos a mostrar en el dropdown (enriquecidos con metadata)
   * - Si hay búsqueda: muestra resultados filtrados
   * - Si no hay búsqueda: muestra todo el catálogo (predefined + custom)
   */
  const displayedProcedures: SearchResult[] = (() => {
    // Si hay búsqueda activa, usar resultados de búsqueda enriquecidos
    if (searchQuery.trim() && searchResults?.results) {
      return enrichSearchResults(searchResults.results, catalog);
    }

    // Si no hay búsqueda, mostrar todo el catálogo enriquecido
    if (catalog) {
      const allNames = [
        ...catalog.predefined,
        ...catalog.custom.map((c) => c.name),
      ];
      return enrichSearchResults(allNames, catalog);
    }

    return [];
  })();

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  /**
   * Agrega procedimiento a la lista
   */
  const handleSelect = (proc: SearchResult) => {
    const alreadySelected = value.some(v => v.name === proc.name);
    if (!alreadySelected && value.length < maxItems) {
      onChange([...value, proc]);
      setSearchQuery("");
      setOpen(false);
    }
  };

  /**
   * Remueve procedimiento de la lista
   */
  const handleRemove = (proc: SelectedProcedure) => {
    onChange(value.filter((v) => v.name !== proc.name));
  };

  /**
   * Abre modal de creación de procedimiento custom
   */
  const handleOpenCreateModal = () => {
    setOpen(false); // Cerrar el dropdown
    setShowCreateModal(true);
  };

  /**
   * Callback cuando se crea un procedimiento exitosamente
   */
  const handleCreateSuccess = (created: CustomProcedureResponse) => {
    const newProc: SelectedProcedure = {
      name: created.name,
      type: 'custom',
      customId: created.id,
      timesUsed: 0,
    };

    // Agregar automáticamente a la lista de seleccionados
    if (value.length < maxItems) {
      onChange([...value, newProc]);
    }

    setSearchQuery("");
  };

  /**
   * Abre modal de edición de procedimiento custom
   */
  const handleOpenEditModal = (proc: SelectedProcedure) => {
    setEditingProc(proc);
    setShowEditModal(true);
  };

  /**
   * Callback cuando se edita un procedimiento exitosamente
   */
  const handleEditSuccess = (updated: CustomProcedureResponse) => {
    // Actualizar el nombre en la lista de seleccionados
    onChange(
      value.map(proc =>
        proc.customId === updated.id
          ? { ...proc, name: updated.name }
          : proc
      )
    );
  };

  // ============================================================================
  // ERROR STATE - Allows free input even if catalog fails
  // ============================================================================

  const catalogFailed = !!catalogError;

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  /**
   * Renderiza el badge de un procedimiento seleccionado
   */
  const renderSelectedBadge = (proc: SelectedProcedure) => {
    const isEditable = proc.type === 'custom' && proc.timesUsed === 0;

    return (
      <Badge
        key={proc.name}
        variant="secondary"
        className="gap-2 pr-1 flex items-center"
      >
        <span className="max-w-[200px] truncate">{proc.name}</span>

        {/* Edit button - only for custom procedures not used yet */}
        {isEditable && (
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEditModal(proc);
            }}
            disabled={disabled}
            title="Editar procedimiento"
          >
            <Pencil className="h-3 w-3 text-amber-600" />
          </Button>
        )}

        {/* Remove button */}
        <Button
          variant="ghost"
          size="sm"
          className="h-4 w-4 p-0 hover:bg-transparent"
          onClick={(e) => {
            e.stopPropagation();
            handleRemove(proc);
          }}
          disabled={disabled}
          title="Eliminar"
        >
          <X className="h-3 w-3" />
        </Button>
      </Badge>
    );
  };

  /**
   * Renderiza el badge en el dropdown item
   */
  const renderDropdownBadge = (proc: SearchResult) => {
    if (proc.type === 'predefined') {
      return (
        <Badge
          variant="outline"
          className="ml-2 text-xs bg-blue-50 text-blue-700 border-blue-200"
        >
          Standard
        </Badge>
      );
    }

    // Custom procedure
    if (proc.timesUsed !== undefined && proc.timesUsed > 0) {
      return (
        <Badge
          variant="outline"
          className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200"
        >
          Custom • {proc.timesUsed}x
        </Badge>
      );
    }

    // Custom but not used yet
    return (
      <Badge
        variant="outline"
        className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200"
      >
        Custom
      </Badge>
    );
  };

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div className="space-y-2">
      {/* Catalog error warning */}
      {catalogFailed && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
          <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
          <p className="text-xs text-amber-800">
            No se pudo cargar el catálogo. Puede escribir procedimientos manualmente.
          </p>
        </div>
      )}

      {/* Selected badges */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((proc) => renderSelectedBadge(proc))}
        </div>
      )}

      {/* Combobox input */}
      {value.length < maxItems ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={disabled || isCatalogLoading}
            >
              {isCatalogLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cargando catálogo...
                </>
              ) : (
                <>
                  {placeholder}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Buscar procedimiento..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandEmpty>
                <div className="p-4 text-sm text-center text-muted-foreground">
                  {isSearching ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Buscando...
                    </div>
                  ) : searchQuery.trim() ? (
                    <p>No se encontraron resultados</p>
                  ) : (
                    <p>Escribe para buscar procedimientos...</p>
                  )}
                </div>
              </CommandEmpty>
              <CommandGroup className="max-h-[300px] overflow-auto">
                {displayedProcedures.map((proc) => {
                  const isSelected = value.some(v => v.name === proc.name);

                  return (
                    <CommandItem
                      key={proc.name}
                      onSelect={() => handleSelect(proc)}
                      disabled={isSelected}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          isSelected ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <span className="flex-1">{proc.name}</span>
                      {renderDropdownBadge(proc)}
                    </CommandItem>
                  );
                })}
              </CommandGroup>

              {/* Separator + Create new option */}
              {searchQuery.trim() && !catalogFailed && (
                <>
                  <Separator />
                  <CommandGroup>
                    <CommandItem
                      onSelect={handleOpenCreateModal}
                      className="cursor-pointer bg-muted/50 aria-selected:bg-muted"
                    >
                      <Plus className="mr-2 h-4 w-4 text-blue-600" />
                      <div className="flex flex-col items-start gap-0.5">
                        <span className="text-xs text-muted-foreground">
                          ¿No encuentras lo que buscas?
                        </span>
                        <span className="font-medium text-blue-600">
                          Crear &quot;{searchQuery}&quot; como nuevo
                        </span>
                      </div>
                    </CommandItem>
                  </CommandGroup>
                </>
              )}
            </Command>
          </PopoverContent>
        </Popover>
      ) : (
        <p className="text-sm text-muted-foreground">
          Máximo {maxItems} procedimientos alcanzado. Remueve uno para agregar otro.
        </p>
      )}

      {/* Create Procedure Dialog */}
      <CreateProcedureDialog
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        defaultName={searchQuery}
        onSuccess={handleCreateSuccess}
      />

      {/* Edit Procedure Dialog */}
      <EditProcedureDialog
        open={showEditModal}
        onOpenChange={setShowEditModal}
        procedure={editingProc}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}
