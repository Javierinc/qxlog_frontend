// Patient Type Definitions
// Based on API Contract v1.4.1

// Backend expects lowercase: "male", "female", "other", "unknown"
export type Gender = 'male' | 'female' | 'other' | 'unknown';

// Age unit for patients
export type AgeUnit = 'years' | 'months' | 'days';

// Age range categories (auto-calculated by backend)
export type AgeRange =
  | 'neonato'        // 0-28 days
  | 'lactante'       // 29 days - 2 years
  | 'preescolar'     // 2-6 years
  | 'escolar'        // 6-12 years
  | 'adolescente'    // 12-18 years
  | 'adulto'         // 18-65 years
  | 'adulto_mayor';  // 65+ years

// Procedure summary for patient detail
export interface ProcedureSummary {
  id: string;
  procedure_type: string;
  surgery_date: string; // ISO datetime
  asa_classification: string;
  urgency_level: string;
}

export interface Patient {
  id: string; // UUID
  full_name: string;
  rut?: string; // Optional for emergency patients
  date_of_birth?: string; // ISO date (YYYY-MM-DD), optional for emergency
  gender: Gender;
  age?: number; // Auto-calculated from date_of_birth or manually set
  age_unit?: AgeUnit;
  age_range?: AgeRange;
  height_cm?: number; // Height in centimeters
  weight_kg?: number; // Weight in kilograms
  bmi?: number; // Calculated by backend
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
  procedures?: ProcedureSummary[]; // Only in detail view
}

export interface PatientListItem {
  id: string; // UUID
  full_name: string;
  rut?: string;
  date_of_birth?: string;
  gender: Gender;
  age?: number;
  procedures_count?: number; // New in v1.4.1
  last_procedure_date?: string; // ISO datetime, new in v1.4.1
  created_at: string;
}

export interface PatientCreateInput {
  full_name: string; // Required: min 2, max 200 chars
  rut?: string; // Optional (can be added later for emergency patients)
  date_of_birth?: string; // ISO date (YYYY-MM-DD), optional
  gender: Gender; // Required
  height_cm?: number; // Optional: 30-250
  weight_kg?: number; // Optional: 0.5-500
  age?: number; // Optional: for emergency patients
  age_unit?: AgeUnit; // Optional
  age_range?: AgeRange; // Optional (auto-calculated if not provided)
}

export interface PatientUpdateInput {
  full_name?: string;
  rut?: string;
  date_of_birth?: string;
  gender?: Gender;
  height_cm?: number;
  weight_kg?: number;
  age?: number;
  age_unit?: AgeUnit;
  age_range?: AgeRange;
}

// Quick update for clinical data only (v1.4.1 feature)
export interface PatientQuickUpdateInput {
  height_cm?: number;
  weight_kg?: number;
  age?: number;
  age_unit?: AgeUnit;
  age_range?: AgeRange;
}
