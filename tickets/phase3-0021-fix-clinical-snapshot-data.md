# Ticket: Fix Clinical Snapshot Data - Incorrect Patient Properties

**ID**: `phase3-0021-fix-clinical-snapshot-data`
**Phase**: Phase 3 - Gestión de Procedimientos
**Status**: Done
**Priority**: High
**Estimated Time**: 1.5 hours

---

## Description

Corregir dos problemas críticos en el snapshot clínico de los procedimientos:

1. **Bug en propiedades del paciente**: El componente `PhysicalDataStep` usa propiedades incorrectas (`patient.weight` y `patient.height` en lugar de `patient.weight_kg` y `patient.height_cm`), causando que se muestren datos falsos (170 cm, 70 kg) para pacientes sin esos datos.

2. **Información faltante en snapshot**: El snapshot clínico en la vista de detalle del procedimiento no muestra el nombre del paciente ni su género, información esencial para identificación médica.

**Component/Page**:
- `components/forms/wizard-steps/PhysicalDataStep.tsx`
- `app/(dashboard)/procedures/[id]/page.tsx`

**User Story**: Como cirujano revisando un procedimiento, necesito ver datos clínicos precisos del paciente al momento de la cirugía, incluyendo su nombre, género, edad, peso, altura y BMI, con indicaciones claras cuando no hay datos registrados.

---

## Acceptance Criteria

- [x] **AC-1**: El componente `PhysicalDataStep` usa las propiedades correctas (`weight_kg` y `height_cm`)
- [x] **AC-2**: El snapshot clínico muestra el nombre completo del paciente
- [x] **AC-3**: El snapshot clínico muestra el género del paciente
- [x] **AC-4**: Campos sin datos muestran "No registrado/a" en lugar de ocultarse o mostrar valores falsos
- [x] **AC-5**: El BMI se calcula correctamente usando las propiedades correctas
- [x] **AC-6**: Los pacientes sin peso/altura mantienen esa característica (no se generan valores por defecto)
- [x] **AC-7**: TypeScript compila sin errores
- [x] **AC-8**: La UI muestra los datos correctamente en desarrollo

---

## Technical Notes

### Root Cause Analysis

**Problema 1: Propiedades incorrectas en PhysicalDataStep**

**Archivo:** `components/forms/wizard-steps/PhysicalDataStep.tsx`

```typescript
// ❌ ANTES (líneas 66-67):
const bmi =
  patient.weight && patient.height  // Propiedades que NO existen
    ? (patient.weight / Math.pow(patient.height / 100, 2)).toFixed(1)
    : null;

// ❌ ANTES (líneas 138-142):
value={patient.weight ? `${patient.weight} kg` : "No disponible"}
value={patient.height ? `${patient.height} cm` : "No disponible"}
```

**El tipo `Patient` real tiene:**
- ✅ `weight_kg` (no `weight`)
- ✅ `height_cm` (no `height`)

**Consecuencia:** Como `patient.weight` y `patient.height` son `undefined`, probablemente se enviaban valores por defecto al backend (170, 70), generando datos incorrectos.

---

**Problema 2: Información incompleta en snapshot**

El snapshot solo mostraba edad, altura, peso y BMI. Faltaban:
- ❌ Nombre del paciente
- ❌ Género del paciente

**Solución:**
- Usar hook `usePatient` para obtener datos completos del paciente
- Agregar función `getGenderLabel` para formatear género
- Reestructurar UI para mostrar nombre y género

---

### Implementation Details

#### 1. Fix PhysicalDataStep.tsx

**Cambios realizados:**

```typescript
// ✅ LÍNEA 66-68: Propiedades corregidas
const bmi =
  patient.weight_kg && patient.height_cm
    ? (patient.weight_kg / Math.pow(patient.height_cm / 100, 2)).toFixed(1)
    : null;

// ✅ LÍNEAS 138-142: Displays corregidos
value={patient.weight_kg ? `${patient.weight_kg} kg` : "No disponible"}
value={patient.height_cm ? `${patient.height_cm} cm` : "No disponible"}
```

---

#### 2. Enhance Procedure Detail Snapshot

**Archivo:** `app/(dashboard)/procedures/[id]/page.tsx`

**A. Agregar import y query:**

```typescript
import { usePatient } from "@/lib/queries/patients";

// En el componente:
const { data: patient } = usePatient(procedure?.patient_id || "", {
  enabled: !!procedure?.patient_id
});
```

**B. Agregar helper function:**

