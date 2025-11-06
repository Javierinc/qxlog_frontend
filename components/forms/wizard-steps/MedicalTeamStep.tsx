/**
 * Wizard Step 5: Medical Team
 *
 * Team roles and responsibilities
 * - Surgeon's main role during the procedure
 * - Optional team members with dynamic fields
 */

"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { Users, Plus, X, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import type { ProcedureCreateFormData } from "@/lib/validations/procedure";

// ============================================================================
// TYPES
// ============================================================================

interface MedicalTeamStepProps {
  form: UseFormReturn<ProcedureCreateFormData>;
}

// Main role options
const MAIN_ROLE_OPTIONS = [
  { value: "cirujano_principal", label: "Cirujano Principal" },
  { value: "ayudante_instructor", label: "Ayudante Instructor" },
  { value: "ayudante", label: "Ayudante" },
] as const;

// Team member role options
const TEAM_MEMBER_ROLE_OPTIONS = [
  { value: null, label: "Sin especificar" },
  { value: "surgeon", label: "Cirujano (adicional)" },
  { value: "first_assistant", label: "Primer Ayudante" },
  { value: "second_assistant", label: "Segundo Ayudante" },
  { value: "resident", label: "Residente" },
  { value: "anesthesiologist", label: "Anestesiólogo" },
  { value: "other", label: "Otro" },
] as const;


// ============================================================================
// COMPONENT
// ============================================================================

export function MedicalTeamStep({ form }: MedicalTeamStepProps) {
  const { control } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "team_members",
  });

  const handleAddMember = () => {
    append({
      full_name: "",
      role: null,
      email: "",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Equipo Médico
        </CardTitle>
        <CardDescription>
          Roles del equipo médico durante el procedimiento
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tu Rol en Este Procedimiento */}
        <FormField
          control={control}
          name="main_role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Tu Rol en Este Procedimiento <span className="text-red-500">*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione su rol principal" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MAIN_ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Tu función principal durante este procedimiento
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator className="my-6" />

        {/* Otros Miembros del Equipo */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">Otros Miembros del Equipo (Opcional)</h3>
              <p className="text-sm text-muted-foreground">
                Agrega otros profesionales que participaron en el procedimiento
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddMember}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Agregar Miembro del Equipo
            </Button>
          </div>

          {/* Team Members List */}
          {fields.length > 0 && (
            <div className="space-y-4">
              {fields.map((field, index) => (
                <Card key={field.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">Miembro {index + 1}</CardTitle>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(index)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        title="Eliminar miembro"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Full Name */}
                    <FormField
                      control={control}
                      name={`team_members.${index}.full_name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Nombre Completo <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Ej: Dr. Juan Pérez García"
                              autoFocus={index === fields.length - 1}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Role */}
                    <FormField
                      control={control}
                      name={`team_members.${index}.role`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rol en el Procedimiento</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              field.onChange(value === "null" ? null : value);
                            }}
                            value={field.value === null ? "null" : field.value || "null"}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccione rol (opcional)" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {TEAM_MEMBER_ROLE_OPTIONS.map((option) => (
                                <SelectItem
                                  key={option.value === null ? "null" : option.value}
                                  value={option.value === null ? "null" : option.value}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Email */}
                    <FormField
                      control={control}
                      name={`team_members.${index}.email`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email (Opcional)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="email"
                              placeholder="email@hospital.cl"
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormDescription>
                            Para futuras funciones de colaboración
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {fields.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No se han agregado miembros del equipo.
              <br />
              Haz clic en "Agregar Miembro del Equipo" para comenzar.
            </div>
          )}
        </div>

        {/* Alert: Immutability Warning */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Los miembros del equipo no podrán editarse después de crear el procedimiento
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
