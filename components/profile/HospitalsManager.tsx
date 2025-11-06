import { useState } from "react";
import { Plus, Pencil, Trash2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { CirujanoHospital } from "@/types/userProfile";

interface HospitalsManagerProps {
  hospitals: Omit<CirujanoHospital, "id" | "created_at">[];
  onChange: (hospitals: Omit<CirujanoHospital, "id" | "created_at">[]) => void;
}

export function HospitalsManager({ hospitals, onChange }: HospitalsManagerProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState<Omit<CirujanoHospital, "id" | "created_at">>({
    nombre_hospital: "",
    cargo: "",
    desde: "",
    hasta: "",
    is_principal: false,
  });

  const openAddModal = () => {
    setEditingIndex(null);
    setFormData({
      nombre_hospital: "",
      cargo: "",
      desde: "",
      hasta: "",
      is_principal: hospitals.length === 0, // First hospital is principal by default
    });
    setShowModal(true);
  };

  const openEditModal = (index: number) => {
    setEditingIndex(index);
    setFormData(hospitals[index]);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Clean up empty strings to null
    const cleanData = {
      ...formData,
      cargo: formData.cargo?.trim() || null,
      desde: formData.desde || null,
      hasta: formData.hasta || null,
    };

    let newHospitals = [...hospitals];

    if (editingIndex !== null) {
      // Update existing hospital
      newHospitals[editingIndex] = cleanData;
    } else {
      // Add new hospital
      newHospitals.push(cleanData);
    }

    // If marking a hospital as principal, unmark others
    if (cleanData.is_principal) {
      newHospitals = newHospitals.map((h, idx) => ({
        ...h,
        is_principal: editingIndex !== null ? idx === editingIndex : idx === newHospitals.length - 1,
      }));
    }

    onChange(newHospitals);
    setShowModal(false);
  };

  const handleDelete = (index: number) => {
    const confirmed = confirm("¿Eliminar este hospital?");
    if (!confirmed) return;

    const newHospitals = hospitals.filter((_, idx) => idx !== index);

    // If deleted hospital was principal and there are others, make first one principal
    if (hospitals[index].is_principal && newHospitals.length > 0) {
      newHospitals[0].is_principal = true;
    }

    onChange(newHospitals);
  };

  const isCurrent = (hospital: Omit<CirujanoHospital, "id" | "created_at">) => {
    if (!hospital.hasta) return true;
    return new Date(hospital.hasta) > new Date();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Hospitales</h3>
          <p className="text-sm text-gray-500">Instituciones donde trabajas o has trabajado</p>
        </div>
        <Button type="button" onClick={openAddModal} variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Agregar Hospital
        </Button>
      </div>

      {hospitals.length === 0 ? (
        <Card className="p-6 text-center">
          <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-sm text-gray-500">
            No has agregado hospitales aún. Haz clic en "Agregar Hospital" para comenzar.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {hospitals.map((hospital, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{hospital.nombre_hospital}</h4>
                    {hospital.is_principal && (
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        Principal
                      </span>
                    )}
                    {isCurrent(hospital) && (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Actual
                      </span>
                    )}
                  </div>
                  {hospital.cargo && (
                    <p className="text-sm text-gray-600">{hospital.cargo}</p>
                  )}
                  {hospital.desde && (
                    <p className="text-sm text-gray-500">
                      {new Date(hospital.desde).getFullYear()}
                      {hospital.hasta && ` - ${new Date(hospital.hasta).getFullYear()}`}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal(index)}
                  >
                    <Pencil className="h-4 w-4" />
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
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingIndex !== null ? "Editar Hospital" : "Agregar Hospital"}
                </DialogTitle>
                <DialogDescription>
                  Ingresa la información del hospital donde trabajas o has trabajado.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre_hospital">
                    Nombre del Hospital <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nombre_hospital"
                    placeholder="Ej: Hospital Clínico Universidad de Chile"
                    value={formData.nombre_hospital}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre_hospital: e.target.value })
                    }
                    maxLength={200}
                    required
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cargo">Cargo</Label>
                  <Input
                    id="cargo"
                    placeholder="Ej: Jefe de Cirugía, Staff"
                    value={formData.cargo || ""}
                    onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                    maxLength={100}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="desde">Desde</Label>
                    <Input
                      id="desde"
                      type="date"
                      value={formData.desde || ""}
                      onChange={(e) => setFormData({ ...formData, desde: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hasta">Hasta</Label>
                    <Input
                      id="hasta"
                      type="date"
                      value={formData.hasta || ""}
                      onChange={(e) => setFormData({ ...formData, hasta: e.target.value })}
                    />
                    <p className="text-xs text-gray-500">Dejar vacío si trabajas actualmente</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>¿Es tu hospital principal?</Label>
                  <RadioGroup
                    value={formData.is_principal ? "yes" : "no"}
                    onValueChange={(value) =>
                      setFormData({ ...formData, is_principal: value === "yes" })
                    }
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="principal-yes" />
                      <Label htmlFor="principal-yes" className="font-normal cursor-pointer">
                        Sí, es mi hospital principal
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="principal-no" />
                      <Label htmlFor="principal-no" className="font-normal cursor-pointer">
                        No
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingIndex !== null ? "Guardar Cambios" : "Agregar Hospital"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
