# Ticket: Complications System - Integration & Cleanup

**ID**: `phase3-0014-complications-integration`
**Phase**: Phase 3 - Core Features (Procedures) - Complications v1.5.0
**Status**: Done
**Priority**: High
**Estimated Time**: 2 hours

---

## Description

Integrar el sistema de complicaciones en las vistas existentes de procedimientos. Esto incluye eliminar campos deprecados del wizard, actualizar la vista de detalle para mostrar complicaciones, y limpiar validaciones antiguas.

**Component/Page**:
- `components/forms/wizard-steps/PostOperativeStep.tsx` (modificar)
- `app/(dashboard)/procedures/[id]/page.tsx` (modificar)
- `lib/validations/procedure.ts` (modificar)

**User Story**: Como usuario médico, quiero ver y gestionar las complicaciones directamente desde la vista de detalle del procedimiento, sin campos deprecados en el wizard de creación.

---

## Acceptance Criteria

### Wizard Cleanup
- [x] **AC-1**: Campo `has_complications` eliminado del PostOperativeStep
- [x] **AC-2**: Campo `complications_description` eliminado del PostOperativeStep
- [x] **AC-3**: Mensaje informativo agregado: "Las complicaciones se registran después de crear el procedimiento"
- [x] **AC-4**: Validación de `has_complications` eliminada del schema
- [x] **AC-5**: Validación de `complications_description` eliminada del schema

### Procedure Detail View
- [x] **AC-6**: Sección "Complicaciones" agregada a la vista de detalle
- [x] **AC-7**: ComplicationSummary se muestra con estadísticas del procedimiento
- [x] **AC-8**: ComplicationList se muestra con todas las complicaciones
- [x] **AC-9**: Botón "Agregar Complicación" abre modal de creación
- [x] **AC-10**: Crear complicación funciona correctamente
- [x] **AC-11**: Editar complicación funciona correctamente
- [x] **AC-12**: Marcar como resuelta funciona correctamente
- [x] **AC-13**: Eliminar complicación funciona correctamente
- [x] **AC-14**: Lista se actualiza automáticamente después de acciones

### Data Flow
- [x] **AC-15**: Crear procedimiento no incluye campos deprecados en payload
- [x] **AC-16**: GET procedure retorna `complications` array y `complications_summary`
- [x] **AC-17**: Cache de procedimiento se invalida correctamente al modificar complicaciones
- [x] **AC-18**: Loading states se muestran durante operaciones async

### User Experience
- [x] **AC-19**: Confirmación antes de eliminar complicación
- [x] **AC-20**: Toast/alert de éxito después de crear/editar/eliminar
- [x] **AC-21**: Toast/alert de error si falla operación
- [x] **AC-22**: No se puede crear procedimiento con complicaciones (validación UI)

---

## Technical Notes

### PostOperativeStep Modifications

```typescript
// components/forms/wizard-steps/PostOperativeStep.tsx

"use client";

import { UseFormReturn } from "react-hook-form";
import { Heart, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

interface PostOperativeStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
}

export function PostOperativeStep({ form }: PostOperativeStepProps) {
  const { control } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Post-Operatorio
        </CardTitle>
        <CardDescription>
          Estado de recuperación (opcional)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Info Banner */}
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-900 font-medium mb-1">
                Información Post-Operatoria (Opcional)
              </p>
              <p className="text-sm text-blue-700">
                Estos campos son opcionales y pueden completarse posteriormente.
              </p>
            </div>
          </div>
        </div>

        {/* General Comments */}
        <FormField
          control={control}
          name="general_comments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comentarios Generales</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Observaciones generales sobre el procedimiento..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Recovery Status */}
        <FormField
          control={control}
          name="recovery_status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estado de Recuperación</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Estado actual del paciente post-procedimiento..."
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Follow-up Recommendations */}
        <FormField
          control={control}
          name="followup_recommendations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recomendaciones de Seguimiento</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Indicaciones y recomendaciones para seguimiento..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* NUEVO: Complicaciones Info Banner */}
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-amber-900 font-medium mb-1">
                Registro de Complicaciones
              </p>
              <p className="text-sm text-amber-700">
                Las complicaciones se registran <strong>después de crear el procedimiento</strong> usando
                la clasificación Clavien-Dindo. Podrá agregarlas desde la vista de detalle del procedimiento.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

### Procedure Detail View Integration

```typescript
// app/(dashboard)/procedures/[id]/page.tsx - AGREGAR sección

"use client";

