# Frontend Implementation Prompt - Surgeon Profile System

## Contexto

El backend ha implementado el sistema completo de **perfiles extendidos de cirujanos** y **perfiles públicos** (tickets profile-0001 y profile-0002). Esta funcionalidad permite a los cirujanos:

1. Completar su perfil profesional (formación académica, hospitales, experiencia)
2. Activar un perfil público con URL única (slug)
3. Compartir su perfil público con pacientes y colegas

## Documentación de Referencia

**Lee primero el API Contract actualizado:**
- Archivo: `/docs/api-contract.md` (versión 1.6.0)
- Secciones clave:
  - **Data Models** (líneas 276-410):
    - `Cirujano` (Surgeon Extended Profile)
    - `CirujanoHospital` (Surgeon-Hospital Relationship)
    - `CirujanoEspecialidadSecundaria` (Secondary Specialty)
    - `PublicProfileResponse` (Public Surgeon Profile)

  - **Endpoints** (líneas 836-1127):
    - `GET /api/v1/users/me` - Obtener perfil completo del usuario actual
    - `PATCH /api/v1/users/me` - Actualizar perfil del cirujano
    - `GET /api/v1/public/surgeon/{slug}` - Obtener perfil público (sin autenticación)

  - **Changelog v1.6.0** (líneas 3544-3676):
    - Resumen completo de funcionalidades
    - Algoritmo de generación de slugs
    - Redis caching y rate limiting
    - Notas de seguridad y privacidad
    - Frontend Integration guide

## Tu Tarea

### 1. Planificación Inicial

**Antes de empezar a codear**, debes:

1. **Leer y comprender el API Contract v1.6.0** (secciones mencionadas arriba)
2. **Crear un plan de implementación** dividido en 2 tickets siguiendo la estructura de `/docs/ticket-template.md`
3. **Identificar las rutas/páginas del frontend** que se necesitan crear o modificar

### 2. Estructura de Tickets Sugerida

Debes crear **2 tickets** en la carpeta `/tickets/` siguiendo el template:

#### **Ticket 1: Frontend - Sección de Perfil de Usuario (profile-0003)**
- **Página de Perfil/Configuración** para que el cirujano vea y edite su perfil
- Formulario con todos los campos del modelo `Cirujano`
- Gestión de hospitales y especialidades secundarias
- Activación/desactivación de perfil público
- Vista previa del slug generado

#### **Ticket 2: Frontend - Landing Público de Cirujano (profile-0004)**
- **Página pública** accesible sin autenticación en `/perfil/{slug}`
- Muestra solo datos no sensibles del cirujano
- Estadísticas agregadas (total procedimientos, últimos 3 meses)
- Meta tags para SEO (Open Graph, Twitter Cards)
- Manejo de errores (404, rate limiting 429)

### 3. Información Técnica Clave

#### Endpoints Backend Disponibles

**1. GET /api/v1/users/me** (Autenticado)
- **Propósito:** Cargar perfil completo del cirujano en la página de configuración
- **Headers:** `Authorization: Bearer <token>`
- **Response:** Objeto `User` con nested `cirujano` (ver líneas 845-894 del api-contract.md)

**2. PATCH /api/v1/users/me** (Autenticado)
- **Propósito:** Guardar cambios del formulario de perfil
- **Headers:** `Authorization: Bearer <token>`
- **Body:** Todos los campos son opcionales (actualización parcial)
- **Importante:**
  - Arrays `hospitales` y `especialidades_secundarias` **reemplazan** toda la lista (no es additive)
  - Si `perfil_publico: true` sin `slug`, el backend auto-genera el slug
  - Invalida cache automáticamente
- **Response:** Objeto `User` actualizado (ver líneas 983-1004 del api-contract.md)

**3. GET /api/v1/public/surgeon/{slug}** (Público, sin autenticación)
- **Propósito:** Mostrar perfil público del cirujano
- **No requiere token**
- **Rate Limiting:** 100 req/min por IP
- **Cache:** 5 minutos en Redis
- **Response 200:** `PublicProfileResponse` (ver líneas 1039-1080 del api-contract.md)
- **Response 404:** Perfil no existe, es privado, o cirujano inactivo
- **Response 429:** Rate limit excedido (muestra `Retry-After` header)

#### Campos del Formulario de Perfil

Basado en el modelo `Cirujano` (líneas 296-331):

**Formación Académica:**
- `universidad_medicina` (string, max 200 chars)
- `pais_universidad_medicina` (string, max 100 chars)
- `ano_graduacion_medicina` (integer, 1900-2100)
- `universidad_especializacion` (string, max 200 chars)
- `pais_universidad_especializacion` (string, max 100 chars)
- `ano_especializacion` (integer, 1900-2100)

