/**
 * Procedure Mutation Hooks
 * TanStack Query mutation hooks for creating, updating, and deleting procedures
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Procedure,
  ProcedureCreateInput,
  ProcedureUpdateInput,
} from "@/types/procedure";

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a new procedure
 *
 * Automatically invalidates all procedure list queries on success
 * to ensure the UI displays the newly created procedure
 *
 * @returns TanStack Query mutation result
 *
 * @example
 * ```tsx
 * const createProcedure = useCreateProcedure();
 *
 * const handleSubmit = async (data: ProcedureCreateInput) => {
 *   try {
 *     const newProcedure = await createProcedure.mutateAsync(data);
 *     router.push(`/procedures/${newProcedure.id}`);
 *   } catch (error) {
 *     // Handle error
 *   }
 * };
 * ```
 */
export const useCreateProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ProcedureCreateInput) => {
      const response = await api.post<Procedure>("/procedures", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate all procedure list queries
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
    },
  });
};

/**
 * Hook to update an existing procedure
 *
 * Automatically invalidates:
 * - All procedure list queries
 * - The specific procedure detail query
 *
 * @returns TanStack Query mutation result
 *
 * @example
 * ```tsx
 * const updateProcedure = useUpdateProcedure();
 *
 * const handleSubmit = async (data: ProcedureUpdateInput) => {
 *   try {
 *     await updateProcedure.mutateAsync({
 *       id: procedureId,
 *       data
 *     });
 *     toast({ title: "Procedimiento actualizado" });
 *   } catch (error) {
 *     // Handle error
 *   }
 * };
 * ```
 */
export const useUpdateProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: ProcedureUpdateInput;
    }) => {
      const response = await api.put<Procedure>(`/procedures/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidate all procedure list queries
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
      // Invalidate the specific procedure detail
      queryClient.invalidateQueries({ queryKey: ["procedures", data.id] });
    },
  });
};

/**
 * Hook to delete a procedure (soft delete)
 *
 * The backend performs a soft delete (sets deleted_at timestamp)
 * rather than physically removing the record
 *
 * Automatically invalidates all procedure list queries on success
 *
 * @returns TanStack Query mutation result
 *
 * @example
 * ```tsx
 * const deleteProcedure = useDeleteProcedure();
 *
 * const handleDelete = async () => {
 *   if (confirm("¿Eliminar este procedimiento?")) {
 *     try {
 *       await deleteProcedure.mutateAsync(procedureId);
 *       router.push("/procedures");
 *     } catch (error) {
 *       // Handle error
 *     }
 *   }
 * };
 * ```
 */
export const useDeleteProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/procedures/${id}`);
    },
    onSuccess: () => {
      // Invalidate all procedure list queries
      queryClient.invalidateQueries({ queryKey: ["procedures"] });
    },
  });
};
