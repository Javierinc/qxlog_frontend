/**
 * User Profile Types
 * Types for surgeon extended profile and public profile endpoints
 * API Contract v1.8.0 - Academic Formation System
 */

import type { EspecialidadResponse, EspecialidadBasic } from "./specialty";

// ============================================================================
// Surgeon Extended Profile
// ============================================================================

export interface CirujanoHospital {
  id?: string; // UUID (only present in GET responses)
  nombre_hospital: string; // Required, max 200 chars
  cargo?: string | null; // Optional, max 100 chars (e.g., "Jefe de Cirugía")
  desde?: string | null; // Optional, ISO date "YYYY-MM-DD"
  hasta?: string | null; // Optional, ISO date, null = currently working
  is_principal: boolean; // Default: false
  created_at?: string; // ISO 8601 datetime (only in GET responses)
}

// ============================================================================
// v1.8.0: Academic Formation System
// ============================================================================

/**
 * Unified academic specialty training model
 * Combines specialty + university + year + certification
 * Reflects medical reality: residency/fellowship IS specialty training
 */
export interface CirujanoFormacionEspecialidad {
  id?: string; // UUID (only present in GET responses)
  especialidad: EspecialidadResponse; // Full specialty object
  universidad: string; // REQUIRED - Training institution (max 200 chars)
  pais_universidad?: string | null; // Country of university (max 100 chars)
  ano_graduacion?: number | null; // Graduation year (1900-2100)
  es_primaria: boolean; // Exactly ONE per surgeon must be true
  certificado: boolean; // Has certification
  created_at?: string; // ISO 8601 datetime (only in GET responses)
  updated_at?: string; // ISO 8601 datetime (only in GET responses)
}

// ============================================================================
// DEPRECATED v1.7.0 Types (kept for backwards compatibility)
// ============================================================================

/**
 * @deprecated Use CirujanoFormacionEspecialidad instead
 * This type is kept for backwards compatibility only
 */
export interface CirujanoEspecialidadSecundaria {
  id?: string; // UUID (only present in GET responses)
  especialidad_id: number; // v1.7.0: Reference to specialty catalog
  especialidad: EspecialidadBasic; // v1.7.0: Nested specialty object with {id, nombre}
  certificado: boolean; // Default: false
  created_at?: string; // ISO 8601 datetime (only in GET responses)
}

export interface Cirujano {
  id: string; // UUID
  user_id: string; // UUID - Foreign key to User

  // v1.8.0: Unified Academic Formation System
  formaciones_especialidad: CirujanoFormacionEspecialidad[]; // All specialty training with academic details

  // Medical School Formation (separate from specialty training)
  universidad_medicina?: string | null; // Medical school (max 200 chars)
  pais_universidad_medicina?: string | null; // Country of medical school
  ano_graduacion_medicina?: number | null; // Medical graduation year (1900-2100)

  // Professional Information
  anos_experiencia?: number | null; // Years of experience (0-70)
  foto_perfil_url?: string | null; // Profile photo URL (max 500 chars)
  biografia?: string | null; // Private biography (ENCRYPTED, unlimited)
  telefono?: string | null; // Phone number (ENCRYPTED, max 20 chars)
  ciudad?: string | null; // City (max 100 chars)
  pais?: string | null; // Country (max 100 chars)
  linkedin_url?: string | null; // LinkedIn profile URL (max 300 chars)
  orcid_id?: string | null; // ORCID identifier (max 50 chars)
  certificaciones?: Record<string, any> | null; // Certifications (JSONB)

  // Public Profile Fields (v1.6.0+)
  perfil_publico: boolean; // Public profile enabled (default: false)
  slug?: string | null; // Unique URL slug (e.g., "dr-juan-perez", 3-100 chars)
  perfil_description?: string | null; // Public description (max 500 chars)

  // Relationships
  hospitales?: CirujanoHospital[]; // Multiple hospitals

  // DEPRECATED v1.7.0 fields (kept for backwards compatibility)
  /** @deprecated Use formaciones_especialidad instead */
  especialidad_id?: number;
  /** @deprecated Use formaciones_especialidad instead */
  especialidad?: EspecialidadResponse;
  /** @deprecated Use formaciones_especialidad instead */
  especialidades_secundarias?: CirujanoEspecialidadSecundaria[];
  /** @deprecated Use formaciones_especialidad[].universidad where es_primaria=true */
  universidad_especializacion?: string | null;
  /** @deprecated Use formaciones_especialidad[].pais_universidad where es_primaria=true */
  pais_universidad_especializacion?: string | null;
  /** @deprecated Use formaciones_especialidad[].ano_graduacion where es_primaria=true */
  ano_especializacion?: number | null;

