# QX Log Frontend - Tickets

Esta carpeta contiene todos los tickets de implementación del proyecto.

---

## 📁 Estructura de Tickets

```
tickets/
├── README.md                           # Este archivo
├── 0000-index.md                       # Índice maestro de tickets
├── phase0-0001-setup-nextjs.md         # Ticket de ejemplo
├── phase0-0002-shadcn-setup.md
├── phase1-0001-auth-api-client.md
└── ...
```

---

## 🏷️ Convención de Nomenclatura

**Formato**: `[phase]-[number]-[slug].md`

**Ejemplos**:
- `phase0-0001-setup-nextjs.md`
- `phase1-0005-login-page.md`
- `phase2-0010-patient-list.md`

**Components**:
- `phase`: Phase del implementation plan (phase0, phase1, phase2, etc.)
- `number`: Número secuencial con 4 dígitos (0001, 0002, etc.)
- `slug`: Descripción corta separada por guiones

---

## 📋 Formato de Ticket

Ver [`docs/ticket-template.md`](../docs/ticket-template.md) para template completo.

**Límite**: 60-100 líneas por ticket.

**Secciones requeridas**:
1. **Header**: ID, Phase, Status, Priority, Estimated Time
2. **Description**: Qué se construye (1-2 líneas)
3. **Acceptance Criteria**: 4-8 criterios testeables
4. **Technical Notes**: Endpoints, types, components, dependencies
5. **Implementation Checklist**: Pasos concretos de implementación
6. **Definition of Done**: Checklist final

---

## 🔄 Estados de Tickets

| Status | Descripción |
|--------|-------------|
| **Open** | Ticket listo para comenzar |
| **In Progress** | Actualmente trabajando en este ticket |
| **Done** | Todos los AC completados, ticket cerrado |
| **Blocked** | No puede continuar (dependencia o blocker externo) |

**Regla**: Solo **un ticket** debe estar en "In Progress" a la vez.

---

## 🎯 Workflow de Uso

### 1. Planificación (Crear Tickets)

Usa los prompts de documentación en [`docs/DEVELOPMENT.md`](../docs/DEVELOPMENT.md):

```
Step 1: Follow the instructions and write the documentation step 1, PRD Specs.
Step 2: Follow the instructions and write the documentation step 2, Plan.
Step 3: Follow the instructions and write each ticket for step 3.
```

### 2. Implementación (Work on Ticket)

Usa el work prompt:

```
Work on completing ticket [TICKET-ID], just complete a single item (the next one available),
make sure the acceptance criteria has been met in order to mark the task as done when you progress.
You may refer the corresponding specs for reference and guidance.
When done, update the ticket status and any required files.
```

**Ejemplo**:
```
Work on completing ticket phase0-0001-setup-nextjs, just complete a single item (the next one available),
make sure the acceptance criteria has been met in order to mark the task as done when you progress.
You may refer the corresponding specs for reference and guidance.
When done, update the ticket status and any required files.
```

### 3. Tracking (Actualizar Index)

Mantén `0000-index.md` actualizado con el status de todos los tickets.

---

## 📊 Progreso del Proyecto

Ver [`tickets/0000-index.md`](0000-index.md) para:
- Total de tickets
- Tickets completados
- Tickets en progreso
- Tickets bloqueados
- Grafo de dependencias

---

## ✅ Quality Gates

Antes de marcar un ticket como "Done":

- [ ] Todos los Acceptance Criteria cumplidos
- [ ] Todos los items del Implementation Checklist completados
- [ ] TypeScript compila sin errores (`npm run type-check`)
- [ ] ESLint pasa sin warnings críticos (`npm run lint`)
- [ ] Responsive design verificado (mobile, tablet, desktop)
- [ ] Loading y error states implementados
- [ ] Código sigue patterns de [`docs/TECHNICAL-GUIDE.md`](../docs/TECHNICAL-GUIDE.md)

---

## 🚫 Reglas Importantes

### ❌ NO hagas esto:
- No trabajes en múltiples tickets simultáneamente
- No saltes items en Implementation Checklist
- No marques ticket como Done si quedan AC incompletos
- No crees tickets ad-hoc sin revisar el plan
- No modifiques tickets cerrados (crea uno nuevo si necesitas cambios)

### ✅ SÍ haz esto:
- Trabaja un item a la vez
- Actualiza ticket status en tiempo real
- Marca items como completados progresivamente
- Verifica AC antes de marcar Done
- Documenta blockers en Notes si quedas bloqueado

---

## 📚 Referencias

- **Template**: [`docs/ticket-template.md`](../docs/ticket-template.md)
- **Workflow**: [`docs/DEVELOPMENT.md`](../docs/DEVELOPMENT.md)
- **Patterns**: [`docs/TECHNICAL-GUIDE.md`](../docs/TECHNICAL-GUIDE.md)
- **API**: [`docs/api-contract.md`](../docs/api-contract.md)

---

**Last Updated**: 2025-10-28
**Total Tickets**: [Actualizar cuando se creen tickets]
**Status**: Ready for ticket creation
