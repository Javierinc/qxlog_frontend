/**
 * Complication Mutations
 *
 * TanStack Query mutations for CRUD operations on complications
 * API Version: 1.5.0
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Complication,
  ComplicationCreateRequest,
  ComplicationUpdateRequest,
} from "@/types/complication";

// ============================================================================
// CREATE COMPLICATION
// ============================================================================

/**
 * Create a new complication for a procedure
 * @param procedureId - ID of the procedure
 * @returns Mutation hook
 */
export const useCreateComplication = (procedureId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ComplicationCreateRequest) => {
      const response = await api.post<Complication>(
        `/procedures/${procedureId}/complications`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate procedure query to refresh complications list and summary
      queryClient.invalidateQueries({
        queryKey: ["procedures", procedureId],
      });
      // Invalidate complications list for this procedure
      queryClient.invalidateQueries({
        queryKey: ["complications", procedureId],
      });
    },
  });
};

// ============================================================================
// UPDATE COMPLICATION
// ============================================================================

/**
 * Update an existing complication
 * @param procedureId - ID of the procedure
 * @param complicationId - ID of the complication to update
 * @returns Mutation hook
 */
export const useUpdateComplication = (
  procedureId: string,
  complicationId: string
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ComplicationUpdateRequest) => {
      const response = await api.patch<Complication>(
        `/procedures/${procedureId}/complications/${complicationId}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate procedure query to refresh summary
      queryClient.invalidateQueries({
        queryKey: ["procedures", procedureId],
      });
      // Invalidate complications list
      queryClient.invalidateQueries({
        queryKey: ["complications", procedureId],
      });
      // Invalidate the specific complication
      queryClient.invalidateQueries({
        queryKey: ["complication", complicationId],
      });
    },
  });
};

// ============================================================================
// DELETE COMPLICATION
// ============================================================================

/**
 * Delete a complication (soft delete)
 * @param procedureId - ID of the procedure
 * @returns Mutation hook
 */
export const useDeleteComplication = (procedureId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (complicationId: string) => {
      await api.delete(
        `/procedures/${procedureId}/complications/${complicationId}`
      );
    },
    onSuccess: () => {
      // Invalidate procedure query to refresh summary
      queryClient.invalidateQueries({
        queryKey: ["procedures", procedureId],
      });
      // Invalidate complications list
      queryClient.invalidateQueries({
        queryKey: ["complications", procedureId],
      });
    },
  });
};

// ============================================================================
// MARK COMPLICATION AS RESOLVED
// ============================================================================

/**
 * Convenience mutation to mark a complication as resolved
 * Requires duration_days to be provided
 * @param procedureId - ID of the procedure
 * @param complicationId - ID of the complication
 * @returns Mutation hook
 */
export const useMarkComplicationResolved = (
  procedureId: string,
  complicationId: string
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (durationDays: number) => {
      const response = await api.patch<Complication>(
        `/procedures/${procedureId}/complications/${complicationId}`,
        {
          is_resolved: true,
          duration_days: durationDays,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["procedures", procedureId],
      });
      queryClient.invalidateQueries({
        queryKey: ["complications", procedureId],
      });
      queryClient.invalidateQueries({
        queryKey: ["complication", complicationId],
      });
    },
  });
};
