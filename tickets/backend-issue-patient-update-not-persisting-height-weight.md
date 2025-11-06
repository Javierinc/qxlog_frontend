# Backend Issue: PUT /patients/{id} No Persiste height_cm y weight_kg

**Severidad**: 🔴 CRÍTICA
**Endpoint**: `PUT /patients/{id}`
**Fecha Detectada**: 2025-11-03
**Reportado por**: Frontend Team

---

## Resumen del Problema

El endpoint `PUT /patients/{id}` **devuelve datos correctos en la respuesta** pero **NO persiste** los campos `height_cm` y `weight_kg` en la base de datos.

### Comportamiento Actual (Incorrecto)

```
1. Frontend envía: PUT /patients/{id} con {height_cm: 190, weight_kg: 68}
2. Backend responde: 200 OK con {height_cm: 190, weight_kg: 68, bmi: 18.84} ✅
3. Frontend hace: GET /patients/{id}
4. Backend responde: {height_cm: null, weight_kg: null, bmi: null} ❌
```

**El backend está devolviendo los datos que recibió (como si los guardara), pero en realidad NO los persiste en la base de datos.**

---

## Evidencia de Logs

### Log 1: Mutación PUT devuelve datos correctos
```javascript
🔄 Mutation success, invalidating queries for patient: a50e0966-7e08-4f5d-8574-e7b91365e240
🔄 Updated data from backend: {height_cm: 190, weight_kg: 68, bmi: 18.84}
```
✅ La respuesta del PUT incluye los valores actualizados

---

### Log 2: GET inmediato devuelve null
```javascript
🔍 Fetching patient data for ID: a50e0966-7e08-4f5d-8574-e7b91365e240
📦 Patient data received: {height_cm: null, weight_kg: null, bmi: null}
```
❌ El GET devuelve valores `null` (no se persistieron)

---

### Log 3: Payload enviado al backend
```javascript
📡 Mutation sending to API: {
  full_name: "Joel Nuñez",
  rut: "9232110-K",
  date_of_birth: "1962-04-20",
  gender: "male",
  height_cm: 190,
  weight_kg: 68
}
📡 height_cm in payload: 190 type: number
📡 weight_kg in payload: 68 type: number
```
✅ El frontend envía los datos correctamente como `number`

---

### Log 4: Respuesta del backend (PUT)
```javascript
✅ API response: {
  id: "a50e0966-7e08-4f5d-8574-e7b91365e240",
  full_name: "Joel Nuñez",
  rut: "9232110-K",
  date_of_birth: "1962-04-20",
  gender: "male",
  age: 63,
  age_range: "adulto",
  age_unit: null,
  bmi: 18.84,
  created_at: "2025-11-02T23:40:00.139537",
  updated_at: "2025-11-03T00:05:05.740883",
  height_cm: 190,    // ✅ Presente en respuesta PUT
  weight_kg: 68      // ✅ Presente en respuesta PUT
}
```
✅ El backend **calcula el BMI correctamente** (18.84) y lo devuelve
✅ El backend **actualiza el timestamp** `updated_at`
❌ PERO no persiste `height_cm` y `weight_kg` en la DB

---

## Análisis Técnico

### ¿Qué está funcionando?
1. ✅ El backend **recibe** correctamente `height_cm` y `weight_kg`
2. ✅ El backend **calcula** correctamente el BMI (18.84 = 68 / (1.9)²)
3. ✅ El backend **actualiza** el timestamp `updated_at`
4. ✅ El backend **devuelve** los datos en la respuesta del PUT

### ¿Qué NO está funcionando?
1. ❌ El backend **NO persiste** `height_cm` en la base de datos
2. ❌ El backend **NO persiste** `weight_kg` en la base de datos
3. ❌ El backend **NO persiste** `bmi` calculado en la base de datos

---

## Causas Posibles

### Hipótesis 1: Campos No Incluidos en UPDATE Statement
El SQL UPDATE podría estar excluyendo estos campos:

```python
# ❌ INCORRECTO: No incluye height_cm y weight_kg
UPDATE patients
SET full_name = ?, rut = ?, date_of_birth = ?, gender = ?, updated_at = ?
WHERE id = ?

# ✅ CORRECTO: Debe incluir todos los campos
UPDATE patients
SET full_name = ?, rut = ?, date_of_birth = ?, gender = ?,
    height_cm = ?, weight_kg = ?, bmi = ?, updated_at = ?
WHERE id = ?
```

---

### Hipótesis 2: Validación Incorrecta
El endpoint podría estar validando incorrectamente y descartando los campos:

```python
# ❌ INCORRECTO: Descarta campos que no están en la lista permitida
allowed_fields = ['full_name', 'rut', 'date_of_birth', 'gender']
update_data = {k: v for k, v in data.items() if k in allowed_fields}

# ✅ CORRECTO: Debe incluir height_cm y weight_kg
allowed_fields = ['full_name', 'rut', 'date_of_birth', 'gender', 'height_cm', 'weight_kg']
```