**Información Profesional:**
- `anos_experiencia` (integer, 0-70)
- `foto_perfil_url` (string, max 500 chars) - URL de foto de perfil
- `biografia` (string, ilimitado) - **Privada, solo para el cirujano**
- `telefono` (string, max 20 chars) - **Privado, encriptado**
- `ciudad` (string, max 100 chars)
- `pais` (string, max 100 chars)
- `linkedin_url` (string, max 300 chars)
- `orcid_id` (string, max 50 chars) - ORCID identifier

**Perfil Público:**
- `perfil_publico` (boolean) - Switch para activar/desactivar
- `slug` (string, 3-100 chars) - **Opcional**, auto-generado si no se provee
- `perfil_description` (string, max 500 chars) - **Pública**, descripción corta

**Hospitales (Array de objetos):**
```typescript
{
  nombre_hospital: string;  // Required, max 200 chars
  cargo?: string;           // Optional, max 100 chars (ej: "Jefe de Cirugía")
  desde?: string;           // Optional, ISO date "YYYY-MM-DD"
  hasta?: string;           // Optional, ISO date, null = currently working
  is_principal: boolean;    // Default: false
}
```

**Especialidades Secundarias (Array de objetos):**
```typescript
{
  especialidad_secundaria: string;  // Required, max 150 chars
  certificado: boolean;             // Default: false
}
```

#### Validaciones Frontend

- **Slug:** Solo minúsculas, números, y guiones. Regex: `^[a-z0-9]+(-[a-z0-9]+)*$`
- **URLs:** Validar formato de URL para `foto_perfil_url`, `linkedin_url`
- **Años:** Rango 1900-2100 para años de graduación
- **Experiencia:** 0-70 años
- **Longitud de campos:** Respetar los límites documentados

#### Manejo de Errores Específicos

- **400:** Slug inválido o validación fallida → Mostrar mensaje específico
- **404:** Perfil público no encontrado → Página 404 personalizada
- **429:** Rate limit excedido → Mostrar mensaje "Demasiadas solicitudes. Intenta de nuevo en X segundos" (leer header `Retry-After`)

#### Seguridad y Privacidad

**Datos que NUNCA aparecen en perfil público:**
- ❌ Email del cirujano
- ❌ Teléfono
- ❌ Biografía privada (`biografia`)
- ❌ Nombres de pacientes
- ❌ Diagnósticos o complicaciones

**Datos que SÍ aparecen en perfil público:**
- ✅ Nombre completo
- ✅ Especialidad
- ✅ Ciudad y país
- ✅ Formación académica (universidades, años)
- ✅ Hospitales actuales (solo si `hasta` es null o futuro)
- ✅ Estadísticas agregadas (total procedimientos, últimos 3 meses)
- ✅ Enlaces profesionales (LinkedIn, ORCID)
- ✅ Descripción pública (`perfil_description`)

### 4. Rutas del Frontend

Basado en tu arquitectura de Next.js, deberías crear:

#### **Rutas Autenticadas** (requieren login)
- `/dashboard/perfil` o `/dashboard/configuracion` - Página de edición de perfil
  - Formulario completo con tabs/secciones:
    - Información Personal
    - Formación Académica
    - Hospitales (CRUD dinámico)
    - Especialidades Secundarias (CRUD dinámico)
    - Perfil Público (activar/desactivar, slug, descripción)

#### **Rutas Públicas** (sin autenticación)
- `/perfil/[slug]` - Página pública del cirujano
  - Dynamic route que recibe el slug como parámetro
  - Llama a `GET /api/v1/public/surgeon/{slug}`
  - Maneja 404 si perfil no existe o es privado
  - Implementa meta tags para SEO

### 5. Componentes Sugeridos

Para mantener código limpio y reutilizable:

**Componentes de Formulario:**
- `<ProfileForm>` - Formulario principal con tabs
- `<AcademicFormationSection>` - Formación académica
- `<HospitalsManager>` - Lista + agregar/editar/eliminar hospitales
- `<SpecialtiesManager>` - Lista + agregar/eliminar especialidades
- `<PublicProfileSection>` - Toggle público, slug preview, descripción
- `<SlugInput>` - Input con validación en tiempo real

**Componentes de Visualización:**
- `<PublicProfileLayout>` - Layout para página pública
- `<SurgeonHeader>` - Header con foto, nombre, especialidad
- `<FormationCard>` - Card de formación académica
- `<HospitalsCard>` - Card de hospitales actuales
- `<StatisticsCard>` - Card de estadísticas
- `<SocialLinks>` - LinkedIn y ORCID

