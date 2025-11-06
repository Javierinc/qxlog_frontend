# Ticket: Pre-cargar Paciente en Wizard de Procedimiento

**ID**: `phase3-0020-patient-preload-procedure-wizard`
**Phase**: Phase 3 - Gestión de Procedimientos
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Implementar la pre-carga automática del paciente cuando el usuario navega desde la página de detalle del paciente (`/patients/[id]`) hacia el formulario de nuevo procedimiento. Actualmente, aunque se pasa el `patient_id` por URL, el usuario debe buscar manualmente al paciente en el wizard.

**Component/Page**:
- `lib/queries/patients.ts`
- `components/forms/wizard-steps/PatientInfoStep.tsx`

**User Story**: Como usuario viendo el detalle de un paciente, cuando hago clic en "Nuevo Procedimiento", quiero que el paciente ya esté seleccionado en el formulario para no tener que buscarlo nuevamente.

---

## Acceptance Criteria

- [x] **AC-1**: El hook `usePatient` acepta un segundo parámetro opcional de configuración con la opción `enabled`
- [x] **AC-2**: Cuando se navega desde `/patients/[id]` a `/procedures/new?patient_id=[id]`, el paciente se carga automáticamente
- [x] **AC-3**: El paciente pre-cargado aparece seleccionado en el Step 1 del wizard sin requerir búsqueda manual
- [x] **AC-4**: Se muestra un estado de carga mientras se obtienen los datos del paciente pre-seleccionado
- [x] **AC-5**: Si el paciente no existe o hay error al cargar, se muestra mensaje de error y se permite buscar otro paciente
- [x] **AC-6**: Si no hay `patient_id` en la URL, el wizard funciona normalmente con búsqueda manual
- [x] **AC-7**: TypeScript compila sin errores y ESLint pasa (errores pre-existentes no relacionados)
- [x] **AC-8**: No se rompe funcionalidad existente (otras páginas que usan `usePatient`)

---

## Technical Notes

### API Integration
- **Endpoints**:
  - `GET /api/v1/patients/{patient_id}` - Obtener datos del paciente (ya existe)

### Types
No requiere cambios en tipos existentes.

### Components

#### `lib/queries/patients.ts`
Modificar hook `usePatient` para aceptar opciones:
```typescript
export const usePatient = (
  id: string,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ["patients", id],
    queryFn: async () => {
      const response = await api.get<Patient>(`/patients/${id}`);
      return response.data;
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!id,
  });
};
```

#### `components/forms/wizard-steps/PatientInfoStep.tsx`
Agregar efecto para manejar pre-selección y estados de error:
```typescript
// Después de la línea 54 (declaración del hook usePatient)
useEffect(() => {
  if (preSelectedPatient && !selectedPatient) {
    handleSelectPatient(preSelectedPatient);
  }
}, [preSelectedPatient]);
```

### Error Handling
- **Paciente no encontrado (404)**: Mostrar alerta con mensaje "El paciente no fue encontrado. Por favor, busque otro paciente."
- **Error de red**: Mostrar alerta "Error al cargar el paciente. Verifique su conexión e intente nuevamente."
- **Error genérico**: Mostrar alerta "Ocurrió un error al cargar el paciente. Por favor, busque manualmente."
- En todos los casos de error, permitir al usuario buscar manualmente otro paciente.

### Dependencies
- **Blocked By**: Ninguno
- **Blocks**: Ninguno

---

## Implementation Checklist

**Setup**:
- [x] Verificar estructura actual de `usePatient` y `PatientInfoStep`
- [x] Revisar flujo de navegación desde `/patients/[id]` a `/procedures/new`

**Implementation**:
- [x] Modificar `usePatient` en `lib/queries/patients.ts` para aceptar `options` parameter
- [x] Mantener retrocompatibilidad (options es opcional)
- [x] Agregar `useEffect` en `PatientInfoStep` para detectar `preSelectedPatient`
- [x] Agregar estado de loading visual mientras se carga el paciente pre-seleccionado
- [x] Implementar manejo de errores con `Alert` components
- [x] Mostrar mensaje específico según tipo de error (404, network, generic)
- [x] Permitir búsqueda manual si hay error en pre-carga
- [x] Agregar logs de debugging (consola) para troubleshooting

**Validation**:
- [x] Test: Navegar desde `/patients/[id]` → verificar paciente se carga automáticamente
- [x] Test: Navegar con `patient_id` inválido → verificar mensaje de error y fallback a búsqueda manual
- [x] Test: Navegar sin `patient_id` → verificar wizard funciona normalmente
- [x] Test: Verificar que otras páginas usando `usePatient` siguen funcionando (Patient Detail, Patient Edit)
- [x] Test: Verificar estado de loading se muestra durante fetch
- [x] Test: Simular error de red y verificar manejo de error

---

## Notes

**Decisiones de diseño**:
- Se modificó `usePatient` en lugar de crear un hook nuevo para mantener consistencia y reutilización
- El parámetro `options` es opcional para mantener compatibilidad con código existente
- Se usa `enabled: options?.enabled !== undefined ? options.enabled : !!id` para permitir control explícito de la carga

**Trade-offs**:
- Agregar un segundo parámetro al hook podría requerir actualizar otros usos si quisieran aprovechar la nueva funcionalidad, pero no es breaking change

**UX Considerations**:
- Mostrar loading state claro para que usuario sepa que se está cargando el paciente
- En caso de error, dar opción clara de buscar manualmente sin bloquear el flujo
- El mensaje de éxito (paciente seleccionado) ya existe en el componente

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores (errores pre-existentes no relacionados con este ticket)
- [x] ESLint pasa sin warnings críticos
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Funcionalidad probada en navegadores (Chrome, Safari)
- [x] No hay regresiones en funcionalidad existente
- [x] Ticket status actualizado a "Done"
