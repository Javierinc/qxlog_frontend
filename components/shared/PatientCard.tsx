/**
 * Patient Card Component
 *
 * Displays patient information in a card format
 */

import { User, Calendar, Phone, Mail, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/types/patient";

// ============================================================================
// TYPES
// ============================================================================

interface PatientCardProps {
  patient: Patient;
  showActions?: boolean;
  onChangePatient?: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PatientCard({
  patient,
  showActions = true,
  onChangePatient,
}: PatientCardProps) {
  // Format date of birth
  const formatDate = (dateString: string) => {
    // If date is in YYYY-MM-DD format, parse it directly
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split('-');
      return `${day}-${month}-${year}`;
    }

    // Fallback to Date parsing
    const date = new Date(dateString + 'T00:00:00Z');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}-${month}-${year}`;
  };

  // Calculate age
  const age = patient.date_of_birth
    ? new Date().getFullYear() - new Date(patient.date_of_birth + 'T00:00:00Z').getUTCFullYear()
    : null;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Patient Name */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{patient.full_name}</h3>
                {patient.rut && (
                  <p className="text-sm text-gray-600">RUT: {patient.rut}</p>
                )}
              </div>
            </div>
            {showActions && onChangePatient && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onChangePatient}
              >
                Cambiar Paciente
              </Button>
            )}
          </div>

          {/* Patient Details */}
          <div className="grid gap-3 text-sm">
            {patient.date_of_birth && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="h-4 w-4" />
                <span>
                  {formatDate(patient.date_of_birth)}
                  {age !== null && age > 0 && ` (${age} años)`}
                </span>
              </div>
            )}

            {patient.phone && (
              <div className="flex items-center gap-2 text-gray-700">
                <Phone className="h-4 w-4" />
                <span>{patient.phone}</span>
              </div>
            )}

            {patient.email && (
              <div className="flex items-center gap-2 text-gray-700">
                <Mail className="h-4 w-4" />
                <span>{patient.email}</span>
              </div>
            )}

            {patient.address && (
              <div className="flex items-center gap-2 text-gray-700">
                <MapPin className="h-4 w-4" />
                <span>{patient.address}</span>
              </div>
            )}
          </div>

          {/* Additional Info */}
          {(patient.weight || patient.height || patient.blood_type) && (
            <div className="pt-3 border-t grid grid-cols-3 gap-2 text-sm">
              {patient.weight && (
                <div>
                  <p className="text-gray-500">Peso</p>
                  <p className="font-medium">{patient.weight} kg</p>
                </div>
              )}
              {patient.height && (
                <div>
                  <p className="text-gray-500">Altura</p>
                  <p className="font-medium">{patient.height} cm</p>
                </div>
              )}
              {patient.blood_type && (
                <div>
                  <p className="text-gray-500">Tipo Sangre</p>
                  <p className="font-medium">{patient.blood_type}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