**Utilidades:**
- `validateSlug(slug: string): boolean` - Validación de slug
- `formatPublicProfile(data: PublicProfileResponse)` - Formatear respuesta

### 6. Integración con TanStack Query (React Query)

Ejemplos de hooks sugeridos:

```typescript
// Hook para cargar perfil actual
const { data: user, isLoading } = useQuery({
  queryKey: ['user', 'me'],
  queryFn: () => fetch('/api/v1/users/me', {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json())
});

// Hook para actualizar perfil
const updateProfile = useMutation({
  mutationFn: (data: UpdateProfileRequest) =>
    fetch('/api/v1/users/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    }).then(r => r.json()),
  onSuccess: () => {
    queryClient.invalidateQueries(['user', 'me']);
    toast.success('Perfil actualizado correctamente');
  }
});

// Hook para cargar perfil público
const { data: publicProfile, error } = useQuery({
  queryKey: ['public-profile', slug],
  queryFn: () => fetch(`/api/v1/public/surgeon/${slug}`)
    .then(r => {
      if (r.status === 404) throw new Error('NOT_FOUND');
      if (r.status === 429) {
        const retryAfter = r.headers.get('Retry-After');
        throw new Error(`RATE_LIMITED:${retryAfter}`);
      }
      return r.json();
    }),
  retry: (failureCount, error) => {
    // No reintentar en 404
    if (error.message === 'NOT_FOUND') return false;
    return failureCount < 3;
  }
});
```

### 7. UX Considerations

**Formulario de Perfil:**
- **Guardar Automático o Manual:** Recomiendo botón "Guardar cambios" (no auto-save)
- **Validación:** Validar en frontend antes de enviar (evita errores 422)
- **Feedback:** Loading states, toasts de éxito/error
- **Slug Preview:** Si `perfil_publico=true`, mostrar preview de la URL pública
- **Confirmación:** Al desactivar perfil público, mostrar confirmación

**Página Pública:**
- **Loading State:** Skeleton mientras carga
- **404 Personalizado:** "Este perfil no existe o es privado"
- **Rate Limiting:** "Estás viendo esta página demasiado rápido. Intenta de nuevo en X segundos"
- **Compartir:** Botón para copiar URL al portapapeles
- **SEO:** Meta tags dinámicos (title, description, og:image con foto del cirujano)

**Hospitales y Especialidades:**
- **UI/UX:** Cards o lista con botones de editar/eliminar
- **Agregar Nuevo:** Modal o inline form
- **Validación:** No permitir hospitales vacíos
- **Principal:** Solo un hospital puede ser `is_principal` (radio buttons)

### 8. SEO para Perfil Público

Implementar en la página `/perfil/[slug]`:

```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  const profile = await fetch(`/api/v1/public/surgeon/${params.slug}`);

  return {
    title: `${profile.nombre} - ${profile.especialidad}`,
    description: profile.descripcion || `Perfil profesional de ${profile.nombre}`,
    openGraph: {
      title: `${profile.nombre} - ${profile.especialidad}`,
      description: profile.descripcion,
      images: [profile.foto_url],
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${profile.nombre}`,
      description: profile.descripcion,
      images: [profile.foto_url],
    }
  };
}
```

### 9. Testing Sugerido

**Tests de Componentes:**
- Formulario de perfil renderiza correctamente
- Validación de slug funciona
- Agregar/eliminar hospitales funciona
- Toggle de perfil público funciona

**Tests de Integración:**
- Cargar perfil con `GET /users/me` funciona
- Actualizar perfil con `PATCH /users/me` funciona
- Cargar perfil público funciona
- Manejo de 404 funciona
- Manejo de 429 (rate limit) funciona

### 10. Plan de Implementación

**Crea 2 tickets siguiendo esta estructura:**

#### Ticket 1: `profile-0003-frontend-user-profile.md`
```markdown
# Ticket: Frontend - Sección de Perfil de Usuario

- **Ticket ID:** `profile-0003`
- **Phase:** `Profile System`
- **Status:** `Open`
- **Priority:** `High`

## Description
Implementar la sección de perfil de usuario en el dashboard del cirujano,
permitiendo ver y editar toda su información profesional (formación académica,
hospitales, especialidades, perfil público).

