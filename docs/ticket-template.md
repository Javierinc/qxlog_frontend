# Ticket: [Título Descriptivo]

**ID**: `[phase]-[number]-[slug]`
**Phase**: Phase [N] - [Nombre de Fase]
**Status**: Open | In Progress | Done | Blocked
**Priority**: High | Medium | Low
**Estimated Time**: [X] hours

---

## Description

[1-2 líneas describiendo qué se construye y por qué]

**Component/Page**: `[ruta del componente o página]`

**User Story** (opcional): Como [rol], quiero [acción] para [beneficio]

---

## Acceptance Criteria

- [ ] **AC-1**: [Criterio funcional específico y testeable]
- [ ] **AC-2**: [Criterio de UI/UX específico]
- [ ] **AC-3**: [Criterio técnico específico]
- [ ] **AC-4**: [Responsive design funciona en mobile/tablet/desktop]
- [ ] **AC-5**: [Loading y error states implementados]
- [ ] **AC-6**: [TypeScript sin errores, ESLint pasa]

**Nota**: Máximo 8 criterios. Si necesitas más, divide el ticket.

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/[endpoint]` - Descripción
  - `POST /api/v1/[endpoint]` - Descripción

### Types
```typescript
// types/[entity].ts
interface [TypeName] {
  // Campos clave
}
```

### Components
- `components/[path]/[Component].tsx` - Descripción
- `app/(group)/[path]/page.tsx` - Descripción

### Dependencies
- **Blocked By**: [Lista de tickets que deben completarse primero]
- **Blocks**: [Lista de tickets que dependen de este]

---

## Implementation Checklist

**Setup**:
- [ ] Crear archivos necesarios (types, validations, queries)
- [ ] Importar dependencias (shadcn/ui components, etc.)

**Implementation**:
- [ ] Implementar tipos TypeScript
- [ ] Implementar validación Zod (si aplica)
- [ ] Implementar query/mutation hooks
- [ ] Implementar UI components
- [ ] Implementar loading states
- [ ] Implementar error handling

**Validation**:
- [ ] Verificar todos los Acceptance Criteria
- [ ] Test manual en dev
- [ ] Test responsive design
- [ ] Test keyboard navigation (accesibilidad básica)

**Nota**: Implementa **un item a la vez**. Marca como completado antes de continuar.

---

## Notes

[Cualquier información adicional, trade-offs, o decisiones de diseño importantes]

---

## Definition of Done

- [ ] Todos los Acceptance Criteria cumplidos
- [ ] Todos los items del Implementation Checklist completados
- [ ] TypeScript compila sin errores
- [ ] ESLint pasa sin warnings críticos
- [ ] Código sigue patterns de TECHNICAL-GUIDE.md
- [ ] Ticket status actualizado a "Done"
