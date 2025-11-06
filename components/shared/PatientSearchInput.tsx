/**
 * Patient Search Input Component
 *
 * Searchable dropdown for selecting existing patients or creating new ones
 * Uses debounced search to avoid excessive API requests
 */

"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Loader2, User, ChevronsUpDown } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { usePatients } from "@/lib/queries/patients";
import type { Patient } from "@/types/patient";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

// ============================================================================
// TYPES
// ============================================================================

interface PatientSearchInputProps {
  /** Callback when a patient is selected from results */
  onSelectPatient: (patient: Patient) => void;

  /** Callback when "Create new patient" is clicked */
  onCreateNew: () => void;

  /** Current selected patient (for controlled input) */
  selectedPatient?: Patient | null;

  /** Disable the input */
  disabled?: boolean;

  /** Placeholder text */
  placeholder?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PatientSearchInput({
  onSelectPatient,
  onCreateNew,
  selectedPatient,
  disabled = false,
  placeholder = "Buscar paciente por RUT o nombre...",
}: PatientSearchInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Query patients with debounced search
  const shouldSearch = debouncedQuery.length >= 1;

  const { data, isLoading } = usePatients(
    shouldSearch
      ? {
          search: debouncedQuery,
          page_size: 10,
        }
      : { page_size: 0 } // Don't fetch if not searching
  );

  const patients = data?.data || [];

  // Handle patient selection
  const handleSelectPatient = (patient: Patient) => {
    onSelectPatient(patient);
    setIsOpen(false);
  };

  // Handle create new patient
  const handleCreateNew = () => {
    setIsOpen(false);
    onCreateNew();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={isOpen}
          className="w-full justify-between"
          disabled={disabled}
        >
          <span className="truncate">
            {selectedPatient ? selectedPatient.full_name : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[400px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Escribir RUT o nombre..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
                <span className="ml-2 text-sm text-gray-500">Buscando...</span>
              </div>
            )}

            {/* Empty State - No search query */}
            {!isLoading && searchQuery.length === 0 && (
              <div className="py-6 text-center text-sm px-4">
                <Search className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="text-gray-500">
                  Escribe para buscar pacientes
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Por RUT o nombre completo
                </p>
              </div>
            )}

            {/* Empty State - No results */}
            {!isLoading && searchQuery.length > 0 && debouncedQuery.length >= 1 && patients.length === 0 && (
              <div className="py-6 text-center text-sm px-4">
                <p className="text-gray-500 font-medium">
                  Paciente no encontrado
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Intenta con otro RUT o nombre
                </p>
              </div>
            )}

            {/* Results */}
            {!isLoading && patients.length > 0 && (
              <CommandGroup heading="Pacientes encontrados">
                {patients.map((patient) => (
                  <CommandItem
                    key={patient.id}
                    value={patient.id}
                    onSelect={() => handleSelectPatient(patient)}
                    className="cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4" />
                    <div className="flex flex-col">
                      <span className="font-medium">{patient.full_name}</span>
                      <span className="text-xs text-gray-500">
                        {patient.rut && `RUT: ${patient.rut}`}
                        {patient.rut && patient.age !== null && patient.age !== undefined && " • "}
                        {patient.age !== null && patient.age !== undefined && `${patient.age} años`}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Create New Patient Option */}
            {!isLoading && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={handleCreateNew}
                    className="cursor-pointer text-blue-600"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    <span className="font-medium">Crear nuevo paciente</span>
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