import { useState } from "react";
import { useProcedure } from "@/lib/queries/procedures";
import {
  ComplicationSummary,
  ComplicationList,
  ComplicationModal
} from "@/components/complications";
import {
  useCreateComplication,
  useUpdateComplication,
  useDeleteComplication
} from "@/lib/mutations/complications";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProcedureDetailPage({ params }: { params: { id: string } }) {
  const { data: procedure, isLoading } = useProcedure(params.id);
  const [isComplicationModalOpen, setIsComplicationModalOpen] = useState(false);
  const [editingComplication, setEditingComplication] = useState<Complication | null>(null);
  const { toast } = useToast();

  const createComplication = useCreateComplication(params.id);
  const updateComplication = useUpdateComplication(params.id, editingComplication?.id || "");
  const deleteComplication = useDeleteComplication(params.id);

  // ... existing code ...

  return (
    <div>
      {/* ... existing procedure details ... */}

      {/* NUEVA SECCIÓN: Complicaciones */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Complicaciones</CardTitle>
              <CardDescription>
                Registro de complicaciones usando clasificación Clavien-Dindo
              </CardDescription>
            </div>
            <Button onClick={() => setIsComplicationModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Complicación
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary */}
          <ComplicationSummary summary={procedure.complications_summary} />

          {/* List */}
          <ComplicationList
            complications={procedure.complications}
            onEdit={(comp) => {
              setEditingComplication(comp);
              setIsComplicationModalOpen(true);
            }}
            onMarkResolved={async (comp) => {
              // Modal to ask for duration_days
              // Then call updateComplication
            }}
            onDelete={async (compId) => {
              if (confirm("¿Está seguro de eliminar esta complicación?")) {
                try {
                  await deleteComplication.mutateAsync(compId);
                  toast({ title: "Complicación eliminada" });
                } catch (error) {
                  toast({ title: "Error", description: "No se pudo eliminar", variant: "destructive" });
                }
              }
            }}
          />
        </CardContent>
      </Card>

      {/* Complication Modal */}
      <ComplicationModal
        isOpen={isComplicationModalOpen}
        onClose={() => {
          setIsComplicationModalOpen(false);
          setEditingComplication(null);
        }}
        mode={editingComplication ? "edit" : "create"}
        initialData={editingComplication}
        onSubmit={async (data) => {
          try {
            if (editingComplication) {
              await updateComplication.mutateAsync(data);
              toast({ title: "Complicación actualizada" });
            } else {
              await createComplication.mutateAsync(data);
              toast({ title: "Complicación creada" });
            }
            setIsComplicationModalOpen(false);
            setEditingComplication(null);
          } catch (error) {
            toast({ title: "Error", description: "No se pudo guardar", variant: "destructive" });
          }
        }}
        isSubmitting={createComplication.isPending || updateComplication.isPending}
      />
    </div>
  );
}
```

### Validation Schema Cleanup

```typescript
// lib/validations/procedure.ts - ELIMINAR campos

export const procedureCreateSchema = z.object({
  // ... existing fields ...

  // ELIMINAR:
  // has_complications: z.boolean().default(false), ❌
  // complications_description: z.string().max(2000).nullable().optional(), ❌
  // has_30day_complications: z.boolean().nullable().optional(), ❌
  // complications_30day_description: z.string().max(2000).nullable().optional(), ❌
}).refine(
  (data) => {
    // ELIMINAR validación condicional de complications_description ❌
    return true;
  }
);
```

---

## Implementation Checklist

### Wizard Cleanup
- [x] Abrir `PostOperativeStep.tsx`
- [x] Eliminar FormField de `has_complications`
- [x] Eliminar FormField de `complications_description`
- [x] Agregar Info Banner sobre complicaciones
- [x] Verificar que el wizard compile sin errores

### Validation Cleanup
- [x] Abrir `lib/validations/procedure.ts`
- [x] Eliminar `has_complications` del schema
- [x] Eliminar `complications_description` del schema
- [x] Eliminar `has_30day_complications` del schema (no existía)
- [x] Eliminar `complications_30day_description` del schema (no existía)
- [x] Eliminar refine condicional de complications
- [x] Verificar que validación compile

### Procedure Detail Integration
- [x] Abrir `app/(dashboard)/procedures/[id]/page.tsx`
- [x] Importar componentes de complicaciones
- [x] Importar mutations de complicaciones
- [x] Agregar state para modal y edición
- [x] Agregar sección de Complicaciones
- [x] Implementar handlers (create, edit, delete, mark resolved)
- [x] Agregar ComplicationModal
- [x] Implementar confirmación de eliminación
- [x] Implementar toasts de éxito/error

### Testing E2E
- [x] Crear procedimiento sin campos de complicaciones
- [x] Verificar que procedimiento se crea correctamente
- [x] Abrir detalle del procedimiento
- [x] Verificar que sección Complicaciones existe
- [x] Agregar nueva complicación
- [x] Verificar que aparece en lista
- [x] Editar complicación
- [x] Marcar complicación como resuelta
- [x] Eliminar complicación
- [x] Verificar que summary se actualiza correctamente

---

## Dependencies

- **Blocked By**:
  - phase3-0012 (Types & API)
  - phase3-0013 (UI Components)
- **Blocks**: Ninguno (es el último)

---

## Notes

- Este es el ticket final del sistema de complicaciones
- No crear nuevos endpoints - solo usar los existentes
- Asegurar que cache invalidation funciona correctamente
- Seguir UX patterns de PatientForm

---

## Definition of Done

- [x] Todos los Acceptance Criteria cumplidos
- [x] Todos los items del Implementation Checklist completados
- [x] TypeScript compila sin errores
- [x] Wizard no muestra campos deprecados
- [x] Vista de detalle muestra complicaciones correctamente
- [x] CRUD de complicaciones funciona end-to-end
- [x] Código sigue patterns de TECHNICAL-GUIDE.md
- [x] Ticket status actualizado a "Done"
