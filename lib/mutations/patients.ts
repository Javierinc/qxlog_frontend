// Patient Mutation Hooks
// TanStack Query hooks for patient CRUD operations

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Patient, PatientCreateInput, PatientUpdateInput } from "@/types/patient";

/**
 * Hook para crear un nuevo paciente
 * Invalida el cache de pacientes después de crear
 */
export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: PatientCreateInput) => {
      const response = await api.post<Patient>("/patients", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidar todas las listas de pacientes
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
};

/**
 * Hook para actualizar un paciente existente
 * Invalida el cache de pacientes y el paciente específico después de actualizar
 */
export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PatientUpdateInput }) => {
      const response = await api.put<Patient>(`/patients/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      console.log("🔄 PUT Response data:", {
        id: data.id,
        height_cm: data.height_cm,
        weight_kg: data.weight_kg,
        bmi: data.bmi,
        full_data: data
      });

      // IMPORTANTE: Actualizar el cache inmediatamente con la respuesta del PUT
      // Esto evita tener que hacer un GET que podría traer datos viejos si el backend
      // no ha terminado de hacer commit
      queryClient.setQueryData(["patients", data.id], data);

      console.log("✅ Cache updated with setQueryData");

      // Invalidar todas las listas de pacientes para que se refresquen
      queryClient.invalidateQueries({
        queryKey: ["patients"],
        exact: false,
        refetchType: "none" // No refetchear inmediatamente, solo marcar como stale
      });
    },
  });
};

/**
 * Hook para eliminar un paciente
 * Invalida el cache de pacientes después de eliminar
 */
export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      // Invalidar todas las listas de pacientes
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
};
