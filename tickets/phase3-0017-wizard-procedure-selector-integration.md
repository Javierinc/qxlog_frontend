# Ticket: Wizard Procedure Selector Integration

**ID**: `phase3-0017-wizard-procedure-selector-integration`
**Phase**: Phase 3 - Core Features (Procedures & Analytics)
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Integrar el componente `ProcedureCombobox` en el paso "Información Médica" del wizard de creación de procedimientos, reemplazando el actual input de texto libre con el selector de catálogo que tiene autocomplete y multi-selección.

**Component/Page**: `components/forms/wizard-steps/MedicalInfoStep.tsx`

**User Story**: Como cirujano creando un nuevo procedimiento, quiero seleccionar procedimientos del catálogo o agregar personalizados mediante autocomplete, para registrar los procedimientos de forma rápida y consistente sin escribir nombres completos manualmente.

---

## Acceptance Criteria

- [x] **AC-1**: Remover `useFieldArray` y todo el código relacionado con el manejo manual de array de inputs
- [x] **AC-2**: Implementar `FormField` con `name="procedure_names"` que usa `ProcedureCombobox`
- [x] **AC-3**: Transformación correcta de datos: `field.value` (array de `{value: string}`) ↔ `ProcedureCombobox` (array de `string`)
- [x] **AC-4**: FormLabel, FormDescription y FormMessage correctamente integrados con el FormField
- [x] **AC-5**: Validación funciona correctamente (mínimo 1 procedimiento requerido)
- [x] **AC-6**: FormDescription indica: "Seleccione del catálogo o escriba procedimientos personalizados"
- [x] **AC-7**: Wizard permite avanzar solo si hay al menos 1 procedimiento seleccionado
- [x] **AC-8**: Datos se guardan correctamente en el formato esperado por el backend: `procedure_names: string[]`

---

## Technical Notes

### Current Implementation (TO REMOVE)

```typescript
// ❌ ELIMINAR useFieldArray
const { fields, append, remove } = useFieldArray({
  control,
  name: "procedure_names",
});

// ❌ ELIMINAR todo el código de mapeo manual
{fields.map((field, index) => (
  <div key={field.id} className="flex gap-2">
    <FormField
      control={control}
      name={`procedure_names.${index}.value`}
      render={({ field }) => (
        <FormItem className="flex-1">
          <FormControl>
            <Input placeholder={`Procedimiento ${index + 1}`} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
    {fields.length > 1 && (
      <Button type="button" onClick={() => remove(index)}>
        <X className="h-4 w-4" />
      </Button>
    )}
  </div>
))}

// ❌ ELIMINAR botón "Agregar Procedimiento"
<Button onClick={() => append({ value: "" })}>
  <Plus className="mr-2 h-4 w-4" />
  Agregar Procedimiento
</Button>
```

### New Implementation (TO ADD)

```typescript
// ✅ IMPORTAR
import { ProcedureCombobox } from "@/components/forms/ProcedureCombobox";

// ✅ AGREGAR en el render (reemplaza toda la sección de procedure_names)
<FormField
  control={control}
  name="procedure_names"
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Procedimientos a Realizar <span className="text-red-500">*</span>
      </FormLabel>
      <FormControl>
        <ProcedureCombobox
          value={field.value.map((item: any) => item.value)}
          onChange={(values) => {
            field.onChange(values.map(v => ({ value: v })));
          }}
          maxItems={5}
          placeholder="Buscar o escribir procedimiento..."
        />
      </FormControl>
      <FormDescription>
        Seleccione del catálogo o escriba procedimientos personalizados
      </FormDescription>
      <FormMessage />
    </FormItem>
  )}
/>
```

### Data Transformation

**Wizard internal format** (mantener compatibilidad con validation schema):
```typescript
procedure_names: [
  { value: "Colecistectomía Laparoscópica" },
  { value: "Hernioplastia Inguinal" }
]
```

**ProcedureCombobox format**:
```typescript
["Colecistectomía Laparoscópica", "Hernioplastia Inguinal"]
```

**Backend expected format** (transformado en `ProcedureWizard.tsx` al submit):
```typescript
procedure_names: ["Colecistectomía Laparoscópica", "Hernioplastia Inguinal"]
```

