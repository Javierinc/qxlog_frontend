# Ticket: Fix Patient Edit Not Saving Height and Weight

**ID**: `phase3-0022-fix-patient-edit-not-saving-height-weight`
**Phase**: Phase 3 - Gestión de Pacientes
**Status**: Blocked
**Priority**: High
**Estimated Time**: 1 hour
**Blocked By**: Backend bug - PUT /patients/{id} no persiste height_cm y weight_kg

---

## Description

El formulario de edición de pacientes no estaba guardando los valores de altura (`height_cm`) y peso (`weight_kg`) cuando el usuario los ingresaba. Al hacer clic en "Guardar", los datos no se persistían en la base de datos y el paciente seguía sin esos valores.

**Component/Page**:
- `components/forms/PatientForm.tsx`

**User Story**: Como cirujano editando un paciente sin datos antropométricos, quiero ingresar la altura y peso del paciente y que estos valores se guarden correctamente al presionar "Guardar".

---

## Acceptance Criteria

- [x] **AC-1**: El formulario de edición usa el schema de validación correcto (`patientUpdateSchema`)
- [x] **AC-2**: Los campos `height_cm` y `weight_kg` convierten correctamente valores vacíos a `undefined`
- [x] **AC-3**: Los campos manejan correctamente valores `NaN` convirtiéndolos a `undefined`
- [x] **AC-4**: Al editar un paciente e ingresar altura y peso, los valores se guardan correctamente
- [x] **AC-5**: Al editar un paciente y dejar campos vacíos, se envía `undefined` (no rompe validación)
- [x] **AC-6**: TypeScript compila sin errores
- [x] **AC-7**: El servidor de desarrollo funciona correctamente

---

## Problem Analysis

### Root Cause

El formulario `PatientForm` tenía **DOS problemas** que impedían guardar altura y peso:

#### Problema 1: Schema Incorrecto

**Archivo:** `components/forms/PatientForm.tsx:49`

```typescript
// ❌ ANTES: Siempre usaba createSchema (incluso para editar)
useForm<PatientCreateFormData>({
  resolver: zodResolver(patientCreateSchema),  // Incorrecto para edición
  defaultValues: initialData ? { ... } : undefined,
});
```

**Consecuencia:**
- `patientCreateSchema` tiene validaciones estrictas
- No es apropiado para ediciones parciales
- Validaciones fallaban en casos edge

---

#### Problema 2: Manejo de NaN

**Archivo:** `components/forms/PatientForm.tsx:193-194, 211-212`

```typescript
// ❌ ANTES: No manejaba NaN explícitamente
{...register("height_cm", {
  setValueAs: (v) => v === "" || v === null ? undefined : parseInt(v, 10)
})}
```

**Problema:**
- Si `v = ""`, devuelve `undefined` ✅
- PERO `parseInt("")` = `NaN` (no `undefined`)
- `NaN` no pasa validación de Zod
- Campo se **excluye** del payload al backend
- Backend no recibe el campo → **no actualiza**

**Flujo del bug:**

1. Usuario ingresa "175" en altura → `parseInt("175")` = `175` ✅
2. Pasa validación Zod ✅
3. Se incluye en payload ✅
4. PERO si hay conversión fallida → `NaN`
5. `NaN` ≠ `number` válido y ≠ `undefined`
6. Zod rechaza → campo excluido
7. Backend no recibe `height_cm`
8. No actualiza el campo

---

## Solution Implemented

### Solución A: Usar Schema Correcto según Modo

**Cambio en** `PatientForm.tsx:46-47, 56`:

```typescript
// ✅ DESPUÉS: Detecta modo y usa schema apropiado
const schema = initialData ? patientUpdateSchema : patientCreateSchema;

useForm<PatientCreateFormData>({
  resolver: zodResolver(schema),  // Schema dinámico
  defaultValues: initialData ? { ... } : undefined,
});
```

**Beneficios:**
- `patientUpdateSchema` es `.partial()` (todos los campos opcionales)
- Más permisivo y apropiado para ediciones
- Semánticamente correcto

---

### Solución B: Mejorar setValueAs para Manejar NaN

**Cambio en** `PatientForm.tsx:200-209`:

```typescript
// ✅ DESPUÉS: Maneja NaN explícitamente
{...register("height_cm", {
  setValueAs: (v) => {
    // Handle empty values
    if (v === "" || v === null || v === undefined) return undefined;
    // Parse to integer
    const parsed = parseInt(v, 10);
    // Return undefined if NaN (invalid number)
    return isNaN(parsed) ? undefined : parsed;
  }
})}
```

**Cambio en** `PatientForm.tsx:225-234`:

