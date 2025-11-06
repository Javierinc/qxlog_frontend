/**
 * Wizard Step 2: Physical Data and Age
 *
 * Displays readonly patient physical data extracted from patient record
 */

import { Activity, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Patient } from "@/types/patient";

// ============================================================================
// TYPES
// ============================================================================

interface PhysicalDataStepProps {
  patient: Patient | null;
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
        {value}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PhysicalDataStep({ patient }: PhysicalDataStepProps) {
  if (!patient) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Datos Físicos y Edad
          </CardTitle>
          <CardDescription>
            Información física extraída del registro del paciente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Activity className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="font-medium">No hay paciente seleccionado</p>
            <p className="text-sm mt-1">
              Primero debe seleccionar un paciente en el paso anterior
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate BMI
  const bmi =
    patient.weight_kg && patient.height_cm
      ? (patient.weight_kg / Math.pow(patient.height_cm / 100, 2)).toFixed(1)
      : null;

  // Calculate age from date_of_birth
  const age = patient.date_of_birth
    ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
    : null;

  // Determine age classification
  const ageClassification = age
    ? age < 18
      ? "Pediátrico"
      : age >= 65
      ? "Geriátrico"
      : "Adulto"
    : "No disponible";

  // BMI classification
  const getBMIClassification = (bmiValue: number) => {
    if (bmiValue < 18.5) return "Bajo peso";
    if (bmiValue < 25) return "Peso normal";
    if (bmiValue < 30) return "Sobrepeso";
    return "Obesidad";
  };

  const bmiClassification = bmi ? getBMIClassification(parseFloat(bmi)) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Datos Físicos y Edad
        </CardTitle>
        <CardDescription>
          Información física extraída del registro del paciente
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-900 font-medium">
                Datos extraídos automáticamente
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Los siguientes datos son extraídos del registro del paciente y no
                pueden modificarse. Para actualizar estos valores, debe editar el
                perfil del paciente.
              </p>
            </div>
          </div>
        </div>

        {/* Patient Name (for reference) */}
        <div className="pb-4 border-b">
          <p className="text-sm text-gray-600">Paciente</p>
          <p className="text-lg font-semibold text-gray-900">
            {patient.full_name}
          </p>
          {patient.rut && (
            <p className="text-sm text-gray-600">RUT: {patient.rut}</p>
          )}
        </div>

        {/* Physical Data Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <ReadonlyField
            label="Peso"
            value={patient.weight_kg ? `${patient.weight_kg} kg` : "No disponible"}
          />
          <ReadonlyField
            label="Altura"
            value={patient.height_cm ? `${patient.height_cm} cm` : "No disponible"}
          />
          <ReadonlyField
            label="Edad"
            value={age ? `${age} años` : "No disponible"}
          />
          <ReadonlyField
            label="Índice de Masa Corporal (IMC)"
            value={
              bmi
                ? `${bmi} kg/m² (${bmiClassification})`
                : "No disponible"
            }
          />
        </div>

        {/* Age Classification */}
        <ReadonlyField
          label="Clasificación de Edad"
          value={ageClassification}
        />

        {/* Additional Info */}
        {patient.gender && (
          <ReadonlyField
            label="Sexo"
            value={
              patient.gender === "M"
                ? "Masculino"
                : patient.gender === "F"
                ? "Femenino"
                : "Otro"
            }
          />
        )}

        {patient.blood_type && (
          <ReadonlyField label="Tipo de Sangre" value={patient.blood_type} />
        )}
      </CardContent>
    </Card>
  );
}
