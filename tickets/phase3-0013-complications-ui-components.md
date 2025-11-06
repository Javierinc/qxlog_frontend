# Ticket: Complications System - UI Components

**ID**: `phase3-0013-complications-ui-components`
**Phase**: Phase 3 - Core Features (Procedures) - Complications v1.5.0
**Status**: Done
**Priority**: High
**Estimated Time**: 4 hours

---

## Description

Crear todos los componentes de UI para el sistema de complicaciones: formulario de creación/edición, lista de complicaciones con filtros, resumen estadístico, y modal de gestión. Estos componentes serán reutilizables y se integrarán en la vista de detalle del procedimiento.

**Component/Page**:
- `components/complications/ComplicationForm.tsx` (nuevo)
- `components/complications/ComplicationList.tsx` (nuevo)
- `components/complications/ComplicationSummary.tsx` (nuevo)
- `components/complications/ComplicationModal.tsx` (nuevo)
- `components/complications/ComplicationBadge.tsx` (nuevo)
- `components/complications/index.ts` (barrel export)

**User Story**: Como usuario médico, necesito una interfaz clara y organizada para registrar, visualizar y gestionar complicaciones de procedimientos quirúrgicos usando la clasificación Clavien-Dindo.

---

## Acceptance Criteria

### ComplicationForm
- [x] **AC-1**: Formulario muestra todos los campos requeridos: tipo, grado, detalles, tratamiento, categoría temporal
- [x] **AC-2**: Select de grado Clavien-Dindo muestra label y descripción de cada grado
- [x] **AC-3**: Select de categoría temporal muestra labels en español
- [x] **AC-4**: Campo `duration_days` solo es requerido si `is_resolved` es true
- [x] **AC-5**: Validación en tiempo real con mensajes de error claros
- [x] **AC-6**: Soporta modo "create" y "edit" con datos iniciales
- [x] **AC-7**: Botones "Guardar" y "Cancelar" funcionan correctamente

### ComplicationList
- [x] **AC-8**: Muestra tabla/cards con todas las complicaciones del procedimiento
- [x] **AC-9**: Badge de grado Clavien-Dindo con color según severidad
- [x] **AC-10**: Badge de categoría temporal (Intraoperatoria/Postop/30 días)
- [x] **AC-11**: Badge de estado (Resuelta/Activa) con colores distintivos
- [x] **AC-12**: Filtros funcionan: por grado, por timing, por estado resuelto/activo
- [x] **AC-13**: Acciones disponibles: Ver detalle, Editar, Marcar como resuelta, Eliminar
- [x] **AC-14**: Estado vacío muestra mensaje "Sin complicaciones registradas"
- [x] **AC-15**: Confirmación antes de eliminar complicación

### ComplicationSummary
- [x] **AC-16**: Muestra total de complicaciones, resueltas, y activas
- [x] **AC-17**: Muestra grado más severo con badge destacado
- [x] **AC-18**: Distribución por grado (I, II, IIIa, IIIb, IVa, IVb, V) con contadores
- [x] **AC-19**: Distribución por timing con contadores
- [x] **AC-20**: Design responsive (mobile y desktop)

### ComplicationModal
- [x] **AC-21**: Modal para crear nueva complicación
- [x] **AC-22**: Modal para editar complicación existente
- [x] **AC-23**: Modal para marcar como resuelta (solicita duration_days)
- [x] **AC-24**: Loading state durante submit
- [x] **AC-25**: Manejo de errores con toast/alerts
- [x] **AC-26**: Cierra automáticamente después de éxito

### ComplicationBadge
- [x] **AC-27**: Badge de grado con colores correctos (verde→amarillo→naranja→rojo→negro)
- [x] **AC-28**: Badge de timing con iconos/colores distintivos
- [x] **AC-29**: Badge de estado (Resuelta=verde, Activa=rojo)
- [x] **AC-30**: Tooltips informativos en hover

---

## Technical Notes

### ComplicationForm Component