```typescript
const getGenderLabel = (gender: string) => {
  switch (gender) {
    case "male": return "Masculino";
    case "female": return "Femenino";
    case "other": return "Otro";
    case "unknown": return "Desconocido";
    default: return gender;
  }
};
```

**C. Reestructurar snapshot clínico:**

```typescript
{/* Patient Name */}
{patient && (
  <div className="mb-3 pb-3 border-b">
    <p className="text-muted-foreground text-xs">Paciente</p>
    <p className="font-semibold text-base">{patient.full_name}</p>
  </div>
)}

{/* Gender */}
{patient && (
  <div>
    <p className="text-muted-foreground">Género</p>
    <p className="font-medium">{getGenderLabel(patient.gender)}</p>
  </div>
)}

{/* Age, Height, Weight, BMI - Siempre mostrados */}
<div>
  <p className="text-muted-foreground">Altura</p>
  <p className="font-medium">
    {procedure.patient_height_cm !== null ? (
      `${procedure.patient_height_cm} cm`
    ) : (
      <span className="text-muted-foreground">No registrada</span>
    )}
  </p>
</div>
```

---

### Types Reference

**Patient Interface:**
```typescript
export interface Patient {
  id: string;
  full_name: string;
  gender: Gender; // 'male' | 'female' | 'other' | 'unknown'
  height_cm?: number;  // ✅ Correcto
  weight_kg?: number;  // ✅ Correcto
  bmi?: number;
  // ... otros campos
}
```

**Procedure Interface:**
```typescript
export interface Procedure {
  patient_id: string;
  patient_height_cm: number | null;  // Snapshot at surgery time
  patient_weight_kg: number | null;  // Snapshot at surgery time
  patient_age: number | null;
  patient_age_unit: string | null;
  patient_age_range: string | null;
  patient_bmi: number | null;
  // ... otros campos
}
```

---

## Implementation Checklist

**Setup**:
- [x] Revisar tipos de `Patient` y `Procedure`
- [x] Identificar propiedades incorrectas en `PhysicalDataStep`
- [x] Verificar datos actuales en procedimientos existentes

**Implementation**:
- [x] Corregir cálculo de BMI en `PhysicalDataStep.tsx` (línea 66)
- [x] Corregir displays de peso y altura en `PhysicalDataStep.tsx` (líneas 138-142)
- [x] Agregar import de `usePatient` en `procedures/[id]/page.tsx`
- [x] Agregar query para obtener datos del paciente
- [x] Crear función `getGenderLabel` helper
- [x] Agregar sección de nombre del paciente en snapshot
- [x] Agregar campo de género en snapshot
- [x] Cambiar todos los campos a mostrar "No registrado/a" en lugar de ocultarse
- [x] Mantener estructura de grid 2 columnas

**Validation**:
- [x] Verificar que pacientes sin peso/altura muestran "No registrado"
- [x] Verificar que pacientes CON datos muestran valores correctos
- [x] Verificar que nombre del paciente se muestra correctamente
- [x] Verificar que género se muestra correctamente
- [x] TypeScript compila sin errores
- [x] Servidor de desarrollo funciona correctamente

---

## Notes

**Decisiones de diseño**:
- Se usa `usePatient` para obtener nombre y género en lugar de agregarlos al tipo `Procedure`, ya que el API no devuelve esos campos en el detalle del procedimiento
- Se mantiene la diferencia entre datos del paciente actual (`patient`) y snapshot clínico (`procedure.patient_*`)
- "No registrado/a" es más claro que ocultar campos, permite al usuario identificar qué datos faltan

**UX Improvements**:
- Nombre del paciente destacado en la parte superior del snapshot
- Género agregado para identificación médica completa
- Campos siempre visibles mejoran la predictibilidad de la UI
- Grid de 2 columnas mantiene diseño compacto y legible

**Data Integrity**:
- El snapshot clínico (`patient_height_cm`, `patient_weight_kg`, etc.) representa el estado del paciente AL MOMENTO de la cirugía
- Los datos del paciente actual (`patient.height_cm`, `patient.weight_kg`) pueden haber cambiado desde entonces
- Esta diferencia es intencional y médicamente importante

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] PhysicalDataStep usa propiedades correctas (`weight_kg`, `height_cm`)
- [x] Snapshot clínico muestra nombre y género del paciente
- [x] Campos vacíos muestran "No registrado/a"
- [x] TypeScript compila sin errores
- [x] Servidor de desarrollo funcionando correctamente
- [x] No hay regresiones en funcionalidad existente
- [x] Ticket status actualizado a "Done"
