/**
 * Specialty Catalog Query Hooks
 * TanStack Query hooks for specialty catalog endpoints
 * API Contract v1.7.0
 */

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { EspecialidadResponse } from "@/types/specialty";

/**
 * Hook to fetch the hierarchical specialty catalog
 * Public endpoint - no authentication required
 * Returns 10 base specialties with nested subspecialties
 *
 * Cache Strategy: 1 hour staleTime (catalog rarely changes)
 *
 * @returns TanStack Query result with specialty catalog data
 *
 * @example
 * ```tsx
 * const { data: specialties, isLoading, error } = useSpecialties();
 *
 * // specialties is array of 10 base specialties
 * // each has nested subespecialidades array
 * specialties?.forEach(esp => {
 *   console.log(esp.nombre); // e.g., "Cirugía General"
 *   esp.subespecialidades.forEach(sub => {
 *     console.log("  -", sub.nombre); // e.g., "Cirugía Laparoscópica"
 *   });
 * });
 * ```
 */
export const useSpecialties = () => {
  return useQuery({
    queryKey: ["specialties", "catalog"],
    queryFn: async () => {
      const response = await api.get<EspecialidadResponse[]>("/specialties");
      return response.data;
    },
    staleTime: 60 * 60 * 1000, // 1 hour - catalog doesn't change frequently
    gcTime: 24 * 60 * 60 * 1000, // 24 hours - keep in cache even when unused
    retry: 2, // Retry up to 2 times on failure
    refetchOnWindowFocus: false, // Don't refetch on window focus (catalog is stable)
  });
};