---

### Hipótesis 3: Problema de Commit/Transacción
El endpoint podría no estar haciendo commit de la transacción:

```python
# ❌ INCORRECTO: Sin commit
db.query(update_statement)
return patient  # Devuelve datos sin persistir

# ✅ CORRECTO: Con commit
db.query(update_statement)
db.commit()  # Persiste los cambios
return patient
```

---

### Hipótesis 4: Response Construida Manualmente
El endpoint podría estar devolviendo los datos que recibió en lugar de los datos de la DB:

```python
# ❌ INCORRECTO: Devuelve datos del request
def update_patient(id, data):
    # ... intenta actualizar pero falla silenciosamente ...
    return {**existing_patient, **data}  # Devuelve merged data sin verificar DB

# ✅ CORRECTO: Devuelve datos de la DB después del update
def update_patient(id, data):
    db.query(update_statement, data)
    db.commit()
    return db.query(select_statement, id)  # Re-fetch desde DB
```

---

## Comparación con Campo Funcional

**Nota importante:** El campo `gender` SÍ se guarda correctamente en la misma edición.

### ✅ Campo que FUNCIONA: `gender`
```
Frontend envía: gender: "male"
PUT responde: gender: "male"
GET devuelve: gender: "male"
```

### ❌ Campos que NO FUNCIONAN: `height_cm`, `weight_kg`
```
Frontend envía: height_cm: 190, weight_kg: 68
PUT responde: height_cm: 190, weight_kg: 68
GET devuelve: height_cm: null, weight_kg: null
```

**Esto sugiere que el problema es específico de estos campos, no un problema general de UPDATE.**

---

## Pasos para Reproducir

1. Crear un paciente sin `height_cm` ni `weight_kg` (valores `null`)
2. Editar el paciente con:
   ```json
   PUT /patients/{id}
   {
     "full_name": "Joel Nuñez",
     "rut": "9232110-K",
     "date_of_birth": "1962-04-20",
     "gender": "male",
     "height_cm": 190,
     "weight_kg": 68
   }
   ```
3. Verificar respuesta del PUT (incluirá `height_cm: 190, weight_kg: 68, bmi: 18.84`)
4. Hacer `GET /patients/{id}` inmediatamente después
5. **Resultado actual**: `height_cm: null, weight_kg: null, bmi: null`
6. **Resultado esperado**: `height_cm: 190, weight_kg: 68, bmi: 18.84`

---

## Impacto

- 🔴 **Severidad CRÍTICA**: Funcionalidad core no funciona
- 📊 **Usuarios afectados**: Todos los cirujanos que intenten actualizar datos antropométricos
- 🚫 **Workaround**: No existe workaround desde el frontend
- 📈 **Datos perdidos**: Todos los intentos de actualizar altura/peso se pierden

---

## Request para Backend Team

Por favor investigar y corregir:

1. ✅ Verificar que `height_cm` y `weight_kg` estén incluidos en el UPDATE statement
2. ✅ Verificar que la transacción haga commit correctamente
3. ✅ Verificar que no haya validación que descarte estos campos
4. ✅ Verificar que la respuesta provenga de la DB (no del request)
5. ✅ Agregar tests para estos campos en el endpoint de UPDATE

---

## Información Adicional

**Paciente de prueba:**
- ID: `a50e0966-7e08-4f5d-8574-e7b91365e240`
- Nombre: Joel Nuñez
- RUT: 9232110-K

**Endpoint:**
- `PUT /patients/a50e0966-7e08-4f5d-8574-e7b91365e240`

**Estado del frontend:**
- ✅ Frontend envía datos correctamente (verificado con logs)
- ✅ Frontend recibe respuesta correctamente (verificado con logs)
- ✅ Frontend invalida cache correctamente (verificado con logs)
- ✅ Frontend refetchea datos correctamente (verificado con logs)

**El problema es 100% del backend.**

---

## Timeline de Investigación

1. **2025-11-03 00:00** - Usuario reporta que edición no guarda altura/peso
2. **2025-11-03 00:05** - Implementamos fix en frontend (schema + setValueAs)
3. **2025-11-03 00:10** - Usuario confirma que problema persiste
4. **2025-11-03 00:15** - Agregamos logging extensivo
5. **2025-11-03 00:20** - **Descubrimos que PUT devuelve datos correctos pero GET devuelve null**
6. **2025-11-03 00:25** - Confirmado: problema del backend, no del frontend

---

## Documentos Relacionados

- **Ticket Frontend**: `phase3-0022-fix-patient-edit-not-saving-height-weight.md` (Marcado como Done, pero bloqueado por backend)
- **Otro Issue Backend**: `backend-issue-snapshot-incorrect-defaults.md` (Relacionado con defaults incorrectos)

---

**Prioridad**: 🔴 URGENTE - Bloquea funcionalidad core de edición de pacientes
