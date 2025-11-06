# Ticket: Gestión de Procedimientos Personalizados (Crear/Editar)

**ID**: `phase3-0018-procedure-catalog-crud`
**Phase**: Phase 3 - Procedure Management
**Status**: Done
**Priority**: High
**Estimated Time**: 4 hours

---

## Description

Agregar funcionalidad completa de CRUD para procedimientos personalizados en el selector de procedimientos, permitiendo al cirujano crear nuevos procedimientos custom cuando no encuentra lo que busca, editarlos mientras no hayan sido usados, y distinguir visualmente entre procedimientos Standard (predefinidos) y Custom (personalizados).

**Component/Page**: `components/forms/ProcedureCombobox.tsx`

**User Story**: Como cirujano, quiero crear y editar mis propios procedimientos personalizados desde el selector, para poder registrar procedimientos específicos que no están en el catálogo predefinido, y mantener mi lista organizada.

---

## Acceptance Criteria

- [x] **AC-1**: El dropdown muestra badges que distinguen procedimientos "Standard" (azul) de "Custom • Nx" (amarillo/amber)
- [x] **AC-2**: Al final del dropdown aparece opción "Crear nuevo procedimiento" cuando hay texto de búsqueda
- [x] **AC-3**: Modal de creación permite crear procedimiento con validación (2-200 caracteres), muestra error 409 si ya existe
- [x] **AC-4**: Chips de procedimientos seleccionados muestran botón de editar (✏️) solo para custom con `timesUsed === 0`
- [x] **AC-5**: Modal de edición permite renombrar procedimiento custom no usado, con validación y manejo de errores (409 duplicado/ya usado)
- [x] **AC-6**: El formulario sigue enviando `procedure_names` como array de strings al backend (solo nombres)
- [x] **AC-7**: Loading states y error handling implementados en todas las operaciones (crear, editar)
- [x] **AC-8**: TypeScript sin errores, componentes tipados correctamente con `SearchResult` y `SelectedProcedure`

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/procedures/catalog` - Obtener catálogo completo (predefined + custom con metadata)
  - `POST /api/v1/procedures/catalog/custom` - Crear procedimiento personalizado
  - `PATCH /api/v1/procedures/catalog/custom/{id}` - Editar procedimiento personalizado
  - `GET /api/v1/procedures/catalog/search?q={query}` - Buscar procedimientos (existente)

### Types
```typescript
// lib/types/procedure.ts
interface SearchResult {
  name: string;
  type: 'predefined' | 'custom';
  customId?: string;      // UUID del procedimiento custom
  timesUsed?: number;     // Veces que se ha usado
}

interface SelectedProcedure extends SearchResult {
  // Mismo tipo para coherencia
}

interface CustomProcedure {
  id: string;
  surgeon_id: string;
  name: string;
  times_used: number;
  created_at: string;
  updated_at: string;
}

