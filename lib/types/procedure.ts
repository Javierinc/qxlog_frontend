/**
 * Procedure Types
 *
 * Types for procedure catalog, search results, and custom procedures
 */

/**
 * Custom procedure created by a surgeon
 * Returned from GET /api/v1/procedures/catalog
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
 * Complete procedure catalog
 * Returned from GET /api/v1/procedures/catalog
 */
export interface ProcedureCatalog {
  predefined: string[];
  custom: CustomProcedure[];
  total_count: number;
}

/**
 * Search result with metadata
 * Used in dropdown to show badges and enable/disable edit
 */
export interface SearchResult {
  name: string;
  type: 'predefined' | 'custom';
  customId?: string;      // UUID of custom procedure (if type is 'custom')
  timesUsed?: number;     // Number of times used (if type is 'custom')
}

/**
 * Selected procedure in the combobox
 * Same as SearchResult for consistency
 */
export interface SelectedProcedure extends SearchResult {
  // Inherits all properties from SearchResult
}

/**
 * Request body for creating custom procedure
 * POST /api/v1/procedures/catalog/custom
 */
export interface CreateCustomProcedureRequest {
  name: string;
}

/**
 * Request body for editing custom procedure
 * PATCH /api/v1/procedures/catalog/custom/{id}
 */
export interface UpdateCustomProcedureRequest {
  name: string;
}

/**
 * Response when creating/updating custom procedure
 */
export interface CustomProcedureResponse {
  id: string;
  name: string;
  times_used: number;
  created_at: string;
  updated_at: string;
}

/**
 * Main role of the surgeon during the procedure
 */
export type MainRole =
  | "cirujano_principal"    // Cirujano Principal
  | "ayudante_instructor"   // Ayudante Instructor
  | "ayudante";             // Ayudante

/**
 * Role of a team member during the procedure
 */
export type TeamMemberRole =
  | "surgeon"              // Cirujano (adicional)
  | "first_assistant"      // Primer Ayudante
  | "second_assistant"     // Segundo Ayudante
  | "resident"             // Residente
  | "anesthesiologist"     // Anestesiólogo
  | "other"                // Otro
  | null;                  // Sin especificar

/**
 * Team member input for creating a procedure
 * Used in POST /api/v1/procedures request
 */
export interface TeamMemberInput {
  full_name: string;
  role: TeamMemberRole;
  email: string | null;
}

/**
 * Team member response from API
 * Used in procedure detail response
 * Note: Email is not exposed, only has_email boolean
 */
export interface TeamMemberResponse {
  id: string;
  procedure_id: string;
  full_name: string;
  role: TeamMemberRole;
  has_email: boolean;
  created_at: string;
}