  created_at: string; // ISO 8601 datetime
  updated_at: string; // ISO 8601 datetime
}

// Extended User with Cirujano profile
export interface UserWithProfile {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "surgeon" | "student";
  is_active: boolean;
  is_verified: boolean;
  oauth_provider: string | null;
  created_at: string;
  cirujano?: Cirujano | null; // Only present for surgeons
}

// ============================================================================
// Update Profile Request (PATCH /users/me)
// ============================================================================

export interface UpdateProfileRequest {
  // Public Profile Fields
  perfil_publico?: boolean;
  slug?: string; // Optional, auto-generated if not provided when activating
  perfil_description?: string; // Max 500 chars

  // v1.8.0: Unified Academic Formation (REPLACES all existing formaciones)
  formaciones_especialidad?: {
    especialidad_id: number; // Specialty catalog ID
    universidad: string; // REQUIRED - Training institution
    pais_universidad?: string; // Country
    ano_graduacion?: number; // Year (1900-2100)
    es_primaria: boolean; // Exactly ONE must be true
    certificado: boolean;
  }[];

  // Medical School Formation (separate from specialty training)
  universidad_medicina?: string; // Max 200 chars
  pais_universidad_medicina?: string; // Max 100 chars
  ano_graduacion_medicina?: number; // 1900-2100

  // Professional Information
  anos_experiencia?: number; // 0-70
  foto_perfil_url?: string; // Max 500 chars
  biografia?: string; // Unlimited, private, encrypted
  telefono?: string; // Max 20 chars, encrypted
  ciudad?: string; // Max 100 chars
  pais?: string; // Max 100 chars
  linkedin_url?: string; // Max 300 chars
  orcid_id?: string; // Max 50 chars

  // Relationships (REPLACE entire list, not additive)
  hospitales?: Omit<CirujanoHospital, "id" | "created_at">[]; // Array of hospitals (replaces all)

  // DEPRECATED v1.7.0 fields
  /** @deprecated Use formaciones_especialidad instead */
  especialidad_id?: number;
  /** @deprecated Use formaciones_especialidad instead */
  especialidades_secundarias?: {
    especialidad_id: number;
    certificado: boolean;
  }[];
  /** @deprecated Use formaciones_especialidad[].universidad where es_primaria=true */
  universidad_especializacion?: string;
  /** @deprecated Use formaciones_especialidad[].pais_universidad where es_primaria=true */
  pais_universidad_especializacion?: string;
  /** @deprecated Use formaciones_especialidad[].ano_graduacion where es_primaria=true */
  ano_especializacion?: number;
}

// ============================================================================
// Public Profile (GET /public/surgeon/{slug})
// ============================================================================

export interface FormacionAcademica {
  universidad?: string | null;
  pais?: string | null;
  ano_graduacion?: number | null;
}

export interface HospitalPublico {
  nombre: string; // Hospital name
  cargo?: string | null; // Position
}

export interface EstadisticasPublicas {
  total_procedimientos: number; // Total procedures count
  procedimientos_ultimos_3_meses: number; // Recent procedures (last 3 months)
  anos_experiencia?: number | null; // Years of experience
}

export interface RedesSociales {
  linkedin?: string | null; // LinkedIn URL
  orcid?: string | null; // ORCID identifier
}

export interface PublicProfileResponse {
  slug: string; // Unique URL identifier
  nombre: string; // Surgeon full name
  especialidad: string | EspecialidadBasic; // v1.7.0: Can be string (backwards compat) or object
  foto_url?: string | null; // Profile photo URL
  descripcion?: string | null; // Public description
  ciudad?: string | null; // City
  pais?: string | null; // Country

  formacion: {
    medicina?: FormacionAcademica | null;
    especializacion?: FormacionAcademica | null;
  };

  hospitales: HospitalPublico[]; // Current hospitals only
  estadisticas: EstadisticasPublicas; // Aggregated statistics
  redes: RedesSociales; // Professional social networks
}

// ============================================================================
// Validation Helpers
// ============================================================================

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MIN_SLUG_LENGTH = 3;
export const MAX_SLUG_LENGTH = 100;

export function validateSlug(slug: string): boolean {
  if (!slug || slug.length < MIN_SLUG_LENGTH || slug.length > MAX_SLUG_LENGTH) {
    return false;
  }
  return SLUG_REGEX.test(slug);
}

export function isValidYear(year: number | undefined | null): boolean {
  if (year === undefined || year === null) return true; // Optional field
  return year >= 1900 && year <= 2100;
}

export function isValidExperience(years: number | undefined | null): boolean {
  if (years === undefined || years === null) return true; // Optional field
  return years >= 0 && years <= 70;
}
