/**
 * SimpleProcedureFilter Component
 *
 * Autocomplete filter for searching procedures by name in the procedures list.
 * Uses the existing procedure catalog search endpoint with debounced input.
 *
 * API: GET /api/v1/procedures/catalog/search?q={query}
 * Features: partial match, case-insensitive, 300ms debounce
 */

"use client";

import { useState, useEffect } from "react";
import { Check, ChevronsUpDown, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
import { useSearchProcedures } from "@/lib/queries/procedureCatalog";

interface SimpleProcedureFilterProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SimpleProcedureFilter({
  value,
  onChange,
  placeholder = "Buscar procedimiento...",
}: SimpleProcedureFilterProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Sync internal query with external value when it changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Debounce search query (300ms as recommended by API contract)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Search procedures using existing hook
  const { data, isLoading } = useSearchProcedures(debouncedQuery);

  const handleSelect = (selectedValue: string) => {
    // Use first significant word for partial matching
    // e.g., "Apendicectomía Laparoscópica" -> "apendic"
    const words = selectedValue.toLowerCase().split(' ');
    const searchTerm = words[0].substring(0, Math.min(words[0].length, 8));

    onChange(searchTerm);
    setQuery(searchTerm);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setQuery("");
  };

  return (
    <div className="flex items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            <span className="truncate">
              {value || placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Escribir nombre del procedimiento..."
              value={query}
              onValueChange={setQuery}
            />
            <CommandEmpty>
              {isLoading ? (
                <div className="py-6 text-center text-sm">
                  <Loader2 className="mx-auto h-4 w-4 animate-spin text-gray-500" />
                  <p className="mt-2 text-gray-500">Buscando...</p>
                </div>
              ) : (
                <div className="py-6 text-center text-sm">
                  {query ? (
                    <p className="text-gray-500">No se encontraron resultados</p>
                  ) : (
                    <p className="text-gray-500">Escribe para buscar procedimientos...</p>
                  )}
                </div>
              )}
            </CommandEmpty>
            <CommandGroup className="max-h-[300px] overflow-auto">
              {data?.results.map((proc) => (
                <CommandItem
                  key={proc}
                  value={proc}
                  onSelect={() => handleSelect(proc)}
                  className="cursor-pointer"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === proc ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="flex-1">{proc}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {value && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={handleClear}
          title="Limpiar filtro"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
