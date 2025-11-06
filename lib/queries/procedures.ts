/**
 * Procedure Query Hooks
 * TanStack Query hooks for fetching procedures
 */

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Procedure,
  ProcedureListItem,
  ProcedureCategory,
  ASAClassification,
  HealthRegime,
  MainRole,
  SurgeonRole,
} from "@/types/procedure";

// ============================================================================
// QUERY PARAMS AND RESPONSE TYPES
// ============================================================================

/**
 * Query parameters for listing procedures with filters and pagination
 */
export interface ProceduresParams {
  // Pagination
  page?: number;
  page_size?: number;

  // Filters
  patient_id?: string;
  start_date?: string; // ISO date
  end_date?: string; // ISO date
  procedure_category?: ProcedureCategory;
  asa_classification?: ASAClassification;
  has_complications?: boolean;
  health_regime?: HealthRegime;
  requires_icu?: boolean;
  surgeon_role?: SurgeonRole;
  procedure_name?: string; // NEW v1.5.3: Filter by procedure name (partial match, case-insensitive)

  // Sorting
  order_by?: "surgery_date" | "created_at" | "duration_minutes";
  order?: "asc" | "desc";
}

/**
 * Pagination metadata from API response
 */
export interface PaginationResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

/**
 * Response structure for GET /api/v1/procedures
 */
export interface ProceduresResponse {
  data: ProcedureListItem[];
  pagination: PaginationResponse;
}

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Hook to fetch a paginated list of procedures with optional filters
 *
 * @param params - Query parameters for filtering, pagination, and sorting
 * @returns TanStack Query result with procedures list and pagination
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useProcedures({
 *   page: 1,
 *   page_size: 20,
 *   procedure_category: 'electiva',
 *   asa_classification: 'II'
 * });
 * ```
 */
export const useProcedures = (params: ProceduresParams = {}) => {
  return useQuery({
    queryKey: ["procedures", params],
    queryFn: async () => {
      // Filter out empty parameters to avoid sending empty strings to API
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([_, value]) => value !== undefined && value !== "" && value !== null
        )
      );

      const response = await api.get<ProceduresResponse>("/procedures", {
        params: cleanParams,
      });

      return response.data;
    },
  });
};

/**
 * Hook to fetch details of a single procedure by ID
 *
 * @param id - Procedure UUID
 * @returns TanStack Query result with procedure details
 *
 * @example
 * ```tsx
 * const { data: procedure, isLoading } = useProcedure(procedureId);
 * ```
 */
export const useProcedure = (id: string) => {
  return useQuery({
    queryKey: ["procedures", id],
    queryFn: async () => {
      const response = await api.get<Procedure>(`/procedures/${id}`);
      return response.data;
    },
    enabled: !!id, // Only fetch if ID is provided
  });
};

// ============================================================================
// EXPORT FUNCTION
// ============================================================================

/**
 * Export procedures to Excel XLSX file
 *
 * @param filters - Same filters as list endpoint (except page/page_size)
 * @returns Promise that resolves when download completes
 * @throws Error with user-friendly message if export fails
 *
 * @example
 * ```tsx
 * await exportProceduresXLSX({
 *   procedure_name: "colecis",
 *   start_date: "2025-01-01",
 *   end_date: "2025-01-31"
 * });
 * ```
 */
export async function exportProceduresXLSX(
  filters: Omit<ProceduresParams, 'page' | 'page_size'>
): Promise<void> {
  // Build query params from filters
  const cleanParams = Object.fromEntries(
    Object.entries(filters).filter(
      ([_, value]) => value !== undefined && value !== "" && value !== null
    )
  );

  // Make request using api instance for auth
  const response = await api.get("/procedures/export", {
    params: cleanParams,
    responseType: "blob", // Important: expect binary data
  });

  // Extract filename from Content-Disposition header
  const contentDisposition = response.headers["content-disposition"];
  let filename = `procedimientos_${Date.now()}.xlsx`;

  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="(.+)"/);
    if (filenameMatch) {
      filename = filenameMatch[1];
    }
  }

  // Create blob and trigger download
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();

  // Cleanup
  setTimeout(() => {
    if (link.parentNode) {
      document.body.removeChild(link);
    }
    window.URL.revokeObjectURL(url);
  }, 100);
}