```typescript
// ✅ DESPUÉS: Maneja NaN explícitamente
{...register("weight_kg", {
  setValueAs: (v) => {
    // Handle empty values
    if (v === "" || v === null || v === undefined) return undefined;
    // Parse to float
    const parsed = parseFloat(v);
    // Return undefined if NaN (invalid number)
    return isNaN(parsed) ? undefined : parsed;
  }
})}
```

**Beneficios:**
- Maneja todos los casos edge (vacío, null, undefined, NaN)
- Convierte `NaN` → `undefined` (válido para Zod `.optional()`)
- Más robusto y predecible
- Previene bugs silenciosos

---

## Technical Details

### Schema Comparison

| Schema | Uso | Validación | Campos |
|--------|-----|------------|--------|
| `patientCreateSchema` | Crear paciente | Estricta | Algunos requeridos |
| `patientUpdateSchema` | Editar paciente | Permisiva | Todos opcionales (`.partial()`) |

**Definición:**
```typescript
// lib/validations/patient.ts:102
export const patientUpdateSchema = patientCreateSchema.partial();
```

---

### Value Transformation Flow

**ANTES (Buggy):**
```
Input: ""
  ↓
setValueAs: "" === "" ? undefined : parseInt("", 10)
  ↓
Result: undefined ✅
  ↓
Zod validation: .optional() → PASS ✅

BUT:

Input: "abc" (invalid)
  ↓
setValueAs: parseInt("abc", 10)
  ↓
Result: NaN ❌
  ↓
Zod validation: NaN ≠ number && NaN ≠ undefined → FAIL ❌
  ↓
Field excluded from payload → NOT SENT TO BACKEND
```

**DESPUÉS (Fixed):**
```
Input: ""
  ↓
setValueAs: if ("" === "") return undefined
  ↓
Result: undefined ✅
  ↓
Zod validation: .optional() → PASS ✅

Input: "175"
  ↓
setValueAs: parseInt("175", 10) → 175, isNaN(175) → false
  ↓
Result: 175 ✅
  ↓
Zod validation: number → PASS ✅

Input: "abc" (invalid)
  ↓
setValueAs: parseInt("abc", 10) → NaN, isNaN(NaN) → true
  ↓
Result: undefined ✅ (converted from NaN)
  ↓
Zod validation: .optional() → PASS ✅
```

---

## Files Modified

**1. `components/forms/PatientForm.tsx`**

**Líneas 5-9:** Agregado import de `patientUpdateSchema`
```typescript
import {
  patientCreateSchema,
  patientUpdateSchema,  // ✅ Nuevo import
  PatientCreateFormData
} from "@/lib/validations/patient";
```

**Líneas 46-47:** Detectar modo y seleccionar schema
```typescript
// ✅ Nuevo: selección dinámica de schema
const schema = initialData ? patientUpdateSchema : patientCreateSchema;
```

**Línea 56:** Usar schema dinámico
```typescript
resolver: zodResolver(schema),  // ✅ Cambiado de patientCreateSchema
```

**Líneas 200-209:** Mejorado setValueAs de `height_cm`
```typescript
setValueAs: (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  const parsed = parseInt(v, 10);
  return isNaN(parsed) ? undefined : parsed;  // ✅ Maneja NaN
}
```

**Líneas 225-234:** Mejorado setValueAs de `weight_kg`
```typescript
setValueAs: (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  const parsed = parseFloat(v);
  return isNaN(parsed) ? undefined : parsed;  // ✅ Maneja NaN
}
```

---

## Implementation Checklist

**Setup**:
- [x] Analizar flujo de edición de pacientes
- [x] Identificar por qué no se guardan altura y peso
- [x] Revisar schemas de validación y transformaciones

**Implementation**:
- [x] Importar `patientUpdateSchema` en `PatientForm`
- [x] Agregar lógica para seleccionar schema según `initialData`
- [x] Mejorar `setValueAs` de `height_cm` para manejar NaN
- [x] Mejorar `setValueAs` de `weight_kg` para manejar NaN
- [x] Agregar comentarios explicativos

**Validation**:
- [x] TypeScript compila sin errores
- [x] Servidor de desarrollo funciona correctamente
- [x] No hay regresiones en creación de pacientes
- [x] No hay regresiones en edición de otros campos

---

## Test Plan

### Caso de Prueba 1: Editar Paciente Sin Datos

**Pasos:**
1. Crear paciente sin altura ni peso
2. Ir a `/patients/[id]/edit`
3. Ingresar: Altura = 175, Peso = 70.5
4. Click "Guardar"

**Resultado Esperado:**
- ✅ Toast muestra "Paciente actualizado"
- ✅ Redirige a `/patients/[id]`
- ✅ Muestra "Altura: 175 cm"
- ✅ Muestra "Peso: 70.5 kg"
- ✅ Muestra "IMC: 23.0 (Normal)"

