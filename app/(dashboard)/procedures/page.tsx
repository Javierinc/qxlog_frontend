"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProcedures } from "@/lib/queries/procedures";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Loader2, Filter, Calendar, FileSpreadsheet } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { SimpleProcedureFilter } from "@/components/procedures/SimpleProcedureFilter";
import { exportProceduresXLSX } from "@/lib/queries/procedures";
import { useToast } from "@/hooks/use-toast";
import { AxiosError } from "axios";

export default function ProceduresPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [filters, setFilters] = useState({
    procedure_category: "",
    asa_classification: "",
    health_regime: "",
    surgeon_role: "",
    requires_icu: "",
    procedure_name: "",
    start_date: "",
    end_date: "",
  });

  const debouncedSearch = useDebounce(search, 300);

  // Build query params
  const queryParams: any = {
    page,
    page_size: 20,
  };

  // Add search if exists (searches by patient name)
  if (debouncedSearch) {
    queryParams.search = debouncedSearch;
  }

  // Add filters if they have values (excluding "all" sentinel value)
  if (filters.procedure_category && filters.procedure_category !== "all") {
    queryParams.procedure_category = filters.procedure_category;
  }
  if (filters.asa_classification && filters.asa_classification !== "all") {
    queryParams.asa_classification = filters.asa_classification;
  }
  if (filters.health_regime && filters.health_regime !== "all") {
    queryParams.health_regime = filters.health_regime;
  }
  if (filters.surgeon_role && filters.surgeon_role !== "all") {
    queryParams.surgeon_role = filters.surgeon_role;
  }
  if (filters.requires_icu && filters.requires_icu !== "all") {
    queryParams.requires_icu = filters.requires_icu === "true";
  }
  if (filters.procedure_name) {
    queryParams.procedure_name = filters.procedure_name;
  }
  if (filters.start_date) {
    queryParams.start_date = filters.start_date;
  }
  if (filters.end_date) {
    queryParams.end_date = filters.end_date;
  }

  const { data, isLoading, isError, error } = useProcedures(queryParams);

  const handleRowClick = (procedureId: string) => {
    router.push(`/procedures/${procedureId}`);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      procedure_category: "",
      asa_classification: "",
      health_regime: "",
      surgeon_role: "",
      requires_icu: "",
      procedure_name: "",
      start_date: "",
      end_date: "",
    });
    setPage(1);
  };

  const handleExportExcel = async () => {
    setIsExporting(true);

    try {
      // Build export filters (exclude page and page_size)
      const exportFilters: any = {};

      if (filters.procedure_category && filters.procedure_category !== "all") {
        exportFilters.procedure_category = filters.procedure_category;
      }
      if (filters.asa_classification && filters.asa_classification !== "all") {
        exportFilters.asa_classification = filters.asa_classification;
      }
      if (filters.health_regime && filters.health_regime !== "all") {
        exportFilters.health_regime = filters.health_regime;
      }
      if (filters.surgeon_role && filters.surgeon_role !== "all") {
        exportFilters.surgeon_role = filters.surgeon_role;
      }
      if (filters.requires_icu && filters.requires_icu !== "all") {
        exportFilters.requires_icu = filters.requires_icu === "true";
      }
      if (filters.procedure_name) {
        exportFilters.procedure_name = filters.procedure_name;
      }
      if (filters.start_date) {
        exportFilters.start_date = filters.start_date;
      }
      if (filters.end_date) {
        exportFilters.end_date = filters.end_date;
      }

      await exportProceduresXLSX(exportFilters);

      toast({
        title: "Archivo exportado correctamente",
        description: "El archivo Excel ha sido descargado exitosamente",
      });
    } catch (error) {
      console.error("Error exporting procedures:", error);

      if (error instanceof AxiosError) {
        const status = error.response?.status;
        const detail = error.response?.data?.detail;

        if (status === 400 && detail?.includes("5000")) {
          toast({
            title: "Demasiados resultados",
            description: "Por favor aplica más filtros para reducir la cantidad de procedimientos",
            variant: "destructive",
          });
          return;
        }

        if (status === 401) {
          toast({
            title: "Sesión expirada",
            description: "Por favor inicia sesión nuevamente",
            variant: "destructive",
          });
          return;
        }
      }

      toast({
        title: "Error al exportar",
        description: "No se pudo exportar el archivo. Intenta nuevamente",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== "" && v !== "all");

  // Format date for display
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, "dd/MM/yyyy HH:mm", { locale: es });
    } catch {
      return dateStr;
    }
  };

  // Get badge variant for procedure category
  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "urgencias":
        return <Badge variant="destructive">Urgencias</Badge>;
      case "electiva":
        return <Badge variant="default" className="bg-green-600">Electiva</Badge>;
      case "especialista_llamado":
        return <Badge variant="default" className="bg-blue-600">Especialista Llamado</Badge>;
      default:
        return <Badge variant="secondary">{category}</Badge>;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Procedimientos</h1>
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
          <h1 className="text-3xl font-bold">Procedimientos</h1>
        </div>
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error al cargar procedimientos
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

  // Empty state
  if (!data || data.data.length === 0) {
    const isSearching = debouncedSearch.length > 0 || hasActiveFilters;

    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Procedimientos</h1>
          <Button onClick={() => router.push("/procedures/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Registrar Procedimiento
          </Button>
        </div>

        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              placeholder="Buscar por nombre de paciente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {isSearching && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <p className="text-lg font-medium text-gray-900">
            {isSearching
              ? "No se encontraron procedimientos con los filtros aplicados"
              : "No hay procedimientos registrados"}
          </p>
          {!isSearching && (
            <p className="mt-2 text-sm text-gray-500">
              Registra tu primer procedimiento para comenzar.
            </p>
          )}
          {!isSearching && (
            <Button
              onClick={() => router.push("/procedures/new")}
              className="mt-4"
            >
              <Plus className="mr-2 h-4 w-4" />
              Registrar Procedimiento
            </Button>
          )}
        </div>
      </div>
    );
  }

  const totalPages = data.pagination.total_pages || 1;

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Procedimientos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Total: {data.pagination.total} procedimiento{data.pagination.total !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExportExcel}
            disabled={isExporting || data.pagination.total === 0}
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Exportar a Excel
              </>
            )}
          </Button>
          <Button onClick={() => router.push("/procedures/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Registrar Procedimiento
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              placeholder="Buscar por nombre de paciente..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="mr-2 h-4 w-4" />
            Filtros
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-2">
                {Object.values(filters).filter((v) => v !== "" && v !== "all").length}
              </Badge>
            )}
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="rounded-lg border bg-gray-50 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-medium">Filtros avanzados</h3>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Limpiar todos
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Category Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Categoría</label>
                <Select
                  value={filters.procedure_category}
                  onValueChange={(value) =>
                    handleFilterChange("procedure_category", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="urgencias">Urgencias</SelectItem>
                    <SelectItem value="electiva">Electiva</SelectItem>
                    <SelectItem value="especialista_llamado">
                      Especialista Llamado
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* ASA Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">ASA</label>
                <Select
                  value={filters.asa_classification}
                  onValueChange={(value) =>
                    handleFilterChange("asa_classification", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="I">I</SelectItem>
                    <SelectItem value="II">II</SelectItem>
                    <SelectItem value="III">III</SelectItem>
                    <SelectItem value="IV">IV</SelectItem>
                    <SelectItem value="V">V</SelectItem>
                    <SelectItem value="VI">VI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Health Regime Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Régimen de Salud</label>
                <Select
                  value={filters.health_regime}
                  onValueChange={(value) =>
                    handleFilterChange("health_regime", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="publico">Público</SelectItem>
                    <SelectItem value="privado">Privado</SelectItem>
                    <SelectItem value="isapre">Isapre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Procedure Name Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Tipo de Procedimiento</label>
                <SimpleProcedureFilter
                  value={filters.procedure_name}
                  onChange={(value) =>
                    handleFilterChange("procedure_name", value)
                  }
                  placeholder="Buscar procedimiento..."
                />
              </div>

              {/* Surgeon Role Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Rol de Cirujano</label>
                <Select
                  value={filters.surgeon_role}
                  onValueChange={(value) =>
                    handleFilterChange("surgeon_role", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="attending_surgeon">
                      Cirujano Tratante
                    </SelectItem>
                    <SelectItem value="chief_resident">
                      Residente Jefe
                    </SelectItem>
                    <SelectItem value="senior_resident">
                      Residente Senior
                    </SelectItem>
                    <SelectItem value="junior_resident">
                      Residente Junior
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Requires ICU Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Requiere UCI</label>
                <Select
                  value={filters.requires_icu}
                  onValueChange={(value) =>
                    handleFilterChange("requires_icu", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="true">Sí</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range Filters */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha desde</label>
                <Input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) =>
                    handleFilterChange("start_date", e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha hasta</label>
                <Input
                  type="date"
                  value={filters.end_date}
                  onChange={(e) =>
                    handleFilterChange("end_date", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Paciente</TableHead>
              <TableHead>Procedimiento(s)</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>ASA</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Complicaciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.data.map((procedure) => (
              <TableRow
                key={procedure.id}
                onClick={() => handleRowClick(procedure.id)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <TableCell className="font-medium">
                  {procedure.patient_name}
                </TableCell>
                <TableCell>
                  <div className="max-w-xs">
                    {procedure.procedure_names.join(", ")}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="h-3 w-3 text-gray-400" />
                    {formatDate(procedure.surgery_date)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {procedure.asa_classification}
                  </Badge>
                </TableCell>
                <TableCell>{getCategoryBadge(procedure.procedure_category)}</TableCell>
                <TableCell>
                  {procedure.has_complications ? (
                    <Badge variant="destructive">Sí</Badge>
                  ) : (
                    <Badge variant="default" className="bg-green-600">No</Badge>
                  )}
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
