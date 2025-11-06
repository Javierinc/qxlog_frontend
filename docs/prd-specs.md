# QX Log Frontend MVP - Product Requirements Document (PRD)

**Version**: 1.0
**Last Updated**: 2025-10-28
**Status**: Draft → Pending Approval

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Project Context](#project-context)
3. [Target Users](#target-users)
4. [User Stories](#user-stories)
5. [MVP Features](#mvp-features)
6. [User Flows](#user-flows)
7. [Success Criteria](#success-criteria)
8. [Out of Scope](#out-of-scope)
9. [Technical Constraints](#technical-constraints)
10. [Validation Rules](#validation-rules)

---

## Executive Summary

**QX Log** es un sistema de bitácora quirúrgica **retrospectiva** que permite a cirujanos y residentes registrar, visualizar y analizar procedimientos quirúrgicos ya realizados.

**Problema**: Cirujanos llevan bitácoras en papel o spreadsheets desorganizados, dificultando análisis de desempeño y compartir casos con supervisores.

**Solución**: Aplicación web responsive que digitaliza el registro de procedimientos con búsqueda, filtros, estadísticas y capacidad de compartir casos.

**Diferenciador**: Enfoque retrospectivo (no es scheduling), optimizado para registro post-cirugía en 5 minutos o menos.

---

## Project Context

### Technical Architecture

- **Backend**: FastAPI (Python) - Repository: `qxlogbackendmvp`
- **Frontend**: Next.js 14+ (TypeScript) - Repository: `qxlogfrontendmvp`
- **API Version**: v1.4.0 (completa y funcional)
- **Communication**: REST API (`http://localhost:8000/api/v1`)
- **UI/UX Design**: Visual specifications in [`docs/UI-SPECIFICATION.md`](UI-SPECIFICATION.md)

### Backend Implementation Status

**✅ Completamente implementado**:
- Phase 1-2: Auth, CRUD Patients, CRUD Procedures
- Phase 3: Dashboard con estadísticas, Password recovery
- Phase 6: Sistema de compartir procedimientos por email

**Frontend Status**: 0% (a construir desde cero)

### Repository Split

- Backend y Frontend son repositorios **separados**
- Backend corre en Docker (PostgreSQL + Redis + FastAPI)
- Frontend consume API REST del backend

---

## Target Users

### Primary Users (Todos con permisos idénticos)

1. **Cirujanos Staff** (Attending Surgeons)
   - Registran procedimientos realizados
   - Revisan estadísticas de desempeño
   - Comparten casos con residentes/colegas

2. **Residentes de Cirugía** (en formación)
   - Registran procedimientos como cirujano principal o ayudante
   - Comparten casos con supervisores para revisión
   - Aprenden de casos compartidos por otros

3. **Estudiantes de Medicina**
   - Registran procedimientos donde participaron
   - Construyen portafolio de experiencia quirúrgica
   - Acceden a casos compartidos por sus docentes

### Role Permissions

**MVP: Permisos idénticos para todos los roles**
- ✅ Todos pueden crear/editar/eliminar pacientes
- ✅ Todos pueden crear/editar/eliminar procedimientos
- ✅ Todos pueden compartir procedimientos
- ✅ Todos pueden ver dashboard con sus estadísticas

**No hay roles de "solo lectura" o permisos diferenciados en MVP.**

---

## User Stories

### US-001: Registro de Procedimiento (Core)

**Como** cirujano/residente/estudiante,
**Quiero** registrar un procedimiento quirúrgico que realicé,
**Para** mantener una bitácora digital de mi actividad quirúrgica.

**Acceptance Criteria**:
- Puedo buscar paciente por RUT o nombre
- Si paciente no existe, puedo crearlo inline
- Formulario guía paso a paso (10 campos clave)
- Registro completo toma < 5 minutos
- Validación de datos críticos (RUT, fechas, ASA)

---

### US-002: Búsqueda de Pacientes

**Como** cirujano,
**Quiero** buscar pacientes por RUT o nombre,
**Para** ver su historial de procedimientos antes de registrar uno nuevo.

**Acceptance Criteria**:
- Búsqueda por RUT (prioritaria en Chile)
- Búsqueda por nombre (partial match)
- Resultados muestran: nombre, RUT, edad, # procedimientos
- Click en resultado navega a detalle del paciente

---

### US-003: Dashboard de Estadísticas

**Como** cirujano,
**Quiero** ver mis estadísticas quirúrgicas en un dashboard,
**Para** analizar mi desempeño y detectar tendencias.

**Acceptance Criteria**:
- Muestra total de procedimientos realizados
- Muestra procedimientos últimos 30 días
- Muestra duración promedio de cirugías
- Gráficos visuales de distribución (urgencias vs electivas)
- Filtro de período (30d, 90d, 1y, all)

---

### US-004: Compartir Procedimiento con Supervisor

**Como** residente,
**Quiero** compartir un procedimiento con mi supervisor por email,
**Para** que revise mi trabajo y me dé feedback.

**Acceptance Criteria**:
- Puedo compartir procedimiento ingresando email del supervisor
- Sistema envía invitación por email con link
- Si supervisor no tiene cuenta, puede registrarse con ese email
- Supervisor accede con permisos de solo lectura (no puede editar)
- Puedo revocar acceso en cualquier momento

---

### US-005: Catálogo Personal de Procedimientos

**Como** cirujano,
**Quiero** crear un catálogo de procedimientos que realizo frecuentemente,
**Para** registrar nuevos casos más rápido con datos pre-cargados.

**Acceptance Criteria**:
- Puedo agregar procedimientos a mi catálogo personal
- Cada procedimiento tiene nombre y duración típica
- Al crear nuevo procedimiento, puedo seleccionar del catálogo
- Catálogo es personal (no compartido con otros cirujanos)

---

### US-006: Password Recovery

**Como** usuario que olvidó su contraseña,
**Quiero** resetear mi password por email,
**Para** recuperar acceso a mi cuenta.

**Acceptance Criteria**:
- Link "¿Olvidaste tu contraseña?" en login
- Ingreso mi email y recibo link de reset
- Link tiene expiración de 24 horas
- Puedo establecer nueva contraseña

---

## MVP Features

### Phase 0: Setup & Foundation
- ✅ Proyecto Next.js 14+ con TypeScript
- ✅ Tailwind CSS + shadcn/ui
- ✅ TanStack Query para data fetching
- ✅ React Hook Form + Zod para formularios
- ✅ Docker setup completo

### Phase 1: Authentication
- ✅ Login page (email + password)
- ✅ Register page (email, password, full_name, role)
- ✅ Forgot password flow
- ✅ Reset password flow
- ✅ Protected routes (middleware)
- ✅ Auth context con useAuth hook

### Phase 2: Core Features - Patients
- ✅ Patient list con búsqueda (RUT prioritario, nombre secundario)
- ✅ Patient create form (RUT validation con módulo 11)
- ✅ Patient detail view con historial de procedimientos
- ✅ Patient edit form
- ✅ Paginación (20 items por página)

### Phase 2: Core Features - Procedures
- ✅ Procedure list con filtros avanzados
- ✅ Procedure create form (multi-step, 10 campos)
- ✅ Procedure detail view completo
- ✅ Procedure edit form
- ✅ Búsqueda/selección de paciente en form
- ✅ Validaciones críticas (fechas, complicaciones, ASA)

### Phase 3: Dashboard & Analytics
- ✅ Dashboard con 3 métricas clave:
  - Total procedimientos realizados
  - Procedimientos últimos 30 días
  - Duración promedio de cirugías
- ✅ Gráfico de distribución por urgencia
- ✅ Gráfico de distribución ASA
- ✅ Lista de procedimientos recientes (últimos 10)
- ✅ Filtro de período (30d, 90d, 1y, all)

### Phase 4: Procedure Catalog
- ✅ Catalog list (procedimientos personales)
- ✅ Catalog create (agregar procedimiento frecuente)
- ✅ Catalog edit
- ✅ Integración con procedure form (seleccionar del catálogo)

### Phase 6: Collaboration - Sharing
- ✅ Share procedure modal (ingresa email)
- ✅ Lista de shares de un procedimiento (pending/accepted/revoked)
- ✅ Revocar share (botón delete)
- ✅ Vista "Shared with me" (procedimientos compartidos conmigo)
- ✅ Accept invitation flow (desde email → registro/login → acceso)

### Phase 7: Responsive & Polish
- ✅ Responsive design completo (mobile, tablet, desktop)
- ✅ Loading states en todos los forms/lists
- ✅ Error handling con toast notifications
- ✅ Empty states (no data)
- ✅ Accesibilidad básica (keyboard nav, ARIA labels)

---

## User Flows

### Flow 1: First-Time User Registration

```
1. Usuario accede a app → Redirect a /login
2. Click "Crear cuenta" → Navigate to /register
3. Form: email, password, full_name, role (dropdown)
4. Submit → Backend crea usuario
5. Auto-login → Redirect a /dashboard
6. Dashboard vacío (empty state: "No tienes procedimientos aún")
7. CTA: "Registrar mi primer procedimiento"
```

---

### Flow 2: Registrar Procedimiento (Paciente Existente)

```
1. Dashboard → Click "Nuevo Procedimiento"
2. Navigate to /procedures/new
3. Form Step 1: Buscar paciente
   - Ingresa RUT → Auto-busca
   - Encuentra paciente → Muestra datos (readonly)
4. Form Steps 2-10: Datos del procedimiento
   - Fecha de cirugía (date picker, no futuro)
   - Diagnóstico (textarea)
   - Nombres de procedimientos (multi-select o tags)
   - ASA classification (select I-VI)
   - Categoría (urgencia/electiva/especialista)
   - Rol del cirujano (attending/chief resident/etc)
   - Duración (number input, minutos)
   - Requiere UCI (checkbox)
   - Complicaciones (checkbox)
   - Si complicaciones=true → Descripción (textarea obligatoria)
5. Submit → Backend crea procedimiento
6. Success toast → Redirect a /procedures/{id}
7. Ver detalle del procedimiento creado
```

---

### Flow 3: Registrar Procedimiento (Paciente Nuevo)

```
1. Dashboard → Click "Nuevo Procedimiento"
2. Navigate to /procedures/new
3. Form Step 1: Buscar paciente
   - Ingresa RUT → No encuentra
   - Mensaje: "Paciente no existe. Crear nuevo"
   - Muestra campos paciente inline:
     * RUT (pre-filled)
     * Nombre completo
     * Fecha de nacimiento (date picker)
     * Género (select)
     * Altura/peso (optional)
4. Submit paciente → Backend crea paciente
5. Auto-continuar a Steps 2-10 (procedimiento)
6. Submit procedimiento → Backend crea procedimiento
7. Success toast → Redirect a /procedures/{id}
```

---

### Flow 4: Compartir Procedimiento con Supervisor

```
1. /procedures/{id} → Click "Compartir"
2. Modal abre con form
3. Ingresa email del supervisor
4. (Opcional) Selecciona miembro del equipo de dropdown
5. Submit → Backend:
   - Crea share con status=pending
   - Envía email con invitation_token
6. Success toast: "Invitación enviada"
7. Modal muestra lista de shares existentes:
   - Email
   - Status badge (pending/accepted/revoked)
   - Fecha de invitación
   - Botón "Revocar" (si no revocado)
```

---

### Flow 5: Supervisor Acepta Invitación

**Caso A: Supervisor SIN cuenta**
```
1. Email recibido → Click link con token
2. Navigate to /accept-invitation?token=xyz
3. Sistema detecta: usuario no logueado
4. Redirect a /register con email pre-filled
5. Completa registro → Auto-login
6. Sistema valida token → Marca share como accepted
7. Redirect a /procedures/{id} (vista readonly)
```

**Caso B: Supervisor CON cuenta**
```
1. Email recibido → Click link con token
2. Navigate to /accept-invitation?token=xyz
3. Sistema detecta: usuario no logueado
4. Redirect a /login
5. Login exitoso → Sistema valida token
6. Marca share como accepted
7. Redirect a /procedures/{id} (vista readonly)
```

---

### Flow 6: Ver Dashboard de Estadísticas

```
1. Login exitoso → Redirect a /dashboard
2. Dashboard carga (loading state)
3. Backend fetch: GET /reports/dashboard?period=30d
4. Renderiza:
   - 3 cards con métricas principales
   - 2 gráficos (distribución urgencia, distribución ASA)
   - Tabla de procedimientos recientes (últimos 10)
5. Usuario cambia filtro a "90 días"
6. Re-fetch con period=90d
7. Dashboard actualiza con nuevos datos
```

---

### Flow 7: Búsqueda de Pacientes

```
1. /patients → Lista de pacientes (paginada, 20 items)
2. SearchBar en top
3. Usuario ingresa RUT: "12345678-9"
4. Debounced search (300ms)
5. Backend fetch: GET /patients?search=12345678-9
6. Lista actualiza con resultados
7. Usuario click en paciente → Navigate to /patients/{id}
8. Vista detalle:
   - Datos del paciente
   - Historial de procedimientos (tabla)
   - Botón "Editar Paciente"
   - Botón "Nuevo Procedimiento para este paciente"
```

---

## Success Criteria

### Adoption Metrics

1. **Active Users**
   - ✅ 10+ cirujanos usando sistema regularmente (login semanal)
   - **Measurement**: Backend query `SELECT COUNT(DISTINCT user_id) FROM users WHERE last_login > NOW() - INTERVAL '7 days'`

2. **Usage Frequency**
   - ✅ Promedio de 20+ procedimientos registrados por semana
   - **Measurement**: Dashboard stat `procedures_last_30_days / 4`

3. **Adoption Rate**
   - ✅ > 70% de grupo piloto (20 cirujanos) registra al menos 1 procedimiento
   - **Measurement**: Manual tracking en grupo piloto

### Quality Metrics

4. **Registration Speed**
   - ✅ Tiempo promedio de registro de procedimiento < 5 minutos
   - **Measurement**: Frontend analytics (form open → submit time)

5. **Data Completeness**
   - ✅ < 10% de procedimientos con datos incompletos
   - **Measurement**: Backend query para procedimientos con `complications=true` pero `description=null`

6. **Sharing Adoption**
   - ✅ > 30% de residentes comparten al menos 1 caso con supervisor
   - **Measurement**: Count de shares creados por usuarios con role=student/resident

### Technical Metrics

7. **Performance**
   - ✅ Lighthouse score > 80 (Performance, Accessibility, Best Practices)
   - ✅ Time to Interactive (TTI) < 3 segundos
   - ✅ Formulario de procedimiento sin errores de validación

8. **Stability**
   - ✅ 0 errores TypeScript en build
   - ✅ 0 warnings ESLint críticos
   - ✅ Responsive funciona en Chrome, Firefox, Safari

---

## Out of Scope

### ❌ Explícitamente NO en MVP

1. **Scheduling/Calendario**
   - ❌ Calendario de cirugías futuras
   - ❌ Recordatorios de cirugías programadas
   - ❌ Sistema de turnos/guardias

2. **Notificaciones**
   - ❌ Notificaciones push en tiempo real
   - ❌ Emails automáticos (excepto invitaciones de sharing)
   - ❌ Alertas de complicaciones

3. **Reportes Avanzados**
   - ❌ Generación de PDF en frontend (backend ya lo hace)
   - ❌ Exportación masiva de datos (CSV, Excel)
   - ❌ Reportes institucionales agregados

4. **Multi-Tenancy**
   - ❌ Múltiples hospitales/instituciones
   - ❌ Datos compartidos entre instituciones
   - ❌ Roles institucionales (jefe de servicio, admin hospital)

5. **Integraciones Externas**
   - ❌ Integración con HIS/EHR (sistemas hospitalarios)
   - ❌ Importación de datos desde otros sistemas
   - ❌ APIs de terceros (MINSAL, seguros)

6. **Permisos Complejos**
   - ❌ Roles diferenciados (todos tienen permisos idénticos en MVP)
   - ❌ Permisos granulares por feature
   - ❌ Workflow de aprobaciones

7. **Modo Offline**
   - ❌ Aplicación funciona sin internet
   - ❌ Sincronización offline → online
   - ❌ PWA con service workers

8. **Mensajería**
   - ❌ Chat entre usuarios
   - ❌ Sistema de comentarios en procedimientos
   - ❌ Mensajería dentro de la app

9. **Colaboración en Tiempo Real**
   - ❌ Edición colaborativa de procedimientos
   - ❌ Versionamiento de cambios
   - ❌ Historial de modificaciones

10. **Internacionalización**
    - ❌ Múltiples idiomas (solo español)
    - ❌ Formatos de fecha/hora configurables (solo Chile)
    - ❌ Validación de documentos de otros países

11. **UI/UX Avanzado**
    - ❌ Modo oscuro (dark mode)
    - ❌ Temas personalizables
    - ❌ Shortcuts de teclado avanzados
    - ❌ Drag & drop interfaces

12. **Analytics Avanzado**
    - ❌ Comparación con promedios nacionales
    - ❌ Benchmarking con otros cirujanos
    - ❌ Machine learning para predicciones

---

## Technical Constraints

### Backend Constraints (Existentes)

1. **API REST (No GraphQL)**
   - Frontend consume REST endpoints de backend
   - No hay subscriptions en tiempo real
   - Polling manual si se necesita "live updates"

2. **Autenticación JWT**
   - Access token (1 hora expiración)
   - Refresh token (7 días expiración)
   - Tokens almacenados en localStorage (MVP)
   - Migración a httpOnly cookies post-MVP

3. **Búsqueda Limitada**
   - Búsqueda de pacientes: solo RUT y nombre
   - No full-text search avanzado
   - No fuzzy matching

4. **File Upload**
   - Backend NO tiene endpoints de file upload en MVP
   - No se pueden adjuntar imágenes/documentos a procedimientos

5. **Paginación**
   - Backend usa paginación offset-based
   - Máximo 100 items por página
   - No cursor-based pagination

### Frontend Constraints (Tecnológicas)

6. **Next.js App Router**
   - Usar Server Components por defecto
   - Client Components solo cuando necesario (hooks, eventos)
   - No usar Pages Router (legacy)

7. **TanStack Query**
   - Server state management obligatorio
   - No usar useEffect para data fetching
   - Invalidación de cache después de mutations

8. **shadcn/ui**
   - Componentes UI base desde shadcn/ui
   - No usar otra UI library (Material-UI, Ant Design)
   - Customización solo con Tailwind

9. **TypeScript Strict Mode**
   - No usar `any` types
   - Todos los tipos deben ser explícitos
   - Interfaces para objetos, types para unions

10. **Responsive Design**
    - Mobile-first approach
    - Breakpoints: sm(640px), md(768px), lg(1024px), xl(1280px)
    - Debe funcionar en iOS Safari, Android Chrome, Desktop browsers

---

## Validation Rules

### Critical Validations (NO NEGOCIABLES)

#### Patient Validation

1. **RUT (Chile)**
   - ✅ Formato: `12345678-9` (7-8 dígitos + guión + dígito verificador)
   - ✅ Validación módulo 11 (algoritmo chileno)
   - ✅ Único en sistema (backend valida)
   - ⚠️ Frontend debe validar formato antes de enviar

2. **Full Name**
   - ✅ Mínimo 2 caracteres
   - ✅ Máximo 100 caracteres
   - ✅ No puede estar vacío

3. **Date of Birth**
   - ✅ Formato ISO: `YYYY-MM-DD`
   - ✅ No puede ser futura
   - ✅ Edad mínima: 0 años (recién nacidos)
   - ✅ Edad máxima: 120 años

4. **Gender**
   - ✅ Valores permitidos: `male`, `female`, `other`, `unknown`
   - ✅ Campo obligatorio

#### Procedure Validation

5. **Procedure Date (surgery_date)**
   - ✅ **NO puede ser futura** (validar en frontend, backend NO lo valida)
   - ✅ **NO puede ser > 5 años en el pasado** (validar en frontend)
   - ✅ Formato ISO: `YYYY-MM-DD`
   - ✅ Campo obligatorio

6. **Duration (operation_duration_minutes)**
   - ✅ Debe ser > 0 minutos
   - ✅ Máximo razonable: 1440 minutos (24 horas)
   - ✅ Campo obligatorio

7. **ASA Classification**
   - ✅ Valores permitidos: `I`, `II`, `III`, `IV`, `V`, `VI`
   - ✅ Campo obligatorio

8. **Complicaciones**
   - ✅ Si `has_complications = true` → `complications_description` es **obligatoria**
   - ✅ Backend valida esta regla
   - ✅ Frontend debe mostrar campo condicionalmente

9. **Patient ID**
   - ✅ Debe ser UUID válido
   - ✅ Paciente debe existir en sistema
   - ✅ Backend valida foreign key

10. **Procedure Category**
    - ✅ Valores permitidos: `urgencias`, `electiva`, `especialista_llamado`
    - ✅ Campo obligatorio

11. **Health Regime**
    - ✅ Valores permitidos: `publico`, `privado`, `isapre`
    - ✅ Campo obligatorio

12. **Surgeon Role**
    - ✅ Valores permitidos: `attending_surgeon`, `chief_resident`, `senior_resident`, `junior_resident`
    - ✅ Campo obligatorio

#### Sharing Validation

13. **Email**
    - ✅ Formato email válido (RFC 5322)
    - ✅ Campo obligatorio
    - ✅ Puede ser email de usuario existente o no existente

14. **Team Member ID** (opcional)
    - ✅ Si se proporciona, debe ser UUID válido
    - ✅ Debe corresponder a miembro del equipo del procedimiento

#### Auth Validation

15. **Email (registro/login)**
    - ✅ Formato email válido
    - ✅ Único en sistema (backend valida)
    - ✅ Máximo 255 caracteres

16. **Password**
    - ✅ Mínimo 8 caracteres
    - ✅ Debe contener al menos 1 letra y 1 número (recomendado, no obligatorio en backend)

17. **Full Name (registro)**
    - ✅ Mínimo 2 caracteres
    - ✅ Máximo 100 caracteres

---

## Appendix: Backend API Reference

Ver documentación completa en:
- **API Contract**: [`docs/api-contract.md`](api-contract.md)
- **API Docs (Swagger)**: http://localhost:8000/docs
- **Base URL**: `http://localhost:8000/api/v1`
- **UI/UX Specification**: [`docs/UI-SPECIFICATION.md`](UI-SPECIFICATION.md) - Visual design reference

### Key Endpoints Summary

**Authentication**:
- `POST /auth/login` - Login
- `POST /auth/register` - Registro
- `POST /auth/refresh` - Refresh token
- `POST /auth/forgot-password` - Solicitar reset
- `POST /auth/reset-password` - Reset password

**Patients**:
- `GET /patients` - Lista (con search)
- `POST /patients` - Crear
- `GET /patients/{id}` - Detalle
- `PUT /patients/{id}` - Actualizar

**Procedures**:
- `GET /procedures` - Lista (con filtros)
- `POST /procedures` - Crear
- `GET /procedures/{id}` - Detalle
- `PUT /procedures/{id}` - Actualizar

**Sharing**:
- `POST /procedures/{id}/shares` - Compartir
- `GET /procedures/{id}/shares` - Lista de shares
- `DELETE /procedures/{id}/shares/{share_id}` - Revocar
- `GET /procedures/shared-with-me` - Compartidos conmigo

**Dashboard**:
- `GET /reports/dashboard?period=30d` - Estadísticas

**Catalog**:
- `GET /catalog/procedures` - Catálogo personal
- `POST /catalog/procedures` - Agregar procedimiento

---

## Document Approval

**Created By**: AI Assistant
**Reviewed By**: [Pending - User]
**Approved By**: [Pending - User]
**Approval Date**: [Pending]

**Next Step**: Once approved, proceed to Step 2: Implementation Plan

---

**End of PRD Specs Document**
