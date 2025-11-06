// Dashboard Statistics Types
// Based on API Contract v1.8.1

export interface ClavienDindoGrade {
  count: number;
  percentage: number;
}

export interface RecentProcedureSummary {
  id: string;                            // UUID
  patient_name: string;                  // Decrypted patient name
  procedure_type: string;                // Procedure name (backend devuelve string, no array)
  surgery_date: string;                  // ISO 8601 datetime
  asa_classification: string;            // ASA classification
  has_complications?: boolean;           // Optional: true if complications list is not empty
}

export interface DashboardStatsResponse {
  total_procedures: number;              // Total procedures (all time)
  procedures_last_30_days: number;       // Procedures in last 30 days
  total_patients: number;                // Total unique patients
  complication_rate: number;             // Percentage (0-100) - v1.5.0: based on procedures with complications
  avg_duration_minutes: number;          // Average procedure duration (backend usa avg_duration_minutes)
  procedures_by_urgency: {               // Count by procedure category (backend usa procedures_by_urgency)
    urgencias: number;
    electiva: number;
    especialista_llamado: number;
  };
  procedures_by_asa: {                   // Count by ASA classification (backend usa procedures_by_asa)
    I: number;
    II: number;
    III: number;
    IV: number;
    V: number;
    VI: number;
  };
  recent_procedures: RecentProcedureSummary[];  // Last 5 procedures
  clavien_dindo_distribution: Record<string, ClavienDindoGrade>; // v1.8.1: Distribution by Clavien-Dindo grade
}
