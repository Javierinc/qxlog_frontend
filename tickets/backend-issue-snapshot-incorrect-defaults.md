# Backend Issue: Clinical Snapshot Copying Incorrect Default Values

**Issue Type**: Bug - Data Integrity
**Priority**: High
**Affected Version**: API v1.4.2+
**Component**: Backend - Procedure Creation Endpoint

---

## Problem Description

Al crear un procedimiento mediante `POST /api/v1/procedures`, el backend está copiando valores **incorrectos** (170 cm, 70 kg, BMI 24.2) al snapshot clínico cuando el paciente **NO tiene** esos datos registrados (valores son `null` en la tabla `patients`).

**Comportamiento Esperado (según API Contract v1.4.2):**
> "Al crear un procedimiento, se copian automáticamente los datos clínicos actuales del paciente"

Si el paciente tiene `height_cm = null` y `weight_kg = null`, el snapshot del procedimiento debería tener:
- `patient_height_cm = null`
- `patient_weight_kg = null`
- `patient_bmi = null`

**Comportamiento Actual:**
Cuando el paciente tiene valores `null`, el snapshot del procedimiento almacena:
- `patient_height_cm = 170`
- `patient_weight_kg = 70`
- `patient_bmi = 24.2`

---

## Evidence / Reproducción

### Caso Real Observado:

**Procedimiento ID:** `3d3ec662-ee64-4fb2-bedd-4c6bc5c0657d`

**Datos del paciente en tabla `patients`:**
```sql
SELECT id, full_name, height_cm, weight_kg, bmi
FROM patients
WHERE id = (SELECT patient_id FROM procedures WHERE id = '3d3ec662-ee64-4fb2-bedd-4c6bc5c0657d');

-- Resultado esperado:
-- height_cm: NULL
-- weight_kg: NULL
-- bmi: NULL
```

**Datos guardados en tabla `procedures` (snapshot):**
```sql
SELECT patient_height_cm, patient_weight_kg, patient_bmi
FROM procedures
WHERE id = '3d3ec662-ee64-4fb2-bedd-4c6bc5c0657d';

-- Resultado actual (INCORRECTO):
-- patient_height_cm: 170
-- patient_weight_kg: 70
-- patient_bmi: 24.2
```

### Pasos para Reproducir:

1. Crear un paciente SIN datos antropométricos:
   ```json
   POST /api/v1/patients
   {
     "full_name": "Test Patient",
     "gender": "male",
     "date_of_birth": "1990-01-01"
     // NO incluir height_cm ni weight_kg
   }
   ```

2. Crear un procedimiento para ese paciente:
   ```json
   POST /api/v1/procedures
   {
     "patient_id": "{patient_id_del_paso_1}",
     "procedure_category": "electiva",
     "procedure_names": ["Test Procedure"],
     "diagnosis": "Test",
     "asa_classification": "II",
     "health_regime": "publico",
     "surgery_date": "2025-11-01T12:00:00Z",
     "duration_minutes": 60
   }
   ```

3. Consultar el procedimiento creado:
   ```json
   GET /api/v1/procedures/{procedure_id}
   ```

4. **Resultado incorrecto observado:**
   ```json
   {
     "patient_height_cm": 170,    // ❌ Debería ser null
     "patient_weight_kg": 70,      // ❌ Debería ser null
     "patient_bmi": 24.2           // ❌ Debería ser null
   }
   ```

---

## Root Cause Hypothesis

### Hipótesis 1: Valores por defecto en el backend
El código Python del backend podría estar usando valores por defecto cuando detecta `None`:

```python
# ❌ INCORRECTO (posible código actual):
patient_height = patient.height_cm or 170  # Usa 170 si es None
patient_weight = patient.weight_kg or 70   # Usa 70 si es None

# ✅ CORRECTO (debería ser):
patient_height = patient.height_cm  # Mantiene None si es None
patient_weight = patient.weight_kg  # Mantiene None si es None
```

### Hipótesis 2: Valores hardcoded en la lógica de snapshot
Podría haber lógica que asume valores "promedio" para pacientes sin datos:

```python
# ❌ INCORRECTO:
if patient.height_cm is None:
    snapshot_height = 170  # Valor "promedio"
else:
    snapshot_height = patient.height_cm

# ✅ CORRECTO:
snapshot_height = patient.height_cm  # Puede ser None
```

### Hipótesis 3: Migración con valores por defecto
La migración de base de datos podría tener constraints con defaults:

```sql
-- ❌ INCORRECTO:
ALTER TABLE procedures
ADD COLUMN patient_height_cm INTEGER DEFAULT 170;

-- ✅ CORRECTO:
ALTER TABLE procedures
ADD COLUMN patient_height_cm INTEGER DEFAULT NULL;
```

---

## Expected Behavior (API Contract v1.4.2)

Según `docs/api-contract.md` líneas 3252-3256:

```
**Comportamiento:**
- Al crear un procedimiento, se copian automáticamente los datos clínicos actuales del paciente
- Los datos del snapshot son **inmutables** - no cambian si el paciente se actualiza después
- Si el paciente no tiene datos clínicos al momento de la cirugía, se almacenan como `null`
- Permite análisis preciso del estado del paciente en cada intervención quirúrgica
```

