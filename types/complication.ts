/**
 * Complication Type Definitions
 *
 * Type definitions for the structured complications system with Clavien-Dindo classification
 * API Version: 1.5.0
 */

// ============================================================================
// ENUMS & TYPES
// ============================================================================

/**
 * Clavien-Dindo Classification Grades
 * Standard surgical complication severity classification
 */
export type ClavienDindoGrade = "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V";

/**
 * Timing categories for when the complication occurred
 */
export type TimingCategory = "intraoperative" | "immediate_postop" | "30day_followup";

// ============================================================================
// MAIN INTERFACES
// ============================================================================

/**
 * Full Complication Model
 * Represents a surgical complication with Clavien-Dindo classification
 */
export interface Complication {
  /** Unique identifier */
  id: string;

  /** Associated procedure ID */
  procedure_id: string;

  /** Type/name of the complication */
  complication_type: string;

  /** Clavien-Dindo severity grade */
  clavien_dindo_grade: ClavienDindoGrade;

  /** Detailed description of the complication */
  details: string;

  /** Treatment/intervention performed */
  treatment_required: string;

  /** Duration in days from onset to resolution (required if is_resolved=true) */
  duration_days: number | null;

  /** Whether the complication has been resolved */
  is_resolved: boolean;

  /** Additional comments or observations */
  comments: string | null;

  /** When the complication occurred */
  timing_category: TimingCategory;

  /** Creation timestamp */
  created_at: string;

  /** Last update timestamp */
  updated_at: string;

  /** Soft delete timestamp */
  deleted_at: string | null;
}

/**
 * Request payload for creating a new complication
 */
export interface ComplicationCreateRequest {
  /** Type/name of the complication */
  complication_type: string;

  /** Clavien-Dindo severity grade */
  clavien_dindo_grade: ClavienDindoGrade;

  /** Detailed description */
  details: string;

  /** Treatment performed */
  treatment_required: string;

  /** When it occurred */
  timing_category: TimingCategory;

  /** Duration in days (optional, required if is_resolved=true) */
  duration_days?: number | null;

  /** Resolution status (default: false) */
  is_resolved?: boolean;

  /** Additional comments (optional) */
  comments?: string | null;
}

/**
 * Request payload for updating an existing complication
 * All fields are optional
 */
export interface ComplicationUpdateRequest {
  complication_type?: string;
  clavien_dindo_grade?: ClavienDindoGrade;
  details?: string;
  treatment_required?: string;
  timing_category?: TimingCategory;
  duration_days?: number | null;
  is_resolved?: boolean;
  comments?: string | null;
}

/**
 * Summary statistics for procedure complications
 */
export interface ComplicationsSummary {
  /** Total number of complications */
  total_count: number;

  /** Number of resolved complications */
  resolved_count: number;

  /** Number of active (unresolved) complications */
  active_count: number;

  /** Highest severity grade present (null if no complications) */
  highest_grade: ClavienDindoGrade | null;

  /** Distribution by Clavien-Dindo grade */
  by_grade: {
    I: number;
    II: number;
    IIIa: number;
    IIIb: number;
    IVa: number;
    IVb: number;
    V: number;
  };

  /** Distribution by timing category */
  by_timing: {
    intraoperative: number;
    immediate_postop: number;
    "30day_followup": number;
  };
}

// ============================================================================
// FILTER TYPES
// ============================================================================

/**
 * Filters for querying complications
 */
export interface ComplicationsFilters {
  /** Filter by timing category */
  timing_category?: TimingCategory;

  /** Filter by resolution status */
  is_resolved?: boolean;

  /** Filter by Clavien-Dindo grade */
  clavien_dindo_grade?: ClavienDindoGrade;
}
