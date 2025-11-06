/**
 * Clavien-Dindo Classification Constants
 *
 * Standard surgical complication severity classification system
 * Reference: Clavien PA, Dindo D. The Clavien-Dindo Classification of Surgical Complications
 */

import type { ClavienDindoGrade, TimingCategory } from "@/types/complication";

// Re-export types for convenience
export type { ClavienDindoGrade, TimingCategory } from "@/types/complication";

// ============================================================================
// TYPES
// ============================================================================

export interface ClavienDindoInfo {
  /** Display label */
  label: string;
  /** Detailed description of the grade */
  description: string;
  /** Color for UI badges/indicators */
  color: "green" | "yellow" | "orange" | "red" | "black";
  /** Numeric severity for sorting (1=lowest, 7=highest) */
  severity: number;
}

// ============================================================================
// CLAVIEN-DINDO CLASSIFICATION
// ============================================================================

/**
 * Complete information for each Clavien-Dindo grade
 */
export const CLAVIEN_DINDO_INFO: Record<ClavienDindoGrade, ClavienDindoInfo> = {
  I: {
    label: "Grado I",
    description:
      "Desviación del curso postoperatorio normal sin necesidad de tratamiento farmacológico, quirúrgico, endoscópico o radiológico",
    color: "green",
    severity: 1,
  },
  II: {
    label: "Grado II",
    description:
      "Requiere tratamiento farmacológico con medicamentos distintos a los permitidos para complicaciones grado I",
    color: "yellow",
    severity: 2,
  },
  IIIa: {
    label: "Grado IIIa",
    description:
      "Requiere intervención quirúrgica, endoscópica o radiológica sin anestesia general",
    color: "orange",
    severity: 3,
  },
  IIIb: {
    label: "Grado IIIb",
    description:
      "Requiere intervención quirúrgica, endoscópica o radiológica bajo anestesia general",
    color: "orange",
    severity: 4,
  },
  IVa: {
    label: "Grado IVa",
    description:
      "Complicación que amenaza la vida (incluyendo complicaciones del SNC) requiriendo manejo en UCI - disfunción orgánica única",
    color: "red",
    severity: 5,
  },
  IVb: {
    label: "Grado IVb",
    description:
      "Complicación que amenaza la vida (incluyendo complicaciones del SNC) requiriendo manejo en UCI - disfunción multiorgánica",
    color: "red",
    severity: 6,
  },
  V: {
    label: "Grado V",
    description: "Muerte del paciente",
    color: "black",
    severity: 7,
  },
};

// ============================================================================
// TIMING CATEGORIES
// ============================================================================

/**
 * Labels in Spanish for timing categories
 */
export const TIMING_CATEGORY_LABELS: Record<TimingCategory, string> = {
  intraoperative: "Intraoperatoria",
  immediate_postop: "Postoperatorio Inmediato",
  "30day_followup": "Seguimiento 30 días",
};

/**
 * Icons for timing categories (using lucide-react icon names)
 */
export const TIMING_CATEGORY_ICONS: Record<TimingCategory, string> = {
  intraoperative: "Activity",
  immediate_postop: "Clock",
  "30day_followup": "Calendar",
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get the color associated with a Clavien-Dindo grade
 * @param grade - The Clavien-Dindo grade
 * @returns Color identifier or 'gray' if grade is invalid
 */
export function getClavienDindoColor(
  grade: string
): "green" | "yellow" | "orange" | "red" | "black" | "gray" {
  return CLAVIEN_DINDO_INFO[grade as ClavienDindoGrade]?.color || "gray";
}

/**
 * Get the numeric severity level for a Clavien-Dindo grade
 * @param grade - The Clavien-Dindo grade
 * @returns Severity number (1-7) or 0 if grade is invalid
 */
export function getClavienDindoSeverity(grade: string): number {
  return CLAVIEN_DINDO_INFO[grade as ClavienDindoGrade]?.severity || 0;
}

/**
 * Get the display label for a Clavien-Dindo grade
 * @param grade - The Clavien-Dindo grade
 * @returns Display label or the grade itself if invalid
 */
export function getClavienDindoLabel(grade: string): string {
  return CLAVIEN_DINDO_INFO[grade as ClavienDindoGrade]?.label || grade;
}

/**
 * Get the description for a Clavien-Dindo grade
 * @param grade - The Clavien-Dindo grade
 * @returns Description or empty string if invalid
 */
export function getClavienDindoDescription(grade: string): string {
  return CLAVIEN_DINDO_INFO[grade as ClavienDindoGrade]?.description || "";
}

/**
 * Get the display label for a timing category
 * @param category - The timing category
 * @returns Spanish label or the category itself if invalid
 */
export function getTimingCategoryLabel(category: string): string {
  return TIMING_CATEGORY_LABELS[category as TimingCategory] || category;
}

/**
 * Sort Clavien-Dindo grades by severity (ascending or descending)
 * @param grades - Array of grades to sort
 * @param order - Sort order ('asc' or 'desc')
 * @returns Sorted array of grades
 */
export function sortGradesBySeverity(
  grades: ClavienDindoGrade[],
  order: "asc" | "desc" = "asc"
): ClavienDindoGrade[] {
  return [...grades].sort((a, b) => {
    const severityA = getClavienDindoSeverity(a);
    const severityB = getClavienDindoSeverity(b);
    return order === "asc" ? severityA - severityB : severityB - severityA;
  });
}

/**
 * Get all Clavien-Dindo grades sorted by severity
 * @returns Array of all grades in severity order
 */
export function getAllGradesSorted(): ClavienDindoGrade[] {
  return ["I", "II", "IIIa", "IIIb", "IVa", "IVb", "V"];
}
