/**
 * FormacionesManager Component
 * Unified manager for academic specialty training (formaciones)
 * Combines specialty + university + year + certification
 * API Contract v1.8.0
 */

"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, GraduationCap, AlertCircle, Award, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSpecialties } from "@/lib/queries/specialties";
import { flattenEspecialidades, getBaseEspecialidades } from "@/types/specialty";
import type { EspecialidadFlat } from "@/types/specialty";

interface FormacionData {
  especialidad_id: number;
  universidad: string;
  pais_universidad?: string;
  ano_graduacion?: number;
  es_primaria: boolean;
  certificado: boolean;
  especialidad?: {
    id: number;
    nombre: string;
    tipo: string;
  };
}

interface FormacionesManagerProps {
  formaciones: FormacionData[];
  onChange: (formaciones: FormacionData[]) => void;
}

export function FormacionesManager({ formaciones, onChange }: FormacionesManagerProps) {
  const { data: catalogSpecialties, isLoading, error } = useSpecialties();
  const [showModal, setShowModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Debug logging
  useEffect(() => {
    console.log("[FormacionesManager] Props formaciones:", formaciones);
    console.log("[FormacionesManager] Catalog loaded:", !!catalogSpecialties, catalogSpecialties);
  }, [formaciones, catalogSpecialties]);
  const [formData, setFormData] = useState<FormacionData>({
    especialidad_id: 0,
    universidad: "",
    pais_universidad: "",
    ano_graduacion: undefined,
    es_primaria: false,
    certificado: false,
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const openAddModal = () => {
    setEditingIndex(null);
    setFormData({
      especialidad_id: 0,
      universidad: "",
      pais_universidad: "",
      ano_graduacion: undefined,
      // If no formaciones exist, first one must be primary
      es_primaria: formaciones.length === 0,
      certificado: false,
    });
    setValidationErrors([]);
    setShowModal(true);
  };

  const openEditModal = (index: number) => {
    setEditingIndex(index);
    const formacion = formaciones[index];
    setFormData({
      especialidad_id: formacion.especialidad_id,
      universidad: formacion.universidad,
      pais_universidad: formacion.pais_universidad || "",
      ano_graduacion: formacion.ano_graduacion || undefined,
      es_primaria: formacion.es_primaria,
      certificado: formacion.certificado,
    });
    setValidationErrors([]);
    setShowModal(true);
  };

  const validateFormacion = (data: FormacionData): string[] => {
    const errors: string[] = [];

    // Universidad required
    if (!data.universidad || data.universidad.trim() === "") {
      errors.push("Universidad es obligatoria");
    }

    // Specialty ID required
    if (!data.especialidad_id || data.especialidad_id === 0) {
      errors.push("Debe seleccionar una especialidad");
    }

    // Check if specialty exists in catalog
    if (catalogSpecialties && data.especialidad_id) {
      const flat = flattenEspecialidades(catalogSpecialties);
      const exists = flat.some((esp) => esp.id === data.especialidad_id);
      if (!exists) {
        errors.push("La especialidad seleccionada no es válida");
      }
    }

    // If marking as primary, validate it's a base specialty
    if (data.es_primaria && catalogSpecialties) {
      const baseSpecialties = getBaseEspecialidades(catalogSpecialties);
      const isBase = baseSpecialties.some((esp) => esp.id === data.especialidad_id);
      if (!isBase) {
        errors.push("La especialidad primaria debe ser una especialidad base (no subespecialidad)");
      }
    }

    // Check for duplicates (excluding the one being edited)
    const isDuplicate = formaciones.some(
      (f, idx) =>
        f.especialidad_id === data.especialidad_id &&
        (editingIndex === null || idx !== editingIndex)
    );
    if (isDuplicate) {
      errors.push("Esta especialidad ya está agregada");
    }

    // Validate year range
    if (data.ano_graduacion && (data.ano_graduacion < 1900 || data.ano_graduacion > 2100)) {
      errors.push("Año de graduación debe estar entre 1900 y 2100");
    }

    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validateFormacion(formData);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    // Get the full specialty object from catalog to include in formData
    let especialidadObj = formData.especialidad;
    if (!especialidadObj && catalogSpecialties) {
      const flat = flattenEspecialidades(catalogSpecialties);
      const found = flat.find((esp) => esp.id === formData.especialidad_id);
      if (found) {
        especialidadObj = {
          id: found.id,
          nombre: found.nombre,
          tipo: found.tipo,
        };
      }
    }

    const formacionToSave = {
      ...formData,
      especialidad: especialidadObj,
    };

    let newFormaciones = [...formaciones];

    if (editingIndex !== null) {
      // Editing existing formacion
      newFormaciones[editingIndex] = formacionToSave;
    } else {
      // Adding new formacion
      newFormaciones.push(formacionToSave);
    }

    // If marking as primary, unmark all others
    if (formData.es_primaria) {
      newFormaciones = newFormaciones.map((f, idx) => ({
        ...f,
        es_primaria: editingIndex !== null ? idx === editingIndex : idx === newFormaciones.length - 1,
      }));
    }

    onChange(newFormaciones);
    setShowModal(false);
  };

  const handleDelete = (index: number) => {
    const formacion = formaciones[index];

    if (formacion.es_primaria && formaciones.length > 1) {
      alert("No puedes eliminar la especialidad primaria si tienes otras especialidades. Primero marca otra como primaria.");
      return;
    }

    const confirmed = confirm("¿Eliminar esta formación?");
    if (!confirmed) return;

    const newFormaciones = formaciones.filter((_, idx) => idx !== index);
    onChange(newFormaciones);
  };

  // Get specialty name by ID or from embedded object
  const getSpecialtyName = (formacion: FormacionData): string => {
    // First try to use the embedded especialidad object (from backend)
    if (formacion.especialidad?.nombre) {
      return formacion.especialidad.nombre;
    }

    // Fallback to catalog lookup
    if (!catalogSpecialties) return "Cargando...";
    const flat = flattenEspecialidades(catalogSpecialties);
    const found = flat.find((esp) => esp.id === formacion.especialidad_id);
    return found ? found.nombre : "Especialidad desconocida";
  };

  // Get available specialties for selection
  const getAvailableSpecialties = (): EspecialidadFlat[] => {
    if (!catalogSpecialties) return [];

    // If marking as primary, only show base specialties
    if (formData.es_primaria) {
      const baseSpecialties = getBaseEspecialidades(catalogSpecialties);
      return baseSpecialties.map((esp) => ({
        id: esp.id,
        nombre: esp.nombre,
        tipo: esp.tipo,
        padre_id: esp.padre_id,
        nivel: 0,
      }));
    }

    // For secondary, show all (base + subspecialties)
    return flattenEspecialidades(catalogSpecialties);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Formación Académica - Especialidades</h3>
          <p className="text-sm text-gray-500">
            Registra tu formación de especialidad con universidad y año de graduación
          </p>
        </div>
        <Button
          type="button"
          onClick={openAddModal}
          variant="outline"
          size="sm"
          disabled={isLoading || !!error}
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar Formación
        </Button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <Card className="p-6 text-center">
          <p className="text-sm text-gray-500">Cargando catálogo de especialidades...</p>
        </Card>
      )}

      {/* Error state */}
      {error && (
        <Card className="p-6 border-destructive bg-destructive/10">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm">
              Error al cargar el catálogo de especialidades. Por favor recarga la página.
            </p>
          </div>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !error && formaciones.length === 0 && (
        <Card className="p-6 text-center">
          <GraduationCap className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-sm text-gray-500 mb-2">
            No has registrado formaciones de especialidad aún.
          </p>
          <p className="text-xs text-gray-400">
            Haz clic en "Agregar Formación" para comenzar. La primera será tu especialidad primaria.
          </p>
        </Card>
      )}

      {/* List of formaciones */}
      {!isLoading && !error && formaciones.length > 0 && (
        <div className="space-y-3">
          {formaciones.map((formacion, index) => (
            <Card key={index} className={`p-4 ${formacion.es_primaria ? "border-blue-500 border-2" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium text-gray-900">
                      {getSpecialtyName(formacion)}
                    </h4>
                    {formacion.es_primaria && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        PRIMARIA
                      </span>
                    )}
                    {formacion.certificado && (
                      <Award className="h-4 w-4 text-green-600" title="Certificado" />
                    )}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <strong>Universidad:</strong> {formacion.universidad}
                      {formacion.pais_universidad && `, ${formacion.pais_universidad}`}
                    </p>
                    {formacion.ano_graduacion && (
                      <p>
                        <strong>Año de graduación:</strong> {formacion.ano_graduacion}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal(index)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(index)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingIndex !== null ? "Editar Formación" : "Agregar Formación"}
                </DialogTitle>
                <DialogDescription>
                  Ingresa los detalles de tu formación de especialidad (residencia o fellowship).
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                {/* Validation Errors */}
                {validationErrors.length > 0 && (
                  <Card className="p-3 border-destructive bg-destructive/10">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-destructive mb-1">
                          Errores de validación:
                        </p>
                        <ul className="text-sm text-destructive list-disc list-inside">
                          {validationErrors.map((error, idx) => (
                            <li key={idx}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Primary Radio */}
                <div className="space-y-2">
                  <Label>Tipo de Especialidad</Label>
                  <RadioGroup
                    value={formData.es_primaria ? "primaria" : "secundaria"}
                    onValueChange={(val) =>
                      setFormData({ ...formData, es_primaria: val === "primaria" })
                    }
                    disabled={formaciones.length === 0} // First one must be primary
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="primaria" id="primaria" />
                      <Label htmlFor="primaria" className="font-normal cursor-pointer">
                        Especialidad Primaria (debe ser especialidad base)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="secundaria" id="secundaria" />
                      <Label htmlFor="secundaria" className="font-normal cursor-pointer">
                        Especialidad Secundaria / Subespecialidad
                      </Label>
                    </div>
                  </RadioGroup>
                  {formaciones.length === 0 && (
                    <p className="text-xs text-gray-500">
                      La primera formación debe ser tu especialidad primaria
                    </p>
                  )}
                </div>

                {/* Specialty Selector */}
                <div className="space-y-2">
                  <Label htmlFor="especialidad">
                    Especialidad <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.especialidad_id.toString()}
                    onValueChange={(val) =>
                      setFormData({ ...formData, especialidad_id: parseInt(val, 10) })
                    }
                  >
                    <SelectTrigger id="especialidad">
                      <SelectValue placeholder="Selecciona una especialidad" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {getAvailableSpecialties().map((esp) => (
                        <SelectItem
                          key={esp.id}
                          value={esp.id.toString()}
                          className={esp.nivel > 0 ? "pl-8" : ""}
                        >
                          {esp.nivel > 0 && "↳ "}
                          {esp.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.es_primaria && (
                    <p className="text-xs text-gray-500">
                      Solo especialidades base disponibles para primaria
                    </p>
                  )}
                </div>

                {/* Universidad */}
                <div className="space-y-2">
                  <Label htmlFor="universidad">
                    Universidad / Institución <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="universidad"
                    placeholder="Ej: Universidad de Chile"
                    value={formData.universidad}
                    onChange={(e) => setFormData({ ...formData, universidad: e.target.value })}
                    maxLength={200}
                    required
                  />
                </div>

                {/* País */}
                <div className="space-y-2">
                  <Label htmlFor="pais_universidad">País</Label>
                  <Input
                    id="pais_universidad"
                    placeholder="Ej: Chile"
                    value={formData.pais_universidad}
                    onChange={(e) => setFormData({ ...formData, pais_universidad: e.target.value })}
                    maxLength={100}
                  />
                </div>

                {/* Año */}
                <div className="space-y-2">
                  <Label htmlFor="ano_graduacion">Año de Graduación</Label>
                  <Input
                    id="ano_graduacion"
                    type="number"
                    placeholder="2015"
                    value={formData.ano_graduacion || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        ano_graduacion: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    min={1900}
                    max={2100}
                  />
                </div>

                {/* Certificado */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="certificado"
                    checked={formData.certificado}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, certificado: !!checked })
                    }
                  />
                  <Label htmlFor="certificado" className="font-normal cursor-pointer">
                    Tengo certificación en esta especialidad
                  </Label>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingIndex !== null ? "Guardar Cambios" : "Agregar Formación"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