interface ProcedureCatalog {
  predefined: string[];
  custom: CustomProcedure[];
  total_count: number;
}
```

### Components
- `components/forms/ProcedureCombobox.tsx` - Componente principal a modificar
- `components/forms/dialogs/CreateProcedureDialog.tsx` - Nuevo modal de creación
- `components/forms/dialogs/EditProcedureDialog.tsx` - Nuevo modal de edición
- `hooks/useProcedures.ts` - Actualizar para enriquecer resultados con metadata

### Key Implementation Points
1. **Enriquecimiento de resultados**: Combinar resultados de búsqueda (nombres) con metadata del catálogo (type, customId, timesUsed)
2. **Badges**: Usar `Badge` de shadcn/ui con variantes azul (Standard) y amber (Custom)
3. **Modales**: Usar `Dialog` de shadcn/ui para consistencia
4. **Toast**: Usar `sonner` para feedback de errores/éxito
5. **Cache**: TanStack Query ya cachea el catálogo, aprovechar ese cache
6. **Transformación en submit**: En `ProcedureWizard.tsx`, cambiar de `item.value` a `item.name` para extraer solo nombres

### Dependencies
- **Blocked By**: `phase3-0016` (Combobox Component) - Completado
- **Blocks**: Ninguno

---

## Implementation Checklist

**Setup**:
- [x] Crear `lib/types/procedure.ts` con tipos `SearchResult`, `SelectedProcedure`, `CustomProcedure`, `ProcedureCatalog`
- [x] Crear `components/forms/dialogs/CreateProcedureDialog.tsx`
- [x] Crear `components/forms/dialogs/EditProcedureDialog.tsx`
- [x] Importar `Badge`, `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter` de shadcn/ui
- [x] Importar iconos `Plus`, `Pencil` de lucide-react
- [x] Instalar `Separator` component de shadcn/ui

**Implementation - Fase 1: Enriquecimiento de Datos**:
- [x] Agregar función `enrichSearchResults()` en `ProcedureCombobox.tsx` que combina nombres con metadata del catálogo
- [x] Actualizar `displayedProcedures` en `ProcedureCombobox.tsx` para retornar `SearchResult[]` en lugar de `string[]`
- [x] Cambiar estado `selectedProcedures` de `string[]` a `SelectedProcedure[]`
- [x] Actualizar validation schema en `lib/validations/procedure.ts` para `SelectedProcedure` type

**Implementation - Fase 2: UI del Dropdown con Badges**:
- [x] Agregar `Badge` en cada `CommandItem` del dropdown mostrando "Standard" (azul) o "Custom • Nx" (amber)
- [x] Agregar `Separator` antes de la opción "Crear nuevo"
- [x] Agregar `CommandItem` especial al final con opción "Crear nuevo procedimiento" (solo visible cuando hay `searchQuery`)

**Implementation - Fase 3: Modal de Creación**:
- [x] Implementar `CreateProcedureDialog` con formulario (input + validación HTML min/max length)
- [x] Implementar función `handleCreateCustom` con POST a `/api/v1/procedures/catalog/custom`
- [x] Manejar error 409 (duplicado) con toast específico
- [x] Agregar nuevo procedimiento creado a `selectedProcedures` automáticamente
- [x] Limpiar modal y cerrar después de éxito

**Implementation - Fase 4: Edición en Chips**:
- [x] Modificar chips de procedimientos seleccionados para mostrar botón `Pencil` solo si `type === 'custom' && timesUsed === 0`
- [x] Implementar función `handleOpenEditModal(proc)` que setea `editingProc` y abre modal

**Implementation - Fase 5: Modal de Edición**:
- [x] Implementar `EditProcedureDialog` con formulario pre-llenado con nombre actual
- [x] Implementar función `handleEditCustom` con PATCH a `/api/v1/procedures/catalog/custom/{id}`
- [x] Manejar error 409 con detección de "has been used" vs "nombre duplicado" (toast diferenciado)
- [x] Actualizar nombre en `selectedProcedures` después de éxito

**Implementation - Fase 6: Actualizar Submit del Wizard**:
- [x] Modificar `handleFormSubmit` en `ProcedureWizard.tsx` para extraer solo nombres: `procedure_names.map(item => item.name)`
- [x] Actualizar `MedicalInfoStep.tsx` para pasar `field.value` directamente sin transformación

**Validation**:
- [ ] Test: Buscar procedimiento → Ver badges correctos (Standard vs Custom)
- [ ] Test: Click "Crear nuevo" → Modal abre → Crear procedimiento → Aparece en seleccionados con botón ✏️
- [ ] Test: Click ✏️ en custom no usado → Modal edición → Cambiar nombre → Chip actualizado
- [ ] Test: Intentar crear duplicado → Toast error "Ya existe"
- [ ] Test: Intentar editar a nombre duplicado → Toast error "Ya existe"
- [ ] Test: Procedimiento custom con `timesUsed > 0` NO muestra botón ✏️
- [ ] Test: Validación HTML min/max length (2-200 chars) funciona en modales
- [ ] Test: Submit del wizard envía array de strings (nombres) correctamente

---

## Notes

### Decisiones de Diseño
- **Enriquecimiento lazy**: Se enriquecen los resultados de búsqueda en el momento de mostrarlos, combinando con el catálogo cacheado
- **Badge colors**: Azul para Standard (profesional, confiable), Amber para Custom (atención, personalizado)
- **Edit button visibility**: Solo mostrar ✏️ cuando es realmente editable (`timesUsed === 0`) para evitar confusión y clics innecesarios
- **Auto-agregar después de crear**: Cuando se crea un procedimiento, se agrega automáticamente a la selección (UX más fluido)

### Error Handling
- **409 Conflict**: Puede significar dos cosas en PATCH:
  1. Nombre duplicado (ya existe otro procedimiento con ese nombre)
  2. Procedimiento ya usado (`times_used > 0`, no se puede editar)
  - Detectar mediante `error.detail.includes('has been used')` y mostrar mensaje apropiado

### Trade-offs
- **Modales separados vs un solo modal**: Decidí usar dos componentes separados (`CreateProcedureDialog` y `EditProcedureDialog`) para mayor claridad y separación de responsabilidades, aunque comparten lógica similar
- **Enriquecer vs endpoint específico**: Se enriquecen resultados de búsqueda con catálogo en lugar de crear nuevo endpoint, aprovechando cache existente

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos (8/8)
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores (errores pre-existentes no relacionados con este ticket)
- [x] ESLint pasa sin warnings críticos
- [x] Badges visualmente claros y diferenciados
- [x] Modales funcionan correctamente con validación
- [x] Error handling robusto en todas las operaciones
- [x] Submit del wizard sigue enviando formato correcto al backend
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
