/**
 * Procedure Catalog Query Hooks
 * TanStack Query hooks for fetching procedure catalog (predefined + custom)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  ProcedureCatalogResponse,
  ProcedureSearchResponse,
  CustomProcedure,
} from "@/types/procedureCatalog";

/**
 * Hook to fetch complete procedure catalog (predefined + custom)
 * Cached for 5 minutes as catalog doesn't change frequently
 *
 * @returns TanStack Query result with catalog data
 *
 * @example
 * ```tsx
 * const { data: catalog, isLoading } = useProcedureCatalog();
 *
 * // catalog.predefined: string[] (79 standard procedures)
 * // catalog.custom: CustomProcedure[] (surgeon's custom procedures)
 * ```
 */
export const useProcedureCatalog = () => {
  return useQuery({
    queryKey: ["procedures", "catalog"],
    queryFn: async () => {
      console.log("[ProcedureCatalog] Fetching catalog...");
      try {
        const response = await api.get<ProcedureCatalogResponse>("/procedures/catalog");
        console.log("[ProcedureCatalog] Success:", response.data);
        return response.data;
      } catch (error: any) {
        console.error("[ProcedureCatalog] Error:", {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message,
        });
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to search procedures by query string
 * Only executes if query has at least 1 character
 * Cached for 1 minute as search results can vary more frequently
 *
 * @param query - Search query (min 1 char)
 * @param limit - Max results (default: 20, max: 100)
 * @returns TanStack Query result with search results
 *
 * @example
 * ```tsx
 * const [query, setQuery] = useState("");
 * const { data: results } = useSearchProcedures(query, 10);
 *
 * // results.results: string[] (matched procedure names)
 * // results.count: number
 * ```
 */
export const useSearchProcedures = (query: string, limit: number = 20) => {
  return useQuery({
    queryKey: ["procedures", "catalog", "search", query, limit],
    queryFn: async () => {
      const response = await api.get<ProcedureSearchResponse>(
        "/procedures/catalog/search",
        { params: { q: query, limit } }
      );
      return response.data;
    },
    enabled: query.length >= 1,
    staleTime: 60 * 1000, // 1 minute
  });
};

/**
 * Hook to create a new custom procedure
 * Automatically invalidates catalog cache on success
 *
 * @returns TanStack Mutation hook
 *
 * @example
 * ```tsx
 * const createMutation = useCreateCustomProcedure();
 *
 * const handleCreate = async () => {
 *   try {
 *     const newProc = await createMutation.mutateAsync({ name: "Nueva cirugía" });
 *     toast.success("Procedimiento creado");
 *   } catch (error) {
 *     if (error.response?.status === 409) {
 *       toast.error("Este procedimiento ya existe");
 *     }
 *   }
 * };
 * ```
 */
export const useCreateCustomProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const response = await api.post<CustomProcedure>(
        "/procedures/catalog/custom",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate catalog to refetch with new procedure
      queryClient.invalidateQueries({ queryKey: ["procedures", "catalog"] });
    },
  });
};

/**
 * Hook to update a custom procedure's name
 * Only works if times_used=0 (never used)
 * Automatically invalidates catalog cache on success
 *
 * @returns TanStack Mutation hook
 *
 * @example
 * ```tsx
 * const updateMutation = useUpdateCustomProcedure();
 *
 * const handleUpdate = async (id: string) => {
 *   try {
 *     await updateMutation.mutateAsync({
 *       id,
 *       name: "Nombre corregido"
 *     });
 *     toast.success("Procedimiento actualizado");
 *   } catch (error) {
 *     if (error.response?.status === 409) {
 *       toast.error("No se puede editar (ya fue usado)");
 *     }
 *   }
 * };
 * ```
 */
export const useUpdateCustomProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; name: string }) => {
      const { id, name } = data;
      const response = await api.patch<CustomProcedure>(
        `/procedures/catalog/custom/${id}`,
        { name }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procedures", "catalog"] });
    },
  });
};

/**
 * Hook to delete a custom procedure
 * Only works if times_used=0 (never used)
 * Automatically invalidates catalog cache on success
 *
 * @returns TanStack Mutation hook
 *
 * @example
 * ```tsx
 * const deleteMutation = useDeleteCustomProcedure();
 *
 * const handleDelete = async (id: string) => {
 *   if (!confirm("¿Eliminar este procedimiento?")) return;
 *
 *   try {
 *     await deleteMutation.mutateAsync(id);
 *     toast.success("Procedimiento eliminado");
 *   } catch (error) {
 *     if (error.response?.status === 409) {
 *       toast.error("No se puede eliminar (ya fue usado)");
 *     }
 *   }
 * };
 * ```
 */
export const useDeleteCustomProcedure = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/procedures/catalog/custom/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["procedures", "catalog"] });
    },
  });
};
