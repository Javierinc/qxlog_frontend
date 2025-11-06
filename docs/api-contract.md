# API Contract - QX Log Backend

**Version:** 1.8.1
**Base URL:** `http://localhost:8000/api/v1` (development)
**Last Updated:** 2025-11-04

> **⚠️ IMPORTANT:** QX Log is a **retrospective logging system** for surgical procedures that have already been performed. Surgeons register procedures that were completed in the past (hours, days, or weeks ago). This is NOT a scheduling/calendar system for future surgeries.

---

## Table of Contents

1. [Authentication](#authentication)
2. [Error Handling](#error-handling)
3. [Data Models](#data-models)
   - [User](#user)
   - [Cirujano (Surgeon Extended Profile)](#cirujano-surgeon-extended-profile)
   - [PublicProfileResponse](#publicprofileresponse-public-surgeon-profile)
   - [Patient](#patient-create-request)
   - [Procedure](#procedure-response)
4. [Endpoints](#endpoints)
   - [Authentication Endpoints](#authentication-endpoints)
   - [User Profile Endpoints](#user-profile-endpoints) ⭐ New in v1.6.0
   - [Specialty Catalog Endpoints](#specialty-catalog-endpoints) ⭐ New in v1.7.0
   - [Public Profile Endpoints](#public-profile-endpoints) ⭐ New in v1.6.0
   - [Patient Endpoints](#patient-endpoints)
   - [Procedure Endpoints](#procedure-endpoints)
   - [Procedure Catalog Endpoints](#procedure-catalog-endpoints)
   - [Reports Endpoints](#reports-endpoints)
5. [CORS Configuration](#cors-configuration)
6. [Security](#security)
7. [Validation Rules](#validation-rules)

---

## Authentication

### Token Types

- **Access Token**: JWT, expires in 1 hour (3600s)
- **Refresh Token**: JWT, expires in 7 days (604800s)

### Current Implementation (Option B - localStorage)

**⚠️ NOTE**: This will be upgraded to Option C (httpOnly cookies) in a future iteration.

#### Login Flow

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "cirujano@example.com",
  "password": "SecurePass123!"
}
```

**Response 200:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "cirujano@example.com",
    "full_name": "Dr. Juan García",
    "role": "surgeon",
    "is_active": true,
    "is_verified": true
  }
}
```

**Response 400:**
```json
{
  "detail": "Invalid credentials"
}
```

**Response 403:**
```json
{
  "detail": "Account is disabled"
}
```

#### Register Flow

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "cirujano@example.com",
  "password": "SecurePass123!",
  "full_name": "Dr. Juan García",
  "role": "surgeon"
}
```

**Response 201:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "cirujano@example.com",
  "full_name": "Dr. Juan García",
  "role": "surgeon",
  "is_active": true,
  "is_verified": false,
  "created_at": "2025-01-15T10:30:00Z"
}
```

**Response 409:**
```json
{
  "detail": "Email already registered"
}
```

#### Refresh Token Flow

```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response 200:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

**Response 401:**
```json
{
  "detail": "Invalid or expired refresh token"
}
```

#### Forgot Password

```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "cirujano@example.com"
}
```

**Response 200:**
```json
{
  "message": "Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña."
}
```

**Responses:**
- `200`: Always returns success (security: prevents email enumeration)
- `429`: Too many requests (rate limit: 3 attempts per hour per email)
- `422`: Invalid email format

**Notes:**
- If email exists, sends password reset email with token (1 hour expiry)
- If email doesn't exist, returns same success message (security)
- Rate limited to prevent abuse (3 attempts per hour per email)
- Token sent via email is valid for 1 hour

---

#### Reset Password

```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "new_password": "NewSecurePass123!"
}
```

**Response 200:**
```json
{
  "message": "Contraseña restablecida exitosamente."
}
```

**Responses:**
- `200`: Password reset successful
- `401`: Invalid, expired, or already used token
- `404`: User not found
- `400`: Password doesn't meet strength requirements (via Pydantic validation)

**Notes:**
- Token can only be used once (replay attack prevention)
- Password must meet same requirements as registration
- User can login immediately with new password
- Token expires after 1 hour

---

#### Authenticated Requests

All authenticated endpoints require the `Authorization` header:

```http
GET /api/v1/patients
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, PATCH |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Invalid credentials, malformed data |
| 401 | Unauthorized | Invalid/expired token, not authenticated |
| 403 | Forbidden | Disabled account, missing token |
| 404 | Not Found | Resource doesn't exist or no access |
| 409 | Conflict | Duplicate email |
| 422 | Unprocessable Entity | Validation failed |
| 500 | Internal Server Error | Server error |

### Error Response Formats

#### Simple Error (400, 401, 403, 404, 409, 500)

```json
{
  "detail": "Error message here"
}
```

#### Validation Error (422)

FastAPI/Pydantic standard format:

```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": ["body", "full_name"],
      "msg": "String should have at least 2 characters",
      "input": "a",
      "ctx": {
        "min_length": 2
      }
    },
    {
      "type": "value_error",
      "loc": ["body", "rut"],
      "msg": "Value error, RUT check digit is invalid. Expected 7, got 1",
      "input": "18.765.432-1"
    }
  ]
}
```

**Field Descriptions:**
- `type`: Error type identifier
- `loc`: Path to the field (e.g., `["body", "field_name"]`)
- `msg`: Human-readable error message
- `input`: Value that caused the error
- `ctx`: Additional context (min_length, expected value, etc.)

---

## Data Models

### User

```typescript
interface User {
  id: string;                    // UUID
  email: string;                 // Unique, validated email
  full_name: string;             // ENCRYPTED in database
  role: "admin" | "surgeon" | "student";
  is_active: boolean;
  is_verified: boolean;          // Email verification status
  oauth_provider: string | null; // "google" | null
  created_at: string;            // ISO 8601 datetime
}
```

### Especialidad (Surgical Specialty) ⭐ New in v1.7.0

Hierarchical catalog of surgical specialties with base specialties and subspecialties.

```typescript
interface Especialidad {
  id: number;                    // Primary key (SERIAL)
  nombre: string;                // Specialty name (unique, max 100 chars)
  descripcion?: string | null;   // Description (Text)
  tipo: "base" | "subespecialidad"; // Type: base specialty or subspecialty
  padre_id?: number | null;      // Parent specialty ID (NULL for base specialties)
  subespecialidades: Especialidad[]; // Nested subspecialties (recursive)
  created_at: string;            // ISO 8601 datetime
}
```

**Base Specialties (tipo='base', padre_id=NULL):**
1. Cirugía Cardiovascular (ID=1)
2. Cirugía General (ID=2) - **Default for new surgeons**
3. Cirugía Pediátrica (ID=3)
4. Dermatología (ID=4)
5. Neurocirugía (ID=5)
6. Obstetricia y Ginecología (ID=6)
7. Oftalmología (ID=7)
8. Otorrinolaringología (ID=8)
9. Traumatología y Ortopedia (ID=9)
10. Urología (ID=10)

**Example with subspecialties:**
```json
{
  "id": 2,
  "nombre": "Cirugía General",
  "descripcion": "Especialidad quirúrgica de procedimientos abdominales y generales",
  "tipo": "base",
  "padre_id": null,
  "subespecialidades": [
    {
      "id": 11,
      "nombre": "Cirugía Bariátrica",
      "tipo": "subespecialidad",
      "padre_id": 2,
      "subespecialidades": []
    }
  ]
}
```

### Cirujano (Surgeon Extended Profile) 🔄 Updated in v1.8.0

```typescript
interface Cirujano {
  id: string;                    // UUID
  user_id: string;               // UUID - Foreign key to User

  // Primary Specialty (v1.7.0+) - DEPRECATED in v1.8.0, use formaciones_especialidad instead
  especialidad: Especialidad;    // Primary specialty with full details (from especialidad_id FK)

  // Academic Formation - Medical School
  universidad_medicina?: string | null;           // Medical school (max 200 chars)
  pais_universidad_medicina?: string | null;      // Country of medical school
  ano_graduacion_medicina?: number | null;        // Medical graduation year

  // Academic Formation - Specialty (DEPRECATED in v1.8.0, use formaciones_especialidad instead)
  universidad_especializacion?: string | null;    // Specialty school (max 200 chars)
  pais_universidad_especializacion?: string | null; // Country of specialty school
  ano_especializacion?: number | null;            // Specialty graduation year

  // Professional Information
  anos_experiencia?: number | null;               // Years of experience
  foto_perfil_url?: string | null;                // Profile photo URL (max 500 chars)
  biografia?: string | null;                      // Private biography (ENCRYPTED, Text)
  telefono?: string | null;                       // Phone number (ENCRYPTED, max 20 chars)
  ciudad?: string | null;                         // City (max 100 chars)
  pais?: string | null;                           // Country (max 100 chars)
  linkedin_url?: string | null;                   // LinkedIn profile URL (max 300 chars)
  orcid_id?: string | null;                       // ORCID identifier (max 50 chars)
  certificaciones?: Record<string, any> | null;   // Certifications (JSONB)

  // Public Profile Fields (v1.6.0+)
  perfil_publico: boolean;                        // Public profile enabled (default: false)
  slug?: string | null;                           // Unique URL slug (e.g., "dr-juan-perez")
  perfil_description?: string | null;             // Public description (Text, max 500 chars)

  // Relationships (DEPRECATED in v1.8.0, use formaciones_especialidad instead)
  hospitales?: CirujanoHospital[];                // Multiple hospitals
  especialidades_secundarias?: CirujanoEspecialidadSecundaria[]; // Secondary specialties (DEPRECATED)

  // NEW in v1.8.0: Unified Academic Specialty Training
  formaciones_especialidad?: CirujanoFormacionEspecialidad[]; // All specialty training (primary + secondary)

  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
}
```

**Changes in v1.8.0:**
- ✅ Added: `formaciones_especialidad` - Unified array for all specialty training
- ⚠️ Deprecated: `especialidad`, `especialidades_secundarias`, `universidad_especializacion`, `pais_universidad_especializacion`, `ano_especializacion`
- The old fields are still returned for backwards compatibility but should not be used in new implementations

### CirujanoHospital (Surgeon-Hospital Relationship)

```typescript
interface CirujanoHospital {
  id: string;                    // UUID
  cirujano_id: string;           // UUID - Foreign key to Cirujano
  nombre_hospital: string;       // Hospital name (required, max 200 chars)
  cargo?: string | null;         // Position/title (e.g., "Jefe de Cirugía", max 100 chars)
  desde?: string | null;         // Start date (ISO date "YYYY-MM-DD")
  hasta?: string | null;         // End date (ISO date "YYYY-MM-DD", null = currently working)
  is_principal: boolean;         // Is this the main hospital (default: false)
  created_at: string;            // ISO 8601 datetime
}
```

### CirujanoEspecialidadSecundaria (Secondary Specialty) 🔄 Updated in v1.7.0

```typescript
interface CirujanoEspecialidadSecundaria {
  id: string;                    // UUID
  cirujano_id: string;           // UUID - Foreign key to Cirujano
  especialidad: Especialidad;    // Secondary specialty with full details (validated against catalog)
  certificado: boolean;          // Is certified (default: false)
  created_at: string;            // ISO 8601 datetime
}
```

**Changes in v1.7.0:**
- ❌ Removed: `especialidad_secundaria` (string) - free text no longer supported
- ✅ Added: `especialidad` (Especialidad object) - validated FK to especialidades catalog
- Secondary specialties can now be base specialties OR subspecialties
- All specialties validated against official catalog

**⚠️ DEPRECATED in v1.8.0:** This model is deprecated. Use `CirujanoFormacionEspecialidad` instead, which unifies primary and secondary specialties with academic training details.

---

### CirujanoFormacionEspecialidad (Academic Specialty Training) ⭐ New in v1.8.0

Represents a surgeon's formal academic specialty training (residency or fellowship). This replaces the old separation between primary specialty (`cirujanos.especialidad_id`) and secondary specialties (`cirujano_especialidades_secundarias`).

```typescript
interface CirujanoFormacionEspecialidad {
  id: string;                    // UUID
  cirujano_id: string;           // UUID - Foreign key to Cirujano
  especialidad: Especialidad;    // Specialty with full hierarchical details
  universidad: string;           // Training institution (required, max 200 chars)
  pais_universidad?: string | null;  // Country of institution (max 100 chars)
  ano_graduacion?: number | null;    // Graduation year (residency/fellowship completion)
  es_primaria: boolean;          // Is this the primary specialty (exactly one must be true)
  certificado: boolean;          // Board certified in this specialty
  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
}
```

**Key Features:**
- **Unified Model:** Both primary and secondary specialties use the same table
- **Academic Details:** Includes universidad, pais, ano_graduacion for each specialty
- **Primary Designation:** Exactly one formacion must have `es_primaria=true`
- **Validation Rules:**
  - Primary specialty must be a BASE specialty (tipo='base')
  - Secondary specialties can be base OR subspecialties
  - No duplicate `especialidad_id` per surgeon
  - Universidad is required (cannot be null or empty)

**Example - Primary Specialty:**
```json
{
  "id": "uuid-1",
  "especialidad": {
    "id": 9,
    "nombre": "Traumatología y Ortopedia",
    "tipo": "base",
    "descripcion": "Especialidad del sistema musculoesquelético"
  },
  "universidad": "Universidad de Chile",
  "pais_universidad": "Chile",
  "ano_graduacion": 2010,
  "es_primaria": true,
  "certificado": true,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

**Example - Secondary Specialty (Fellowship):**
```json
{
  "id": "uuid-2",
  "especialidad": {
    "id": 11,
    "nombre": "Cirugía de Columna",
    "tipo": "subespecialidad",
    "padre_id": 9,
    "descripcion": "Subespecialidad de Traumatología"
  },
  "universidad": "Hospital for Special Surgery",
  "pais_universidad": "USA",
  "ano_graduacion": 2015,
  "es_primaria": false,
  "certificado": true,
  "created_at": "2025-01-02T00:00:00Z",
  "updated_at": "2025-01-02T00:00:00Z"
}
```

---

### PublicProfileResponse (Public Surgeon Profile)

```typescript
interface PublicProfileResponse {
  slug: string;                  // Unique URL identifier
  nombre: string;                // Surgeon full name
  especialidad: string;          // Primary specialty name
  foto_url?: string | null;      // Profile photo URL
  descripcion?: string | null;   // Public description
  ciudad?: string | null;        // City
  pais?: string | null;          // Country

  formacion: {
    medicina?: FormacionAcademica | null;
    especializacion?: FormacionAcademica | null;
  };

  hospitales: HospitalPublico[]; // Current hospitals
  estadisticas: EstadisticasPublicas; // Aggregated statistics
  redes: RedesSociales;          // Professional social networks
}

interface FormacionAcademica {
  universidad?: string | null;
  pais?: string | null;
  ano_graduacion?: number | null;
}

interface HospitalPublico {
  nombre: string;                // Hospital name
  cargo?: string | null;         // Position
}

interface EstadisticasPublicas {
  total_procedimientos: number;  // Total procedures count
  procedimientos_ultimos_3_meses: number; // Recent procedures (last 3 months)
  anos_experiencia?: number | null; // Years of experience
}

interface RedesSociales {
  linkedin?: string | null;      // LinkedIn URL
  orcid?: string | null;         // ORCID identifier
}
```

**Security Notes:**
- Public profiles expose ONLY non-sensitive information
- ❌ Email, phone, private biography, patient data are NEVER exposed
- Statistics are aggregated (no individual procedure details)
- Only surgeons with `perfil_publico=true` are accessible

### Patient (Create Request)

```typescript
interface PatientCreateRequest {
  full_name: string;             // Required, min 2 characters
  rut?: string | null;           // Optional, validated if provided (Chilean RUT), can be added later
  date_of_birth?: string | null; // Optional (v1.4.1+), ISO date "YYYY-MM-DD", can be added later for emergency patients
  gender: "male" | "female" | "other" | "unknown";  // Required

  // Clinical data (optional)
  height_cm?: number | null;     // Altura en cm (30-250)
  weight_kg?: number | null;     // Peso en kg (0.5-500)
  age?: number | null;           // Edad del paciente (manual when date_of_birth unknown)
  age_unit?: "years" | "months" | "days" | null;  // Unidad de edad
  age_range?: "neonato" | "lactante" | "preescolar" | "escolar" | "adolescente" | "adulto" | "adulto_mayor" | null;  // Auto-calculated if not provided
}
```

**Notes (v1.4.1+):**
- `date_of_birth` is now optional for emergency patients without identification
- `age_range` is auto-calculated from `age` + `age_unit` or `date_of_birth` if not explicitly provided
- For emergency cases, provide `age` + `age_unit` when `date_of_birth` is unknown
- `bmi` is computed from `height_cm` and `weight_kg` (not in request, appears in response)

### Patient (Response)

```typescript
interface PatientResponse {
  id: string;                    // UUID
  full_name: string;             // ENCRYPTED in database
  rut: string | null;            // ENCRYPTED, normalized format "12345678-5", can be null
  date_of_birth: string | null;  // ENCRYPTED, ISO date "YYYY-MM-DD", can be null (v1.4.1+)
  gender: string;
  age: number | null;            // Computed from date_of_birth OR provided manually

  // Clinical data
  height_cm: number | null;
  weight_kg: number | null;
  age_unit: string | null;       // "years" | "months" | "days"
  age_range: string | null;      // Auto-calculated: neonato/lactante/preescolar/escolar/adolescente/adulto/adulto_mayor
  bmi: number | null;            // Computed: weight_kg / (height_cm/100)^2, rounded to 2 decimals

  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
}
```

**Age Range Categories (v1.4.1+):**
- `neonato`: 0-28 days
- `lactante`: 29 days - 2 years
- `preescolar`: 2-6 years
- `escolar`: 6-12 years
- `adolescente`: 12-18 years
- `adulto`: 18-65 years
- `adulto_mayor`: 65+ years

### Patient List Item

```typescript
interface PatientListItem {
  id: string;
  full_name: string;
  rut: string | null;
  date_of_birth: string;
  gender: string;
  age: number;

  // Clinical data
  height_cm: number | null;
  weight_kg: number | null;
  age_unit: string | null;
  age_range: string | null;
  bmi: number | null;

  procedures_count: number;      // Count of procedures for this patient
  last_procedure_date: string | null;  // ISO datetime or null
  created_at: string;
}
```

### Patient Detail Response

```typescript
interface PatientDetailResponse {
  id: string;
  full_name: string;
  rut: string | null;
  date_of_birth: string;
  gender: string;
  age: number;

  // Clinical data
  height_cm: number | null;
  weight_kg: number | null;
  age_unit: string | null;
  age_range: string | null;
  bmi: number | null;

  created_at: string;
  updated_at: string;
  procedures: ProcedureSummary[];  // Array of procedures (ordered by surgery_date desc)
}
```

### Procedure Summary (Simplified for Patient Detail)

```typescript
interface ProcedureSummary {
  id: string;                    // UUID
  procedure_names: string[];     // Array of procedure names
  procedure_category: "urgencias" | "electiva" | "especialista_llamado";
  surgery_date: string;          // ISO 8601 datetime
  asa_classification: "I" | "II" | "III" | "IV" | "V" | "VI";
}
```

### Procedure (Full Model)

```typescript
interface Procedure {
  // IDs and relationships
  id: string;                    // UUID
  patient_id: string;            // UUID
  surgeon_id: string;            // UUID

  // Procedure classification
  procedure_category: "urgencias" | "electiva" | "especialista_llamado";  // Tipo de procedimiento
  procedure_names: string[];     // Array de nombres de procedimientos (ej: ["Colecistectomía", "Hernioplastia"])

  // Encrypted medical data
  diagnosis: string;             // ENCRYPTED, preoperative diagnosis (required)
  notes: string | null;          // ENCRYPTED, surgeon notes (optional)

  // Classification and administrative
  asa_classification: "I" | "II" | "III" | "IV" | "V" | "VI";  // ASA physical status
  health_regime: "publico" | "privado" | "isapre";  // Régimen de salud
  requires_icu: boolean;         // Si requiere UCI
  main_role: "cirujano_principal" | "ayudante_instructor" | "ayudante";  // Rol del cirujano en este procedimiento

  // Dates and duration
  surgery_date: string;          // ISO datetime, when surgery was PERFORMED (can be in the past)
  duration_minutes: number;      // Duration in minutes (required)

  // Post-operative (encrypted)
  general_comments: string | null;  // ENCRYPTED, comentarios generales
  recovery_status: string | null;   // ENCRYPTED, estado de recuperación
  followup_recommendations: string | null;  // ENCRYPTED, recomendaciones de seguimiento

  // Team members
  team_members: ProcedureTeamMemberResponse[];  // Medical team who participated in procedure

  // Complications (v1.5.0 - Structured with Clavien-Dindo)
  complications: ComplicationResponse[];  // List of structured complications
  complications_summary: {
    total_count: number;
    resolved_count: number;
    active_count: number;
    highest_grade: "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V" | null;
    by_grade: { I: number, II: number, IIIa: number, IIIb: number, IVa: number, IVb: number, V: number };
    by_timing: { intraoperative: number, immediate_postop: number, "30day_followup": number };
  };

  // Metadata (auto-generated)
  created_at: string;            // ISO 8601 datetime - when record was CREATED in the system
  updated_at: string;            // ISO 8601 datetime - last modification
  deleted_at: string | null;     // Soft delete timestamp (NULL if not deleted)
}

interface ProcedureCreateRequest {
  patient_id: string;            // Required, must be owned by surgeon

  // Procedure classification
  procedure_category: "urgencias" | "electiva" | "especialista_llamado";  // Required
  procedure_names: string[];     // Required, min 1 element

  // Medical data
  diagnosis: string;             // Required
  notes?: string | null;         // Optional

  // Classification and administrative
  asa_classification: "I" | "II" | "III" | "IV" | "V" | "VI";  // Required
  health_regime: "publico" | "privado" | "isapre";  // Required
  requires_icu?: boolean;        // Optional, default false
  main_role?: "cirujano_principal" | "ayudante_instructor" | "ayudante";  // Optional, default "cirujano_principal"

  // Dates and duration
  surgery_date: string;          // Required, ISO datetime (can be in the past, cannot be future)
  duration_minutes: number;      // Required, positive integer (> 0)

  // Post-operative (optional)
  general_comments?: string | null;
  recovery_status?: string | null;
  followup_recommendations?: string | null;

  // Team members (optional)
  team_members?: ProcedureTeamMemberRequest[];  // Medical team who participated in procedure

  // Note: Complications are now managed via dedicated endpoints (v1.5.0)
  // Use POST /procedures/{id}/complications to add structured complications
}
```

### Pagination Response

```typescript
interface PaginationResponse {
  total: number;                 // Total number of items
  page: number;                  // Current page (1-indexed)
  page_size: number;             // Items per page
  total_pages: number;           // Total number of pages
  has_next: boolean;             // Whether there is a next page
  has_prev: boolean;             // Whether there is a previous page
}
```

### Paginated List Response

```typescript
interface PatientListResponse {
  data: PatientListItem[];
  pagination: PaginationResponse;
}
```

### Procedure Team Member

```typescript
interface ProcedureTeamMemberRequest {
  full_name: string;                     // Required, 2-200 chars - Team member full name
  role?: "surgeon" | "first_assistant" | "second_assistant" | "resident" | "anesthesiologist" | "other" | null;  // Optional role in procedure
  email?: string | null;                 // Optional email for future sharing capabilities
}

interface ProcedureTeamMemberResponse {
  id: string;                            // UUID
  procedure_id: string;                  // UUID
  full_name: string;                     // ENCRYPTED in database - Team member name (decrypted in response)
  role: "surgeon" | "first_assistant" | "second_assistant" | "resident" | "anesthesiologist" | "other" | null;  // Role in procedure
  has_email: boolean;                    // Indicates if email is available (email value not exposed)
  created_at: string;                    // ISO 8601 datetime
}
```

**Team Member Roles:**
- `surgeon` - Cirujano principal adicional (otro cirujano principal en la operación)
- `first_assistant` - Primer ayudante
- `second_assistant` - Segundo ayudante
- `resident` - Residente/interno
- `anesthesiologist` - Anestesiólogo
- `other` - Otro rol no especificado
- `null` - Sin rol especificado

**Important Notes:**
- Team members are **immutable** - can only be added during procedure creation via `POST /procedures`
- Cannot edit or delete team members after creation (preserves historical accuracy)
- `full_name` and `email` are encrypted in database for privacy
- Response includes `has_email` boolean instead of exposing actual email address
- No dedicated CRUD endpoints - team members managed as part of procedure creation

### Procedure Share

```typescript
interface ProcedureShare {
  id: string;                            // UUID
  procedure_id: string;                  // UUID
  shared_with_email: string;             // ENCRYPTED - Invitee email
  invited_by_id: string;                 // UUID - Owner who created share
  team_member_id: string | null;         // UUID - Optional link to team member
  invitation_token: string;              // UUID v4 - Secret token for acceptance
  status: "pending" | "accepted" | "revoked" | "expired";
  permission_level: "read_only";         // Future: "can_comment", "can_edit"
  expires_at: string;                    // ISO 8601 datetime (7 days from creation)
  accepted_at: string | null;            // ISO 8601 datetime
  revoked_at: string | null;             // ISO 8601 datetime
  created_at: string;                    // ISO 8601 datetime
  updated_at: string;                    // ISO 8601 datetime
}
```

### Complication (v1.5.0)

```typescript
interface ComplicationResponse {
  id: string;                            // UUID
  procedure_id: string;                  // UUID
  complication_type: string;             // ENCRYPTED - Brief description (max 200 chars)
  clavien_dindo_grade: "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V";
  details: string;                       // ENCRYPTED - Detailed description (max 2000 chars)
  treatment_required: string;            // ENCRYPTED - Treatment provided (max 1000 chars)
  duration_days: number | null;          // Duration in days (0-365, required if resolved)
  is_resolved: boolean;                  // Resolution status
  comments: string | null;               // ENCRYPTED - Optional additional notes (max 1000 chars)
  timing_category: "intraoperative" | "immediate_postop" | "30day_followup";
  created_at: string;                    // ISO 8601 datetime
  updated_at: string;                    // ISO 8601 datetime
  deleted_at: string | null;             // Soft delete timestamp
}

interface ComplicationCreateRequest {
  complication_type: string;             // Required, min 1, max 200 chars
  clavien_dindo_grade: "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V";  // Required
  details: string;                       // Required, min 1, max 2000 chars
  treatment_required: string;            // Required, min 1, max 1000 chars
  duration_days?: number | null;         // Optional, 0-365 (required if is_resolved=true)
  is_resolved?: boolean;                 // Optional, default false
  comments?: string | null;              // Optional, max 1000 chars
  timing_category: "intraoperative" | "immediate_postop" | "30day_followup";  // Required
}

interface ComplicationUpdateRequest {
  complication_type?: string;            // Optional, min 1, max 200 chars
  clavien_dindo_grade?: "I" | "II" | "IIIa" | "IIIb" | "IVa" | "IVb" | "V";
  details?: string;                      // Optional, min 1, max 2000 chars
  treatment_required?: string;           // Optional, min 1, max 1000 chars
  duration_days?: number | null;         // Optional, 0-365
  is_resolved?: boolean;                 // Optional
  comments?: string | null;              // Optional, max 1000 chars
  timing_category?: "intraoperative" | "immediate_postop" | "30day_followup";
}
```

### Dashboard Statistics

```typescript
interface DashboardStatsResponse {
  total_procedures: number;              // Total procedures (all time)
  procedures_last_30_days: number;       // Procedures in last 30 days
  total_patients: number;                // Total unique patients
  complication_rate: number;             // Percentage (0-100) - v1.5.0: based on procedures with complications
  average_duration_minutes: number;      // Average procedure duration
  urgency_distribution: {                // Count by procedure category
    urgencias: number;
    electiva: number;
    especialista_llamado: number;
  };
  asa_distribution: {                    // Count by ASA classification
    I: number;
    II: number;
    III: number;
    IV: number;
    V: number;
    VI: number;
  };
  recent_procedures: RecentProcedureSummary[];  // Last 5 procedures
}

interface RecentProcedureSummary {
  id: string;                            // UUID
  patient_name: string;                  // Decrypted patient name
  procedure_names: string[];             // Array of procedure names
  surgery_date: string;                  // ISO 8601 datetime
  has_complications: boolean;            // v1.5.0: true if complications list is not empty
}
```

---

## Endpoints

### Authentication Endpoints

#### Register User

```http
POST /api/v1/auth/register
```

**Request Body:**
```json
{
  "email": "cirujano@example.com",
  "password": "SecurePass123!",
  "full_name": "Dr. Juan García",
  "role": "surgeon"
}
```

**Responses:**
- `201`: User created successfully
- `409`: Email already registered
- `422`: Validation error

---

#### Login

```http
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "cirujano@example.com",
  "password": "SecurePass123!"
}
```

**Responses:**
- `200`: Login successful (returns access_token + refresh_token + user)
- `400`: Invalid credentials
- `403`: Account disabled

---

#### Refresh Access Token

```http
POST /api/v1/auth/refresh
```

**Request Body:**
```json
{
  "refresh_token": "eyJhbGci..."
}
```

**Responses:**
- `200`: New access token generated
- `401`: Invalid or expired refresh token

---

### User Profile Endpoints

#### Get Current User Profile

```http
GET /api/v1/users/me
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "cirujano@example.com",
  "full_name": "Dr. Juan García",
  "role": "surgeon",
  "is_active": true,
  "is_verified": true,
  "created_at": "2025-01-20T10:30:00Z",
  "cirujano": {
    "id": "660e8400-e29b-41d4-a716-446655440111",
    "especialidad": {
      "id": 2,
      "nombre": "Cirugía General",
      "descripcion": "Especialidad quirúrgica de procedimientos abdominales y generales",
      "tipo": "base",
      "padre_id": null,
      "subespecialidades": []
    },
    "universidad_medicina": "Universidad de Chile",
    "pais_universidad_medicina": "Chile",
    "ano_graduacion_medicina": 2005,
    "universidad_especializacion": "Pontificia Universidad Católica",
    "pais_universidad_especializacion": "Chile",
    "ano_especializacion": 2010,
    "anos_experiencia": 15,
    "foto_perfil_url": "https://storage.qxlog.cl/profiles/abc123.jpg",
    "biografia": "Cirujano general con 15 años de experiencia...",
    "telefono": "+56912345678",
    "ciudad": "Santiago",
    "pais": "Chile",
    "linkedin_url": "https://linkedin.com/in/drjuangarcia",
    "orcid_id": "0000-0002-1234-5678",
    "perfil_publico": true,
    "slug": "dr-juan-garcia",
    "perfil_description": "Especialista en cirugía laparoscópica con enfoque en...",
    "hospitales": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440222",
        "nombre_hospital": "Hospital Clínico UC",
        "cargo": "Jefe de Cirugía",
        "desde": "2018-01-01",
        "hasta": null,
        "is_principal": true
      }
    ],
    "especialidades_secundarias": [
      {
        "id": "880e8400-e29b-41d4-a716-446655440333",
        "especialidad": {
          "id": 11,
          "nombre": "Cirugía Bariátrica",
          "descripcion": "Subespecialidad de cirugía general",
          "tipo": "subespecialidad",
          "padre_id": 2,
          "subespecialidades": []
        },
        "certificado": true,
        "created_at": "2025-01-20T10:30:00Z"
      }
    ]
  }
}
```

**Responses:**
- `200`: User profile returned with full surgeon details
- `401`: Not authenticated
- `404`: Surgeon profile not found

**Notes:**
- Returns complete user profile including all surgeon fields
- Encrypted fields (`biografia`, `telefono`) are decrypted for the owner
- Includes relationships: `hospitales` and `especialidades_secundarias`

---

#### Update Current User Profile

```http
PATCH /api/v1/users/me
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "especialidad_id": 9,
  "perfil_publico": true,
  "slug": "dr-juan-garcia",
  "perfil_description": "Cirujano general especializado en cirugía laparoscópica...",
  "universidad_medicina": "Universidad de Chile",
  "pais_universidad_medicina": "Chile",
  "ano_graduacion_medicina": 2005,
  "universidad_especializacion": "Pontificia Universidad Católica",
  "pais_universidad_especializacion": "Chile",
  "ano_especializacion": 2010,
  "anos_experiencia": 15,
  "foto_perfil_url": "https://storage.qxlog.cl/profiles/abc123.jpg",
  "biografia": "Cirujano general con 15 años de experiencia en cirugía mínimamente invasiva...",
  "telefono": "+56912345678",
  "ciudad": "Santiago",
  "pais": "Chile",
  "linkedin_url": "https://linkedin.com/in/drjuangarcia",
  "orcid_id": "0000-0002-1234-5678",
  "hospitales": [
    {
      "nombre_hospital": "Hospital Clínico UC",
      "cargo": "Jefe de Cirugía",
      "desde": "2018-01-01",
      "hasta": null,
      "is_principal": true
    },
    {
      "nombre_hospital": "Clínica Las Condes",
      "cargo": "Staff",
      "desde": "2015-03-01",
      "hasta": null,
      "is_principal": false
    }
  ],
  "especialidades_secundarias": [
    {
      "especialidad_id": 11,
      "certificado": true
    },
    {
      "especialidad_id": 12,
      "certificado": false
    }
  ]
}
```

**Field Requirements:**
- All fields are optional (PATCH = partial update)
- `especialidad_id` (integer): Primary specialty ID (validated against catalog) ⭐ New in v1.7.0
- `perfil_publico` (boolean): Enable/disable public profile
- `slug` (string, 3-100 chars): Custom URL slug (auto-generated if not provided when activating public profile)
- `perfil_description` (string, max 500 chars): Public description
- `universidad_medicina`, `universidad_especializacion` (string, max 200 chars)
- `pais_universidad_medicina`, `pais_universidad_especializacion` (string, max 100 chars)
- `ano_graduacion_medicina`, `ano_especializacion` (integer, 1900-2100)
- `anos_experiencia` (integer, 0-70)
- `foto_perfil_url` (string, max 500 chars): Public profile photo URL
- `biografia` (string, unlimited): Private biography (encrypted)
- `telefono` (string, max 20 chars): Phone number (encrypted)
- `ciudad`, `pais` (string, max 100 chars)
- `linkedin_url` (string, max 300 chars)
- `orcid_id` (string, max 50 chars): ORCID identifier
- `hospitales` (array): Replaces ALL existing hospitals (cascade delete + create)
- `especialidades_secundarias` (array): Replaces ALL existing specialties (cascade delete + create) 🔄 Updated in v1.7.0
  - Each item: `{ "especialidad_id": number, "certificado": boolean }`
  - All specialty IDs validated against catalog
  - Duplicates not allowed
  - Can be base specialties or subspecialties

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "cirujano@example.com",
  "full_name": "Dr. Juan García",
  "role": "surgeon",
  "is_active": true,
  "is_verified": true,
  "created_at": "2025-01-20T10:30:00Z",
  "cirujano": {
    "id": "660e8400-e29b-41d4-a716-446655440111",
    "especialidad": "Cirugía General",
    "perfil_publico": true,
    "slug": "dr-juan-garcia",
    "perfil_description": "Cirujano general especializado en...",
    "universidad_medicina": "Universidad de Chile",
    "hospitales": [...],
    "especialidades_secundarias": [...]
  }
}
```

**Responses:**
- `200`: Profile updated successfully
- `400`: Invalid slug format or validation error
- `401`: Not authenticated
- `404`: Surgeon profile not found
- `422`: Validation error

**Notes:**
- **Slug Generation:** If activating public profile (`perfil_publico: true`) without providing a slug, the system auto-generates one from the user's full name (e.g., "Dr. Juan Pérez García" → "dr-juan-perez-garcia")
- **Slug Uniqueness:** Slugs must be unique across all surgeons. If a conflict exists, a numeric suffix is added (e.g., "dr-juan-perez-2")
- **Slug Validation:** Only lowercase letters, numbers, and hyphens allowed (3-100 chars)
- **Slug Immutability:** After creation, slugs cannot be changed (ensuring stable public URLs)
- **Cache Invalidation:** When updating a public profile, the system automatically invalidates the Redis cache for that surgeon's public profile
- **Audit Logging:** Activating/deactivating public profile is logged in the audit trail
- **Relationship Updates:** Updating `hospitales` or `especialidades_secundarias` replaces the entire list (not additive)

---

### Specialty Catalog Endpoints ⭐ New in v1.7.0

#### Get Specialties Catalog

```http
GET /api/v1/specialties
```

**No authentication required.** Returns the complete hierarchical catalog of surgical specialties.

**Response 200:**
```json
[
  {
    "id": 1,
    "nombre": "Cirugía Cardiovascular",
    "descripcion": "Especialidad quirúrgica del sistema cardiovascular",
    "tipo": "base",
    "padre_id": null,
    "subespecialidades": [],
    "created_at": "2025-01-20T10:00:00Z"
  },
  {
    "id": 2,
    "nombre": "Cirugía General",
    "descripcion": "Especialidad quirúrgica de procedimientos abdominales y generales",
    "tipo": "base",
    "padre_id": null,
    "subespecialidades": [
      {
        "id": 11,
        "nombre": "Cirugía Bariátrica",
        "descripcion": "Subespecialidad de cirugía general",
        "tipo": "subespecialidad",
        "padre_id": 2,
        "subespecialidades": [],
        "created_at": "2025-01-20T10:00:00Z"
      },
      {
        "id": 12,
        "nombre": "Laparoscopia",
        "descripcion": "Cirugía mínimamente invasiva",
        "tipo": "subespecialidad",
        "padre_id": 2,
        "subespecialidades": [],
        "created_at": "2025-01-20T10:00:00Z"
      }
    ],
    "created_at": "2025-01-20T10:00:00Z"
  }
]
```

**Responses:**
- `200`: Returns array of base specialties with nested subspecialties

**Notes:**
- Returns only base specialties (tipo='base', padre_id=NULL) at the root level
- Each base specialty includes its `subespecialidades` array (recursive)
- Response is cached for 1 hour (Cache-Control: public, max-age=3600)
- Use this endpoint to populate specialty selection dropdowns in UI
- All 10 base surgical specialties are always available
- Subspecialties can be added in future without breaking changes

**Usage Example:**
```typescript
// Frontend: Fetch specialties for form
const response = await fetch('/api/v1/specialties');
const specialties = await response.json();

// Populate primary specialty dropdown (base specialties only)
const primaryOptions = specialties.map(s => ({
  value: s.id,
  label: s.nombre
}));

// Populate secondary specialty dropdown (all specialties including subs)
const secondaryOptions = [];
specialties.forEach(base => {
  secondaryOptions.push({ value: base.id, label: base.nombre });
  base.subespecialidades.forEach(sub => {
    secondaryOptions.push({
      value: sub.id,
      label: `${base.nombre} - ${sub.nombre}`
    });
  });
});
```

---

### Public Profile Endpoints

#### Get Public Surgeon Profile

```http
GET /api/v1/public/surgeon/{slug}
```

**No authentication required.** This endpoint is publicly accessible.

**Example:**
```http
GET /api/v1/public/surgeon/dr-juan-garcia
```

**Response 200:**
```json
{
  "slug": "dr-juan-garcia",
  "nombre": "Dr. Juan García",
  "especialidad": "Cirugía General",
  "foto_url": "https://storage.qxlog.cl/profiles/abc123.jpg",
  "descripcion": "Cirujano general especializado en cirugía laparoscópica...",
  "ciudad": "Santiago",
  "pais": "Chile",
  "formacion": {
    "medicina": {
      "universidad": "Universidad de Chile",
      "pais": "Chile",
      "ano_graduacion": 2005
    },
    "especializacion": {
      "universidad": "Pontificia Universidad Católica",
      "pais": "Chile",
      "ano_graduacion": 2010
    }
  },
  "hospitales": [
    {
      "nombre": "Hospital Clínico UC",
      "cargo": "Jefe de Cirugía"
    },
    {
      "nombre": "Clínica Las Condes",
      "cargo": "Staff"
    }
  ],
  "estadisticas": {
    "total_procedimientos": 1247,
    "procedimientos_ultimos_3_meses": 42,
    "anos_experiencia": 15
  },
  "redes": {
    "linkedin": "https://linkedin.com/in/drjuangarcia",
    "orcid": "0000-0002-1234-5678"
  }
}
```

**Response 404:**
```json
{
  "detail": "Perfil no encontrado o no público"
}
```

**Response 429:**
```json
{
  "detail": "Rate limit exceeded. Try again in 45 seconds."
}
```

**Responses:**
- `200`: Public profile returned
- `404`: Profile not found, private, or surgeon inactive
- `429`: Rate limit exceeded (100 requests/minute per IP)

**Rate Limiting:**
- **Limit:** 100 requests per minute per IP address
- **Window:** Sliding window (60 seconds)
- **Algorithm:** Redis-based counter with TTL
- **Headers:** Returns `Retry-After` header (seconds) when rate limited

**Caching:**
- **Cache:** Redis cache with 5-minute TTL
- **Cache Key:** `public_profile:{slug}`
- **Cache Hit:** ~60% faster response time (0.016s vs 0.044s)
- **Cache Invalidation:** Automatic when surgeon updates their profile via PATCH /users/me
- **Fail-Open:** If Redis is unavailable, falls back to database query (no errors)

**Security & Privacy:**
- ✅ **Public Data Only:** name, specialty, public description, city, country, academic formation, hospitals, aggregated statistics, professional social networks
- ❌ **Never Exposed:** email, phone, private biography, patient names, individual procedure details, diagnoses, complications
- **Statistics:** Aggregated counts only (no individual procedure data)
- **Hospitals:** Only shows current hospitals (where `hasta` is null or future date)
- **Active Profiles Only:** Only returns profiles where `perfil_publico=true` AND user `is_active=true`

**Use Cases:**
1. **Public Landing Pages:** Frontend can build public surgeon profile pages at `/perfil/{slug}`
2. **SEO & Sharing:** Implement Open Graph and Twitter Card meta tags for social media sharing
3. **Marketing:** Surgeons can share their public profile URL with patients and colleagues
4. **Professional Networking:** ORCID and LinkedIn integration for academic collaboration

---

### Patient Endpoints

All patient endpoints require authentication (`Authorization: Bearer <token>`) and enforce **ownership** - users can only access their own patients.

#### Create Patient

```http
POST /api/v1/patients
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "full_name": "María Rodríguez Silva",
  "rut": "18.765.432-7",
  "date_of_birth": "1992-08-20",
  "gender": "female",
  "height_cm": 165,
  "weight_kg": 68.5,
  "age": 32,
  "age_unit": "years",
  "age_range": "adulto"
}
```

**Field Requirements:**
- `full_name` (required): Patient full name (min 2 chars, max 200)
- `rut` (optional): Chilean RUT with validation (can be added later for emergency patients)
- `date_of_birth` (optional): Date in YYYY-MM-DD format (optional for emergency patients without ID)
- `gender` (required): `male`, `female`, `other`, or `unknown`
- `height_cm` (optional): Height in centimeters (30-250)
- `weight_kg` (optional): Weight in kilograms (0.5-500)
- `age` (optional): Patient age (number)
- `age_unit` (optional): `years`, `months`, or `days`
- `age_range` (optional): Auto-calculated if not provided (`neonato`, `lactante`, `preescolar`, `escolar`, `adolescente`, `adulto`, `adulto_mayor`)

**Emergency Patient Example (without identification):**
```json
{
  "full_name": "NN Masculino",
  "gender": "male",
  "age": 45,
  "age_unit": "years"
}
```

**Neonato Example:**
```json
{
  "full_name": "Recién Nacido García",
  "gender": "male",
  "age": 5,
  "age_unit": "days"
}
```

**Response 201:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "María Rodríguez Silva",
  "rut": "18765432-7",
  "date_of_birth": "1992-08-20",
  "gender": "female",
  "age": 32,
  "height_cm": 165,
  "weight_kg": 68.5,
  "age_unit": "years",
  "age_range": "adulto",
  "bmi": 25.2,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}
```

**Notes:**
- `age` is auto-calculated from `date_of_birth` if not provided manually
- `age_range` is auto-calculated from `age` + `age_unit` or from `date_of_birth`
- `bmi` is auto-calculated from `height_cm` and `weight_kg` (not stored, computed on-the-fly)
- RUT validation uses Chilean modulo 11 algorithm

**Responses:**
- `201`: Patient created
- `401`: Not authenticated
- `422`: Validation error (invalid RUT, future date_of_birth, etc.)

---

#### List Patients (Paginated)

```http
GET /api/v1/patients?page=1&page_size=20&search=García&order_by=created_at&order=desc
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (optional): Page number, 1-indexed, default: `1`
- `page_size` (optional): Items per page, min: 1, max: 100, default: `20`
- `search` (optional): Search term for full_name or RUT (case-insensitive, partial match)
- `order_by` (optional): Field to sort by (`created_at` | `full_name`), default: `created_at`
- `order` (optional): Sort direction (`asc` | `desc`), default: `desc`

**Response 200:**
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "full_name": "Juan García Pérez",
      "rut": "12345678-5",
      "date_of_birth": "1980-05-15",
      "gender": "male",
      "age": 44,
      "procedures_count": 3,
      "last_procedure_date": "2025-01-10T14:30:00Z",
      "created_at": "2024-11-20T10:00:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "page_size": 20,
    "total_pages": 8,
    "has_next": true,
    "has_prev": false
  }
}
```

**Responses:**
- `200`: List returned (empty array if no patients)
- `401`: Not authenticated
- `422`: Invalid query parameters

**Notes:**
- Only returns patients owned by authenticated surgeon (`surgeon_id` filter)
- **Search optimization**: When no search term, uses fast SQL pagination
- **Search with term**: Searches both `full_name` and `rut` fields (decrypt-and-filter approach)
- Search is case-insensitive and matches partial strings
- Performance logging for slow searches (>2 seconds)
- Empty results return `{ "data": [], "pagination": {...} }`

---

#### Get Patient Detail

```http
GET /api/v1/patients/{patient_id}
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "María Rodríguez Silva",
  "rut": "18765432-7",
  "date_of_birth": "1992-08-20",
  "gender": "female",
  "age": 32,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z",
  "procedures": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "procedure_type": "Apendicectomía",
      "surgery_date": "2025-01-10T14:30:00Z",
      "asa_classification": "II",
      "urgency_level": "urgent"
    }
  ]
}
```

**Responses:**
- `200`: Patient details returned
- `401`: Not authenticated
- `404`: Patient not found or doesn't belong to authenticated surgeon
- `422`: Invalid UUID format

**Notes:**
- Procedures are ordered by `surgery_date` descending (most recent first)
- Returns 404 if patient belongs to another surgeon (security: doesn't reveal existence)

---

#### Quick Update Patient Clinical Data

**⭐ NEW in v1.1.0 - Optimized workflow for recurring procedures**

```http
PATCH /api/v1/patients/{patient_id}/quick-update
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Purpose:** Update mutable clinical data when registering new procedure for existing patient whose data changed since last visit.

**Use Case:** Patient returns for surgery after months/years → Clinical data changed (weight, age) → Update ONLY these values.

**Request Body:**
```json
{
  "height_cm": 175,
  "weight_kg": 75.5,
  "age": 46,
  "age_unit": "years",
  "age_range": "adulto"
}
```

**Allowed Fields (all optional, at least one required):**

| Field | Type | Range | Description |
|-------|------|-------|-------------|
| `height_cm` | integer | 30-250 | Height in cm |
| `weight_kg` | float | 0.5-500 | Weight in kg |
| `age` | integer | ≥ 1 | Age number |
| `age_unit` | enum | years/months/days | Age unit |
| `age_range` | enum | neonato/lactante/preescolar/escolar/adolescente/adulto/adulto_mayor | Age range |

**⚠️ Immutable Fields (will be rejected):**
- ❌ `full_name`, `rut`, `date_of_birth`, `gender` → Cannot be modified via this endpoint

**💡 To add missing RUT or date_of_birth for emergency patients:**
Use a separate full patient update endpoint (see Phase 2+ documentation) or contact administrator.

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "Juan Pérez García",
  "rut": "12345678-5",
  "date_of_birth": "1979-05-20",
  "gender": "male",
  "height_cm": 175,
  "weight_kg": 75.5,
  "age": 46,
  "age_unit": "years",
  "age_range": "adulto",
  "bmi": 24.69,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2025-01-24T14:25:00Z"
}
```

**Responses:**
- `200`: Patient updated successfully, BMI recalculated
- `400`: Validation error or no fields provided
- `404`: Patient not found or access denied
- `401`: Not authenticated

**Notes:**
- Changes are logged in audit_log table
- BMI is automatically recalculated if height or weight change
- At least one field must be provided

---

### Procedure Endpoints

All procedure endpoints require authentication (`Authorization: Bearer <token>`) and enforce **ownership** - users can only access procedures for their own patients.

#### Create Procedure

```http
POST /api/v1/procedures
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "patient_id": "550e8400-e29b-41d4-a716-446655440000",
  "procedure_category": "electiva",
  "procedure_names": ["Colecistectomía Laparoscópica"],
  "diagnosis": "Colelitiasis sintomática",
  "notes": "Paciente con episodios recurrentes de cólico biliar",
  "asa_classification": "II",
  "health_regime": "isapre",
  "requires_icu": false,
  "main_role": "cirujano_principal",
  "surgery_date": "2025-01-20T14:30:00Z",
  "duration_minutes": 90,
  "general_comments": "Procedimiento sin incidentes",
  "recovery_status": "Estable en sala general",
  "followup_recommendations": "Control en 7 días",
  "team_members": [
    {
      "full_name": "Dr. María González",
      "role": "first_assistant",
      "email": "maria.gonzalez@hospital.cl"
    },
    {
      "full_name": "Dr. Pedro Sánchez",
      "role": "anesthesiologist",
      "email": null
    }
  ]
}
```

**Response 201:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440111",
  "patient_id": "550e8400-e29b-41d4-a716-446655440000",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "procedure_category": "electiva",
  "procedure_names": ["Colecistectomía Laparoscópica"],
  "diagnosis": "Colelitiasis sintomática",
  "notes": "Paciente con episodios recurrentes de cólico biliar",
  "asa_classification": "II",
  "health_regime": "isapre",
  "requires_icu": false,
  "main_role": "cirujano_principal",
  "surgery_date": "2025-01-20T14:30:00Z",
  "duration_minutes": 90,
  "general_comments": "Procedimiento sin incidentes",
  "recovery_status": "Estable en sala general",
  "followup_recommendations": "Control en 7 días",
  "team_members": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440444",
      "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
      "full_name": "Dr. María González",
      "role": "first_assistant",
      "has_email": true,
      "created_at": "2025-01-22T10:15:00Z"
    },
    {
      "id": "990e8400-e29b-41d4-a716-446655440555",
      "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
      "full_name": "Dr. Pedro Sánchez",
      "role": "anesthesiologist",
      "has_email": false,
      "created_at": "2025-01-22T10:15:00Z"
    }
  ],
  "complications": [],
  "complications_summary": {
    "total_count": 0,
    "resolved_count": 0,
    "active_count": 0,
    "highest_grade": null,
    "by_grade": {"I": 0, "II": 0, "IIIa": 0, "IIIb": 0, "IVa": 0, "IVb": 0, "V": 0},
    "by_timing": {"intraoperative": 0, "immediate_postop": 0, "30day_followup": 0}
  },
  "created_at": "2025-01-22T10:15:00Z",
  "updated_at": "2025-01-22T10:15:00Z"
}
```

**Responses:**
- `201`: Procedure created successfully
- `404`: Patient not found or access denied
- `400`: Validation error (future surgery_date, etc.)
- `401`: Not authenticated

**Notes:**
- `surgery_date` cannot be in the future (retrospective logging)
- `surgery_date` cannot be more than 5 years in the past
- Custom procedure names are automatically added to surgeon's catalog
- Usage counter incremented for custom procedures
- v1.5.0: Complications are added via dedicated endpoints after procedure creation
- Team members are **immutable** once created - can only be added during procedure creation, cannot be edited or deleted afterward

**Team Members Field:**
- `team_members` (optional): Array of medical team members who participated in the procedure
- Each team member requires:
  - `full_name` (required, string, 2-200 chars): Full name of team member (encrypted)
  - `role` (optional, enum): Role in the procedure - one of:
    - `"surgeon"` - Cirujano principal adicional
    - `"first_assistant"` - Primer ayudante
    - `"second_assistant"` - Segundo ayudante
    - `"resident"` - Residente/interno
    - `"anesthesiologist"` - Anestesiólogo
    - `"other"` - Otro rol
    - `null` - Sin rol especificado
  - `email` (optional, string): Email of team member for future sharing capabilities (encrypted)
- Team members are added atomically with the procedure
- Full names are encrypted in database for privacy
- Response includes `has_email` boolean instead of exposing actual email
- Cannot add, edit, or delete team members after procedure creation (immutable for historical accuracy)

---

#### List Procedures

```http
GET /api/v1/procedures?patient_id={uuid}&start_date={date}&end_date={date}&procedure_category={category}&asa_classification={asa}&has_complications={bool}&health_regime={regime}&requires_icu={bool}&main_role={role}&procedure_name={string}&order_by={field}&order={asc|desc}&page={int}&page_size={int}
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `patient_id` (optional): Filter by patient UUID
- `start_date` (optional): Filter procedures after this date (ISO 8601)
- `end_date` (optional): Filter procedures before this date (ISO 8601)
- `procedure_category` (optional): Filter by category (urgencias, electiva, especialista_llamado)
- `asa_classification` (optional): Filter by ASA (I, II, III, IV, V, VI)
- `has_complications` (optional): Filter by complications status (true/false) - v1.5.0: based on presence of complications
- `health_regime` (optional): Filter by health regime (publico, privado, isapre)
- `requires_icu` (optional): Filter by ICU requirement (true/false)
- `main_role` (optional): Filter by surgeon role (cirujano_principal, ayudante_instructor, ayudante)
- `procedure_name` (optional): **⭐ NEW v1.5.3** - Filter by procedure name (partial match, case-insensitive)
- `order_by` (optional): Field to sort by (surgery_date, created_at, duration_minutes) - default: surgery_date
- `order` (optional): Sort direction (asc, desc) - default: desc
- `page` (optional): Page number, 1-indexed, default: 1
- `page_size` (optional): Items per page (1-100) - default: 20

**Response 200:**
```json
{
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440111",
      "patient_id": "550e8400-e29b-41d4-a716-446655440000",
      "patient_name": "Juan García Pérez",
      "procedure_category": "electiva",
      "procedure_names": ["Colecistectomía Laparoscópica"],
      "surgery_date": "2025-01-20T14:30:00Z",
      "duration_minutes": 90,
      "asa_classification": "II",
      "health_regime": "isapre",
      "has_complications": false,
      "requires_icu": false,
      "main_role": "cirujano_principal",
      "created_at": "2025-01-22T10:15:00Z"
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "page_size": 20,
    "total_pages": 3,
    "has_next": true,
    "has_prev": false
  }
}
```

**Responses:**
- `200`: Paginated list of procedures (may be empty)
- `400`: Invalid filter values (e.g., invalid enum, invalid date range)
- `401`: Not authenticated
- `422`: Invalid query parameters

**Validation:**
- `start_date` must be before or equal to `end_date`
- Enum values are validated (procedure_category, health_regime, main_role)

**Notes:**
- Only returns procedures for patients owned by authenticated surgeon
- Default order: surgery_date descending (most recent first)
- Response now includes `patient_name` (decrypted) for easy display

**Filter by Procedure Name (v1.5.3):**

The `procedure_name` parameter enables searching procedures by their name/type. This is useful for filtering the procedure list by a specific surgical procedure.

**How it works:**
- **Partial matching**: Searches for the provided string anywhere in the procedure name
- **Case-insensitive**: "colecis", "Colecis", "COLECIS" all match "Colecistectomía"
- **Accent-sensitive**: Properly handles accented characters (á, é, í, ó, ú, ñ)
- **Multiple procedures**: If a procedure has multiple names in `procedure_names` array, it searches across all of them
- **Backend implementation**: Uses PostgreSQL `ILIKE` on JSON→JSONB→TEXT cast to properly decode Unicode escape sequences

**Examples:**

```http
# Find all cholecystectomy procedures
GET /api/v1/procedures?procedure_name=colecis

# Find all appendectomy procedures
GET /api/v1/procedures?procedure_name=apendic

# Find all laparoscopic procedures
GET /api/v1/procedures?procedure_name=laparosc

# Combine with other filters
GET /api/v1/procedures?procedure_name=colecis&asa_classification=II&health_regime=publico
```

**Search behavior:**
- `"colecis"` → Matches `["Colecistectomía Laparoscópica"]` ✅
- `"Apendicectomía"` → Matches `["Apendicectomía"]` (with accent) ✅
- `"hernia"` → Matches `["Hernioplastia Inguinal"]` ✅
- `"laparosc"` → Matches `["Colecistectomía Laparoscópica"]`, `["Apendicectomía Laparoscópica"]` ✅
- `"Medición"` → Matches `["Medición de Cabos Esofágicos"]` (with accents) ✅
- `"xyz"` → No matches, returns empty array ✅

**Frontend implementation notes:**
- Consider using the existing `/api/v1/procedures/catalog/search` endpoint for autocomplete suggestions
- Debounce user input (300ms recommended) to avoid excessive API calls
- Minimum search length: 1 character (enforced by backend)
- Maximum search length: 200 characters (enforced by backend)

**Performance:**
- Optimized for typical use cases (<1000 procedures per surgeon)
- Uses PostgreSQL text search on JSON column
- No special indexes required for acceptable performance

---

#### Export Procedures to XLSX

**⭐ NEW v1.5.4**

```http
GET /api/v1/procedures/export?patient_id={uuid}&start_date={date}&end_date={date}&procedure_category={category}&asa_classification={asa}&health_regime={regime}&requires_icu={bool}&main_role={role}&procedure_name={string}&order_by={field}&order={asc|desc}
Authorization: Bearer <access_token>
```

**Description:**
Export filtered procedures to Excel XLSX file. This endpoint accepts the same filter parameters as the List Procedures endpoint (except pagination parameters `page` and `page_size`). The response is a binary XLSX file ready for download.

**Query Parameters:**
All parameters are identical to List Procedures endpoint:
- `patient_id` (optional): Filter by patient UUID
- `start_date` (optional): Filter procedures after this date (ISO 8601 format: YYYY-MM-DD)
- `end_date` (optional): Filter procedures before this date (ISO 8601 format: YYYY-MM-DD)
- `procedure_category` (optional): Filter by category (urgencias, electiva, especialista_llamado)
- `asa_classification` (optional): Filter by ASA (I, II, III, IV, V, VI)
- `health_regime` (optional): Filter by health regime (publico, privado, isapre)
- `requires_icu` (optional): Filter by ICU requirement (true/false)
- `main_role` (optional): Filter by surgeon role (cirujano_principal, ayudante_instructor, ayudante)
- `procedure_name` (optional): Filter by procedure name (partial match, case-insensitive)
- `order_by` (optional): Field to sort by (surgery_date, created_at, duration_minutes) - default: surgery_date
- `order` (optional): Sort direction (asc, desc) - default: desc

**Response 200 (Success):**
```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename=procedimientos_{user_id}_{timestamp}.xlsx

[Binary XLSX file data]
```

**XLSX File Structure:**

The generated Excel file contains 2 sheets:

**Sheet 1: "Procedimientos"** (Main data)
- **Fecha Cirugía**: Surgery date and time (YYYY-MM-DD HH:MM format)
- **Paciente**: Patient full name (decrypted)
- **Procedimiento(s)**: Comma-separated list of procedure names
- **Categoría**: Procedure category (Spanish labels: "Cirugía General", "Trauma", etc.)
- **ASA**: ASA physical status classification (I-VI)
- **Régimen**: Health insurance regime (FONASA, ISAPRE, Particular, Otro)
- **Duración (min)**: Duration in minutes
- **UCI**: Requires ICU (Sí/No)
- **Rol Principal**: Main surgeon role (Cirujano Principal, Asistente, Observador)
- **Complicaciones**: Number of complications (0, 1, 2, etc.)
- **Estado**: Completion status (Completado, Pendiente, etc.)

**Sheet 2: "Resumen"** (Metadata)
- Total de Procedimientos: Count of exported procedures
- Exportado por: Surgeon name and email
- Fecha de Exportación: Timestamp of export (YYYY-MM-DD HH:MM:SS)
- Filtros Aplicados: List of active filters used

**Styling:**
- Headers: Bold white text on dark blue background (#2C3E50)
- Data: Calibri font, size 10
- Column widths: Auto-adjusted for readability
- First row frozen for scrolling

**Response 400 (Limit Exceeded):**
```json
{
  "detail": "Export would exceed maximum of 5000 procedures. Please apply more filters to reduce the result set."
}
```

**Response 401 (Unauthorized):**
```json
{
  "detail": "Not authenticated"
}
```

**Response 422 (Validation Error):**
```json
{
  "detail": [
    {
      "loc": ["query", "start_date"],
      "msg": "Invalid date format",
      "type": "value_error"
    }
  ]
}
```

**Security & Limits:**
- **Maximum export**: 5000 procedures per request
- **Ownership enforcement**: Only exports procedures from surgeon's own patients
- **Audit logging**: All exports are logged with user, timestamp, filters, and record count
- **Authentication required**: Must provide valid JWT access token

**Examples:**

```http
# Export all procedures (no filters)
GET /api/v1/procedures/export
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Export only cholecystectomy procedures
GET /api/v1/procedures/export?procedure_name=colecis
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Export procedures from January 2025, ASA II only
GET /api/v1/procedures/export?start_date=2025-01-01&end_date=2025-01-31&asa_classification=II
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Export procedures for specific patient
GET /api/v1/procedures/export?patient_id=550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Complex filter: urgent laparoscopic procedures with ICU
GET /api/v1/procedures/export?procedure_category=urgencias&procedure_name=laparosc&requires_icu=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Frontend Integration Notes:**

1. **Making the request:**
   ```javascript
   const response = await fetch('/api/v1/procedures/export?' + params, {
     headers: { Authorization: `Bearer ${token}` }
   });
   ```

2. **Handling the download:**
   ```javascript
   if (response.ok) {
     const blob = await response.blob();
     const url = window.URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = `procedimientos_${Date.now()}.xlsx`;
     a.click();
     window.URL.revokeObjectURL(url);
   }
   ```

3. **Error handling:**
   - Check `response.ok` before creating blob
   - Parse JSON error for 400/401/422 responses
   - Show user-friendly message for 5000 limit error
   - Display loading state during export (can take 1-3 seconds for large exports)

4. **UX recommendations:**
   - Disable export button while request is in progress
   - Show "Downloading..." or spinner during export
   - Display success toast: "Archivo exportado correctamente"
   - If 5000 limit hit: "Demasiados resultados. Por favor aplica más filtros para reducir la cantidad."

**Performance:**
- Typical export (100 procedures): ~1-2 seconds
- Large export (1000 procedures): ~2-3 seconds
- Generated in-memory (no temporary files)
- Uses streaming response for efficient memory usage

**Technical Implementation:**
- Library: `openpyxl 3.1.2`
- Encoding: UTF-8 (properly handles Spanish characters: á, é, í, ó, ú, ñ)
- Date format: ISO 8601 for timestamps
- Boolean values: "Sí"/"No" (Spanish)
- Empty values: Empty string (not "N/A")

---

#### Get Procedure Detail

```http
GET /api/v1/procedures/{procedure_id}
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440111",
  "patient_id": "550e8400-e29b-41d4-a716-446655440000",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "procedure_category": "electiva",
  "procedure_names": ["Colecistectomía Laparoscópica"],
  "diagnosis": "Colelitiasis sintomática",
  "notes": "Paciente con episodios recurrentes de cólico biliar",
  "asa_classification": "II",
  "health_regime": "isapre",
  "requires_icu": false,
  "main_role": "cirujano_principal",
  "surgery_date": "2025-01-20T14:30:00Z",
  "duration_minutes": 90,
  "general_comments": "Procedimiento sin incidentes",
  "recovery_status": "Estable en sala general",
  "followup_recommendations": "Control en 7 días",
  "team_members": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440444",
      "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
      "full_name": "Dr. María González",
      "role": "first_assistant",
      "has_email": true,
      "created_at": "2025-01-22T10:15:00Z"
    }
  ],
  "complications": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440333",
      "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
      "complication_type": "Sangrado leve",
      "clavien_dindo_grade": "I",
      "details": "Sangrado autolimitado en sitio quirúrgico",
      "treatment_required": "Compresión local",
      "duration_days": 2,
      "is_resolved": true,
      "comments": null,
      "timing_category": "immediate_postop",
      "created_at": "2025-01-22T15:00:00Z",
      "updated_at": "2025-01-23T10:00:00Z",
      "deleted_at": null
    }
  ],
  "complications_summary": {
    "total_count": 1,
    "resolved_count": 1,
    "active_count": 0,
    "highest_grade": "I",
    "by_grade": {"I": 1, "II": 0, "IIIa": 0, "IIIb": 0, "IVa": 0, "IVb": 0, "V": 0},
    "by_timing": {"intraoperative": 0, "immediate_postop": 1, "30day_followup": 0}
  },
  "created_at": "2025-01-22T10:15:00Z",
  "updated_at": "2025-01-22T10:15:00Z"
}
```

**Responses:**
- `200`: Procedure details with all encrypted fields decrypted and structured complications
- `404`: Procedure not found or access denied
- `401`: Not authenticated

---

#### Update Post-Operative Data

```http
PATCH /api/v1/procedures/{procedure_id}/postoperative
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Purpose:** Update post-operative general fields (comments, recovery status, followup recommendations).

**⚠️ v1.5.0 Note:** Complications are now managed via dedicated endpoints (see "Complication Endpoints" section below).

**Request Body:**
```json
{
  "general_comments": "Evolución favorable sin complicaciones",
  "recovery_status": "Alta médica en buenas condiciones generales",
  "followup_recommendations": "Control ambulatorio en 7 días, retiro de puntos en 10 días"
}
```

**All fields are optional.** Update only the fields you need to change.

**Response 200:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440111",
  "patient_id": "550e8400-e29b-41d4-a716-446655440000",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "procedure_category": "electiva",
  "procedure_names": ["Colecistectomía Laparoscópica"],
  "diagnosis": "Colelitiasis sintomática",
  "notes": "Paciente con episodios recurrentes de cólico biliar",
  "asa_classification": "II",
  "health_regime": "isapre",
  "requires_icu": false,
  "main_role": "cirujano_principal",
  "surgery_date": "2025-01-20T14:30:00Z",
  "duration_minutes": 90,
  "general_comments": "Evolución favorable sin complicaciones",
  "recovery_status": "Alta médica en buenas condiciones generales",
  "followup_recommendations": "Control ambulatorio en 7 días",
  "complications": [],
  "complications_summary": {
    "total_count": 0,
    "resolved_count": 0,
    "active_count": 0,
    "highest_grade": null,
    "by_grade": {"I": 0, "II": 0, "IIIa": 0, "IIIb": 0, "IVa": 0, "IVb": 0, "V": 0},
    "by_timing": {"intraoperative": 0, "immediate_postop": 0, "30day_followup": 0}
  },
  "created_at": "2025-01-22T10:15:00Z",
  "updated_at": "2025-01-24T16:20:00Z"
}
```

**Responses:**
- `200`: Post-operative data updated successfully
- `404`: Procedure not found or access denied
- `400`: Validation error or no fields provided
- `401`: Not authenticated

**Notes:**
- At least one field must be provided
- Changes are logged in audit_log table
- For complications, use dedicated complication endpoints (POST /complications)

---

### Procedure Catalog Endpoints

Manages the complete catalog of surgical procedures: **predefined standard procedures** + **surgeon-specific custom procedures**.

---

#### 🎯 How It Works

**1. Predefined Procedures (Backend Hardcoded)**
- Lista estándar de **79 procedimientos quirúrgicos comunes**
- Incluye: cirugía general, pediátrica, torácica, colorrectal, urológica, endoscopía, biopsias, hernias, etc.
- Categorías: General, Hernias, Torácica, Colorrectal, Endoscopía, Urológica Pediátrica, Oncológica, Bariátrica, Biopsias, Cabeza y Cuello, Ginecológica, y más
- Misma para todos los cirujanos
- Actualizable modificando `PREDEFINED_PROCEDURES` en `backend/app/api/v1/endpoints/procedure_catalog.py`
- No requiere base de datos

**2. Custom Procedures (Database per Surgeon)**
- Cada cirujano construye su catálogo personalizado
- Se crean **automáticamente** al guardar procedimientos o **manualmente** vía POST
- Ordenados por frecuencia de uso (`times_used`)
- Prevención de duplicados (case-insensitive)
- **Editables:** Pueden corregirse/actualizarse si `times_used=0` (no han sido usados)
- **Eliminables:** Solo si `times_used=0` (protege integridad histórica)

**3. Auto-Learning System**
- Cuando un cirujano guarda un procedimiento con un nombre que NO está en predefined:
  - ✅ Backend crea automáticamente un `CustomProcedure`
  - ✅ Incrementa `times_used` en cada uso
  - ✅ Aparece en el autocomplete para futuros procedimientos
- **NO es necesario** crear custom procedures manualmente (pero se puede)

---

#### 💡 Frontend Implementation Guide

**Flujo Recomendado:**

```javascript
// 1. Al cargar formulario: obtener catálogo completo
GET /api/v1/procedures/catalog
// Response incluye predefined + custom del cirujano

// 2. Implementar autocomplete mientras el usuario escribe
GET /api/v1/procedures/catalog/search?q={query}&limit=10
// Búsqueda case-insensitive en ambos catálogos

// 3. Permitir selección o escritura libre
// - Si encuentra: selecciona de la lista
// - Si NO encuentra: escribe nombre personalizado manualmente

// 4. (Opcional) Crear procedimiento personalizado explícitamente
POST /api/v1/procedures/catalog/custom
{ "name": "Bypass aortocoronario cuádruple" }
// Útil si el usuario quiere agregarlo antes de usarlo

// 5. (Opcional) Corregir typo en procedimiento NO usado
PATCH /api/v1/procedures/catalog/custom/{id}
{ "name": "Bypass aortocoronario quíntuple" }
// Solo si times_used=0

// 6. Al guardar procedimiento
POST /api/v1/procedures
{
  "procedure_names": [
    "Colecistectomía Laparoscópica",  // Predefined
    "Bypass aortocoronario quíntuple" // Custom (nuevo o existente)
  ],
  ...
}
// Backend crea/actualiza custom procedures automáticamente
```

**Features Sugeridas para UI:**
- Autocomplete con búsqueda en tiempo real
- Multi-selección (múltiples procedimientos por cirugía)
- Badges: "Standard" para predefined, "Popular" para custom con alto `times_used`
- Ordenar custom por `times_used DESC` (más usados primero)

---

#### 🎨 UX Recomendada: Búsqueda + Creación en Mismo Componente

**Diseño sugerido tipo "Tag Selector" (similar a Notion/GitHub):**

```
┌─────────────────────────────────────────────────────────┐
│ Procedimientos a Realizar *                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [🔍 Buscar o escribir procedimiento...            ▼]  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ ✓ Colecistectomía                    [Standard] │   │ ← Dropdown
│  │ ✓ Colecistectomía Laparoscópica      [Standard] │   │
│  │ ✓ Colecistectomía radical        [Custom • 3x] │   │
│  ├─────────────────────────────────────────────────┤   │
│  │ ¿No encuentras lo que buscas?                   │   │
│  │ [+ Crear "colecist" como nuevo procedimiento]   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Seleccionados:                                         │
│  [Colecistectomía Laparoscópica] [×]                    │
│  [Hernioplastia Inguinal] [×]                           │
│  [colecist] [×] [✏️]  ← Solo si custom y times_used=0  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Implementación React (TypeScript):**

```typescript
// ===== TIPOS =====
interface SelectedProcedure {
  name: string;
  type: 'predefined' | 'custom';
  customId?: string;
  timesUsed?: number;
}

interface SearchResult {
  name: string;
  type: 'predefined' | 'custom';
  customId?: string;
  timesUsed?: number;
}

// ===== COMPONENTE PRINCIPAL =====
const ProcedureSelector: React.FC<{
  value: SelectedProcedure[];
  onChange: (procedures: SelectedProcedure[]) => void;
}> = ({ value, onChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProc, setEditingProc] = useState<SelectedProcedure | null>(null);

  // Búsqueda con debounce
  const debouncedSearch = useMemo(
    () => debounce(async (query: string) => {
      if (query.length < 2) {
        setSearchResults([]);
        return;
      }

      const response = await fetch(
        `/api/v1/procedures/catalog/search?q=${encodeURIComponent(query)}&limit=10`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await response.json();

      // Enriquecer con metadata (type, customId, timesUsed)
      const enriched = await enrichResults(data.results);
      setSearchResults(enriched);
    }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery]);

  const handleSelect = (proc: SearchResult) => {
    if (!value.find(p => p.name === proc.name)) {
      onChange([...value, proc]);
    }
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleCreate = async (name: string) => {
    const response = await fetch('/api/v1/procedures/catalog/custom', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: name.trim() })
    });

    if (!response.ok) {
      if (response.status === 409) {
        alert('Ya existe un procedimiento con ese nombre');
      }
      throw new Error('Error al crear procedimiento');
    }

    const created = await response.json();
    onChange([...value, {
      name: created.name,
      type: 'custom',
      customId: created.id,
      timesUsed: 0
    }]);

    setShowCreateModal(false);
    setSearchQuery('');
  };

  const handleEdit = async (proc: SelectedProcedure, newName: string) => {
    const response = await fetch(
      `/api/v1/procedures/catalog/custom/${proc.customId}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newName.trim() })
      }
    );

    if (!response.ok) {
      if (response.status === 409) {
        const errorData = await response.json();
        alert(errorData.detail);
      }
      throw new Error('Error al editar procedimiento');
    }

    const updated = await response.json();
    onChange(value.map(p =>
      p.customId === proc.customId ? { ...p, name: updated.name } : p
    ));

    setEditingProc(null);
  };

  return (
    <div className="procedure-selector">
      {/* Input con Autocomplete */}
      <div className="search-input">
        <SearchIcon />
        <input
          type="text"
          placeholder="Buscar o escribir procedimiento..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
        />
        <ChevronDownIcon />
      </div>

      {/* Dropdown con Resultados */}
      {showDropdown && searchQuery.length >= 2 && (
        <div className="dropdown">
          {searchResults.map((proc) => (
            <div
              key={proc.name}
              className="dropdown-item"
              onClick={() => handleSelect(proc)}
            >
              <CheckIcon />
              <span>{proc.name}</span>
              <span className={`badge ${proc.type}`}>
                {proc.type === 'predefined'
                  ? 'Standard'
                  : `Custom • ${proc.timesUsed}x`}
              </span>
            </div>
          ))}

          {searchResults.length > 0 && <div className="divider" />}

          <div
            className="dropdown-item create-new"
            onClick={() => setShowCreateModal(true)}
          >
            <PlusIcon />
            <div>
              <div>¿No encuentras lo que buscas?</div>
              <strong>Crear "{searchQuery}" como nuevo procedimiento</strong>
            </div>
          </div>
        </div>
      )}

      {/* Chips de Procedimientos Seleccionados */}
      <div className="selected-chips">
        {value.map((proc, index) => (
          <div key={index} className="chip">
            <span>{proc.name}</span>

            {/* Botón Editar (solo custom no usados) */}
            {proc.type === 'custom' && proc.timesUsed === 0 && (
              <button
                type="button"
                onClick={() => setEditingProc(proc)}
                className="icon-btn"
                title="Editar procedimiento"
              >
                <EditIcon />
              </button>
            )}

            {/* Botón Eliminar */}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="icon-btn"
              title="Eliminar"
            >
              <XIcon />
            </button>
          </div>
        ))}
      </div>

      {/* Modal Crear */}
      {showCreateModal && (
        <CreateProcedureModal
          initialName={searchQuery}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
        />
      )}

      {/* Modal Editar */}
      {editingProc && (
        <EditProcedureModal
          procedure={editingProc}
          onClose={() => setEditingProc(null)}
          onEdit={(newName) => handleEdit(editingProc, newName)}
        />
      )}
    </div>
  );
};

// ===== MODAL CREAR =====
const CreateProcedureModal: React.FC<{
  initialName: string;
  onClose: () => void;
  onCreate: (name: string) => void;
}> = ({ initialName, onClose, onCreate }) => {
  const [name, setName] = useState(initialName);

  return (
    <Modal onClose={onClose}>
      <h3>Crear Procedimiento Personalizado</h3>
      <form onSubmit={(e) => { e.preventDefault(); onCreate(name); }}>
        <label>
          Nombre del procedimiento
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Bypass aortocoronario cuádruple"
            minLength={2}
            maxLength={200}
            required
            autoFocus
          />
        </label>
        <div className="modal-actions">
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit">Crear y Agregar</button>
        </div>
      </form>
    </Modal>
  );
};

// ===== MODAL EDITAR =====
const EditProcedureModal: React.FC<{
  procedure: SelectedProcedure;
  onClose: () => void;
  onEdit: (newName: string) => void;
}> = ({ procedure, onClose, onEdit }) => {
  const [name, setName] = useState(procedure.name);

  return (
    <Modal onClose={onClose}>
      <h3>Editar Procedimiento</h3>
      <form onSubmit={(e) => { e.preventDefault(); onEdit(name); }}>
        <label>
          Nombre del procedimiento
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={200}
            required
            autoFocus
          />
        </label>
        <p className="hint">
          ⚠️ Solo puedes editar procedimientos que no han sido usados
        </p>
        <div className="modal-actions">
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit">Guardar Cambios</button>
        </div>
      </form>
    </Modal>
  );
};

// ===== UTILIDADES =====
// Enriquecer resultados con metadata
const enrichResults = async (names: string[]): Promise<SearchResult[]> => {
  const response = await fetch('/api/v1/procedures/catalog', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const catalog = await response.json();

  return names.map(name => {
    const customProc = catalog.custom.find(
      (c: any) => c.name.toLowerCase() === name.toLowerCase()
    );

    return {
      name,
      type: customProc ? 'custom' : 'predefined',
      customId: customProc?.id,
      timesUsed: customProc?.times_used || 0
    };
  });
};

// Debounce helper
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
```

**Estilos CSS Sugeridos:**

```css
.procedure-selector {
  position: relative;
  width: 100%;
}

.search-input {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 12px;
  background: white;
}

.search-input input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 16px;
}

.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  max-height: 400px;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 50;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.15s;
}

.dropdown-item:hover {
  background: #f3f4f6;
}

.dropdown-item.create-new {
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  color: #3b82f6;
  font-weight: 500;
}

.dropdown-item.create-new:hover {
  background: #eff6ff;
}

.badge {
  margin-left: auto;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.badge.predefined {
  background: #dbeafe;
  color: #1e40af;
}

.badge.custom {
  background: #fef3c7;
  color: #92400e;
}

.selected-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #e0e7ff;
  border-radius: 16px;
  font-size: 14px;
  color: #3730a3;
}

.chip .icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
  align-items: center;
  opacity: 0.7;
  transition: opacity 0.15s;
}

.chip .icon-btn:hover {
  opacity: 1;
}

.hint {
  font-size: 14px;
  color: #f59e0b;
  margin-top: 8px;
}
```

**Ventajas de esta UX:**

✅ **Todo en un lugar:** Búsqueda + creación + edición sin salir del flujo
✅ **Feedback visual:** Badges indican tipo (Standard/Custom) y popularidad
✅ **Prevención de errores:** Solo muestra editar si `times_used=0`
✅ **Mobile-friendly:** Chips responsivos, dropdown adaptable
✅ **Accesibilidad:** Labels, placeholder text, focus states
✅ **Sin friction:** Usuario nunca pierde contexto

---

#### Get Complete Catalog

```http
GET /api/v1/procedures/catalog
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "predefined": [
    "Apendicectomía",
    "Apendicectomía Laparoscópica",
    "Apendicectomía Laparoscópica Diferida",
    "Colecistectomía",
    "Colecistectomía Laparoscópica",
    "Colecistectomía Laparoscópica (3T)",
    "Hernioplastia Inguinal",
    "Hernioplastia Inguinal con Malla",
    "Segmentectomía Toracoscópica",
    "Endoscopía Digestiva Alta",
    "Colonoscopía Total",
    "Descenso Testicular Bilateral (Bianchi)",
    "Fowler Stephen (1 Tiempo)",
    "PSARP",
    "Cirugía de Nuss",
    "... (total: 79 procedimientos estándar)"
  ],
  "custom": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440333",
      "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
      "name": "Reemplazo de válvula coronaria por laparoscopia",
      "times_used": 5,
      "created_at": "2025-01-10T12:00:00Z",
      "updated_at": "2025-01-10T12:00:00Z"
    }
  ],
  "total_count": 80
}
```

**Responses:**
- `200`: Complete catalog (predefined + custom procedures)
- `401`: Not authenticated

**Notes:**
- Predefined procedures are the same for all surgeons
- Custom procedures are specific to each surgeon
- Custom procedures ordered by usage frequency (most used first)

---

#### Search Procedures

```http
GET /api/v1/procedures/catalog/search?q={query}&limit={int}
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `q` (required): Search query (min 1 char, max 100 chars)
- `limit` (optional): Max results (1-100) - default: 20

**Response 200:**
```json
{
  "results": [
    "Colecistectomía",
    "Colecistectomía Laparoscópica"
  ],
  "count": 2,
  "query": "colecis"
}
```

**Responses:**
- `200`: Search results (may be empty)
- `401`: Not authenticated
- `422`: Query too short or too long

**Notes:**
- Case-insensitive partial matching
- Searches both predefined and custom procedures
- Results sorted: exact match → starts-with → contains → alphabetically

---

#### Create Custom Procedure

```http
POST /api/v1/procedures/catalog/custom
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Reemplazo de válvula coronaria por laparoscopia"
}
```

**Response 201:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440333",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "name": "Reemplazo de válvula coronaria por laparoscopia",
  "times_used": 0,
  "created_at": "2025-01-22T11:00:00Z",
  "updated_at": "2025-01-22T11:00:00Z"
}
```

**Responses:**
- `201`: Custom procedure created
- `409`: Procedure name already exists for this surgeon
- `401`: Not authenticated
- `422`: Name too short (<2 chars) or too long (>200 chars)

**Notes:**
- Names are trimmed and validated
- Case-insensitive duplicate check
- Newly created procedures have `times_used=0`
- Automatically used when creating procedure records

---

#### Get Custom Procedure Detail

```http
GET /api/v1/procedures/catalog/custom/{procedure_id}
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440333",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "name": "Reemplazo de válvula coronaria por laparoscopia",
  "times_used": 5,
  "created_at": "2025-01-10T12:00:00Z",
  "updated_at": "2025-01-10T12:00:00Z"
}
```

**Responses:**
- `200`: Custom procedure details
- `404`: Custom procedure not found or access denied
- `401`: Not authenticated

---

#### Delete Custom Procedure

```http
DELETE /api/v1/procedures/catalog/custom/{procedure_id}
Authorization: Bearer <access_token>
```

**Response 204:**
No content (successful deletion)

**Responses:**
- `204`: Custom procedure deleted successfully
- `404`: Custom procedure not found or access denied
- `409`: Cannot delete - procedure has been used in surgical records
- `401`: Not authenticated

**Notes:**
- Only allows deletion if `times_used=0`
- Prevents orphaning historical data

---

#### Update Custom Procedure Name

```http
PATCH /api/v1/procedures/catalog/custom/{procedure_id}
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Purpose:** Update the name of a custom procedure. Useful when the surgeon made a typo or wants to correct the name.

**Request Body:**
```json
{
  "name": "Reemplazo de válvula coronaria por toracoscopía"
}
```

**Response 200:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440333",
  "surgeon_id": "770e8400-e29b-41d4-a716-446655440222",
  "name": "Reemplazo de válvula coronaria por toracoscopía",
  "times_used": 0,
  "created_at": "2025-01-22T11:00:00Z",
  "updated_at": "2025-01-22T11:30:00Z"
}
```

**Responses:**
- `200`: Custom procedure updated successfully
- `404`: Custom procedure not found or access denied
- `409`: Cannot update - either:
  - Procedure has been used in surgical records (`times_used > 0`)
  - New name already exists in surgeon's catalog
- `401`: Not authenticated
- `422`: Name too short (<2 chars) or too long (>200 chars)

**Validation:**
- Name must be 2-200 characters
- Name is trimmed and validated
- Case-insensitive duplicate check (excluding current procedure)
- Only allows update if `times_used=0` (preserves data integrity)

**Notes:**
- Only procedures that haven't been used can be updated
- This prevents inconsistencies in historical surgical records
- If procedure has been used, surgeon must create a new custom procedure
- `updated_at` timestamp is automatically updated

**Use Cases:**
1. **Typo Correction:** Surgeon creates "Apendicetomía" (typo), immediately corrects to "Apendicectomía"
2. **Name Refinement:** Changes "Cirugía de vesícula" to more specific "Colecistectomía Laparoscópica"
3. **Standardization:** Updates custom name to match team's nomenclature

---

### Procedure Sharing Endpoints (Phase 6)

Phase 6 implements a collaboration system allowing surgeons to share procedures with colleagues via email invitation.

#### Create Procedure Share (Invite Colleague)

```http
POST /api/v1/procedures/{procedure_id}/shares
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "colleague@hospital.cl",
  "team_member_id": "uuid-optional"
}
```

**Response 201:**
```json
{
  "id": "990e8400-e29b-41d4-a716-446655440555",
  "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
  "shared_with_email": "colleague@hospital.cl",
  "invitation_token": "abc123-token-uuid",
  "status": "pending",
  "permission_level": "read_only",
  "expires_at": "2025-02-04T10:00:00Z",
  "created_at": "2025-01-28T10:00:00Z"
}
```

**Responses:**
- `201`: Share created, invitation email sent
- `404`: Procedure not found or access denied
- `409`: Share already exists for this email
- `400`: Email invalid or invitation expired
- `401`: Not authenticated

**Notes:**
- Only procedure owner (surgeon_id) can create shares
- Sends email with invitation link containing token
- Invitation expires after 7 days
- If `team_member_id` provided, links share to team member
- Audit logged

---

#### List Procedure Shares

```http
GET /api/v1/procedures/{procedure_id}/shares
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "shares": [
    {
      "id": "990e8400-e29b-41d4-a716-446655440555",
      "shared_with_email": "colleague@hospital.cl",
      "status": "accepted",
      "accepted_at": "2025-01-29T08:30:00Z",
      "created_at": "2025-01-28T10:00:00Z"
    },
    {
      "id": "991e8400-e29b-41d4-a716-446655440556",
      "shared_with_email": "resident@hospital.cl",
      "status": "pending",
      "expires_at": "2025-02-04T10:00:00Z",
      "created_at": "2025-01-28T10:00:00Z"
    }
  ],
  "total": 2
}
```

**Responses:**
- `200`: List of shares for this procedure
- `404`: Procedure not found or access denied
- `401`: Not authenticated

---

#### Revoke Procedure Share

```http
DELETE /api/v1/procedures/{procedure_id}/shares/{share_id}
Authorization: Bearer <access_token>
```

**Response 204:**
No content (successful revocation)

**Responses:**
- `204`: Share revoked successfully
- `404`: Procedure or share not found
- `403`: Not the owner of the procedure
- `401`: Not authenticated

**Notes:**
- Only procedure owner can revoke
- Sets status to "revoked"
- Invitee loses access immediately
- Audit logged

---

#### Accept Share Invitation

```http
POST /api/v1/procedure-shares/accept/{token}
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "id": "990e8400-e29b-41d4-a716-446655440555",
  "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
  "status": "accepted",
  "permission_level": "read_only",
  "accepted_at": "2025-01-29T08:30:00Z"
}
```

**Responses:**
- `200`: Share accepted, access granted
- `401`: Invalid or expired token
- `403`: Email mismatch (must match invitation email)
- `409`: Already accepted
- `401`: Not authenticated

**Notes:**
- User's email must match invitation email
- Token is single-use (cannot accept twice)
- Sets status to "accepted"
- Audit logged

---

#### List Procedures Shared With Me

```http
GET /api/v1/procedures/shared-with-me?page=1&page_size=20
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440111",
      "patient_name": "María González",
      "procedure_names": ["Colecistectomía Laparoscópica"],
      "surgery_date": "2025-01-20T14:30:00Z",
      "shared_by_name": "Dr. Juan Pérez",
      "shared_at": "2025-01-28T10:00:00Z",
      "my_role": "Anestesiólogo"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "page_size": 20,
    "total_pages": 1,
    "has_next": false,
    "has_prev": false
  }
}
```

**Responses:**
- `200`: Paginated list of shared procedures
- `401`: Not authenticated

**Notes:**
- Only shows accepted shares
- Excludes revoked and expired shares
- Ordered by surgery_date descending

---

#### View Shared Procedure (Read-Only)

```http
GET /api/v1/procedures/shared/{procedure_id}
Authorization: Bearer <access_token>
```

**Response 200:**
Returns full procedure object (same structure as GET /procedures/{id})

**Responses:**
- `200`: Procedure details
- `404`: Procedure not found
- `403`: No active share for this user
- `401`: Not authenticated

**Notes:**
- Read-only access (cannot modify)
- Verifies user has accepted share
- Verifies share not revoked or expired
- Audit logged

---

#### Remove Procedure from My Shared List

```http
DELETE /api/v1/procedure-shares/self/{procedure_id}
Authorization: Bearer <access_token>
```

**Response 204:**
No content (successful removal)

**Responses:**
- `204`: Removed from list (status set to "revoked")
- `404`: Share not found
- `401`: Not authenticated

**Notes:**
- User can remove procedures shared with them
- Does NOT delete the procedure (only removes from their view)
- Sets share status to "revoked"
- Cannot undo (must be re-invited)

---

### Complication Endpoints (v1.5.0)

All complication endpoints require authentication and enforce ownership validation (procedure must belong to surgeon).

#### Create Complication

```http
POST /api/v1/procedures/{procedure_id}/complications
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "complication_type": "Sangrado intraoperatorio",
  "clavien_dindo_grade": "II",
  "details": "Sangrado de arteria mesentérica inferior, requirió ligadura. Sin mayor repercusión hemodinámica.",
  "treatment_required": "Ligadura vascular, transfusión de 2 unidades de glóbulos rojos",
  "duration_days": 3,
  "is_resolved": true,
  "comments": "Paciente evolucionó favorablemente, Hb estable post-transfusión",
  "timing_category": "intraoperative"
}
```

**Field Details:**
- `complication_type` (required): Brief description (1-200 chars, encrypted)
- `clavien_dindo_grade` (required): I | II | IIIa | IIIb | IVa | IVb | V
- `details` (required): Detailed description (1-2000 chars, encrypted)
- `treatment_required` (required): Treatment provided (1-1000 chars, encrypted)
- `duration_days` (optional): Duration in days (0-365). Required if is_resolved=true
- `is_resolved` (optional): Resolution status (default: false)
- `comments` (optional): Additional notes (max 1000 chars, encrypted)
- `timing_category` (required): intraoperative | immediate_postop | 30day_followup

**Response 201:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440444",
  "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
  "complication_type": "Sangrado intraoperatorio",
  "clavien_dindo_grade": "II",
  "details": "Sangrado de arteria mesentérica inferior, requirió ligadura. Sin mayor repercusión hemodinámica.",
  "treatment_required": "Ligadura vascular, transfusión de 2 unidades de glóbulos rojos",
  "duration_days": 3,
  "is_resolved": true,
  "comments": "Paciente evolucionó favorablemente, Hb estable post-transfusión",
  "timing_category": "intraoperative",
  "created_at": "2025-01-25T10:00:00Z",
  "updated_at": "2025-01-25T10:00:00Z",
  "deleted_at": null
}
```

**Responses:**
- `201`: Complication created successfully
- `404`: Procedure not found or access denied
- `400`: Validation error (e.g., is_resolved=true without duration_days)
- `401`: Not authenticated

**Notes:**
- All medical text fields are encrypted in database
- Clavien-Dindo grade and timing_category are NOT encrypted (allow statistical analysis)
- Changes are audit logged

---

#### List Complications

```http
GET /api/v1/procedures/{procedure_id}/complications?timing_category={category}&is_resolved={bool}&clavien_dindo_grade={grade}&skip={int}&limit={int}
Authorization: Bearer <access_token>
```

**Query Parameters (all optional):**
- `timing_category`: Filter by timing (intraoperative | immediate_postop | 30day_followup)
- `is_resolved`: Filter by resolution status (true | false)
- `clavien_dindo_grade`: Filter by grade (I | II | IIIa | IIIb | IVa | IVb | V)
- `skip`: Pagination offset (default: 0)
- `limit`: Items per page (default: 100, max: 100)

**Response 200:**
```json
[
  {
    "id": "880e8400-e29b-41d4-a716-446655440444",
    "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
    "complication_type": "Sangrado intraoperatorio",
    "clavien_dindo_grade": "II",
    "details": "Sangrado de arteria mesentérica inferior...",
    "treatment_required": "Ligadura vascular, transfusión...",
    "duration_days": 3,
    "is_resolved": true,
    "comments": "Paciente evolucionó favorablemente...",
    "timing_category": "intraoperative",
    "created_at": "2025-01-25T10:00:00Z",
    "updated_at": "2025-01-25T10:00:00Z",
    "deleted_at": null
  },
  {
    "id": "990e8400-e29b-41d4-a716-446655440555",
    "procedure_id": "660e8400-e29b-41d4-a716-446655440111",
    "complication_type": "Infección de sitio operatorio",
    "clavien_dindo_grade": "II",
    "details": "Infección superficial detectada en día 15...",
    "treatment_required": "Antibióticos (cefazolina 1g c/8h x 7 días)",
    "duration_days": 10,
    "is_resolved": true,
    "comments": null,
    "timing_category": "30day_followup",
    "created_at": "2025-02-05T14:30:00Z",
    "updated_at": "2025-02-10T09:00:00Z",
    "deleted_at": null
  }
]
```

**Responses:**
- `200`: List of complications (may be empty array)
- `404`: Procedure not found or access denied
- `400`: Invalid filter values
- `401`: Not authenticated

**Notes:**
- Only returns non-deleted complications (deleted_at IS NULL)
- Ordered by created_at ascending
- All encrypted fields are decrypted in response

---

#### Get Complication Detail

```http
GET /api/v1/procedures/{procedure_id}/complications/{complication_id}
Authorization: Bearer <access_token>
```

**Response 200:**
Returns single complication object (same structure as list item).

**Responses:**
- `200`: Complication details
- `404`: Complication or procedure not found, or access denied
- `401`: Not authenticated

---

#### Update Complication

```http
PATCH /api/v1/procedures/{procedure_id}/complications/{complication_id}
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Purpose:** Update complication details. Commonly used to mark complication as resolved.

**Request Body (all fields optional):**
```json
{
  "is_resolved": true,
  "duration_days": 7,
  "comments": "Complicación resuelta completamente, paciente sin síntomas"
}
```

**Response 200:**
Returns updated complication object.

**Responses:**
- `200`: Complication updated successfully
- `404`: Complication or procedure not found
- `400`: Validation error (e.g., is_resolved=true without duration_days)
- `401`: Not authenticated

**Validation:**
- If setting `is_resolved=true`, `duration_days` must be provided
- All field validations apply (same as create)
- At least one field must be provided

**Notes:**
- Changes are audit logged
- Commonly used workflow: Create complication with is_resolved=false, then PATCH later to mark as resolved

---

#### Delete Complication (Soft Delete)

```http
DELETE /api/v1/procedures/{procedure_id}/complications/{complication_id}
Authorization: Bearer <access_token>
```

**Response 204:**
No content (successful deletion)

**Responses:**
- `204`: Complication deleted successfully
- `404`: Complication or procedure not found
- `401`: Not authenticated

**Notes:**
- Soft delete: sets `deleted_at` timestamp
- Complication is preserved in database but excluded from queries
- Audit logged
- Does NOT physically delete data (preserves medical history)

---

### Reports Endpoints

#### Get Dashboard Statistics

```http
GET /api/v1/reports/dashboard
Authorization: Bearer <access_token>
```

**Response 200:**
```json
{
  "total_procedures": 245,
  "procedures_last_30_days": 18,
  "total_patients": 187,
  "complication_rate": 4.5,
  "average_duration_minutes": 78.5,
  "urgency_distribution": {
    "urgencias": 45,
    "electiva": 180,
    "especialista_llamado": 20
  },
  "asa_distribution": {
    "I": 50,
    "II": 120,
    "III": 60,
    "IV": 12,
    "V": 3,
    "VI": 0
  },
  "clavien_dindo_distribution": {
    "I": {
      "count": 3,
      "percentage": 27.3
    },
    "II": {
      "count": 2,
      "percentage": 18.2
    },
    "IIIa": {
      "count": 2,
      "percentage": 18.2
    },
    "IIIb": {
      "count": 1,
      "percentage": 9.1
    },
    "IVa": {
      "count": 2,
      "percentage": 18.2
    },
    "IVb": {
      "count": 0,
      "percentage": 0.0
    },
    "V": {
      "count": 1,
      "percentage": 9.1
    }
  },
  "recent_procedures": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440111",
      "patient_name": "Juan García Pérez",
      "procedure_names": ["Colecistectomía Laparoscópica"],
      "surgery_date": "2025-01-27T14:30:00Z",
      "has_complications": false
    }
  ]
}
```

**Responses:**
- `200`: Dashboard statistics returned
- `401`: Not authenticated

**Notes:**
- All statistics filtered by authenticated surgeon (surgeon_id)
- Excludes soft-deleted procedures
- Complication rate is percentage (0-100)
- Recent procedures limited to last 5
- Performance optimized with single aggregation query

---

### Health Check

```http
GET /health
```

**Response 200:**
```json
{
  "status": "healthy",
  "database": "connected"
}
```

---

### API Documentation

```http
GET /docs              # Swagger UI
GET /openapi.json      # OpenAPI 3.0 schema
```

---

## CORS Configuration

### Allowed Origins (Development)

```
http://localhost:3000
http://localhost:5173
http://127.0.0.1:3000
```

### CORS Settings

```
allow_credentials: true        # Required for cookies (future httpOnly implementation)
allow_methods: ["*"]           # GET, POST, PUT, PATCH, DELETE, OPTIONS
allow_headers: ["*"]           # Authorization, Content-Type, etc.
```

### Example Preflight Request

```http
OPTIONS /api/v1/patients
Origin: http://localhost:3000
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization,content-type
```

**Response:**
```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
Access-Control-Allow-Headers: authorization,content-type
Access-Control-Allow-Credentials: true
```

---

## Security

### Encrypted Fields (AES-256 Fernet)

The following fields are **encrypted at rest** in the database but returned as plain text in API responses (transparent encryption):

**User:**
- `full_name`

**Patient:**
- `full_name`
- `rut`
- `date_of_birth`

**Procedure:**
- `diagnosis`
- `notes`
- `general_comments`
- `recovery_status`
- `followup_recommendations`
- `complications_description`

**Frontend Impact:** None - encryption is transparent. You receive and send plain text.

---

### Ownership Enforcement

**CRITICAL**: All patient endpoints automatically filter by `surgeon_id`:

```python
# Backend always filters:
query = db.query(Patient).filter(Patient.surgeon_id == current_user.id)
```

**This means:**
- A surgeon can **only** see their own patients
- `GET /patients/{id}` returns `404` if patient belongs to another surgeon
- No way to access other surgeons' patients (even with valid patient ID)
- Security principle: Don't reveal existence of resources user can't access

---

### Password Requirements

- Minimum 8 characters
- Must contain:
  - At least 1 uppercase letter
  - At least 1 lowercase letter
  - At least 1 digit
  - At least 1 special character

---

## Validation Rules

### Email
- Valid email format
- Unique (cannot register twice)
- Case-insensitive

### Full Name
- Minimum 2 characters
- Trimmed of leading/trailing whitespace

### RUT (Chilean National ID)
- **Optional field** (can be `null`)
- Accepted formats: `"12.345.678-5"` or `"12345678-5"`
- Validation: Modulo 11 algorithm with check digit
- Check digit can be `0-9` or `K`
- Stored normalized (without dots): `"12345678-5"`
- Example validation error:
  ```json
  {
    "detail": [
      {
        "loc": ["body", "rut"],
        "msg": "Value error, RUT check digit is invalid. Expected 7, got 1"
      }
    ]
  }
  ```

### Date of Birth
- Format: ISO date `"YYYY-MM-DD"`
- Cannot be in the future
- Patient age must be < 150 years
- Age is computed automatically in responses

### Gender
- Enum: `"male"` | `"female"` | `"other"` | `"unknown"`
- Case-insensitive (backend converts to lowercase)

### Clinical Data (Patient)

#### Height
- Type: Integer (cm)
- Range: 30-250 cm
- Optional field
- Example: `170`

#### Weight
- Type: Float (kg)
- Range: 0.5-500 kg
- Optional field
- Example: `70.5`

#### Age Unit
- Enum: `"years"` | `"months"` | `"days"`
- Optional field

#### Age Range
- Enum: `"neonato"` | `"lactante"` | `"preescolar"` | `"escolar"` | `"adolescente"` | `"adulto"` | `"adulto_mayor"`
- Optional field

#### BMI
- Type: Float (computed)
- Formula: `weight_kg / (height_cm / 100)^2`
- Read-only, calculated automatically
- Example: `24.2`

### Procedure Fields

#### Procedure Category
- Enum: `"urgencias"` | `"electiva"` | `"especialista_llamado"`
- Required field
- Indicates origin/type of surgery:
  - `urgencias`: Emergency surgery (surgeon on call)
  - `electiva`: Elective/scheduled surgery
  - `especialista_llamado`: Specialist called in

#### Procedure Names
- Type: Array of strings
- Required field, minimum 1 element
- Each element min 2 characters
- Can include multiple procedures performed simultaneously
- Example: `["Colecistectomía laparoscópica", "Hernioplastia"]`

#### ASA Classification
- Enum: `"I"` | `"II"` | `"III"` | `"IV"` | `"V"` | `"VI"`
- Required field
- Represents ASA Physical Status Classification System

#### Health Regime
- Enum: `"publico"` | `"privado"` | `"isapre"`
- Required field
- Patient's health insurance type

#### Requires ICU
- Type: Boolean
- Optional field, default `false`
- Indicates if procedure requires ICU

#### Main Role
- Enum: `"cirujano_principal"` | `"ayudante_instructor"` | `"ayudante"`
- Optional field, default `"cirujano_principal"`
- Surgeon's role in the procedure

#### Duration Minutes
- Type: Integer
- Required field
- Must be positive (> 0)
- Represents surgical time in minutes
- Example: `90` for 1.5 hours

#### Surgery Date
- Format: ISO 8601 datetime `"YYYY-MM-DDTHH:MM:SS.sssZ"` or `"YYYY-MM-DDTHH:MM:SS"`
- Required field
- **Cannot be in the future** (this is a retrospective logging system)
- Can be in the past (surgeon registers surgeries that already happened)
- Cannot be more than 5 years in the past
- Example: `"2025-01-15T14:30:00Z"`
- **Note:** `created_at` (auto-generated) tracks when the record was registered in the app

#### Diagnosis
- Type: String (encrypted)
- Required field
- Preoperative diagnosis
- Example: `"Apendicitis aguda"`

#### Notes
- Type: String (encrypted) or `null`
- Optional field
- Additional surgeon notes
- Example: `"Procedimiento sin complicaciones. Hemostasia adecuada."`

#### Post-Operative Fields (all optional, encrypted)

##### General Comments
- Type: String (encrypted) or `null`
- Optional field
- Max 2000 characters
- General comments about the procedure

##### Recovery Status
- Type: String (encrypted) or `null`
- Optional field
- Max 500 characters
- Patient recovery status

##### Followup Recommendations
- Type: String (encrypted) or `null`
- Optional field
- Max 1000 characters
- Post-operative followup recommendations

#### Complications

##### has_complications
- Type: Boolean
- Optional field, default `false`
- Flag indicating if there were complications

##### complications_description
- Type: String (encrypted) or `null`
- **Required if `has_complications=true`**
- Max 2000 characters
- Description of complications
- Example: `"Sangrado moderado controlado con electrocoagulación"`

---

## API Versioning

- Current version: `v1`
- All endpoints prefixed with `/api/v1`
- Breaking changes will increment version (`/api/v2`)
- Non-breaking changes maintain same version

---

## Changelog

### v1.8.1 (2025-11-04) - Clavien-Dindo Distribution in Dashboard

**📊 Dashboard Enhancement:**

**New Field:**
- `GET /api/v1/reports/dashboard` now returns `clavien_dindo_distribution` with complication statistics

**Response Structure:**
```json
{
  "clavien_dindo_distribution": {
    "I": { "count": 3, "percentage": 27.3 },
    "II": { "count": 2, "percentage": 18.2 },
    "IIIa": { "count": 2, "percentage": 18.2 },
    "IIIb": { "count": 1, "percentage": 9.1 },
    "IVa": { "count": 2, "percentage": 18.2 },
    "IVb": { "count": 0, "percentage": 0.0 },
    "V": { "count": 1, "percentage": 9.1 }
  }
}
```

**Details:**
- Groups complications by Clavien-Dindo severity grade (I-V)
- Returns both absolute count and percentage of total complications
- Percentage calculated over total complications (not total procedures)
- Returns all 7 grades (I, II, IIIa, IIIb, IVa, IVb, V) even if count is 0
- Excludes soft-deleted complications
- Filtered by authenticated surgeon

**Use Case:**
Display complication severity distribution in dashboard statistics card.

---

### v1.8.0 (2025-11-04) - Academic Formation System (Formación Académica)

**🎓 Academic Specialty Training Refactor (profile-0004):**

**Problem Solved:**
Previously, a surgeon's specialty training (residency/fellowship) was separated from their academic formation details:
- Primary specialty was just an ID (`cirujanos.especialidad_id`)
- Specialty university/year were in separate fields (`universidad_especializacion`, `ano_especializacion`)
- Secondary specialties had NO university/year tracking
- This doesn't match medical reality: your residency IS your specialty

**New Approach:**
`CirujanoFormacionEspecialidad` table unifies specialty + training details:
- Each formacion links: specialty + universidad + pais + año + certificación
- Primary specialty: `es_primaria=true` (exactly one required)
- Secondary specialties: `es_primaria=false` (can have multiple)
- Complete academic history for all specialties

**Database Changes:**
- **New table: `cirujano_formacion_especialidad`**
  - `id` UUID PRIMARY KEY
  - `cirujano_id` UUID FK → cirujanos (CASCADE DELETE)
  - `especialidad_id` INTEGER FK → especialidades (RESTRICT DELETE)
  - `universidad` VARCHAR(200) NOT NULL
  - `pais_universidad` VARCHAR(100) NULL
  - `ano_graduacion` INTEGER NULL
  - `es_primaria` BOOLEAN NOT NULL DEFAULT false
  - `certificado` BOOLEAN NOT NULL DEFAULT false
  - Indexes: `cirujano_id`, `especialidad_id`
- **Migration strategy:**
  - Existing `cirujanos.especialidad_id` → new formacion with `es_primaria=true`
  - Existing `cirujano_especialidades_secundarias` → new formaciones with `es_primaria=false`
  - Universidad populated from `universidad_especializacion` or "No registrado"
  - Migration is reversible

**Updated Endpoints:**
- `GET /api/v1/users/me` - Now includes `formaciones_especialidad[]` array with full details
- `PATCH /api/v1/users/me` - Accepts `formaciones_especialidad[]` to update training records
- `POST /api/v1/auth/register` - Creates default formacion (Cirugía General, es_primaria=true)

**Validation Rules:**
1. **Exactly one primary:** Each surgeon must have exactly one formacion with `es_primaria=true`
2. **Primary must be base:** Primary specialty must be tipo='base' (not subspecialty)
3. **No duplicates:** Cannot have same `especialidad_id` multiple times
4. **FK validation:** All `especialidad_id` must exist in catalog
5. **Universidad required:** Cannot be null or empty string

**Updated Data Models:**
```typescript
// NEW: Unified academic training model
interface CirujanoFormacionEspecialidad {
  id: string;                    // UUID
  especialidad: Especialidad;    // Full specialty object
  universidad: string;           // Training institution (REQUIRED)
  pais_universidad?: string | null;
  ano_graduacion?: number | null;
  es_primaria: boolean;          // Exactly one must be true per surgeon
  certificado: boolean;
  created_at: string;
  updated_at: string;
}

// Cirujano now includes formaciones_especialidad
interface Cirujano {
  ...
  formaciones_especialidad: CirujanoFormacionEspecialidad[];  // NEW
  especialidad: Especialidad;                                 // DEPRECATED
  especialidades_secundarias: CirujanoEspecialidadSecundaria[]; // DEPRECATED
  universidad_especializacion?: string;  // DEPRECATED
  pais_universidad_especializacion?: string;  // DEPRECATED
  ano_especializacion?: number;  // DEPRECATED
  ...
}
```

**Request/Response Examples:**

**GET /users/me Response:**
```json
{
  "cirujano": {
    "formaciones_especialidad": [
      {
        "id": "uuid-1",
        "especialidad": {
          "id": 9,
          "nombre": "Traumatología y Ortopedia",
          "tipo": "base"
        },
        "universidad": "Universidad de Chile",
        "pais_universidad": "Chile",
        "ano_graduacion": 2010,
        "es_primaria": true,
        "certificado": true
      },
      {
        "id": "uuid-2",
        "especialidad": {
          "id": 11,
          "nombre": "Cirugía de Columna",
          "tipo": "subespecialidad"
        },
        "universidad": "Hospital for Special Surgery",
        "pais_universidad": "USA",
        "ano_graduacion": 2015,
        "es_primaria": false,
        "certificado": true
      }
    ]
  }
}
```

**PATCH /users/me Request:**
```json
{
  "formaciones_especialidad": [
    {
      "especialidad_id": 9,
      "universidad": "Universidad de Chile",
      "pais_universidad": "Chile",
      "ano_graduacion": 2010,
      "es_primaria": true,
      "certificado": true
    },
    {
      "especialidad_id": 11,
      "universidad": "Fellowship Hospital",
      "pais_universidad": "USA",
      "ano_graduacion": 2015,
      "es_primaria": false,
      "certificado": true
    }
  ]
}
```

**Breaking Changes:**
- ⚠️ **Recommended:** Use `formaciones_especialidad` instead of deprecated fields
- ⚠️ Old fields (`especialidad`, `especialidades_secundarias`, `universidad_especializacion`) still returned for backwards compatibility but should not be used in new code
- ⚠️ PATCH /users/me: `formaciones_especialidad` replaces ALL existing formaciones (not merged)

**Migration Path for Frontend:**
```typescript
// OLD (v1.7.0)
const primarySpecialty = cirujano.especialidad.nombre;
const secondarySpecialties = cirujano.especialidades_secundarias.map(s => s.especialidad.nombre);

// NEW (v1.8.0)
const primaryFormacion = cirujano.formaciones_especialidad.find(f => f.es_primaria);
const primarySpecialty = primaryFormacion.especialidad.nombre;
const primaryUniversity = primaryFormacion.universidad;
const primaryYear = primaryFormacion.ano_graduacion;

const secondaryFormaciones = cirujano.formaciones_especialidad.filter(f => !f.es_primaria);
```

**Testing:**
- ✅ 22 new tests (10 model + 12 endpoint tests)
- ✅ All validation rules tested
- ✅ Migration upgrade/downgrade tested
- ✅ Cascade delete tested
- ✅ FK constraint tested

---

### v1.7.0 (2025-11-04) - Hierarchical Specialty System (Option B)

**🎯 Specialty Management System Refactor (profile-0003):**

**New Features:**
- Hierarchical specialty catalog with 10 base surgical specialties
- Support for subspecialties under each base specialty
- Validated specialty references (no more free text)
- New GET /specialties endpoint for fetching catalog
- Primary specialty can be changed via PATCH /users/me
- Secondary specialties validated against catalog
- All specialties include full details (not just IDs)
- Client-side caching (1 hour) for specialty catalog

**Database Changes:**
- **Modified `especialidades` table:**
  - Added `tipo` VARCHAR(20) - 'base' or 'subespecialidad'
  - Added `padre_id` INTEGER FK (self-referential for hierarchy)
  - Populated with 10 base surgical specialties
- **Modified `cirujano_especialidades_secundarias` table:**
  - ❌ Removed: `especialidad_secundaria` VARCHAR(150) - free text
  - ✅ Added: `especialidad_id` INTEGER FK → especialidades.id (validated)
  - Added index on `especialidad_id` for performance
- **Model updates:**
  - `Especialidad` model: Added self-referential relationships (padre, subespecialidades)
  - `CirujanoEspecialidadSecundaria` model: References Especialidad instead of free text

**Base Specialties (ID 1-10):**
1. Cirugía Cardiovascular
2. Cirugía General ⭐ **Default for new surgeons**
3. Cirugía Pediátrica
4. Dermatología
5. Neurocirugía
6. Obstetricia y Ginecología
7. Oftalmología
8. Otorrinolaringología
9. Traumatología y Ortopedia
10. Urología

**Updated Endpoints:**
- `GET /api/v1/specialties` (NEW) - Fetch hierarchical specialty catalog
- `GET /api/v1/users/me` - Now returns full specialty objects with nested details
- `PATCH /api/v1/users/me` - Accepts `especialidad_id` to change primary specialty
- `PATCH /api/v1/users/me` - Secondary specialties use `especialidad_id` instead of free text
- `POST /api/v1/auth/register` - Auto-assigns "Cirugía General" (ID=2) to new surgeons

**Updated Data Models:**
```typescript
// Hierarchical specialty catalog
interface Especialidad {
  id: number;
  nombre: string;
  descripcion?: string | null;
  tipo: "base" | "subespecialidad";
  padre_id?: number | null;
  subespecialidades: Especialidad[];  // Recursive
}

// Cirujano now includes primary specialty object
interface Cirujano {
  ...
  especialidad: Especialidad;  // Full object (not just ID)
  ...
}

// Secondary specialty now references catalog
interface CirujanoEspecialidadSecundaria {
  id: string;
  especialidad: Especialidad;  // Full object (validated FK)
  certificado: boolean;
}
```

**Breaking Changes:**
- ⚠️ `CirujanoEspecialidadSecundaria.especialidad_secundaria` removed (use `especialidad_id` in requests)
- ⚠️ PATCH /users/me now expects `{ "especialidad_id": number, "certificado": boolean }` for secondary specialties
- ⚠️ Existing free-text secundarias cleared by migration (users must re-add via catalog)

**Migration Notes:**
- All existing cirujanos reassigned to "Cirugía General" (ID=2)
- Old free-text secondary specialties deleted (feature was new, minimal impact)
- Migration is reversible with downgrade script

---

### v1.6.0 (2025-11-03) - Extended Surgeon Profile & Public Profiles

**🏥 Extended Surgeon Profile System (profile-0001 & profile-0002):**

**New Features:**
- Extended surgeon profile model with 15+ new fields for professional information
- Multiple hospital affiliations support (many-to-many relationship)
- Secondary specialties system with certification tracking
- Public surgeon profiles with unique URL slugs
- Redis-based caching (5-minute TTL) for public profiles
- Rate limiting (100 req/min per IP) for public endpoints
- Auto-generated slugs from surgeon names with conflict resolution

**Database Changes:**
- **Removed:** `institucion` field from `cirujanos` table (obsolete, never used in API)
- **Added to `cirujanos` table:**
  - Academic formation: `universidad_medicina`, `pais_universidad_medicina`, `ano_graduacion_medicina`, `universidad_especializacion`, `pais_universidad_especializacion`, `ano_especializacion`
  - Professional info: `anos_experiencia`, `foto_perfil_url`, `biografia` (encrypted), `telefono` (encrypted), `ciudad`, `pais`, `linkedin_url`, `orcid_id`, `certificaciones` (JSONB)
  - Public profile: `perfil_publico` (boolean, default false), `slug` (unique string, 3-100 chars), `perfil_description` (text)
- **New table:** `cirujano_hospitales` - Multiple hospital affiliations with position, dates, and principal flag
- **New table:** `cirujano_especialidades_secundarias` - Secondary specialties with certification status

**New Data Models:**
```typescript
// Extended surgeon profile with academic & professional info
interface Cirujano { ... }

// Hospital relationship (many-to-many)
interface CirujanoHospital {
  nombre_hospital: string;
  cargo?: string;
  desde?: string;  // ISO date
  hasta?: string;  // null = currently working
  is_principal: boolean;
}

// Secondary specialty with certification
interface CirujanoEspecialidadSecundaria {
  especialidad_secundaria: string;
  certificado: boolean;
}

// Public profile response (non-sensitive data only)
interface PublicProfileResponse {
  slug: string;
  nombre: string;
  especialidad: string;
  formacion: { medicina?, especializacion? };
  hospitales: HospitalPublico[];
  estadisticas: EstadisticasPublicas;
  redes: RedesSociales;
}
```

**New Endpoints:**

1. **GET /api/v1/users/me** (Authenticated)
   - Returns current user with complete surgeon profile
   - Includes decrypted fields (biografia, telefono) for owner
   - Includes relationships (hospitales, especialidades_secundarias)
   - **Response:** Full UserResponse with nested cirujano object

2. **PATCH /api/v1/users/me** (Authenticated)
   - Update surgeon profile (all fields optional)
   - Auto-generates slug when activating public profile
   - Validates slug format (lowercase, numbers, hyphens only)
   - Replaces hospitales and especialidades_secundarias (cascade)
   - Invalidates Redis cache on profile update
   - Logs activation/deactivation in audit trail
   - **Body:** UpdateProfileRequest (all fields optional)
   - **Response:** Updated UserResponse

3. **GET /api/v1/public/surgeon/{slug}** (Public, No Auth)
   - Publicly accessible surgeon profile by slug
   - Returns ONLY non-sensitive data (no email, phone, patient data)
   - Aggregated statistics only (total procedures, last 3 months)
   - Shows current hospitals only
   - Rate limited: 100 req/min per IP (sliding window)
   - Cached: 5-minute TTL in Redis
   - Returns 404 if profile private or surgeon inactive
   - **Response:** PublicProfileResponse

**Slug Generation Algorithm:**
1. Normalize full name (remove accents, convert to ASCII)
2. Convert to lowercase
3. Remove titles (Dr., Dra., etc.)
4. Replace special chars and spaces with hyphens
5. Remove leading/trailing hyphens
6. Ensure uniqueness (add numeric suffix if conflict: "dr-juan-perez-2")
7. Validate format: `^[a-z0-9]+(-[a-z0-9]+)*$` (3-100 chars)

**Redis Integration:**
- **Cache Service:** JSON serialization with TTL support
- **Rate Limiter:** Sliding window algorithm with Redis INCR/EXPIRE
- **Fail-Open:** Falls back to database if Redis unavailable (no errors)
- **Cache Invalidation:** Automatic on profile updates via PATCH /users/me
- **Performance:** 60% faster response on cache hit (0.016s vs 0.044s)

**Security & Privacy:**
- Public profiles expose ONLY non-sensitive data
- ❌ Never exposed: email, phone, private biography, patient data, individual procedure details
- Statistics are aggregated (no individual procedure data)
- Only profiles with `perfil_publico=true` AND `is_active=true` are accessible
- Rate limiting prevents abuse of public endpoint
- Audit logging for profile activation/deactivation

**Migration:**
- `375b68bdd198_add_extended_surgeon_profile.py` - Extended profile fields
- `8f9a0b1c2d3e_add_public_profile_fields.py` - Public profile fields
- All migrations include functional downgrade paths
- No data loss on existing cirujanos records

**Testing:**
- 29 tests implemented and passing (16 slug + 5 endpoint + 8 cache/ratelimit)
- Full test coverage for slug generation, validation, uniqueness
- Integration tests for public endpoint with cache and rate limiting
- Profile update tests with audit logging verification

**Frontend Integration:**
- Use `GET /users/me` to load surgeon profile in settings page
- Use `PATCH /users/me` to update profile with form data
- Build public profile pages at `/perfil/{slug}` using `GET /public/surgeon/{slug}`
- Implement Open Graph meta tags for SEO and social sharing
- Display rate limit errors with retry timer
- Show cache status for debugging (optional)

**Use Cases:**
1. Surgeons complete their professional profile (academic formation, hospitals, experience)
2. Surgeons activate public profile with custom or auto-generated slug
3. Patients and colleagues access public surgeon profiles via shareable URL
4. SEO-friendly public pages for marketing and professional networking
5. ORCID and LinkedIn integration for academic collaboration

---

### v1.5.2 (2025-11-02) - Removed Unused surgeon_role Field

**🧹 Cleanup: Eliminated Unused Academic Level System:**

**Changes:**
- Removed `surgeon_role` field (attending_surgeon, chief_resident, senior_resident, junior_resident)
- Simplified to use only `main_role` field with 3 Spanish values
- Removed unnecessary English/Spanish mapping layer in code

**Reason:**
- The academic level concept (`surgeon_role`) was not being used by the application
- Having both `main_role` and `surgeon_role` created unnecessary confusion
- Simpler model with just `main_role` is sufficient for the application's needs

**Database Migration:**
- Migration `f6g7h8i9j0k1_revert_surgeon_role_to_main_role.py` reverts column from `surgeon_role` to `main_role`
- Updates ENUM from English values to Spanish values
- Maps existing data: attending_surgeon → cirujano_principal, chief_resident → ayudante_instructor, senior_resident/junior_resident → ayudante

**Model Changes:**
- `backend/app/models/procedure.py`: Changed `surgeon_role` back to `main_role` with Spanish ENUM
- `backend/app/schemas/procedure.py`: Removed alias, uses `main_role` directly
- `backend/app/api/v1/endpoints/procedures.py`: Removed role mapping logic

**API Changes:**
- No breaking changes - API always used `main_role` in requests/responses
- Filter parameter remains `main_role` with Spanish values
- Field in all responses is `main_role` (was already mapped correctly)

---

### v1.5.1 (2025-11-02) - Team Member Roles Update

**🏥 Simplified Team Member Role System:**

**Changes:**
- Updated `team_member_role_enum` from 8 roles to 6 simplified roles
- **Removed roles:** `intern`, `scrub_nurse`, `circulating_nurse`
- **Added role:** `surgeon` (for additional surgeons in the procedure)
- **Kept roles:** `first_assistant`, `second_assistant`, `resident`, `anesthesiologist`, `other`

**New Team Member Roles:**
```typescript
type TeamMemberRole =
  | "surgeon"           // Cirujano principal adicional
  | "first_assistant"   // Primer ayudante
  | "second_assistant"  // Segundo ayudante
  | "resident"          // Residente/interno
  | "anesthesiologist"  // Anestesiólogo
  | "other"             // Otro rol
  | null;               // Sin rol especificado
```

**Model Changes:**
- `backend/app/models/procedure_team.py`: Updated ENUM definition
- `backend/app/schemas/procedure_team.py`: Updated Literal types for request/response schemas
- Changed from `rut` field to `email` field for team members
- Response now includes `has_email` boolean instead of exposing email value

**Migration:**
- Database migration `e5f6g7h8i9j0_update_team_member_roles.py` updates PostgreSQL ENUM
- Existing team members with removed roles (`intern`, `scrub_nurse`, `circulating_nurse`) are automatically mapped to `other`
- Migration is reversible (downgrade available)

**API Changes:**
- No breaking changes to endpoints - team members still sent as part of `POST /procedures`
- Request schema accepts new `email` field (optional, encrypted)
- Response schema returns `has_email` boolean
- Team members remain immutable after creation

**Documentation:**
- Fully documented team member model in Data Models section
- Added examples in `POST /procedures` endpoint
- Clarified immutability and encryption behavior

---

### v1.5.0 (2025-11-01) - Structured Complications with Clavien-Dindo Classification

**🏥 Sistema de Complicaciones Quirúrgicas Estructuradas:**

**Problema resuelto:**
- Sistema anterior usaba campos de texto libre para complicaciones (deprecados)
- Nueva implementación con clasificación internacional Clavien-Dindo (I-V)
- Tracking estructurado de complicaciones intraoperatorias, postoperatorias inmediatas y a 30 días
- Seguimiento de resolución y duración de complicaciones

**Nuevo modelo de datos: `Complication`**

Campos del modelo:
```python
{
  "id": "UUID",
  "procedure_id": "UUID",
  "complication_type": "str (encrypted, max 200 chars)",
  "clavien_dindo_grade": "I | II | IIIa | IIIb | IVa | IVb | V",
  "details": "str (encrypted, max 2000 chars)",
  "treatment_required": "str (encrypted, max 1000 chars)",
  "duration_days": "int | null (0-365)",
  "is_resolved": "bool",
  "comments": "str | null (encrypted, max 1000 chars)",
  "timing_category": "intraoperative | immediate_postop | 30day_followup",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  "deleted_at": "timestamp | null (soft delete)"
}
```

**Clasificación Clavien-Dindo:**
- **Grado I**: Desviación del curso postoperatorio normal sin necesidad de tratamiento farmacológico
- **Grado II**: Requiere tratamiento farmacológico con medicamentos distintos a los permitidos para Grado I
- **Grado IIIa**: Requiere intervención quirúrgica/endoscópica/radiológica sin anestesia general
- **Grado IIIb**: Requiere intervención quirúrgica/endoscópica/radiológica con anestesia general
- **Grado IVa**: Disfunción orgánica única (incluyendo diálisis) requiriendo manejo en UCI
- **Grado IVb**: Disfunción multiorgánica requiriendo manejo en UCI
- **Grado V**: Muerte del paciente

**5 Nuevos Endpoints de Complicaciones:**

1. **POST /api/v1/procedures/{procedure_id}/complications** - Crear complicación
2. **GET /api/v1/procedures/{procedure_id}/complications** - Listar complicaciones (con filtros)
3. **GET /api/v1/procedures/{procedure_id}/complications/{complication_id}** - Obtener complicación específica
4. **PATCH /api/v1/procedures/{procedure_id}/complications/{complication_id}** - Actualizar complicación
5. **DELETE /api/v1/procedures/{procedure_id}/complications/{complication_id}** - Eliminar complicación (soft delete)

**Filtros disponibles en GET list:**
- `timing_category`: intraoperative | immediate_postop | 30day_followup
- `is_resolved`: true | false
- `clavien_dindo_grade`: I | II | IIIa | IIIb | IVa | IVb | V
- `skip` y `limit` para paginación

**Cambios en modelo `Procedure`:**

**Campos eliminados (deprecados):**
- ❌ `has_complications` (bool)
- ❌ `complications_description` (text)
- ❌ `has_30day_complications` (bool)
- ❌ `complications_30day_description` (text)

**Nuevos campos en `ProcedureResponse`:**
- ✅ `complications`: list[ComplicationResponse]
- ✅ `complications_summary`: dict con estadísticas automáticas
  - `total_count`: Total de complicaciones activas
  - `resolved_count`: Complicaciones resueltas
  - `active_count`: Complicaciones sin resolver
  - `highest_grade`: Grado Clavien-Dindo más severo
  - `by_grade`: Distribución por grado {I: 2, II: 1, IIIa: 0, ...}
  - `by_timing`: Distribución temporal {intraoperative: 1, immediate_postop: 2, 30day_followup: 0}

**Actualización de `ProcedureUpdatePostOperativeRequest`:**
- Simplificado: solo contiene campos de postoperatorio inmediato (general_comments, recovery_status, followup_recommendations)
- Las complicaciones ahora se gestionan mediante endpoints dedicados

**Validaciones:**
- `duration_days` es obligatorio si `is_resolved=true`
- Todos los textos médicos están encriptados en base de datos
- Clasificación Clavien-Dindo y timing_category NO están encriptados (permiten análisis estadístico)
- Soft delete preserva historial de complicaciones

**Migración de base de datos:**
- Creación de tabla `complications` con relación a `procedures` (CASCADE delete)
- Eliminación de columnas deprecadas de tabla `procedures`
- 2 nuevos ENUMs: `clavien_dindo_grade_enum`, `complication_timing_enum`
- 4 índices para queries optimizados: procedure_id, clavien_dindo_grade, is_resolved, timing_category

**Audit logging:**
- Todas las operaciones CRUD de complicaciones se registran en audit log
- Complicaciones registradas como "complication_created", "complication_updated", "complication_deleted"

**Breaking Changes:**
- ⚠️ `ProcedureResponse` ya no incluye campos deprecados de complicaciones
- ⚠️ `ProcedureCreateRequest` y `ProcedureUpdatePostOperativeRequest` ya no aceptan campos deprecados
- ⚠️ Endpoints que retornaban complicaciones en texto libre ahora retornan lista estructurada

**Migración para frontends:**
```typescript
// ANTES (deprecado):
const procedure = {
  has_complications: true,
  complications_description: "Sangrado leve, náuseas",
  has_30day_complications: false
};

// AHORA (v1.5.0):
const procedure = {
  complications: [
    {
      complication_type: "Sangrado leve",
      clavien_dindo_grade: "I",
      details: "Sangrado autolimitado en sitio quirúrgico",
      treatment_required: "Compresión local",
      duration_days: 2,
      is_resolved: true,
      timing_category: "immediate_postop"
    }
  ],
  complications_summary: {
    total_count: 1,
    resolved_count: 1,
    active_count: 0,
    highest_grade: "I",
    by_grade: {I: 1, II: 0, ...},
    by_timing: {intraoperative: 0, immediate_postop: 1, 30day_followup: 0}
  }
};
```

---

### v1.4.4 (2025-10-31) - PUT Endpoint for Full Patient Update

**🔄 Nuevo Endpoint PUT para Actualización Completa de Pacientes:**

**Endpoint agregado:**
```http
PUT /api/v1/patients/{patient_id}
```

**Propósito:**
- Actualizar información completa del paciente (personal y clínica)
- **Caso de uso principal:** Agregar RUT a pacientes de emergencia (pacientes sin RUT → pacientes identificados)
- Actualizar nombre, fecha de nacimiento, género, datos clínicos

**Reglas de RUT (inmutabilidad):**
- ✅ **Permitido:** Agregar RUT a paciente que NO tiene RUT (emergency → identified)
- ❌ **Prohibido:** Modificar RUT existente (retorna HTTP 400)
- ❌ **Prohibido:** RUT duplicado (retorna HTTP 409)

**Request Schema (`PatientUpdateRequest`):**
```json
{
  "full_name": "Juan Pérez González",
  "rut": "19876543-0",
  "date_of_birth": "1985-03-15",
  "gender": "male",
  "height_cm": 175,
  "weight_kg": 70.5,
  "age": 40,
  "age_unit": "years",
  "age_range": "adulto"
}
```

**Validaciones:**
- Todos los campos son opcionales
- Al menos un campo debe ser actualizado (validación `model_validator`)
- RUT: check digit validation (Modulo 11)
- Fecha de nacimiento: no puede ser futura
- Género: `male`, `female`, `other`, `unknown`
- Altura: 30-250 cm
- Peso: 0.5-500 kg
- Age unit: `years`, `months`, `days`
- Age range: `neonato`, `lactante`, `preescolar`, `escolar`, `adolescente`, `adulto`, `adulto_mayor`

**Respuestas HTTP:**
- `200 OK`: Paciente actualizado exitosamente
- `400 Bad Request`:
  - Intento de modificar RUT existente: `"Cannot modify existing RUT. Patient already has RUT registered. Contact support for RUT corrections."`
  - Datos de validación inválidos
- `404 Not Found`: Paciente no existe o no pertenece al cirujano
- `409 Conflict`: RUT duplicado: `"Ya existe un paciente con el RUT {rut} en su registro"`
- `422 Unprocessable Entity`: Errores de validación Pydantic (ej. check digit inválido)

**Audit Logging:**
- Cambios registrados en audit log con campos modificados
- RUT no se registra en log (privacy): se registra como `"rut": "added"`

**Diferencia con PATCH /quick-update:**
- `PUT /patients/{id}`: Actualización completa, permite agregar RUT, valida todos los campos
- `PATCH /patients/{id}/quick-update`: Solo datos clínicos (peso, altura, edad), NO permite RUT

**Casos de uso testados:**
1. ✅ Agregar RUT a paciente de emergencia → 200 OK
2. ✅ Intentar modificar RUT existente → 400 Bad Request
3. ✅ RUT duplicado → 409 Conflict
4. ✅ RUT con check digit inválido → 422 Unprocessable Entity
5. ✅ Actualizar nombre y datos clínicos → 200 OK, BMI calculado

---

### v1.4.3 (2025-10-30) - Prevent Duplicate RUT per Surgeon

**🔒 Unicidad de RUT Garantizada:**

**Problema resuelto:**
- Sistema ahora previene la creación de pacientes duplicados con el mismo RUT para un cirujano
- Garantía de unicidad a nivel de base de datos mediante partial unique index

**Implementación técnica:**
- Nueva columna `rut_hash` (SHA-256 del RUT normalizado) para validación rápida
- Partial unique index: `uix_surgeon_rut_hash ON (surgeon_id, rut_hash) WHERE rut_hash IS NOT NULL`
- Permite múltiples pacientes sin RUT (emergency patients) para el mismo cirujano
- Índice optimizado para búsquedas O(1) sin desencriptar

**Nuevo código de error:**
```json
{
  "status_code": 409,
  "detail": "Ya existe un paciente con el RUT 12345678-5 en su registro"
}
```

**Comportamiento:**
- Al intentar crear paciente con RUT ya registrado → `HTTP 409 Conflict`
- Pacientes sin RUT (emergency) → múltiples permitidos (no tienen hash)
- Hash no se expone en API (campo interno de validación)
- Auto-generación de hash en modelo `__init__` method

**Migración:**
- Migration `5b04a75bdc3d`: Agrega columna `rut_hash` + partial unique index
- Retrocompatible: pacientes existentes tendrán `rut_hash=NULL` hasta que sean recreados
- No requiere downtime

**Seguridad:**
- RUT encriptado original permanece protegido
- Hash solo se usa para validación de unicidad
- Previene race conditions mediante constraint a nivel DB

---

### v1.4.2 (2025-10-30) - Clinical Data Snapshot in Procedures

**🆕 Snapshot Inmutable de Datos Clínicos en Procedimientos:**

**Problema resuelto:**
- Los procedimientos ahora almacenan un **snapshot** de los datos clínicos del paciente al momento de la cirugía
- Previene que actualizaciones futuras del paciente afecten registros históricos de procedimientos
- Garantiza integridad de datos médicos históricos

**Nuevos campos en `Procedure`:**
- `patient_height_cm` (int, optional): Altura del paciente al momento de la cirugía (cm)
- `patient_weight_kg` (float, optional): Peso del paciente al momento de la cirugía (kg)
- `patient_age` (int, optional): Edad del paciente al momento de la cirugía
- `patient_age_unit` (string, optional): Unidad de edad (`years`, `months`, `days`)
- `patient_age_range` (string, optional): Rango etario al momento de la cirugía
- `patient_bmi` (float, computed): BMI calculado con datos del snapshot

**Comportamiento:**
- Al crear un procedimiento, se copian automáticamente los datos clínicos actuales del paciente
- Los datos del snapshot son **inmutables** - no cambian si el paciente se actualiza después
- Si el paciente no tiene datos clínicos al momento de la cirugía, se almacenan como `null`
- Permite análisis preciso del estado del paciente en cada intervención quirúrgica

**Ejemplo:**
```json
{
  "id": "uuid",
  "patient_id": "uuid",

  // Snapshot de datos clínicos (momento de la cirugía)
  "patient_height_cm": 165,
  "patient_weight_kg": 70.5,
  "patient_age": 35,
  "patient_age_unit": "years",
  "patient_age_range": "adulto",
  "patient_bmi": 25.9,

  // ... resto de campos del procedimiento
}
```

**Casos de uso:**
- Paciente operado en 2024 con peso 70kg → 1 año después pesa 85kg → procedimiento de 2024 mantiene peso=70kg
- Análisis histórico preciso de estado de salud en cada cirugía
- Estadísticas correctas de BMI por procedimiento

**Database Migration:**
- Migration `3a982f02db84`: Agrega 5 campos de snapshot a tabla `procedures`
- Retrocompatible: procedimientos existentes tendrán valores `null` en estos campos

**Endpoints afectados:**
- `POST /api/v1/procedures` - Ahora guarda snapshot automáticamente
- `GET /api/v1/procedures/{id}` - Retorna datos del snapshot además de datos del procedimiento

---

### v1.4.1 (2025-10-29) - Emergency Patient Support & Age Range Classification

**🆕 Emergency Patient Support:**
- `rut` field is now **optional** - can be added later for emergency patients without identification
- `date_of_birth` field is now **optional** - can be added later when patient information becomes available
- Support for registering unconscious/unidentified patients (e.g., "NN Masculino")

**🆕 Age Range Auto-Classification:**
- Automatic calculation of `age_range` based on patient age
- 7 categories following Chilean pediatric/medical standards:
  - `neonato`: 0-28 days
  - `lactante`: 29 days - 2 years
  - `preescolar`: 2-6 years
  - `escolar`: 6-12 years
  - `adolescente`: 12-18 years
  - `adulto`: 18-65 years
  - `adulto_mayor`: 65+ years
- Auto-calculation sources (in priority order):
  1. From `age` + `age_unit` if provided
  2. From `date_of_birth` if provided
  3. Manual override if `age_range` explicitly provided

**🆕 Flexible Age Specification:**
- `age` field can be specified manually when `date_of_birth` is unknown
- `age_unit` supports: `years`, `months`, `days` (for neonates and infants)
- Useful for emergency cases and pediatric patients

**Enhanced Patient Model:**
- `height_cm` (optional): Height in centimeters (30-250)
- `weight_kg` (optional): Weight in kilograms (0.5-500)
- `bmi` (computed): Auto-calculated from height and weight
- All clinical fields can be added/updated later via quick-update endpoint

**Database Migration:**
- Migration `5163cacfa7c9`: `patients.date_of_birth` column changed to nullable
- Backwards compatible: existing patients with date_of_birth remain valid

**Updated Endpoints:**
- `POST /api/v1/patients` - Now accepts optional `rut`, `date_of_birth`, and full clinical data
- `PATCH /api/v1/patients/{id}/quick-update` - Can update age-related fields

**Use Cases:**
- Emergency surgery on unconscious patient → Register as "NN" without RUT/DOB
- Neonatal surgery → Use age in days (e.g., 5 days old)
- Patient returns after years → Update age, height, weight via quick-update
- Later identification → Add RUT and date_of_birth when available

---

### v1.4.0 (2025-01-28) - Phase 6: Procedure Sharing & Collaboration

**🆕 Major Feature - Procedure Sharing System:**
- Complete collaboration system for sharing procedures between surgeons
- Email-based invitation workflow with secure tokens
- 7-day invitation expiration for security
- Read-only access for shared procedures
- Owner can revoke access at any time

**New Endpoints - Procedure Sharing (Owner/Inviter):**
- ⭐ `POST /api/v1/procedures/{id}/shares` - Invite colleague to view procedure
- ⭐ `GET /api/v1/procedures/{id}/shares` - List all shares for a procedure
- ⭐ `DELETE /api/v1/procedures/{id}/shares/{share_id}` - Revoke access

**New Endpoints - Procedure Sharing (Invitee):**
- ⭐ `POST /api/v1/procedure-shares/accept/{token}` - Accept invitation
- ⭐ `GET /api/v1/procedures/shared-with-me` - List procedures shared with me
- ⭐ `GET /api/v1/procedures/shared/{id}` - View shared procedure (read-only)
- ⭐ `DELETE /api/v1/procedure-shares/self/{id}` - Remove from my list

**New Data Models:**
- `ProcedureShare` - Share invitation and access control
  - States: pending, accepted, revoked, expired
  - Permission levels: read_only (future: can_comment, can_edit)
  - Secure UUID v4 invitation tokens
  - Auto-expiration after 7 days
  - Links to team members via `team_member_id`

- `ProcedureTeam` (Refactored) - Team members who participated
  - Simplified model: full_name (encrypted), email (encrypted, optional), role (optional)
  - Removed RUT field (not needed for team)
  - Flexible: can add email later when sharing
  - Links to shares via foreign key

**Enhanced Models:**
- `Procedure` - Uses `main_role` field
  - Values: cirujano_principal, ayudante_instructor, ayudante
  - Tracks surgeon's role in the procedure
  - Default: cirujano_principal

**Security Features:**
- Share status tracking (pending/accepted/revoked/expired)
- Email verification (invitee email must match invitation)
- Secure invitation tokens (UUID v4)
- Audit logging for all share operations
- Encrypted email storage in ProcedureShare and ProcedureTeam
- Auto-expiration of invitations (7 days)
- Immediate revocation capability

**Collaboration Workflows:**
- Email invitation with link containing token
- Single-use tokens (cannot accept twice)
- Read-only access to full procedure data
- Team member linking (optional)
- Self-removal from shared list
- Owner-controlled revocation

**Database Changes:**
- New table: `procedure_shares` with indexes on procedure_id, shared_with_email, invitation_token, status
- Modified table: `procedure_team` - removed `rut`, made `email` and `role` nullable
- Added ENUMs: `main_role_enum` and `team_member_role_enum`
- Foreign keys with proper cascade rules

**Validation:**
- Email format validation for invitations
- Invitation token format validation
- Share status validation (cannot accept revoked/expired)
- Email matching validation on acceptance
- Duplicate share prevention (same email per procedure)

### v1.3.0 (2025-01-28)

**New Endpoints - Reports:**
- ⭐ `GET /api/v1/reports/dashboard` - Dashboard statistics for surgeon
  - Total procedures (all time)
  - Procedures in last 30 days
  - Total unique patients
  - Complication rate (percentage)
  - Average procedure duration
  - Distribution by procedure category (urgencias/electiva/especialista_llamado)
  - Distribution by ASA classification
  - Recent 5 procedures with patient names
  - Performance optimized with aggregation queries

**New Features - Password Reset Flow:**
- ⭐ `POST /api/v1/auth/forgot-password` - Request password reset email
- ⭐ `POST /api/v1/auth/reset-password` - Reset password with token
- Rate limiting on forgot-password (3 attempts per hour per email)
- Email enumeration prevention (always returns success)
- Single-use tokens with replay attack prevention
- Tokens expire after 1 hour

**Enhanced Features - Patient Search:**
- Search now supports RUT in addition to full_name
- Search optimization: Fast SQL pagination when no search term
- Performance logging for slow searches (>2 seconds)

**Enhanced Features - Procedure Filters:**
- ⭐ New filter: `health_regime` (publico, privado, isapre)
- ⭐ New filter: `requires_icu` (boolean)
- ⭐ New filter: `main_role` (cirujano_principal, ayudante_instructor, ayudante)
- Date range validation (start_date must be <= end_date)
- Enum validation for all filter values

**Breaking Changes:**
- List procedures endpoint changed from `limit/offset` to `page/page_size` pagination
- Response format changed from array to `{ data: [], pagination: {} }`

**Pagination Improvements:**
- Added `has_next` and `has_prev` fields to all paginated responses
- Consistent pagination helper across all list endpoints
- Better frontend UX with navigation hints

**Security Enhancements:**
- JWT tokens now include `type` field for validation (access, refresh, password_reset)
- Token replay prevention using hash-based tracking
- SMTP email service for password reset
- bcrypt password hashing

**Database Changes:**
- In-memory token tracking for password resets (MVP approach)
- In-memory rate limiting for forgot-password (MVP approach)

### v1.2.1 (2025-10-27)

**New Features - 30-Day Followup & Completion Status:**
- Added 30-day followup tracking for late complications after hospital discharge
- New computed property `completion_status` indicates if procedure data is complete
- Three completion states: `complete`, `pending_postop`, `pending_30day`

**New Endpoint:**
- ⭐ `PATCH /api/v1/procedures/{id}/postoperative` - Update post-operative data (immediate + 30-day followup)

**New Fields - Procedure Model:**
- Added `has_30day_complications` (Boolean nullable): Tracks if patient had complications 30+ days post-op
- Added `complications_30day_description` (EncryptedString nullable): Description of 30-day complications
- Added `completion_status` (computed property): Dict with completion state and metadata

**Completion Status Logic:**
- Tracks 3 moments: (1) Surgery day, (2) Immediate post-op, (3) 30-day followup
- `NULL` vs `False` distinction: NULL = not registered yet, False = no complications
- Auto-calculates based on `days_since_surgery` and presence of post-op data

**Validation:**
- If `has_30day_complications=true`, `complications_30day_description` is required
- If `has_30day_complications=false`, description is automatically cleared

**Database Changes:**
- Added 2 fields to `procedures` table: `has_30day_complications`, `complications_30day_description`

### v1.2.0 (2025-01-27)

**New Features - Custom Procedure Catalog:**
- Added `CustomProcedure` model for surgeon-specific procedure names
- Surgeons can create, reuse, and manage personalized procedure names
- Auto-increment usage counter when procedures are used in surgical records
- Predefined procedure catalog with 30+ common procedures

**New Endpoints - Procedures:**
- ⭐ `POST /api/v1/procedures` - Create surgical procedure record
- ⭐ `GET /api/v1/procedures` - List procedures with filtering and pagination
- ⭐ `GET /api/v1/procedures/export` - **NEW v1.5.4** - Export procedures to XLSX with filters
- ⭐ `GET /api/v1/procedures/{id}` - Get procedure detail

**New Endpoints - Procedure Catalog:**
- ⭐ `GET /api/v1/procedures/catalog` - Get complete catalog (predefined + custom)
- ⭐ `GET /api/v1/procedures/catalog/search?q={query}` - Search procedures
- ⭐ `POST /api/v1/procedures/catalog/custom` - Create custom procedure
- ⭐ `GET /api/v1/procedures/catalog/custom/{id}` - Get custom procedure detail
- ⭐ `DELETE /api/v1/procedures/catalog/custom/{id}` - Delete custom procedure

**Auto-Creation Logic:**
- When creating a procedure, any `procedure_names` not in predefined catalog are automatically created as custom procedures
- Usage counter automatically increments for custom procedures

**Database Changes:**
- New table: `custom_procedures` with indexes on surgeon_id, name, and times_used
- Foreign key relationship: `custom_procedures.surgeon_id → users.id` (CASCADE delete)

### v1.1.0 (2025-01-24)

**BREAKING CHANGES:**
- Removed `procedure_type` field from Procedure model (replaced by `procedure_category` + `procedure_names`)
- Removed `anesthesia_type` field from Procedure model (not used in frontend)
- Removed `urgency_level` field from Procedure model (replaced by `procedure_category`)
- Changed `complications` field to `has_complications` (boolean) + `complications_description` (text)

**New Endpoints:**
- ⭐ `PATCH /api/v1/patients/{id}/quick-update` - Update mutable clinical data (height, weight, age) for existing patients

**New Features - Patient Model:**
- Added `height_cm` (integer, optional): Patient height in cm
- Added `weight_kg` (float, optional): Patient weight in kg
- Added `age` (integer, optional): Patient age number
- Added `age_unit` (enum, optional): Unit of age (years/months/days)
- Added `age_range` (enum, optional): Age range category
- Added `bmi` (computed, read-only): Body Mass Index calculation

**New Features - Procedure Model:**
- Added `procedure_category` (enum, required): Type of surgery origin (urgencias/electiva/especialista_llamado)
- Added `procedure_names` (array, required): List of procedures performed (supports multiple)
- Added `health_regime` (enum, required): Patient's health insurance type
- Added `requires_icu` (boolean): Whether procedure requires ICU
- Added `main_role` (enum): Surgeon's role in procedure
- Added `general_comments` (encrypted, optional): General procedure comments
- Added `recovery_status` (encrypted, optional): Patient recovery status
- Added `followup_recommendations` (encrypted, optional): Post-op followup recommendations
- Added `has_complications` (boolean): Flag for complications presence
- Added `complications_description` (encrypted, optional): Complications description

**Validations:**
- Height range: 30-250 cm
- Weight range: 0.5-500 kg
- Procedure names array must have at least 1 element
- Each procedure name must be at least 2 characters
- `complications_description` is required when `has_complications=true`
- Quick update: At least one field required, immutable fields rejected

### v1.0.1 (2025-01-24)
- **BREAKING CHANGE:** Removed `scheduled_date` field from Procedure model
- Clarified that QX Log is a retrospective logging system (NOT a scheduling system)
- Updated `surgery_date` validation: cannot be in the future, can be in the past
- Added 5-year limit for historical procedures
- Updated documentation to emphasize `created_at` tracks when record was registered

### v1.0.0 (2025-01-20)
- Initial API contract release
- Authentication endpoints (login, register, refresh)
- Patient CRUD endpoints
- Procedure creation endpoint
- JWT-based authentication
- Field-level encryption for sensitive data
- RUT validation
- Ownership enforcement

---

## Rate Limiting

**Status:** Not implemented in MVP

**Future:** Will implement rate limiting:
- 100 requests/minute per IP for unauthenticated endpoints
- 1000 requests/minute per user for authenticated endpoints

---

## Pagination Best Practices

### Default Values
- `page`: 1
- `page_size`: 20
- `max page_size`: 100

### Empty Results
```json
{
  "data": [],
  "pagination": {
    "total": 0,
    "page": 1,
    "page_size": 20,
    "total_pages": 1
  }
}
```

### Calculating Total Pages
```
total_pages = ceil(total / page_size) if total > 0 else 1
```

### Out of Range Pages
If `page > total_pages`, returns empty `data` array (not an error).

---

## Common Frontend Integration Patterns

### Axios Configuration

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add access token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (refresh token)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const { data } = await axios.post(
          'http://localhost:8000/api/v1/auth/refresh',
          { refresh_token: refreshToken }
        );

        localStorage.setItem('access_token', data.access_token);
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;

        return axios(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### Parsing Validation Errors (422)

```typescript
interface ValidationError {
  type: string;
  loc: string[];
  msg: string;
  input: any;
  ctx?: Record<string, any>;
}

function parseValidationErrors(error: any): Record<string, string> {
  if (error.response?.status === 422) {
    const errors: Record<string, string> = {};
    const details: ValidationError[] = error.response.data.detail;

    details.forEach((err) => {
      // Extract field name from loc (e.g., ["body", "full_name"] -> "full_name")
      const fieldName = err.loc[err.loc.length - 1];
      errors[fieldName] = err.msg;
    });

    return errors;
  }
  return {};
}

// Usage in React form:
try {
  await api.post('/patients', formData);
} catch (error) {
  const fieldErrors = parseValidationErrors(error);
  setErrors(fieldErrors); // { full_name: "String should have at least 2 characters" }
}
```

---

## Testing Endpoints

### Example: Create and Retrieve Patient

```bash
# 1. Register
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "full_name": "Dr. Test",
    "role": "surgeon"
  }'

# 2. Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'
# Save access_token from response

# 3. Create Patient
curl -X POST http://localhost:8000/api/v1/patients \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Juan Pérez",
    "rut": "12345678-5",
    "date_of_birth": "1990-01-15",
    "gender": "male"
  }'
# Save patient id from response

# 4. Get Patient Detail
curl -X GET http://localhost:8000/api/v1/patients/<patient_id> \
  -H "Authorization: Bearer <access_token>"

# 5. List Patients
curl -X GET "http://localhost:8000/api/v1/patients?page=1&page_size=10&search=Juan" \
  -H "Authorization: Bearer <access_token>"
```

---

## Future Enhancements

### Planned Changes

1. **httpOnly Cookie for Refresh Token** (Option C)
   - Move refresh token from JSON body to httpOnly cookie
   - Update `/auth/login` to set cookie
   - Update `/auth/refresh` to read from cookie
   - Add `/auth/logout` endpoint to clear cookie

2. **Additional Endpoints**
   - `PATCH /api/v1/patients/{id}` - Update patient (beyond quick-update)
   - `DELETE /api/v1/patients/{id}` - Soft delete patient

3. **Email Verification**
   - `POST /api/v1/auth/verify-email`
   - `POST /api/v1/auth/resend-verification`

4. **OAuth Integration**
   - `POST /api/v1/auth/google` - Sign in with Google

5. **Production-Ready Enhancements**
   - ✅ ~~Redis-based rate limiting~~ (implemented in v1.6.0 for public endpoints)
   - Redis-based token tracking (replace in-memory dict for auth)
   - Email notification when password is changed
   - Password history (prevent reusing last 5 passwords)
   - Extend Redis caching to other high-traffic endpoints

---

## Changelog

### v1.0.1 (2025-01-24)
- **BREAKING CHANGE:** Removed `scheduled_date` field from Procedure model
- Clarified that QX Log is a retrospective logging system (NOT a scheduling system)
- Updated `surgery_date` validation: cannot be in the future, can be in the past
- Added 5-year limit for historical procedures
- Updated documentation to emphasize `created_at` tracks when record was registered

### v1.0.0 (2025-01-24)
- Initial API contract
- Authentication endpoints (register, login, refresh)
- Patient CRUD (create, list, detail)
- Pagination support
- Ownership enforcement
- Field-level encryption (transparent)
- RUT validation for Chilean patients

---

## Support

For questions or issues with this API:
- Check `/docs` for interactive API documentation
- Review `/openapi.json` for full OpenAPI schema
- Contact: backend-team@qxlog.com

---

**Document Status:** Living Document - Updated as API evolves