```typescript
// components/complications/ComplicationForm.tsx

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { complicationCreateSchema, type ComplicationFormData } from "@/lib/validations/complication";
import { CLAVIEN_DINDO_INFO, TIMING_CATEGORY_LABELS } from "@/lib/constants/clavien-dindo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import type { Complication } from "@/types/complication";

interface ComplicationFormProps {
  mode?: "create" | "edit";
  initialData?: Complication;
  onSubmit: (data: ComplicationFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ComplicationForm({
  mode = "create",
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false
}: ComplicationFormProps) {
  const form = useForm<ComplicationFormData>({
    resolver: zodResolver(complicationCreateSchema),
    defaultValues: initialData || {
      complication_type: "",
      clavien_dindo_grade: undefined,
      details: "",
      treatment_required: "",
      timing_category: undefined,
      duration_days: null,
      is_resolved: false,
      comments: ""
    }
  });

  const isResolved = form.watch("is_resolved");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Complication Type */}
      <FormField
        control={form.control}
        name="complication_type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tipo de Complicación *</FormLabel>
            <FormControl>
              <Input placeholder="Ej: Sangrado postoperatorio, Infección de sitio quirúrgico" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Clavien-Dindo Grade */}
      <FormField
        control={form.control}
        name="clavien_dindo_grade"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Clasificación Clavien-Dindo *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione el grado de severidad" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {Object.entries(CLAVIEN_DINDO_INFO).map(([grade, info]) => (
                  <SelectItem key={grade} value={grade}>
                    <div className="flex flex-col">
                      <span className="font-semibold">{info.label}</span>
                      <span className="text-xs text-muted-foreground">{info.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Timing Category */}
      <FormField
        control={form.control}
        name="timing_category"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Momento de la Complicación *</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione cuándo ocurrió" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {Object.entries(TIMING_CATEGORY_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Details */}
      <FormField
        control={form.control}
        name="details"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Detalles de la Complicación *</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describa en detalle la complicación, cómo se presentó, hallazgos clínicos..."
                className="min-h-[120px]"
                {...field}
              />
            </FormControl>
            <FormDescription>Mínimo 10 caracteres, máximo 2000</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Treatment Required */}
      <FormField
        control={form.control}
        name="treatment_required"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tratamiento Realizado *</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describa el tratamiento, intervenciones, medicamentos utilizados..."
                className="min-h-[100px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Is Resolved */}
      <FormField
        control={form.control}
        name="is_resolved"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>Complicación Resuelta</FormLabel>
              <FormDescription>
                Marque si la complicación ya fue resuelta completamente
              </FormDescription>
            </div>
          </FormItem>
        )}
      />

      {/* Duration Days (conditional) */}
      {isResolved && (
        <FormField
          control={form.control}
          name="duration_days"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Duración (días) *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="365"
                  placeholder="Ej: 7"
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                />
              </FormControl>
              <FormDescription>
                Requerido cuando se marca como resuelta. Días desde inicio hasta resolución.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Comments */}
      <FormField
        control={form.control}
        name="comments"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Comentarios Adicionales (Opcional)</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Observaciones, evolución, consideraciones especiales..."
                className="min-h-[80px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : mode === "create" ? "Crear Complicación" : "Guardar Cambios"}
        </Button>
      </div>
    </form>
  );
}
```

### ComplicationBadge Component

```typescript
// components/complications/ComplicationBadge.tsx

import { Badge } from "@/components/ui/badge";
import { getClavienDindoColor, CLAVIEN_DINDO_INFO, TIMING_CATEGORY_LABELS } from "@/lib/constants/clavien-dindo";
import { cn } from "@/lib/utils";

interface GradeBadgeProps {
  grade: string;
  showLabel?: boolean;
}

export function GradeBadge({ grade, showLabel = true }: GradeBadgeProps) {
  const info = CLAVIEN_DINDO_INFO[grade];
  const color = getClavienDindoColor(grade);

  const colorClasses = {
    green: "bg-green-100 text-green-800 border-green-300",
    yellow: "bg-yellow-100 text-yellow-800 border-yellow-300",
    orange: "bg-orange-100 text-orange-800 border-orange-300",
    red: "bg-red-100 text-red-800 border-red-300",
    black: "bg-gray-900 text-white border-gray-900"
  };

  return (
    <Badge className={cn("font-semibold", colorClasses[color])} title={info?.description}>
      {showLabel ? info?.label : grade}
    </Badge>
  );
}

interface TimingBadgeProps {
  timing: string;
}

export function TimingBadge({ timing }: TimingBadgeProps) {
  const label = TIMING_CATEGORY_LABELS[timing] || timing;

  const colorClasses = {
    intraoperative: "bg-purple-100 text-purple-800",
    immediate_postop: "bg-blue-100 text-blue-800",
    "30day_followup": "bg-indigo-100 text-indigo-800"
  };

  return (
    <Badge className={colorClasses[timing] || "bg-gray-100 text-gray-800"}>
      {label}
    </Badge>
  );
}

interface StatusBadgeProps {
  isResolved: boolean;
}

export function StatusBadge({ isResolved }: StatusBadgeProps) {
  return (
    <Badge className={isResolved ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
      {isResolved ? "Resuelta" : "Activa"}
    </Badge>
  );
}
```