**Regla de negocio:**
- `patient.height_cm = null` → `procedure.patient_height_cm = null`
- `patient.weight_kg = null` → `procedure.patient_weight_kg = null`
- `patient.bmi = null` → `procedure.patient_bmi = null`

El BMI solo debe calcularse si AMBOS valores (peso y altura) existen en el paciente.

---

## Impact

### Severidad: **Alta**

**Problemas causados:**

1. **Integridad de datos médicos comprometida**
   - Los procedimientos muestran datos antropométricos falsos
   - Imposible distinguir entre pacientes sin datos vs pacientes con esos valores específicos
   - Análisis estadísticos sesgados por datos ficticios

2. **Experiencia de usuario confusa**
   - Frontend muestra "170 cm, 70 kg, BMI 24.2" para pacientes sin datos
   - Usuario no puede confiar en la precisión del snapshot clínico
   - Potencial riesgo en decisiones médicas basadas en datos incorrectos

3. **Violación del contrato API**
   - El comportamiento actual no cumple la especificación documentada
   - Inconsistencia entre documentación y implementación

**Procedimientos afectados:**
- Todos los procedimientos creados para pacientes sin datos antropométricos
- Especialmente común en:
  - Pacientes pediátricos de urgencia
  - Pacientes registrados rápidamente sin datos completos
  - Pacientes antiguos migrados sin datos históricos

---

## Requested Fix

### Archivo Sospechoso
Probablemente en: `backend/app/api/v1/endpoints/procedures.py` o similar

### Cambio Requerido

**ANTES (código hipotético incorrecto):**
```python
def create_procedure(...):
    # Copiar snapshot del paciente
    patient = get_patient(patient_id)

    procedure_data = {
        # ... otros campos ...
        "patient_height_cm": patient.height_cm or 170,  # ❌ Valores por defecto
        "patient_weight_kg": patient.weight_kg or 70,   # ❌
        "patient_bmi": calculate_bmi(
            patient.height_cm or 170,
            patient.weight_kg or 70
        ) if patient.height_cm or patient.weight_kg else None
    }
```

**DESPUÉS (código correcto esperado):**
```python
def create_procedure(...):
    # Copiar snapshot del paciente tal como está
    patient = get_patient(patient_id)

    procedure_data = {
        # ... otros campos ...
        "patient_height_cm": patient.height_cm,  # ✅ Mantiene None si es None
        "patient_weight_kg": patient.weight_kg,  # ✅ Mantiene None si es None
        "patient_bmi": calculate_bmi(patient.height_cm, patient.weight_kg)
                       if patient.height_cm and patient.weight_kg
                       else None  # ✅ Solo calcula si ambos existen
    }
```

### Validación Sugerida

Agregar test unitario:

```python
def test_create_procedure_with_patient_without_anthropometric_data():
    """Test que el snapshot mantiene None cuando el paciente no tiene datos"""
    # Crear paciente sin datos antropométricos
    patient = create_patient(
        full_name="Test Patient",
        gender="male",
        height_cm=None,  # Explícitamente None
        weight_kg=None   # Explícitamente None
    )

    # Crear procedimiento
    procedure = create_procedure(
        patient_id=patient.id,
        # ... otros campos requeridos ...
    )

    # Verificar que el snapshot tiene None, no valores por defecto
    assert procedure.patient_height_cm is None, \
        "Snapshot height debe ser None cuando el paciente no tiene altura"
    assert procedure.patient_weight_kg is None, \
        "Snapshot weight debe ser None cuando el paciente no tiene peso"
    assert procedure.patient_bmi is None, \
        "Snapshot BMI debe ser None cuando faltan datos para calcularlo"
```

---

## Additional Notes

### Datos Históricos Corruptos

Los procedimientos ya creados con datos incorrectos **NO deberían** modificarse automáticamente porque:
- El snapshot es inmutable por diseño
- Cambiar datos históricos violaría la integridad del registro médico

**Opciones para datos históricos:**
1. **Dejar como están** - Los procedimientos viejos mantienen los valores incorrectos como registro histórico del bug
2. **Script de migración manual** - Corregir solo casos obviamente incorrectos (ej: todos los pacientes con exactamente 170/70)
3. **Feature de "Recalcular Snapshot"** - Permitir al cirujano manualmente recalcular el snapshot desde el paciente actual (frontend feature)

### Migration Checklist

- [ ] Identificar el archivo backend donde se crea el procedimiento
- [ ] Verificar que no hay valores por defecto (170, 70) hardcoded
- [ ] Asegurar que `None`/`null` se preserva al copiar del paciente
- [ ] Verificar que el cálculo de BMI solo ocurre cuando ambos valores existen
- [ ] Agregar test unitario para el caso de paciente sin datos
- [ ] Documentar el fix en changelog
- [ ] Considerar estrategia para datos históricos corruptos

---

## Related Issues

- Frontend ya corregido en: `phase3-0021-fix-clinical-snapshot-data`
  - PhysicalDataStep ahora lee correctamente `weight_kg` y `height_cm`
  - Snapshot UI muestra correctamente "No registrado" para valores `null`
  - Se agregaron nombre y género del paciente al snapshot visual

---

## Contact

**Reported by:** Frontend Team
**Date:** 2025-11-02
**Frontend Ticket:** `phase3-0021-fix-clinical-snapshot-data`