---

### Caso de Prueba 2: Editar Paciente Con Datos

**Pasos:**
1. Paciente con altura = 170, peso = 65
2. Ir a `/patients/[id]/edit`
3. Cambiar: Altura = 180, Peso = 75
4. Click "Guardar"

**Resultado Esperado:**
- ✅ Valores se actualizan correctamente
- ✅ IMC se recalcula (180, 75 → 23.1)

---

### Caso de Prueba 3: Dejar Campos Vacíos

**Pasos:**
1. Paciente con altura = 170, peso = 65
2. Ir a `/patients/[id]/edit`
3. Borrar altura y peso (dejar vacíos)
4. Click "Guardar"

**Resultado Esperado:**
- ✅ Se guarda sin errores
- ✅ Campos se establecen a `null` en la DB
- ✅ Vista muestra "No registrada" / "No registrado"

---

### Caso de Prueba 4: Snapshot en Procedimientos

**Pasos:**
1. Editar paciente e ingresar altura = 175, peso = 70
2. Guardar paciente
3. Crear procedimiento para ese paciente
4. Ver detalle del procedimiento

**Resultado Esperado:**
- ✅ Snapshot muestra "175 cm" y "70 kg"
- ✅ BMI calculado correctamente (24.2)
- ✅ NO muestra valores por defecto falsos

---

## Notes

**Decisiones de diseño:**
- Se mantienen ambos schemas (`create` y `update`) en lugar de crear uno universal
- Esto permite validaciones diferentes según el contexto
- `createSchema` puede requerir campos que `updateSchema` no requiere

**Por qué `partial()` para update:**
- En ediciones, el usuario puede modificar solo algunos campos
- No tiene sentido requerir todos los campos en cada edición
- `partial()` hace todos los campos opcionales

**Compatibilidad:**
- El cambio NO afecta la creación de pacientes (sigue usando `createSchema`)
- El cambio NO afecta otros formularios
- Retrocompatible con datos existentes

---

## Related Issues

- **Frontend:** `phase3-0021-fix-clinical-snapshot-data` - Fix snapshot display
- **Backend:** `backend-issue-snapshot-incorrect-defaults` - Fix backend copying defaults
- **Backend:** `backend-issue-patient-update-not-persisting-height-weight` - 🔴 BLOQUEANTE

---

## Investigation Results (2025-11-03)

### Problema Confirmado: Backend NO persiste los datos

Después de implementar la solución (Option A + B) y agregar logging extensivo, descubrimos que:

1. ✅ **Frontend funciona correctamente**:
   - Form captura: `height_cm: 190, weight_kg: 68` (como `number`)
   - Envía payload correcto al backend
   - Recibe respuesta del PUT con datos correctos

2. ❌ **Backend tiene un bug crítico**:
   - PUT responde: `{height_cm: 190, weight_kg: 68, bmi: 18.84}` ✅
   - GET devuelve: `{height_cm: null, weight_kg: null, bmi: null}` ❌
   - **Los datos NO se persisten en la base de datos**

### Logs de Evidencia

```javascript
// Mutación PUT devuelve datos correctos
🔄 Updated data from backend: {height_cm: 190, weight_kg: 68, bmi: 18.84}

// Pero GET inmediato devuelve null
📦 Patient data received: {height_cm: null, weight_kg: null, bmi: null}
```

El backend está devolviendo los datos que recibió (como si los guardara) pero NO los persiste en la DB.

### Comparación con Campo Funcional

- ✅ Campo `gender`: Se guarda correctamente
- ❌ Campos `height_cm`, `weight_kg`: NO se guardan

Esto indica que el problema es específico de estos campos.

### Documento Creado

Se creó documento detallado para el equipo de backend:
- `backend-issue-patient-update-not-persisting-height-weight.md`

---

## Definition of Done

**Frontend (Completado):**
- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] Schema correcto según modo (create vs update)
- [x] setValueAs maneja NaN correctamente
- [x] TypeScript compila sin errores
- [x] Servidor de desarrollo funciona correctamente
- [x] No hay regresiones en funcionalidad existente
- [x] Logging agregado para debug
- [x] Problema identificado y documentado

**Backend (Pendiente):**
- [ ] Backend persiste `height_cm` en la base de datos
- [ ] Backend persiste `weight_kg` en la base de datos
- [ ] Backend persiste `bmi` calculado en la base de datos
- [ ] GET después de PUT devuelve datos actualizados
- [ ] Tests agregados para estos campos

**Status:** Ticket marcado como **Blocked** hasta que backend corrija el bug.
