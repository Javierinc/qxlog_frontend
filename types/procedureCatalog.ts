/**
 * Procedure Catalog Types
 * Types for procedure catalog endpoints (predefined + custom procedures)
 */

/**
 * Custom procedure created by surgeon
 * Auto-created when procedure is saved with non-predefined name
 */
export interface CustomProcedure {
  id: string;
  surgeon_id: string;
  name: string;
  times_used: number;
  created_at: string;
  updated_at: string;
}

/**
 * Response from GET /api/v1/procedures/catalog
 */
export interface ProcedureCatalogResponse {
  predefined: string[];        // 79 standard procedures
  custom: CustomProcedure[];   // Surgeon's custom procedures (ordered by times_used DESC)
  total_count: number;
}

/**
 * Response from GET /api/v1/procedures/catalog/search
 */
export interface ProcedureSearchResponse {
  results: string[];           // Matched procedure names (predefined + custom)
  count: number;               // Number of results
  query: string;               // Original search query
}
