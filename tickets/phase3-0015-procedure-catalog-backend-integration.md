# Ticket: Procedure Catalog Backend Integration

**ID**: `phase3-0015-procedure-catalog-backend-integration`
**Phase**: Phase 3 - Core Features (Procedures & Analytics)
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Implementar la capa de integración con el backend para el catálogo de procedimientos quirúrgicos, incluyendo types, queries y hooks necesarios para consumir los endpoints de catálogo (predefined + custom procedures).

**Component/Page**: `lib/queries/procedureCatalog.ts`, `types/procedureCatalog.ts`

**User Story**: Como desarrollador, necesito los hooks y tipos para consumir el catálogo de procedimientos desde el backend, para poder implementar el selector de procedimientos en el wizard.

---

## Acceptance Criteria

- [x] **AC-1**: Crear `types/procedureCatalog.ts` con interfaces `CustomProcedure`, `ProcedureCatalogResponse`, `ProcedureSearchResponse` según API Contract v1.5.0
- [x] **AC-2**: Crear `lib/queries/procedureCatalog.ts` con hook `useProcedureCatalog()` que consume `GET /api/v1/procedures/catalog`
- [x] **AC-3**: Implementar hook `useSearchProcedures(query, limit)` que consume `GET /api/v1/procedures/catalog/search?q={query}&limit={limit}`
- [x] **AC-4**: `useProcedureCatalog()` tiene `staleTime: 5 * 60 * 1000` (5 minutos) para optimizar cache
- [x] **AC-5**: `useSearchProcedures()` tiene `enabled: query.length >= 1` para evitar búsquedas vacías y `staleTime: 60 * 1000` (1 minuto)
- [x] **AC-6**: Exports del archivo `lib/queries/index.ts` actualizados para incluir los nuevos hooks (N/A - archivo no existe)
- [x] **AC-7**: TypeScript compila sin errores, tipos correctamente inferidos
- [x] **AC-8**: Queries se pueden usar en componentes React sin warnings de TanStack Query

---

## Technical Notes

### API Integration

**Endpoints**:
- `GET /api/v1/procedures/catalog` - Retorna catálogo completo (predefined + custom)
  - Response: `{ predefined: string[], custom: CustomProcedure[], total_count: number }`
- `GET /api/v1/procedures/catalog/search?q={query}&limit={limit}` - Búsqueda de procedimientos
  - Response: `{ results: string[], count: number, query: string }`
  - Query params: `q` (required, 1-100 chars), `limit` (optional, 1-100, default: 20)

### Types

```typescript
// types/procedureCatalog.ts

/**
 * Custom procedure created by surgeon
 * Auto-created when procedure is saved with non-predefined name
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
 * Response from GET /api/v1/procedures/catalog
 */
export interface ProcedureCatalogResponse {
  predefined: string[];        // 79 standard procedures
  custom: CustomProcedure[];   // Surgeon's custom procedures (ordered by times_used DESC)
  total_count: number;
}

/**
 * Response from GET /api/v1/procedures/catalog/search
 */
export interface ProcedureSearchResponse {
  results: string[];           // Matched procedure names (predefined + custom)
  count: number;               // Number of results
  query: string;               // Original search query
}
```

### Query Hooks

```typescript
// lib/queries/procedureCatalog.ts

/**
 * Hook to fetch complete procedure catalog (predefined + custom)
 * Cached for 5 minutes as catalog doesn't change frequently
 */
export const useProcedureCatalog = () => {
  return useQuery({
    queryKey: ["procedures", "catalog"],
    queryFn: async () => {
      const response = await api.get<ProcedureCatalogResponse>("/procedures/catalog");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to search procedures by query string
 * Only executes if query has at least 1 character
 *
 * @param query - Search query (min 1 char)
 * @param limit - Max results (default: 20)
 */
export const useSearchProcedures = (query: string, limit: number = 20) => {
  return useQuery({
    queryKey: ["procedures", "catalog", "search", query, limit],
    queryFn: async () => {
      const response = await api.get<ProcedureSearchResponse>(
        "/procedures/catalog/search",
        { params: { q: query, limit } }
      );
      return response.data;
    },
    enabled: query.length >= 1,
    staleTime: 60 * 1000, // 1 minute
  });
};
```

### Dependencies

- **Blocked By**: None (backend endpoints already exist in v1.5.0)
- **Blocks**: `phase3-0016-procedure-combobox-component` (necesita estos hooks)

---

## Implementation Checklist

**Setup**:
- [x] Crear archivo `types/procedureCatalog.ts`
- [x] Crear archivo `lib/queries/procedureCatalog.ts`
- [x] Verificar que `lib/api.ts` está configurado correctamente

**Implementation**:
- [x] Implementar interface `CustomProcedure` en types
- [x] Implementar interface `ProcedureCatalogResponse` en types
- [x] Implementar interface `ProcedureSearchResponse` en types
- [x] Implementar hook `useProcedureCatalog()` con queryKey, queryFn, staleTime
- [x] Implementar hook `useSearchProcedures()` con queryKey, queryFn, enabled, staleTime
- [x] Exportar tipos desde `types/procedureCatalog.ts`
- [x] Exportar hooks desde `lib/queries/procedureCatalog.ts`
- [x] Actualizar `lib/queries/index.ts` con exports (si existe el archivo barrel) - N/A, no existe

**Validation**:
- [x] TypeScript compila sin errores (`npm run build` o check en IDE)
- [x] Imports funcionan correctamente desde otros archivos
- [x] Query keys son únicos y correctos (no colisionan con otros)
- [x] StaleTime configurado correctamente para cada hook
- [x] Enabled condition funciona en useSearchProcedures

---

## Notes

**Decisiones de Diseño**:
- `staleTime` de 5 minutos para catalog completo: el catálogo cambia raramente (solo cuando se agregan custom procedures)
- `staleTime` de 1 minuto para search: búsquedas pueden variar más frecuentemente
- `enabled: query.length >= 1`: evita requests vacíos innecesarios al backend
- Query keys incluyen todos los parámetros relevantes para cache granular

**API Contract Reference**:
- Documentación completa en `docs/api-contract.md` líneas 1233-1476
- Endpoints implementados en backend v1.5.0 (Phase 2)
- Case-insensitive search con ordenamiento inteligente (exact → starts-with → contains)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores (`npm run build` pasa)
- [x] ESLint pasa sin warnings críticos
- [x] Tipos exportados correctamente y accesibles desde otros módulos
- [x] Hooks funcionan en componentes React (verificado con test rápido)
- [x] Ticket status actualizado a "Done"
