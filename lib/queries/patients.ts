// Patient Query Hooks
// TanStack Query hooks for fetching patient data
// Based on API Contract v1.4.1

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Patient, PatientListItem } from "@/types/patient";

interface PatientsParams {
  search?: string;
  page?: number;
  page_size?: number;
  order_by?: 'created_at' | 'full_name';
  order?: 'asc' | 'desc';
}

// New structure in v1.4.1
interface PatientsResponse {
  data: PatientListItem[]; // Changed from "patients" to "data"
  pagination: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
    has_next: boolean; // New in v1.4.1
    has_prev: boolean; // New in v1.4.1
  };
}

/**
 * Hook para obtener lista de pacientes con búsqueda y paginación
 * @param params - Parámetros de búsqueda y paginación
 * @returns Query result con lista de pacientes
 */
export const usePatients = (params: PatientsParams = {}) => {
  return useQuery({
    queryKey: ["patients", params],
    queryFn: async () => {
      // Filtrar parámetros vacíos para evitar enviar strings vacíos al backend
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, value]) => value !== undefined && value !== "" && value !== null)
      );
      const response = await api.get<PatientsResponse>("/patients", { params: cleanParams });
      return response.data;
    },
  });
};

/**
 * Hook para obtener detalle de un paciente específico
 * @param id - ID (UUID) del paciente
 * @param options - Opciones adicionales para la query
 * @param options.enabled - Controla si la query debe ejecutarse (default: !!id)
 * @returns Query result con datos del paciente
 */
export const usePatient = (id: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["patients", id],
    queryFn: async () => {
      console.log("🔍 GET /patients/" + id);
      const response = await api.get<Patient>(`/patients/${id}`);
      console.log("📦 GET Response:", {
        height_cm: response.data.height_cm,
        weight_kg: response.data.weight_kg,
        bmi: response.data.bmi,
        full_data: response.data
      });
      return response.data;
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!id,
    staleTime: 5000, // Los datos son considerados frescos por 5 segundos
    // Esto evita refetch inmediato después de setQueryData
  });
};