## Acceptance Criteria
- [ ] Página de perfil accesible en `/dashboard/perfil`
- [ ] Formulario carga datos actuales con GET /users/me
- [ ] Formulario guarda cambios con PATCH /users/me
- [ ] Gestión de hospitales (agregar, editar, eliminar)
- [ ] Gestión de especialidades secundarias (agregar, eliminar)
- [ ] Toggle para activar/desactivar perfil público
- [ ] Preview de slug generado cuando activa perfil público
- [ ] Validación de todos los campos antes de enviar
- [ ] Mensajes de éxito/error claros
- [ ] Loading states durante guardado
- [ ] Responsive (mobile, tablet, desktop)

## Sub-Tasks
- [ ] Crear página `/dashboard/perfil`
- [ ] Implementar hook `useUserProfile()` con TanStack Query
- [ ] Crear componente `<ProfileForm>` con tabs/secciones
- [ ] Crear componente `<HospitalsManager>`
- [ ] Crear componente `<SpecialtiesManager>`
- [ ] Crear componente `<PublicProfileSection>` con slug validation
- [ ] Implementar validaciones frontend
- [ ] Implementar PATCH mutation con error handling
- [ ] Tests de componentes
- [ ] Tests de integración con API

## Related Specifications
- `/docs/api-contract.md` (v1.6.0, líneas 836-1021)
- `/tickets/profile-0001-backend-surgeon-profile-extended.md`
- `/tickets/profile-0002-backend-public-profile-api.md`

## Dependencies
- **Blocked by:** `profile-0002` (Backend - API de Perfil Público)
```

#### Ticket 2: `profile-0004-frontend-public-landing.md`
```markdown
# Ticket: Frontend - Landing Público de Cirujano

- **Ticket ID:** `profile-0004`
- **Phase:** `Profile System`
- **Status:** `Open`
- **Priority:** `High`

## Description
Implementar la página pública del cirujano accesible sin autenticación en
`/perfil/{slug}`. Esta página muestra solo información no sensible del cirujano
y permite compartir el perfil profesional con pacientes y colegas.

## Acceptance Criteria
- [ ] Página pública en `/perfil/[slug]` (dynamic route)
- [ ] Carga perfil con GET /public/surgeon/{slug} (sin autenticación)
- [ ] Muestra solo datos no sensibles (ver api-contract.md líneas 1115-1120)
- [ ] Muestra estadísticas agregadas (total procedimientos, últimos 3 meses)
- [ ] Muestra hospitales actuales
- [ ] Muestra formación académica
- [ ] Enlaces a LinkedIn y ORCID (si disponibles)
- [ ] Manejo de 404 si perfil no existe o es privado
- [ ] Manejo de 429 (rate limit) con mensaje y countdown
- [ ] Meta tags para SEO (Open Graph, Twitter Cards)
- [ ] Botón para compartir/copiar URL
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Loading state (skeleton)

## Sub-Tasks
- [ ] Crear página `/perfil/[slug]` (Next.js dynamic route)
- [ ] Implementar hook `usePublicProfile(slug)` con TanStack Query
- [ ] Crear componente `<PublicProfileLayout>`
- [ ] Crear componente `<SurgeonHeader>` (foto, nombre, especialidad)
- [ ] Crear componente `<FormationCard>` (formación académica)
- [ ] Crear componente `<HospitalsCard>` (hospitales actuales)
- [ ] Crear componente `<StatisticsCard>` (estadísticas agregadas)
- [ ] Crear componente `<SocialLinks>` (LinkedIn, ORCID)
- [ ] Implementar generateMetadata() para SEO
- [ ] Página 404 personalizada
- [ ] Manejo de rate limiting con countdown timer
- [ ] Botón de compartir con clipboard API
- [ ] Tests de componentes
- [ ] Tests de integración con API

## Related Specifications
- `/docs/api-contract.md` (v1.6.0, líneas 1024-1127)
- `/tickets/profile-0002-backend-public-profile-api.md`

## Dependencies
- **Blocked by:** `profile-0002` (Backend - API de Perfil Público)
```

### 11. Recursos Adicionales

- **TypeScript Types:** Puedes generar tipos automáticamente desde el OpenAPI schema en `/openapi.json`
- **UI Components:** Usa shadcn/ui para componentes base (Form, Input, Textarea, Switch, Card)
- **Validación:** Considera `zod` para esquemas de validación que coincidan con el backend

## Próximos Pasos

1. ✅ Lee completamente el API Contract v1.6.0 (secciones mencionadas)
2. ✅ Crea los 2 tickets siguiendo el template
3. ✅ Identifica en tu codebase frontend dónde crear las rutas/componentes
4. ✅ Comienza con el Ticket 1 (profile-0003) - Formulario de perfil
5. ✅ Luego continúa con el Ticket 2 (profile-0004) - Landing público

¡Buena suerte con la implementación! 🚀
