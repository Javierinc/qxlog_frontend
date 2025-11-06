/**
 * Procedure Types
 * Based on API Contract v1.5.0
 * Defines all TypeScript types for procedure management
 */

import type { Complication, ComplicationsSummary } from "./complication";

// ============================================================================
// ENUMS
// ============================================================================

/**
 * Category of the surgical procedure
 */
export type ProcedureCategory = 'urgencias' | 'electiva' | 'especialista_llamado';

/**
 * ASA (American Society of Anesthesiologists) Physical Status Classification
 */
export type ASAClassification = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

/**
 * Health regime of the patient
 */
export type HealthRegime = 'publico' | 'privado' | 'isapre';

/**
 * Main role of the surgeon in the procedure
 */
export type MainRole = 'cirujano_principal' | 'ayudante_instructor' | 'ayudante';

/**
 * Specific surgeon role/level
 */
export type SurgeonRole = 'attending_surgeon' | 'chief_resident' | 'senior_resident' | 'junior_resident';

/**
 * Role of a team member during the procedure
 */
export type TeamMemberRole =
  | 'surgeon'              // Cirujano (adicional)
  | 'first_assistant'      // Primer Ayudante
  | 'second_assistant'     // Segundo Ayudante
  | 'resident'             // Residente
  | 'anesthesiologist'     // Anestesiólogo
  | 'other'                // Otro
  | null;                  // Sin especificar

// ============================================================================
// MAIN INTERFACES
// ============================================================================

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

/**
 * Complete procedure object as returned by GET endpoints
 */
export interface Procedure {
  // IDs and relationships
  id: string;
  patient_id: string;
  surgeon_id: string;

  // Procedure classification
  procedure_category: ProcedureCategory;
  procedure_names: string[]; // Array of procedure names

  // Medical data (encrypted in backend, plain text in frontend)
  diagnosis: string;
  notes: string | null;

  // Classification and administrative
  asa_classification: ASAClassification;
  health_regime: HealthRegime;
  requires_icu: boolean;
  main_role: MainRole;

  // Team members (v1.5.2)
  team_members: TeamMemberResponse[];

  // Dates and duration
  surgery_date: string; // ISO datetime
  duration_minutes: number;

  // Post-operative (encrypted)
  general_comments: string | null;
  recovery_status: string | null;
  followup_recommendations: string | null;

  // v1.5.0: Structured complications system
  complications: Complication[];
  complications_summary: ComplicationsSummary;

  // v1.4.2: Clinical snapshot at surgery time
  patient_height_cm: number | null;
  patient_weight_kg: number | null;
  patient_age: number | null;
  patient_age_unit: string | null;
  patient_age_range: string | null;
  patient_bmi: number | null;

  // Metadata
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

/**
 * Simplified procedure item for list views
 */
export interface ProcedureListItem {
  id: string;
  patient_id: string;
  patient_name: string; // Decrypted by backend
  procedure_category: ProcedureCategory;
  procedure_names: string[];
  surgery_date: string;
  duration_minutes: number;
  asa_classification: ASAClassification;
  health_regime: HealthRegime;
  requires_icu: boolean;
  surgeon_role: SurgeonRole;
  created_at: string;
  // v1.5.2: Complications info for list view
  has_complications: boolean; // true if complications list is not empty
  complications_count: number; // Total number of complications
}

// ============================================================================
// INPUT INTERFACES
// ============================================================================

/**
 * Input for creating a new procedure
 */
export interface ProcedureCreateInput {
  patient_id: string; // Required

  // Procedure classification
  procedure_category: ProcedureCategory; // Required
  procedure_names: string[]; // Required, min 1 element

  // Medical data
  diagnosis: string; // Required
  notes?: string | null;

  // Classification and administrative
  asa_classification: ASAClassification; // Required
  health_regime: HealthRegime; // Required
  requires_icu?: boolean; // Optional, default false
  main_role?: MainRole; // Optional, default cirujano_principal

  // Team members (v1.5.2) - Optional, can be empty array
  team_members?: TeamMemberInput[];

  // Dates and duration
  surgery_date: string; // Required, ISO datetime
  duration_minutes: number; // Required, > 0

  // Post-operative (optional)
  general_comments?: string | null;
  recovery_status?: string | null;
  followup_recommendations?: string | null;

  // NOTE: Complications are managed separately via /procedures/{id}/complications endpoints
  // Do NOT include has_complications or complications_description (deprecated in v1.5.0)
}

/**
 * Input for updating an existing procedure
 * All fields are optional for partial updates
 */
export interface ProcedureUpdateInput {
  procedure_category?: ProcedureCategory;
  procedure_names?: string[];
  diagnosis?: string;
  notes?: string | null;
  asa_classification?: ASAClassification;
  health_regime?: HealthRegime;
  requires_icu?: boolean;
  main_role?: MainRole;
  surgeon_role?: SurgeonRole;
  surgery_date?: string;
  duration_minutes?: number;
  general_comments?: string | null;
  recovery_status?: string | null;
  followup_recommendations?: string | null;

  // NOTE: Complications are managed separately (deprecated in v1.5.0)
}