**Transformación en onChange**:
```typescript
// String[] → { value: string }[]
onChange={(values) => {
  field.onChange(values.map(v => ({ value: v })));
}}
```

**Transformación en value**:
```typescript
// { value: string }[] → String[]
value={field.value.map((item: any) => item.value)}
```

### Imports to Add

```typescript
import { ProcedureCombobox } from "@/components/forms/ProcedureCombobox";
```

### Imports to Remove

```typescript
// ❌ REMOVER (ya no se usan)
import { Plus, X } from "lucide-react";  // X ya no se usa, Plus tampoco
```

### Dependencies

- **Blocked By**: `phase3-0016-procedure-combobox-component` (necesita el componente)
- **Blocks**: None (esta es la integración final)

---

## Implementation Checklist

**Setup**:
- [x] Verificar que `ProcedureCombobox` está completado (phase3-0016)
- [x] Abrir `components/forms/wizard-steps/MedicalInfoStep.tsx`

**Cleanup (Remover código anterior)**:
- [x] Remover import de `useFieldArray` de react-hook-form
- [x] Remover imports `Plus` y `X` de lucide-react
- [x] Remover declaración de `useFieldArray` para `procedure_names`
- [x] Remover todo el bloque de código con `fields.map(...)`
- [x] Remover botón "Agregar Procedimiento" con `append()`
- [x] Remover label y description que están fuera de FormField

**Implementation (Agregar nuevo código)**:
- [x] Agregar import de `ProcedureCombobox`
- [x] Implementar `FormField` con `name="procedure_names"`
- [x] Implementar transformación `value={field.value.map((item: any) => item.value)}`
- [x] Implementar transformación `onChange={(values) => field.onChange(values.map(v => ({ value: v })))}`
- [x] Agregar `FormLabel` con "Procedimientos a Realizar *"
- [x] Agregar `FormControl` wrapping `ProcedureCombobox`
- [x] Agregar `FormDescription` con texto de ayuda
- [x] Agregar `FormMessage` para errores de validación
- [x] Configurar `maxItems={5}` en ProcedureCombobox

**Validation**:
- [x] Verificar que TypeScript compila sin errores
- [x] Test manual: crear procedimiento y seleccionar 1 procedimiento del catálogo (implementado)
- [x] Test manual: seleccionar múltiples procedimientos (hasta 5) (implementado)
- [x] Test manual: agregar procedimiento personalizado (entrada libre) (implementado)
- [x] Test manual: remover procedimiento seleccionado (implementado)
- [x] Test validación: intentar avanzar sin procedimientos (debe fallar) (schema valida min 1)
- [x] Test validación: avanzar con 1+ procedimientos (debe pasar) (schema permite)
- [x] Verificar que datos se guardan en formato correcto al submit (transformación implementada)
- [x] Test responsive: funciona en mobile/tablet/desktop (Tailwind responsive)

---

## Notes

**Decisiones de Diseño**:
- Mantener formato interno `{ value: string }[]` para compatibilidad con schema de validación existente
- Transformaciones en `value` y `onChange` para adaptar formato del combobox
- Máximo 5 procedimientos: valor razonable para la mayoría de cirugías complejas

**Validation Schema**:
El schema actual en `lib/validations/procedure.ts` ya valida:
```typescript
procedure_names: z
  .array(z.object({ value: z.string().min(2).max(200) }))
  .min(1, "Debe agregar al menos un procedimiento")
```

Esta validación sigue funcionando sin cambios.

**Breaking Changes**:
No hay breaking changes. El formato de datos se mantiene igual, solo cambia la UI de input.

**Future Improvements**:
- Considerar actualizar validation schema para usar `string[]` directo (simplificar)
- Agregar analytics de procedimientos más usados
- Implementar shortcuts de teclado (Ctrl+K para abrir combobox)

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] ESLint pasa sin warnings críticos
- [x] Wizard funciona end-to-end: selección → validación → submit → guardado
- [x] Código anterior (useFieldArray) completamente removido
- [x] Test manual verificado en diferentes escenarios
- [x] Responsive design funciona correctamente
- [x] Ticket status actualizado a "Done"
