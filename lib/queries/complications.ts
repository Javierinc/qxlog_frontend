/**
 * Complication Queries
 *
 * TanStack Query hooks for fetching complications data
 * API Version: 1.5.0
 */

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Complication, ComplicationsFilters } from "@/types/complication";

// ============================================================================
// LIST COMPLICATIONS
// ============================================================================

/**
 * Fetch all complications for a procedure with optional filters
 * @param procedureId - ID of the procedure
 * @param filters - Optional filters for timing, resolution status, and grade
 * @returns Query hook with complications array
 */
export const useComplications = (
  procedureId: string,
  filters?: ComplicationsFilters
) => {
  return useQuery({
    queryKey: ["complications", procedureId, filters],
    queryFn: async () => {
      const params = new URLSearchParams();

      // Add filters to query string if provided
      if (filters?.timing_category) {
        params.append("timing_category", filters.timing_category);
      }
      if (filters?.is_resolved !== undefined) {
        params.append("is_resolved", String(filters.is_resolved));
      }
      if (filters?.clavien_dindo_grade) {
        params.append("clavien_dindo_grade", filters.clavien_dindo_grade);
      }

      const queryString = params.toString();
      const url = `/procedures/${procedureId}/complications${
        queryString ? `?${queryString}` : ""
      }`;

      const response = await api.get<Complication[]>(url);
      return response.data;
    },
    enabled: !!procedureId,
  });
};

// ============================================================================
// GET SINGLE COMPLICATION
// ============================================================================

/**
 * Fetch a single complication by ID
 * @param procedureId - ID of the procedure
 * @param complicationId - ID of the complication
 * @returns Query hook with complication data
 */
export const useComplication = (
  procedureId: string,
  complicationId: string
) => {
  return useQuery({
    queryKey: ["complication", complicationId],
    queryFn: async () => {
      const response = await api.get<Complication>(
        `/procedures/${procedureId}/complications/${complicationId}`
      );
      return response.data;
    },
    enabled: !!procedureId && !!complicationId,
  });
};

// ============================================================================
// UTILITY HOOKS
// ============================================================================

/**
 * Fetch only active (unresolved) complications for a procedure
 * @param procedureId - ID of the procedure
 * @returns Query hook with active complications
 */
export const useActiveComplications = (procedureId: string) => {
  return useComplications(procedureId, { is_resolved: false });
};

/**
 * Fetch only resolved complications for a procedure
 * @param procedureId - ID of the procedure
 * @returns Query hook with resolved complications
 */
export const useResolvedComplications = (procedureId: string) => {
  return useComplications(procedureId, { is_resolved: true });
};

/**
 * Fetch complications by timing category
 * @param procedureId - ID of the procedure
 * @param timingCategory - Timing category to filter by
 * @returns Query hook with filtered complications
 */
export const useComplicationsByTiming = (
  procedureId: string,
  timingCategory: "intraoperative" | "immediate_postop" | "30day_followup"
) => {
  return useComplications(procedureId, { timing_category: timingCategory });
};

/**
 * Fetch complications by Clavien-Dindo grade
 * @param procedureId - ID of the procedure
 * @param grade - Clavien-Dindo grade to filter by
 * @returns Query hook with filtered complications
 */
export const useComplicationsByGrade = (
  procedureId: string,
  grade: "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V"
) => {
  return useComplications(procedureId, { clavien_dindo_grade: grade });
};
