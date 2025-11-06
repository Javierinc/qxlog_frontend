"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePatients } from "@/lib/queries/patients";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Loader2, UserPlus, MoreVertical, ClipboardPlus, Eye, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function PatientsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, error } = usePatients({
    search: debouncedSearch,
    page,
    page_size: 20,
  });

  const handleRowClick = (patientId: string) => {
    router.push(`/patients/${patientId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Pacientes</h1>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Pacientes</h1>
        </div>
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error al cargar pacientes
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error instanceof Error ? error.message : "Ocurrió un error inesperado"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty state (no patients at all)
  if (!data || data.data.length === 0) {
    const isSearching = debouncedSearch.length > 0;

    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Pacientes</h1>
            <p className="mt-1 text-sm text-gray-500">
              Total: 0 pacientes
            </p>
          </div>
          <Button onClick={() => router.push("/patients/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Registrar Paciente
          </Button>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              placeholder="Buscar por RUT o nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-3">
                <div className="rounded-full bg-gray-100 p-3">
                  <Search className="h-6 w-6 text-gray-400" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-gray-900">No se encontraron resultados</p>
                  <p className="text-xs text-muted-foreground">
                    No hay pacientes que coincidan con "{debouncedSearch}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="rounded-full bg-green-50 p-4">
                  <UserPlus className="h-8 w-8 text-green-600" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="font-semibold text-lg">Aún no hay pacientes registrados</h3>
                  <p className="text-sm text-muted-foreground max-w-md">
                    Crea el primero para comenzar a registrar procedimientos. Los datos del paciente se guardarán de forma segura y cifrada.
                  </p>
                </div>
                <Button
                  onClick={() => router.push("/patients/new")}
                  className="mt-2"
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Registrar primer paciente
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Format RUT (XX.XXX.XXX-X)
  const formatRut = (rut: string) => {
    const cleaned = rut.replace(/\./g, "").replace(/-/g, "");
    if (cleaned.length < 2) return rut;

    const verifier = cleaned.slice(-1);
    const number = cleaned.slice(0, -1);

    // Add dots
    const formatted = number.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${formatted}-${verifier}`;
  };

  /**
   * Calcula la edad de forma inteligente según el rango etario:
   * - Neonatos (< 28 días): muestra días
   * - Lactantes (28 días - 2 años): muestra meses
   * - Mayores (> 2 años): muestra años
   */
  const calculateAge = (dateOfBirth: string): { value: number; unit: string; display: string } => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);

    // Calcular diferencia total en milisegundos
    const diffMs = today.getTime() - birthDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Neonato: < 28 días → mostrar días
    if (diffDays < 28) {
      return {
        value: diffDays,
        unit: 'días',
        display: `${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
      };
    }

    // Lactante: 28 días - 2 años → mostrar meses
    if (diffDays < 730) { // 730 días ≈ 2 años
      // Calcular meses de forma precisa
      let months = (today.getFullYear() - birthDate.getFullYear()) * 12;
      months += today.getMonth() - birthDate.getMonth();

      // Ajustar si el día actual es menor que el día de nacimiento
      if (today.getDate() < birthDate.getDate()) {
        months--;
      }

      return {
        value: months,
        unit: 'meses',
        display: `${months} ${months === 1 ? 'mes' : 'meses'}`
      };
    }

    // Mayor de 2 años → mostrar años
    let years = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      years--;
    }

    return {
      value: years,
      unit: 'años',
      display: `${years} ${years === 1 ? 'año' : 'años'}`
    };
  };

  const totalPages = data.pagination.total_pages || 1;

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pacientes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Total: {data.pagination.total} paciente{data.pagination.total !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={() => router.push("/patients/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Registrar Paciente
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input
            placeholder="Buscar por RUT o nombre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // Reset to first page on new search
            }}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>RUT</TableHead>
              <TableHead>Nombre Completo</TableHead>
              <TableHead>Edad</TableHead>
              <TableHead>Género</TableHead>
              <TableHead>Procedimientos</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.data.map((patient) => (
              <TableRow
                key={patient.id}
                className="hover:bg-gray-50"
              >
                <TableCell className="font-medium align-middle">
                  {patient.rut ? formatRut(patient.rut) : <span className="text-gray-400">Sin RUT</span>}
                </TableCell>
                <TableCell className="align-middle">{patient.full_name}</TableCell>
                <TableCell className="align-middle">
                  {patient.date_of_birth ? (
                    calculateAge(patient.date_of_birth).display
                  ) : patient.age ? (
                    `${patient.age} ${patient.age_unit || 'años'}`
                  ) : (
                    <span className="text-gray-400 italic text-sm">No registrada</span>
                  )}
                </TableCell>
                <TableCell className="align-middle">
                  {patient.gender === "male"
                    ? "Masculino"
                    : patient.gender === "female"
                    ? "Femenino"
                    : patient.gender === "other"
                    ? "Otro"
                    : <span className="text-gray-400 italic text-sm">No especificado</span>}
                </TableCell>
                <TableCell className="align-middle">
                  {patient.procedures_count || 0}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    {/* Desktop: Show only Ver Ficha button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/patients/${patient.id}`);
                      }}
                      className="hidden sm:inline-flex"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Ver Ficha
                    </Button>

                    {/* Mobile: Dropdown menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                          className="sm:hidden"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/patients/${patient.id}`);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Ficha
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/procedures/new?patient_id=${patient.id}`);
                          }}
                        >
                          <ClipboardPlus className="h-4 w-4 mr-2" />
                          Agregar procedimiento
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/patients/${patient.id}#profile`);
                          }}
                        >
                          <User className="h-4 w-4 mr-2" />
                          Ver perfil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Página {page} de {totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