### ComplicationList Component Structure

```typescript
// components/complications/ComplicationList.tsx

"use client";

import { useState } from "react";
import { GradeBadge, TimingBadge, StatusBadge } from "./ComplicationBadge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { AlertDialog } from "@/components/ui/alert-dialog";
import type { Complication } from "@/types/complication";

interface ComplicationListProps {
  complications: Complication[];
  onEdit: (complication: Complication) => void;
  onMarkResolved: (complication: Complication) => void;
  onDelete: (complicationId: string) => void;
}

export function ComplicationList({
  complications,
  onEdit,
  onMarkResolved,
  onDelete
}: ComplicationListProps) {
  const [gradeFilter, setGradeFilter] = useState<string | null>(null);
  const [timingFilter, setTimingFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<boolean | null>(null);

  // Filter logic
  const filteredComplications = complications.filter(comp => {
    if (gradeFilter && comp.clavien_dindo_grade !== gradeFilter) return false;
    if (timingFilter && comp.timing_category !== timingFilter) return false;
    if (statusFilter !== null && comp.is_resolved !== statusFilter) return false;
    return true;
  });

  if (complications.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>Sin complicaciones registradas</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3">
        {/* Grade filter */}
        {/* Timing filter */}
        {/* Status filter */}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredComplications.map(complication => (
          <Card key={complication.id}>
            {/* Complication card content */}
          </Card>
        ))}
      </div>
    </div>
  );
}
```

---

## Implementation Checklist

### Setup
- [x] Crear directorio `components/complications/`
- [x] Crear archivo `ComplicationForm.tsx`
- [x] Crear archivo `ComplicationList.tsx`
- [x] Crear archivo `ComplicationSummary.tsx`
- [x] Crear archivo `ComplicationModal.tsx`
- [x] Crear archivo `ComplicationBadge.tsx`
- [x] Crear archivo `index.ts` para barrel exports

### ComplicationForm
- [x] Implementar estructura del formulario
- [x] Integrar react-hook-form con Zod resolver
- [x] Implementar select de grado Clavien-Dindo con descripciones
- [x] Implementar select de timing category
- [x] Implementar campos de texto (tipo, detalles, tratamiento)
- [x] Implementar checkbox is_resolved
- [x] Implementar campo condicional duration_days
- [x] Implementar validación en tiempo real
- [x] Botones de acción (Guardar, Cancelar)

### ComplicationBadge
- [x] Implementar GradeBadge con colores según severidad
- [x] Implementar TimingBadge con labels en español
- [x] Implementar StatusBadge (Resuelta/Activa)
- [x] Agregar tooltips informativos

### ComplicationList
- [x] Implementar tabla/cards de complicaciones
- [x] Implementar filtros (grado, timing, estado)
- [x] Mostrar badges en cada item
- [x] Implementar acciones (Editar, Marcar resuelta, Eliminar)
- [x] Implementar confirmación de eliminación
- [x] Estado vacío
- [ ] Loading state

### ComplicationSummary
- [x] Implementar widget de estadísticas
- [x] Mostrar total, resueltas, activas
- [x] Mostrar grado más severo
- [x] Distribución por grado (con contadores)
- [x] Distribución por timing
- [x] Responsive design

### ComplicationModal
- [x] Implementar modal para crear
- [x] Implementar modal para editar
- [x] Implementar modal para marcar como resuelta
- [x] Loading state durante submit
- [x] Manejo de errores
- [x] Auto-close en éxito

### Testing
- [x] Formulario valida correctamente
- [x] Filtros funcionan
- [x] Badges muestran colores correctos
- [x] Modales abren/cierran correctamente
- [x] Responsive en mobile

---

## Dependencies

- **Blocked By**: phase3-0012 (Types & API)
- **Blocks**: phase3-0014 (Integration)

---

## Notes

- Usar shadcn/ui components para consistencia
- Seguir patterns del ProcedureForm existente
- Componentes deben ser reutilizables
- NO integrar aún en páginas - eso va en phase3-0014

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Componentes son reutilizables
- [x] Responsive design funciona
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
